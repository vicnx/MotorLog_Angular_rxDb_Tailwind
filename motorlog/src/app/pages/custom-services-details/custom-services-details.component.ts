import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';
import { BaseComponent } from '@shared/base.component';
import { ColorSelectorComponent } from '@shared/components/color-selector/color-selector.component';
import { IconSelectorComponent } from '@shared/components/icon-selector/icon-selector.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { CustomService } from '@shared/models/custom-service.model';
import { NgxSpinnerModule } from 'ngx-spinner';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { map } from 'rxjs';

@Component({
	selector: 'app-add-vehicle',
	standalone: true,
	imports: [
		CommonModule,
		TranslateModule,
		NgxSpinnerModule,
		ReactiveFormsModule,
		ColorSelectorComponent,
		IconSelectorComponent,
		PageHeaderComponent
	],
	templateUrl: './custom-services-details.component.html'
})
export class CustomServiceDetailsComponent extends BaseComponent implements OnInit {
	readonly optionsIcons$ = this.vehicleSvc.getIcons().pipe(map(({ icons }) => icons));
	readonly customServiceForm = inject(FormBuilder).nonNullable.group({
		label: ['', Validators.required],
		color: ['#48d0b0'],
		icon: ['', Validators.required]
	});
	
	// Consulta
	isConsulta: boolean = false;
	customServiceData: CustomService;
	public ref = inject(DynamicDialogRef, { optional: true });

	ngOnInit(): void {
		this.routeSvc.data.subscribe((data) => {
			this.isConsulta = data['isConsulta'];
		});
		this.userSvc.page.update(
			(val) => (val = this.isConsulta ? 'pages.custom-services.edit_customService' : 'pages.custom-services.add_customService')
		);
		this.initForm();
	}

	public goBackToCustomServicesList(): void {
		this.routerSvc.navigate([CONSTANTS.routes.customServiceList]);
	}

	private initForm(): void {
		if (this.isConsulta) {
			this.routeSvc.params.subscribe((params) => {
				const id = params['id'];
				if (id) {
					const service = (this.userSvc.user().customServices || []).find((s: CustomService) => s.id === +id);
					if (service) {
						this.customServiceData = service;
						this.customServiceForm.patchValue({
							label: service.label,
							color: service.color || '#48d0b0',
							icon: service.icon
						});
					}
				}
			});
		}
	}

	public onSubmit(): void {
		if (this.customServiceForm.invalid) {
			this.customServiceForm.markAllAsTouched();
			return;
		}

		this.spinnerSvc.show();
		const service = this.customServiceForm.getRawValue();

		this.userSvc.addCustomServiceToUser({ ...service, value: service.label.toLowerCase() }).subscribe({
			next: (data) => {
				this.spinnerSvc.hide();
				if (this.ref) {
					this.ref.close(data);
				} else {
					this.goBackToCustomServicesList();
				}
			},
			error: () => this.spinnerSvc.hide()
		});
	}
}
