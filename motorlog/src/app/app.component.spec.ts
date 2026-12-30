import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LanguageService } from '@shared/services/language.service';
import { UserService } from '@shared/services/user.service';
import { VehiclesService } from '@shared/services/vehicles.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
	const user = {
		checkUserExistsDb: jasmine.createSpy('checkUserExistsDb'),
		isUserLogged: signal(false),
		displayWelcomeDialogInfo: signal(false),
		user: signal({})
	};
	const vehicles = { getSavedVehicles: jasmine.createSpy('getSavedVehicles') };

	beforeEach(() => {
		user.checkUserExistsDb.calls.reset();
		vehicles.getSavedVehicles.calls.reset();
		TestBed.configureTestingModule({
			imports: [AppComponent, TranslateModule.forRoot()],
			providers: [
				provideRouter([]),
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNoopAnimations(),
				ConfirmationService,
				MessageService
			]
		});
		TestBed.overrideProvider(LanguageService, { useValue: {} });
		TestBed.overrideProvider(UserService, { useValue: user });
		TestBed.overrideProvider(VehiclesService, { useValue: vehicles });
	});

	it('loads the saved profile and vehicles on startup', () => {
		const fixture = TestBed.createComponent(AppComponent);
		fixture.detectChanges();
		expect(user.checkUserExistsDb).toHaveBeenCalledTimes(1);
		expect(vehicles.getSavedVehicles).toHaveBeenCalledTimes(1);
	});

	it('keeps the navigation hidden before login', () => {
		const fixture = TestBed.createComponent(AppComponent);
		fixture.detectChanges();
		const root: HTMLElement = fixture.nativeElement;
		expect(root.querySelector('router-outlet')).not.toBeNull();
		expect(root.querySelector('app-bottom-nav')).toBeNull();
		expect(root.querySelector('app-navbar')).toBeNull();
	});
});
