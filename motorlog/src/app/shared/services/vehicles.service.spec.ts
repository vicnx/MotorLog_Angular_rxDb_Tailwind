import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { VehicleModel } from '@shared/models/vehicle.model';
import { BrandService } from './brand.service';
import { DBService } from './db.service';
import { VehiclesService } from './vehicles.service';

describe('VehiclesService', () => {
	let service: VehiclesService;
	let vehicle: VehicleModel;
	let saved: VehicleModel[];

	beforeEach(() => {
		vehicle = {
			id: 'legacy', nombreVehiculo: 'Coche', marca: 'Toyota', modelo: 'A1',
			color: '', year: '', cc: '', cv: '', icono: '', observaciones: '',
			mantenimientos: [7, '7', 7].map((id, index) => ({
				id, date: '2025-01-01', odometer: index, serviceType: [],
				location: null, amount: null, notes: '', description: ''
			}))
		};
		saved = [];
		const doc = {
			id: vehicle.id,
			toMutableJSON: () => structuredClone(vehicle),
			incrementalModify: async (change: (data: VehicleModel) => VehicleModel) => {
				vehicle = change(structuredClone(vehicle));
				return doc;
			}
		};
		const vehicles = {
			findOne: () => ({ exec: async () => doc }),
			insert: async (data: VehicleModel) => {
				saved.push(data);
				return { toMutableJSON: () => data };
			}
		};
		TestBed.configureTestingModule({
			providers: [
				provideHttpClient(), provideHttpClientTesting(),
				{ provide: BrandService, useValue: {} },
				{ provide: DBService, useValue: { db: { vehicles } } }
			]
		});
		service = TestBed.inject(VehiclesService);
		spyOn(Storage.prototype, 'setItem');
	});

	it('repairs equivalent numeric and string IDs once, preserving the original records', async () => {
		expect(await service.fixDuplicateMaintenanceIds(vehicle.id)).toBe(2);
		expect(vehicle.mantenimientos[0].id).toBe(7);
		expect(new Set(vehicle.mantenimientos.map(item => String(item.id))).size).toBe(3);
		expect(vehicle.mantenimientos.map(item => item.odometer)).toEqual([0, 1, 2]);
		expect(await service.fixDuplicateMaintenanceIds(vehicle.id)).toBe(0);
	});

	it('gives two separate vehicles different IDs without changing an existing one', async () => {
		await service.addVehicle(vehicle);
		await service.addVehicle(vehicle);
		expect(saved[0].id).not.toEqual(saved[1].id);
		expect(vehicle.id).toBe('legacy');
	});
});
