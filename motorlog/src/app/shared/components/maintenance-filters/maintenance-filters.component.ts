import { animate, state, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';

export interface FilterDates {
	startDate: Date | null;
	endDate: Date | null;
}

@Component({
	selector: 'app-maintenance-filters',
	standalone: true,
	imports: [CommonModule, FormsModule, TranslateModule, ButtonModule, CalendarModule],
	templateUrl: './maintenance-filters.component.html',
	animations: [
		trigger('fadeInOut', [
			state(
				'void',
				style({
					opacity: 0,
					transform: 'scale(0.95)',
					height: 0,
					overflow: 'hidden'
				})
			),
			state(
				'*',
				style({
					opacity: 1,
					transform: 'scale(1)',
					height: '*'
				})
			),
			transition('void => *', [animate('300ms ease-out')]),
			transition('* => void', [animate('300ms ease-in')])
		])
	]
})
export class MaintenanceFiltersComponent {
	@Output() onFiltersApplied = new EventEmitter<FilterDates>();

	startDate: Date | null = null;
	endDate: Date | null = null;
	filtersVisible = false;
	private applied: FilterDates = { startDate: null, endDate: null };

	get invalidRange(): boolean {
		return !!this.startDate && !!this.endDate && this.startDate > this.endDate;
	}

	public get hasActiveFilters(): boolean {
		return !!(this.applied.startDate || this.applied.endDate);
	}

	public toggleFilters(): void {
		this.filtersVisible = !this.filtersVisible;
		this.startDate = this.applied.startDate;
		this.endDate = this.applied.endDate;
	}

	public applyFilters(): void {
		if (this.invalidRange) return;
		this.applied = { startDate: this.startDate, endDate: this.endDate };
		this.filtersVisible = false;
		this.onFiltersApplied.emit(this.applied);
	}

	public resetFilters(): void {
		this.startDate = null;
		this.endDate = null;
		this.applyFilters();
	}
}
