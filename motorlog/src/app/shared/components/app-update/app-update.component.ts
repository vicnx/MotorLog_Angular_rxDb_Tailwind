import { NgClass } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';
import { AppUpdateService } from '@shared/services/app-update.service';
import { GDriveService } from '@shared/services/gdrive.service';

@Component({
	selector: 'app-update',
	standalone: true,
	imports: [NgClass, TranslateModule],
	templateUrl: './app-update.component.html',
	host: { class: 'block' }
})
export class AppUpdateComponent {
	readonly settings = input(false);
	readonly updates = inject(AppUpdateService);
	readonly drive = inject(GDriveService);
	readonly version = CONSTANTS.appVersion;

	apply(): void {
		if (this.updates.ready() && !this.drive.isSyncing()) location.reload();
	}
}
