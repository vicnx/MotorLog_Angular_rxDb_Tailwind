import { NgClass, NgFor } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
	selector: 'app-icon-selector',
	standalone: true,
	imports: [NgClass, NgFor],
	host: { class: 'block' },
	templateUrl: './icon-selector.component.html'
})
export class IconSelectorComponent {
	@Input({ required: true }) control!: FormControl<string>;
	@Input({ required: true }) label!: string;
	@Input() options: readonly string[] = [];
	@Input() color = '#48d0b0';
	@Input() readonly = false;

	protected selectIcon(icon: string): void {
		this.control.setValue(icon);
		this.control.markAsDirty();
		this.control.markAsTouched();
	}
}
