import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate } from '@angular/service-worker';
import { fromEvent, merge } from 'rxjs';

type Status = 'idle' | 'checking' | 'current' | 'offline' | 'starting' | 'failed';
const checkInterval = 5 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class AppUpdateService {
	private readonly document = inject(DOCUMENT);
	private readonly updates = inject(SwUpdate, { optional: true });
	private lastCheck = -Infinity;
	readonly enabled = this.updates?.isEnabled === true;
	readonly ready = signal(false);
	readonly status = signal<Status>('idle');

	constructor() {
		if (!this.updates?.isEnabled) return;
		this.updates.versionUpdates.pipe(takeUntilDestroyed()).subscribe(event => {
			if (event.type === 'VERSION_READY') this.ready.set(true);
		});
		merge(
			fromEvent(this.document, 'visibilitychange'),
			fromEvent(window, 'pageshow'),
			fromEvent(window, 'online'),
			fromEvent(navigator.serviceWorker, 'controllerchange')
		).pipe(takeUntilDestroyed()).subscribe(() => this.check());
		void this.check();
	}

	async check(manual = false): Promise<void> {
		if (!this.updates?.isEnabled || this.ready() || this.status() === 'checking') return;
		if (!manual && (this.document.hidden || Date.now() - this.lastCheck < checkInterval)) return;
		if (!navigator.onLine || !navigator.serviceWorker.controller) {
			this.status.set(manual ? (navigator.onLine ? 'starting' : 'offline') : 'idle');
			return;
		}
		this.lastCheck = Date.now();
		this.status.set('checking');
		try {
			if (await this.updates.checkForUpdate()) this.ready.set(true);
			this.status.set(manual && !this.ready() ? 'current' : 'idle');
		} catch {
			this.status.set(manual && !this.ready() ? 'failed' : 'idle');
		}
	}
}
