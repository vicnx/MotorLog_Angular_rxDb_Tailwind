import { AppUpdateComponent } from '@shared/components/app-update/app-update.component';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@shared/services/language.service';
import { BackupDialogMsgComponent } from '@shared/components/backup-dialog-msg/backup-dialog-msg.component';
import { BottomNavComponent } from '@shared/components/bottom-nav/bottom-nav.component';
import { DevBadgeComponent } from '@shared/components/dev-badge/dev-badge.component';
import { NavbarComponent } from '@shared/components/navbar/navbar.component';
import { ScrollTopComponent } from '@shared/components/scroll-top/scroll-top.component';
import { ThemeToggleComponent } from '@shared/components/theme-toggle/theme-toggle.component';
import { WelcomeDialogInfoComponent } from '@shared/components/welcome-dialog-info/welcome-dialog-info.component';
import { DataExportImportService } from '@shared/services/dataExportImport.service';
import { DBService } from '@shared/services/db.service';
import { ThemeService } from '@shared/services/theme.service';
import { UserService } from '@shared/services/user.service';
import { VehiclesService } from '@shared/services/vehicles.service';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { DevModeService } from '@shared/services/dev-mode.service';
import { VehiclesApiService } from './api/vehicles_api.service';

@Component({
	selector: 'app-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
	standalone: true,
	imports: [
		AppUpdateComponent,
		RouterOutlet,
		CommonModule,
		NgxSpinnerModule,
		NavbarComponent,
		TranslateModule,
		ThemeToggleComponent,
		ToastModule,
		ConfirmDialogModule,
		WelcomeDialogInfoComponent,
		ScrollTopComponent,
		BackupDialogMsgComponent,
		BottomNavComponent,
		DevBadgeComponent
	],
	providers: [
		ThemeService,
		UserService,
		DBService,
		VehiclesService,
		VehiclesApiService,
		DataExportImportService,
		DevModeService
	]
})
export class AppComponent implements OnInit {
	title = 'motorlog';

	// Services
	vehiclesApiSvc = inject(VehiclesApiService);
	userSvc = inject(UserService);
	vehiclesSvc = inject(VehiclesService);

	constructor() {
		registerLocaleData(localeEs, 'es-ES');
		inject(LanguageService);
		this.vehiclesSvc.getSavedVehicles();
	}

	public ngOnInit(): void {
		this.userSvc.checkUserExistsDb();
	}
}
