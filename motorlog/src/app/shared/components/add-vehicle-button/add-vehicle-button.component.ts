import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CONSTANTS } from '@shared/app-constants';

@Component({
	selector: 'app-add-vehicle-button',
	standalone: true,
	imports: [RouterLink, TranslateModule],
	templateUrl: './add-vehicle-button.component.html'
})
export class AddVehicleButtonComponent {
	readonly first = input(false);
	readonly route = CONSTANTS.routes.addVehicle;
}
