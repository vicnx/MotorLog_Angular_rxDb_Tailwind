import { MotorLogBackup } from '@shared/models/backup.model';

type RecordData = Record<string, unknown>;

function record(value: unknown): value is RecordData {
	return !!value && typeof value === 'object' && !Array.isArray(value);
}

function strings(data: RecordData, fields: string[]): boolean {
	return fields.every(key => data[key] == null || typeof data[key] === 'string');
}

function validId(id: unknown): boolean {
	return (typeof id === 'string' && !!id.trim()) || Number.isFinite(id);
}

function validMaintenance(value: unknown): boolean {
	if (!record(value) || !validId(value['id']) || typeof value['date'] !== 'string') return false;
	if (!Number.isFinite(Date.parse(value['date']))) return false;
	const services = value['serviceType'];
	return strings(value, ['notes', 'description', 'title', 'icon', 'imagen']) &&
		['odometer', 'amount'].every(key => value[key] == null || Number.isFinite(value[key])) &&
		(services == null || (Array.isArray(services) && services.every(item =>
			record(item) && strings(item, ['label', 'icon', 'color', 'value', 'desc'])
		)));
}

function validVehicle(value: unknown): boolean {
	if (!record(value) || typeof value['id'] !== 'string' || !value['id'] || value['id'].length > 100) return false;
	const history = value['mantenimientos'];
	if (typeof value['nombreVehiculo'] !== 'string' || !value['nombreVehiculo'].trim()) return false;
	const numbers = ['year', 'cc', 'cv'];
	if (!numbers.every(key => value[key] == null || typeof value[key] === 'string' || Number.isFinite(value[key]))) return false;
	return strings(value, ['nombreVehiculo', 'marca', 'modelo', 'color', 'icono', 'observaciones']) &&
		(history === undefined || (Array.isArray(history) && history.every(validMaintenance)));
}

function validOptions(value: unknown): boolean {
	return value === undefined || (Array.isArray(value) && value.every(item =>
		record(item) && strings(item, ['label', 'value', 'icon', 'color'])
	));
}

export function parseBackup(content: string): MotorLogBackup {
	const data: unknown = JSON.parse(content);
	if (!record(data) || !Array.isArray(data['user']) || data['user'].length !== 1 || !Array.isArray(data['vehicles'])) {
		throw new Error('backup');
	}
	const user: unknown = data['user'][0];
	if (!record(user) || user['id'] !== '1' || typeof user['name'] !== 'string' || !user['name'].trim() ||
		!strings(user, ['avatar', 'username', 'gender', 'resgister_date']) ||
		!validOptions(user['customServices']) || !validOptions(user['customLocations'])) {
		throw new Error('user');
	}
	const vehicles: unknown[] = data['vehicles'];
	if (!vehicles.every(validVehicle) || new Set(vehicles.map(vehicle => (vehicle as RecordData)['id'])).size !== vehicles.length) {
		throw new Error('vehicles');
	}
	return data as unknown as MotorLogBackup;
}
