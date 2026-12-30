import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';
import { ActionRowComponent } from '@shared/components/action-row/action-row.component';
import { GDriveCardComponent } from '@shared/components/gdrive-card/gdrive-card.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataExportImportService } from '@shared/services/dataExportImport.service';
import { VehiclesService } from '@shared/services/vehicles.service';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
	selector: 'app-data-management',
	standalone: true,
	imports: [
		CommonModule,
		TranslateModule,
		PageHeaderComponent,
		GDriveCardComponent,
		ActionRowComponent
	],
	templateUrl: './data-management.component.html'
})
export class DataManagementComponent {

	@Output() back = new EventEmitter<void>();

	public dataSvc = inject(DataExportImportService);
	public vehicleSvc = inject(VehiclesService);
	private confirmationSvc = inject(ConfirmationService);
	private translateSvc = inject(TranslateService);
	private messageSvc = inject(MessageService);
	private router = inject(Router);

	public onBack(): void {
		this.back.emit();
	}

	public fixMantIds(): void {
		this.confirmationSvc.confirm({
			message: this.translateSvc.instant('pages.settings.fixMant.confirm_msg'),
			header: this.translateSvc.instant('pages.settings.fixMant.confirm_header'),
			icon: 'fas fa-wrench text-primary-500 text-xl',
			acceptButtonStyleClass: 'btn-primary !py-2 !px-4 !text-xs',
			rejectButtonStyleClass: 'btn-secondary !py-2 !px-4 !text-xs',
			acceptLabel: this.translateSvc.instant('confirm.default_yes'),
			rejectLabel: this.translateSvc.instant('confirm.default_no'),
			key: 'confirmDialog',
			accept: () => this.repairSelectedVehicle()
		});
	}

	private async repairSelectedVehicle(): Promise<void> {
		const id = this.vehicleSvc.vehicleSelectedId();
		if (!id) {
			this.showRepairResult('no_vehicle');
			return;
		}
		try {
			const count = await this.vehicleSvc.fixDuplicateMaintenanceIds(id);
			this.showRepairResult(count ? 'repaired' : 'unchanged', count);
		} catch {
			this.showRepairResult('failed');
		}
	}

	private showRepairResult(result: 'repaired' | 'unchanged' | 'failed' | 'no_vehicle', count = 0): void {
		const failed = result === 'failed';
		this.messageSvc.add({
			severity: failed ? 'error' : 'info',
			summary: this.translateSvc.instant(failed ? 'msgs.error_header' : 'pages.settings.fix_mant'),
			detail: this.translateSvc.instant('pages.settings.fixMant.' + result, { count }),
			key: 'toast'
		});
	}

	public deleteData(): void {
		this.confirmationSvc.confirm({
			message: this.translateSvc.instant('pages.settings.delete_data.confirm_msg'),
			header: this.translateSvc.instant('pages.settings.delete_data.confirm_header'),
			icon: 'fas fa-exclamation-triangle text-red-500 text-xl',
			acceptButtonStyleClass: 'btn-danger !py-2 !px-4 !text-xs',
			rejectButtonStyleClass: 'btn-secondary !py-2 !px-4 !text-xs',
			acceptLabel: this.translateSvc.instant('confirm.default_yes'),
			rejectLabel: this.translateSvc.instant('confirm.default_no'),
			key: 'confirmDialog',
			accept: () => {
				this.dataSvc.clearAllData();
				setTimeout(() => {
					this.router.navigate([CONSTANTS.routes.welcome]);
				}, 500);
			}
		});
	}
}
