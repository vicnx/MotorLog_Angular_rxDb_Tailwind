import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DropdownModule } from 'primeng/dropdown';
import { LanguageService } from '@shared/services/language.service';

@Component({
	selector: 'app-lang-dropdown',
	standalone: true,
	imports: [DropdownModule, FormsModule, TranslateModule],
	templateUrl: './lang-dropdown.component.html',
	styleUrls: ['./lang-dropdown.component.scss']
})
export class LangDropdownComponent {
	readonly language = inject(LanguageService);
	readonly langs = [
		{ icon: 'fi fi-es', label: 'lang.spanish', value: 'es' },
		{ icon: 'fi fi-us', label: 'lang.english', value: 'en' }
	];
}
