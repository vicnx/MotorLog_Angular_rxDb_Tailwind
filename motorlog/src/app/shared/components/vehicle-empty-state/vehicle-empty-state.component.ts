import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AddVehicleButtonComponent } from '@shared/components/add-vehicle-button/add-vehicle-button.component';

@Component({
	selector: 'app-vehicle-empty-state',
	standalone: true,
	imports: [TranslateModule, AddVehicleButtonComponent],
	templateUrl: './vehicle-empty-state.component.html'
})
export class VehicleEmptyStateComponent {}
