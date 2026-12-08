import { NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ColorPickerModule } from 'primeng/colorpicker';

@Component({
	selector: 'app-color-selector',
	standalone: true,
	imports: [NgIf, ReactiveFormsModule, ColorPickerModule],
	host: { class: 'block' },
	templateUrl: './color-selector.component.html'
})
export class ColorSelectorComponent {
	@Input({ required: true }) control!: FormControl<string>;
	@Input({ required: true }) label!: string;
	@Input() readonly = false;
	protected isOpen = false;
}
