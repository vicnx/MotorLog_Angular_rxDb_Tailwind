import { DatePipe } from '@angular/common';
import { Component, ElementRef, afterNextRender, computed, inject, input, viewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { MotorLogBackup } from '@shared/models/backup.model';
import { DriveCopy } from '@shared/models/drive.model';
import { GDriveService } from '@shared/services/gdrive.service';

@Component({
	selector: 'app-drive-preview',
	standalone: true,
	imports: [DatePipe, TranslateModule],
	templateUrl: './drive-preview.component.html',
	host: { class: 'block space-y-3' }
})
export class DrivePreviewComponent {
	readonly drive = inject(GDriveService);
	readonly selected = input.required<{ copy: DriveCopy; data: MotorLogBackup }>();
	readonly total = computed(() => this.selected().data.vehicles.reduce((sum, vehicle) =>
		sum + (vehicle.mantenimientos?.length ?? 0), 0));
	private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

	constructor() {
		afterNextRender(() => this.heading().nativeElement.focus());
	}
}
