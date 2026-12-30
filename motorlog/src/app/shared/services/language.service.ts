import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { PrimeNGConfig } from 'primeng/api';

const storageKey = 'motorlog.language';
type Language = 'es' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
	private readonly translate = inject(TranslateService);
	private readonly prime = inject(PrimeNGConfig);
	private readonly document = inject(DOCUMENT);
	private readonly selected = signal<Language>('es');
	readonly current = this.selected.asReadonly();
	readonly locale = computed(() => this.current() === 'es' ? 'es-ES' : 'en-US');

	constructor() {
		this.translate.addLangs(['es', 'en']);
		this.translate.setDefaultLang('es');
		this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe(({ lang, translations }) => {
			if (lang !== 'es' && lang !== 'en') return;
			this.selected.set(lang);
			this.document.documentElement.lang = lang;
			if (translations['primeng']) this.prime.setTranslation(translations['primeng']);
		});
		this.translate.use(this.initialLanguage());
	}

	change(value: unknown): void {
		if (value !== 'es' && value !== 'en') return;
		this.translate.use(value).subscribe(() => {
			try {
				localStorage.setItem(storageKey, value);
			} catch {
				// El idioma sigue activo durante la sesión.
			}
		});
	}

	private initialLanguage(): Language {
		try {
			const stored = localStorage.getItem(storageKey);
			if (stored === 'en' || stored === 'es') return stored;
		} catch {
			// Sin almacenamiento se usa la preferencia del navegador.
		}
		return this.translate.getBrowserLang() === 'en' ? 'en' : 'es';
	}
}
