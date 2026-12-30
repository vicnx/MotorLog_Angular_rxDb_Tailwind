import { Component, inject, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GDriveService } from '@shared/services/gdrive.service';
import { DriveHistoryComponent } from '@shared/components/drive-history/drive-history.component';
import { DrivePreviewComponent } from '@shared/components/drive-preview/drive-preview.component';
import { DriveConnectionComponent } from '@shared/components/drive-connection/drive-connection.component';

@Component({
	selector: 'app-gdrive-card',
	standalone: true,
	imports: [TranslateModule, DriveConnectionComponent, DriveHistoryComponent, DrivePreviewComponent],
	templateUrl: './gdrive-card.component.html',
	host: { class: 'block w-full' }
})
export class GDriveCardComponent {
	readonly restoreOnly = input(false);
	readonly drive = inject(GDriveService);
}
