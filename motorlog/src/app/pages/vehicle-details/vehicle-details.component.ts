import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';
import { DataExportImportService } from '@shared/services/dataExportImport.service';
import { LanguageService } from '@shared/services/language.service';
import { BaseComponent } from '@shared/base.component';
import { IconSelectorComponent } from '@shared/components/icon-selector/icon-selector.component';
import { ImageSelectorComponent } from '@shared/components/image-selector/image-selector.component';
import { VehicleModel } from '@shared/models/vehicle.model';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ButtonModule } from 'primeng/button';
import { ColorPickerModule } from 'primeng/colorpicker';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { VehiclesApiService } from 'src/app/api/vehicles_api.service';
import { BrandLogoPipe } from "../../shared/pipes/brand-logo.pipe";
import { BrandService } from '@shared/services/brand.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';

@Component({
	selector: 'app-add-vehicle',
	standalone: true,
	imports: [
		CommonModule,
		TranslateModule,
		NgxSpinnerModule,
		InputTextModule,
		DropdownModule,
		FormsModule,
		ReactiveFormsModule,
		ButtonModule,
		ColorPickerModule,
		InputNumberModule,
		ImageSelectorComponent,
		IconSelectorComponent,
		BrandLogoPipe,
		PageHeaderComponent
	],
	templateUrl: './vehicle-details.component.html'
})
export class VehicleDetailsComponent extends BaseComponent implements OnInit {
	private readonly data = inject(DataExportImportService);
	readonly locale = inject(LanguageService).locale;
	optionsBrands: any[] = [];
	optionsIcons: string[] = [];
	readonly iconControl = new FormControl('fas fa-car', { nonNullable: true });
	private readonly extraFields = viewChild.required<ElementRef<HTMLDetailsElement>>('extraFields');

	formBuilder = inject(FormBuilder);
	vehicleForm: FormGroup;
	vehiclesApiSvc = inject(VehiclesApiService);
	brandSvc = inject(BrandService);

	// Estado de consulta o edición
	isConsulta: boolean = false;
	isEditing: boolean = false;
	vehicleData: VehicleModel;
	readonly saving = signal(false);

	ngOnInit(): void {
		this.routeSvc.data.subscribe((data) => {
			this.isConsulta = data['isConsulta'];
		});
		this.userSvc.page.update((val) => (val = this.isConsulta ? 'pages.vehicle-details.title' : 'pages.add-vehicle.title'));
		this.initForm();
	}

	public goBackToVehiclesList(): void {
		this.routerSvc.navigate([CONSTANTS.routes.vehiclesList]);
	}

	/**
	 * Activa el modo de edición habilitando la modificación de todos los campos.
	 */
	public enableEdit(): void {
		this.isConsulta = false;
		this.isEditing = true;
		this.vehicleForm.enable();
	}

	/**
	 * Cancela la edición, restablece los datos originales y bloquea el formulario.
	 */
	public cancelEdit(): void {
		this.isConsulta = true;
		this.isEditing = false;
		if (this.vehicleData) {
			this.vehicleForm.patchValue(this.vehicleData);
		}
		this.vehicleForm.disable();
	}

	public onSubmit(): void {
		if (this.isConsulta) {
			return;
		}
		if (this.vehicleForm.valid) {
			if (this.vehicleData && this.vehicleData.id) {
				this.editVehicle();
			} else {
				this.newVehicle(this.vehicleForm.value);
			}
		} else {
			this.markFieldsAsTouched(this.vehicleForm);
			if (['year', 'cc', 'cv', 'observaciones'].some(field => this.vehicleForm.get(field)?.invalid)) {
				this.extraFields().nativeElement.open = true;
			}
		}
	}

	private async newVehicle(data: VehicleModel, allowDuplicate = false): Promise<void> {
		if (this.saving()) return;
		this.saving.set(true);
		try {
			const existingId = allowDuplicate ? undefined : await this.vehicleSvc.findMatchingVehicle(data);
			if (existingId) {
				this.confirmDuplicate(existingId, data);
				return;
			}
			const firstVehicle = this.vehicleSvc.vehicles().length === 0;
			await this.vehicleSvc.addVehicle(data);
			if (firstVehicle) this.data.shouldShowBackupDialog.set(true);
			this.operationOK();
		} catch {
			this.showErrorMsg(this.translateSvc.instant('pages.add-vehicle.save_error'));
		} finally {
			this.saving.set(false);
		}
	}

	private confirmDuplicate(id: string, data: VehicleModel): void {
		this.confirmationSvc.confirm({
			key: 'confirmDialog',
			header: this.translateSvc.instant('pages.add-vehicle.duplicate_title'),
			message: this.translateSvc.instant('pages.add-vehicle.duplicate_message'),
			acceptLabel: this.translateSvc.instant('pages.add-vehicle.create_another'),
			rejectLabel: this.translateSvc.instant('pages.add-vehicle.open_existing'),
			acceptButtonStyleClass: 'btn-primary !py-2 !px-4 !text-xs',
			rejectButtonStyleClass: 'btn-secondary !py-2 !px-4 !text-xs',
			accept: () => this.newVehicle(data, true),
			reject: () => this.routerSvc.navigate([this.const.routes.vehicleDetails, id])
		});
	}

	private editVehicle(): void {
		this.vehicleSvc.updateVehicle(this.vehicleData.id, this.vehicleForm.value).subscribe({
			next: () => {
				this.operationOK();
			}
		});
	}

	private operationOK(): void {
		this.showSuccess();
		this.vehicleSvc.getSavedVehicles();
		this.routerSvc.navigate([this.const.routes.vehiclesList]);
	}

	private initForm(): void {
		this.vehicleForm = this.formBuilder.group({
			nombreVehiculo: ['', Validators.required],
			marca: ['', Validators.required],
			modelo: ['', Validators.required],
			year: ['', [Validators.max(9999)]],
			color: ['#ff0000'],
			imagen: [null],
			imagenMarca: [{ value: '', disabled: true }],
			cc: ['', [Validators.max(9999)]],
			cv: ['', [Validators.max(999)]],
			icono: this.iconControl,
			observaciones: ['', Validators.maxLength(200)]
		});

		if (this.isConsulta) {
			this.spinnerSvc.show();
			this.routeSvc.paramMap.subscribe((params) => {
				const vehicleId = params.get('id');
				if (vehicleId) {
					this.vehicleSvc.getVehicleById(vehicleId).then((vehicle) => {
						if (vehicle) {
							this.vehicleData = (vehicle as any).toJSON ? (vehicle as any).toJSON() : vehicle;
							this.vehicleForm.patchValue(this.vehicleData);
							this.vehicleForm.disable();
						} else {
							this.routerSvc.navigate(['/vehicle-list']);
						}
						this.spinnerSvc.hide();
					});
				}
			});
		}
		this.loadIcons();
		this.loadDropdowns();
	}

	get imageControl(): FormControl {
		return this.vehicleForm.get('imagen') as FormControl;
	}

	private loadIcons(): void {
		this.vehicleSvc.getIcons().subscribe({
			next: (resp) => {
				this.optionsIcons = resp.icons || [];
			}
		});
	}

	private loadDropdowns(): void {
		this.vehicleSvc.getVehicleBrands().subscribe({
			next: (resp) => {
				this.optionsBrands = resp;
				this.brandSvc.setBrands(resp);
			}
		});
	}
}
