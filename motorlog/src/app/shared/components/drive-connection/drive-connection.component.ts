import { Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GDriveService } from '@shared/services/gdrive.service';

@Component({
	selector: 'app-drive-connection',
	standalone: true,
	imports: [TranslateModule],
	templateUrl: './drive-connection.component.html',
	host: { class: 'block' }
})
export class DriveConnectionComponent {
	readonly drive = inject(GDriveService);
	readonly auth = this.drive.auth;
}
