function computeDateRange(label: string) {
	const today = new Date();
	const to = today.toISOString().slice(0, 10);
	if (label === 'Últimos 7 días') {
		const from = new Date(today);
		from.setDate(today.getDate() - 6);
		return { label, from: from.toISOString().slice(0, 10), to };
	}
	if (label === 'Últimos 14 días') {
		const from = new Date(today);
		from.setDate(today.getDate() - 13);
		return { label, from: from.toISOString().slice(0, 10), to };
	}
	if (label === 'Este mes') {
		const from = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
		return { label, from, to };
	}
	if (label === 'Últimos 30 días') {
		const from = new Date(today);
		from.setDate(today.getDate() - 29);
		return { label, from: from.toISOString().slice(0, 10), to };
	}
	return { label, from: to, to };
}

export const DATE_RANGE_OPTIONS = ['Últimos 7 días', 'Últimos 14 días', 'Este mes', 'Últimos 30 días'];

class FiltersStore {
	globalSearch = $state('');
	dateRange = $state(computeDateRange('Últimos 7 días'));

	setGlobalSearch(value: string) {
		this.globalSearch = value;
	}

	setDateRange(label: string) {
		this.dateRange = computeDateRange(label);
	}
}

export const filtersStore = new FiltersStore();