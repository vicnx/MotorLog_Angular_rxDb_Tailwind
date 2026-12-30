import { NgClass, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { COPY_LIMIT } from '@shared/services/drive-files.service';
import { GDriveService } from '@shared/services/gdrive.service';

@Component({
	selector: 'app-drive-history',
	standalone: true,
	imports: [NgClass, DatePipe, TranslateModule],
	templateUrl: './drive-history.component.html',
	host: { class: 'block space-y-3' }
})
export class DriveHistoryComponent {
	readonly restoreOnly = input(false);
	readonly drive = inject(GDriveService);
	readonly limit = COPY_LIMIT;
}
