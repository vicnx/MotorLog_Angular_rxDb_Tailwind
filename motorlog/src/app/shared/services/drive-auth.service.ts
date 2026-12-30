import { Injectable, signal } from '@angular/core';
import { GoogleOAuth, GoogleToken } from '@shared/models/drive.model';
import { environment } from '../../../environments/environment';

declare const google: { accounts: { oauth2: GoogleOAuth } } | undefined;

const driveScope = 'https://www.googleapis.com/auth/drive.appdata';
const emailKey = 'gdrive_user_email';

@Injectable({ providedIn: 'root' })
export class DriveAuthService {
	private token = '';
	private expiry?: ReturnType<typeof setTimeout>;
	readonly account = signal('');
	readonly remembered = signal('');
	readonly secure = window.isSecureContext;

	constructor() {
		try {
			this.remembered.set(localStorage.getItem(emailKey) || '');
			for (const key of ['gdrive_token', 'gdrive_token_expires_at', 'gdrive_account_linked', 'gdrive_last_backup']) {
				localStorage.removeItem(key);
			}
		} catch {
			// El acceso sigue disponible en memoria.
		}
	}

	async connect(change: boolean): Promise<void> {
		const oauth = typeof google === 'undefined' ? undefined : google?.accounts?.oauth2;
		if (!oauth || !this.secure) throw new Error('unavailable');
		const grant = await new Promise<GoogleToken>((resolve, reject) => {
			const client = oauth.initTokenClient({
				client_id: environment.googleClientId,
				scope: driveScope + ' https://www.googleapis.com/auth/userinfo.email',
				callback: resolve,
				error_callback: reject
			});
			const hint = change ? '' : this.remembered();
			client.requestAccessToken({ prompt: hint ? '' : 'select_account', hint: hint || undefined });
		});
		if (!grant.access_token || !Number.isFinite(grant.expires_in) || grant.expires_in <= 30 ||
			!grant.scope?.split(' ').includes(driveScope)) {
			throw new Error('denied');
		}
		const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
			headers: { Authorization: 'Bearer ' + grant.access_token },
			signal: AbortSignal.timeout(20000)
		});
		if (!response.ok) throw new Error('account');
		const info: { email?: string } = await response.json();
		if (!info.email) throw new Error('account');
		this.expire();
		this.token = grant.access_token;
		this.account.set(info.email);
		this.remember(info.email);
		this.expiry = setTimeout(() => this.expire(), Math.max(0, grant.expires_in - 30) * 1000);
	}

	async request(url: string, options: RequestInit = {}): Promise<Response> {
		if (!this.token) throw new Error('expired');
		const response = await fetch(url, {
			...options,
			headers: { ...options.headers, Authorization: 'Bearer ' + this.token },
			signal: AbortSignal.timeout(60000)
		});
		if (response.status === 401) this.expire();
		if (!response.ok) throw new Error('drive');
		return response;
	}

	logout(): void {
		const token = this.token;
		this.expire();
		this.remember('');
		if (token && typeof google !== 'undefined') google.accounts.oauth2.revoke(token, () => {});
	}

	private expire(): void {
		clearTimeout(this.expiry);
		this.token = '';
		this.account.set('');
	}

	private remember(email: string): void {
		this.remembered.set(email);
		try {
			if (email) localStorage.setItem(emailKey, email);
			else localStorage.removeItem(emailKey);
		} catch {
			// El correo solo se recuerda durante esta sesión.
		}
	}
}
