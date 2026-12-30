import { Injectable, computed, inject, signal } from '@angular/core';
import { MotorLogBackup } from '@shared/models/backup.model';
import { DriveCopy } from '@shared/models/drive.model';
import { parseBackup } from './backup-validation';
import { DataExportImportService } from './dataExportImport.service';
import { DriveAuthService } from './drive-auth.service';
import { DriveFilesService } from './drive-files.service';

type Operation = 'connect' | 'list' | 'save' | 'read' | 'restore';
const lastKey = 'motorlog.drive.lastCopy';

@Injectable({ providedIn: 'root' })
export class GDriveService {
	private readonly files = inject(DriveFilesService);
	private readonly data = inject(DataExportImportService);
	private readonly knownId = signal('');
	readonly auth = inject(DriveAuthService);
	readonly operation = signal<Operation | null>(null);
	readonly isSyncing = computed(() => this.operation() !== null);
	readonly copies = signal<DriveCopy[]>([]);
	readonly previous = computed(() => this.copies().slice(1));
	readonly nextPage = signal<string | undefined>(undefined);
	readonly latest = computed(() => this.copies()[0]);
	readonly different = computed(() => !!this.latest() && this.latest().id !== this.knownId());
	readonly preview = signal<{ copy: DriveCopy; data: MotorLogBackup } | null>(null);
	readonly message = signal('');
	readonly error = signal('');

	connect(change = false): Promise<void> {
		return this.run('connect', async () => {
			await this.auth.connect(change);
			this.reset();
			try {
				this.knownId.set(localStorage.getItem(lastKey) || '');
			} catch {
				this.knownId.set('');
			}
			await this.list();
		});
	}

	disconnect(): void {
		this.auth.logout();
		this.reset();
		this.remember('');
	}

	refresh(token?: string): Promise<void> {
		return this.run('list', () => this.list(token));
	}

	save(): Promise<void> {
		return this.run('save', async () => {
			const content = await this.data.exportDataAsJsonString();
			parseBackup(content);
			const id = await this.files.save(content);
			this.remember(id);
			this.message.set('saved');
			await this.files.prune(id);
			await this.list();
		});
	}

	review(copy: DriveCopy): Promise<void> {
		return this.run('read', async () => {
			const data = parseBackup(await this.files.read(copy.id));
			if (this.auth.account()) this.preview.set({ copy, data });
		});
	}

	restore(): Promise<void> {
		const selected = this.preview();
		if (!selected || !this.auth.account()) return Promise.resolve();
		return this.run('restore', async () => {
			await this.data.restore(selected.data);
			this.remember(selected.copy.id);
			this.preview.set(null);
			location.reload();
		});
	}

	cancel(): void {
		this.preview.set(null);
		this.error.set('');
	}

	private async list(token?: string): Promise<void> {
		const page = await this.files.list(token);
		const combined = token ? [...this.copies(), ...page.files] : page.files;
		this.copies.set([...new Map(combined.map(copy => [copy.id, copy])).values()]);
		this.nextPage.set(page.nextPageToken);
	}

	private reset(): void {
		this.copies.set([]);
		this.nextPage.set(undefined);
		this.cancel();
		this.message.set('');
	}

	private remember(id: string): void {
		this.knownId.set(id);
		try {
			if (id) localStorage.setItem(lastKey, id);
			else localStorage.removeItem(lastKey);
		} catch {
			// El identificador se conserva en memoria.
		}
	}

	private async run(operation: Operation, task: () => Promise<void>): Promise<void> {
		if (this.isSyncing()) return;
		this.operation.set(operation);
		this.message.set('');
		this.error.set('');
		try {
			await task();
		} catch {
			this.error.set(this.message() ? 'refresh_error' : operation + '_error');
		} finally {
			this.operation.set(null);
		}
	}
}
