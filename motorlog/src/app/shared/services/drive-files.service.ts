import { Injectable, inject } from '@angular/core';
import { DriveCopy, DrivePage } from '@shared/models/drive.model';
import { DriveAuthService } from './drive-auth.service';

export const COPY_LIMIT = 10;
const filesUrl = 'https://www.googleapis.com/drive/v3/files';
const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
const name = 'motorLog_backup_v2.json';

@Injectable({ providedIn: 'root' })
export class DriveFilesService {
	private readonly auth = inject(DriveAuthService);

	async list(pageToken?: string): Promise<DrivePage> {
		const params = new URLSearchParams({
			spaces: 'appDataFolder',
			q: "trashed = false and (name = 'motorLog_backup.json' or name = '" + name + "')",
			orderBy: 'modifiedTime desc',
			fields: 'nextPageToken,incompleteSearch,files(id,name,modifiedTime)',
			pageSize: '10'
		});
		if (pageToken) params.set('pageToken', pageToken);
		const response = await this.auth.request(filesUrl + '?' + params);
		const page: DrivePage = await response.json();
		if (page.incompleteSearch || !Array.isArray(page.files) ||
			page.files.some(copy => !copy.id || !Number.isFinite(Date.parse(copy.modifiedTime)))) {
			throw new Error('list');
		}
		return page;
	}

	async read(id: string): Promise<string> {
		const response = await this.auth.request(filesUrl + '/' + encodeURIComponent(id) + '?alt=media');
		return response.text();
	}

	async save(content: string): Promise<string> {
		const boundary = 'motorlog-' + crypto.randomUUID();
		const metadata = { name, mimeType: 'application/json', parents: ['appDataFolder'] };
		const body = [
			'--' + boundary, 'Content-Type: application/json; charset=UTF-8', '', JSON.stringify(metadata),
			'--' + boundary, 'Content-Type: application/json; charset=UTF-8', '', content,
			'--' + boundary + '--', ''
		].join('\r\n');
		const response = await this.auth.request(uploadUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
			body
		});
		const file: { id: string } = await response.json();
		if (!file.id || await this.read(file.id) !== content) throw new Error('verification');
		return file.id;
	}

	async prune(savedId: string): Promise<void> {
		const copies: DriveCopy[] = [];
		const tokens = new Set<string>();
		let page: DrivePage | undefined;
		do {
			page = await this.list(page?.nextPageToken);
			copies.push(...page.files);
			if (page.nextPageToken && tokens.has(page.nextPageToken)) throw new Error('pagination');
			if (page.nextPageToken) tokens.add(page.nextPageToken);
		} while (page.nextPageToken);
		if (!copies.slice(0, COPY_LIMIT).some(copy => copy.id === savedId)) return;
		if (new Set(copies.map(copy => copy.id)).size !== copies.length) throw new Error('duplicates');
		for (const copy of copies.slice(COPY_LIMIT)) {
			await this.auth.request(filesUrl + '/' + encodeURIComponent(copy.id), { method: 'DELETE' });
		}
	}
}
