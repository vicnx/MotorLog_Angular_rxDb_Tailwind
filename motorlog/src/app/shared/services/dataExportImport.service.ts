import { inject, Injectable, signal } from '@angular/core';
import { MotorLogBackup } from '@shared/models/backup.model';
import { removeRxDatabase } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { DBService } from './db.service';
import { UserService } from './user.service';
import { DriveAuthService } from './drive-auth.service';
import { parseBackup } from './backup-validation';

@Injectable({ providedIn: 'root' })
export class DataExportImportService {
	private readonly dbSvc = inject(DBService);
	private readonly userSvc = inject(UserService);
	private readonly auth = inject(DriveAuthService);
	readonly shouldShowBackupDialog = signal(false);

	async exportDataAsJsonString(): Promise<string> {
		return JSON.stringify(await this.snapshot());
	}

	async importDataFromJsonString(content: string): Promise<void> {
		await this.restore(parseBackup(content));
		location.reload();
	}

	async restore(backup: MotorLogBackup): Promise<void> {
		const previous = await this.snapshot();
		try {
			await this.replace(backup);
		} catch (error) {
			await this.replace(previous);
			throw error;
		}
	}

	private async snapshot(): Promise<MotorLogBackup> {
		const db = this.dbSvc.db;
		const [users, vehicles] = await Promise.all([db.user.find().exec(), db.vehicles.find().exec()]);
		return {
			user: users.map(doc => doc.toMutableJSON()),
			vehicles: vehicles.map(doc => doc.toMutableJSON())
		};
	}

	private async replace(data: MotorLogBackup): Promise<void> {
		const db = this.dbSvc.db;
		const ids = new Set(data.vehicles.map(vehicle => vehicle.id));
		const vehicles = await db.vehicles.bulkUpsert(data.vehicles);
		if (vehicles.error.length) throw new Error('vehicles');
		const users = await db.user.bulkUpsert(data.user);
		if (users.error.length) throw new Error('user');
		const current = await db.vehicles.find().exec();
		const obsolete = current.map(doc => doc.id).filter(id => !ids.has(id));
		if (obsolete.length && (await db.vehicles.bulkRemove(obsolete)).error.length) throw new Error('remove');
		if (!data.user.length) await db.user.find().remove();
	}

	public async clearAllData(): Promise<void> {
		try {
			this.auth.logout();
			await removeRxDatabase('motorlog-db', getRxStorageDexie());
			sessionStorage.clear();
			localStorage.clear();
			this.userSvc.setLogginUser(false);
			location.reload();
		} catch (error) {
			console.error('Error eliminando datos:', error);
		}
	}
}
