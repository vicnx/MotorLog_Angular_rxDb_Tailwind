import { MaintenanceFiltersComponent } from './maintenance-filters.component';

describe('MaintenanceFiltersComponent', () => {
	it('keeps the applied range when a draft is invalid and clears both dates on reset', () => {
		const filters = new MaintenanceFiltersComponent();
		const emit = spyOn(filters.onFiltersApplied, 'emit');
		const day = new Date(2026, 0, 15);
		filters.startDate = day;
		filters.endDate = day;
		filters.applyFilters();
		expect(emit).toHaveBeenCalledWith({ startDate: day, endDate: day });
		expect(filters.hasActiveFilters).toBeTrue();

		filters.toggleFilters();
		filters.endDate = new Date(2026, 0, 14);
		filters.applyFilters();
		expect(filters.invalidRange).toBeTrue();
		expect(emit).toHaveBeenCalledTimes(1);
		filters.toggleFilters();
		expect(filters.endDate).toEqual(day);

		filters.resetFilters();
		expect(emit).toHaveBeenCalledWith({ startDate: null, endDate: null });
		expect(filters.hasActiveFilters).toBeFalse();
	});
});
