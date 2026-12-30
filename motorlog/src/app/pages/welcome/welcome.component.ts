import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, effect } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';
import { BaseComponent } from '@shared/base.component';
import { WelcomeDialogInfoComponent } from '@shared/components/welcome-dialog-info/welcome-dialog-info.component';
import { GDriveCardComponent } from '@shared/components/gdrive-card/gdrive-card.component';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';

import { DevModeDialogComponent } from '@shared/components/dev-mode-dialog/dev-mode-dialog.component';

@Component({
	selector: 'welcome-page',
	standalone: true,
	imports: [
		GDriveCardComponent,
		CommonModule,
		TranslateModule,
		ReactiveFormsModule,
		InputTextModule,
		ButtonModule,
		ToastModule,
		WelcomeDialogInfoComponent,
		DevModeDialogComponent
	],
	templateUrl: './welcome.component.html',
	styleUrls: ['./welcome.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class WelcomeComponent extends BaseComponent implements OnInit {
	public welcomeImg: string = 'assets/images/welcome.svg';
	public loginForm: FormGroup;
	showDevDialog: boolean = false;
	logoTapCount: number = 0;

	constructor() {
		super();
		this.loginForm = new FormGroup({
			userName: new FormControl('', [Validators.required, Validators.maxLength(Number(CONSTANTS.form.inputText))])
		});
		effect(() => {
			if (this.userSvc.userExistOnBd()) {
				this.userSvc.checkUserExistsDb();
			}
			if (this.userSvc.isUserLogged()) {
				this.routerSvc.navigate([this.const.routes.home]);
			}
		});
	}

	ngOnInit(): void {}

	public onLogoTap(): void {
		this.logoTapCount++;
		if (this.logoTapCount >= 5) {
			this.logoTapCount = 0;
			this.showDevDialog = true;
		}
	}

	public onDevModeActivated(): void {
		this.routerSvc.navigate([this.const.routes.home]);
	}

	public checkErrors(): void {
		if (this.userSvc.userExistOnBd() && !this.userSvc.isUserLogged()) {
			this.userSvc.setLogginUser(true);
			this.spinnerSvc.hide();
			this.userSvc.displayWelcomeDialogInfo.set(true);
			return;
		}
		this.spinnerSvc.show();
		if (this.loginForm.invalid) {
			this.showErrorMsg(this.translateSvc.instant('errors.MSGS.name'));
			this.spinnerSvc.hide();
			return;
		}
		this.registerUser();
	}

	public goToPrivacyPolicy(): void {
		window.open('privacy-policy.html', '_blank');
	}

	public goToTermsOfService(): void {
		window.open('terms-of-service.html', '_blank');
	}

	private registerUser(): void {
		if (!this.userSvc.userExistOnBd()) {
			this.userSvc.setUser(this.loginForm.get('userName')?.value);
			this.userSvc.displayWelcomeDialogInfo.set(true);
			this.spinnerSvc.hide();
		}
	}
}
