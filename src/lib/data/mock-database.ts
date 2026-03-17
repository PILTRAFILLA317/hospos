import { seedData } from '$lib/data/seed';
import type { DatabaseTables, TableEntity, TableName } from '$lib/types';

export interface QueryOptions<T> {
	search?: string;
	searchFields?: Array<keyof T>;
	filters?: Partial<Record<keyof T, unknown>>;
	sortBy?: keyof T;
	sortDirection?: 'asc' | 'desc';
	page?: number;
	pageSize?: number;
}

export interface QueryResult<T> {
	data: T[];
	total: number;
	page: number;
	pageSize: number;
	pageCount: number;
}

const cloneSeed = () => structuredClone(seedData) as DatabaseTables;

class MockDatabase {
	private tables: DatabaseTables = cloneSeed();
	private counters = new Map<string, number>();

	constructor() {
		for (const [tableName, rows] of Object.entries(this.tables)) {
			this.counters.set(tableName, rows.length + 1);
		}
	}

	reset() {
		this.tables = cloneSeed();
		this.counters.clear();
		for (const [tableName, rows] of Object.entries(this.tables)) {
			this.counters.set(tableName, rows.length + 1);
		}
	}

	getTable<T extends TableName>(tableName: T): DatabaseTables[T] {
		return this.tables[tableName];
	}

	getAll<T extends TableName>(tableName: T, options: QueryOptions<TableEntity<T>> = {}): QueryResult<TableEntity<T>> {
		let rows = [...this.tables[tableName]] as TableEntity<T>[];

		if (options.search && options.searchFields?.length) {
			const query = options.search.toLowerCase();
			rows = rows.filter((row) =>
				options.searchFields?.some((field) => String(row[field] ?? '').toLowerCase().includes(query))
			);
		}

		if (options.filters) {
			rows = rows.filter((row) =>
				Object.entries(options.filters ?? {}).every(([field, value]) => {
					if (value === undefined || value === null || value === '') {
						return true;
					}
					const current = row[field as keyof TableEntity<T>];
					if (Array.isArray(current)) {
						return current.includes(value as never);
					}
					return current === value;
				})
			);
		}

		if (options.sortBy) {
			const direction = options.sortDirection === 'desc' ? -1 : 1;
			rows.sort((left, right) => {
				const a = left[options.sortBy as keyof TableEntity<T>];
				const b = right[options.sortBy as keyof TableEntity<T>];
				if (typeof a === 'number' && typeof b === 'number') {
					return (a - b) * direction;
				}
				return String(a ?? '').localeCompare(String(b ?? ''), 'es') * direction;
			});
		}

		const total = rows.length;
		const page = Math.max(1, options.page ?? 1);
		const pageSize = Math.max(1, (options.pageSize ?? total) || 1);
		const start = (page - 1) * pageSize;
		const data = rows.slice(start, start + pageSize);

		return {
			data,
			total,
			page,
			pageSize,
			pageCount: Math.max(1, Math.ceil(total / pageSize))
		};
	}

	getById<T extends TableName>(tableName: T, id: string): TableEntity<T> | undefined {
		return this.tables[tableName].find((item) => item.id === id) as TableEntity<T> | undefined;
	}

	create<T extends TableName>(tableName: T, payload: Omit<TableEntity<T>, 'id'> & Partial<Pick<TableEntity<T>, 'id'>>): TableEntity<T> {
		const next = this.counters.get(tableName) ?? this.tables[tableName].length + 1;
		this.counters.set(tableName, next + 1);
		const entity = {
			...payload,
			id: payload.id ?? `${String(tableName).replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}-${String(next).padStart(4, '0')}`
		} as TableEntity<T>;
		this.tables[tableName] = [entity, ...this.tables[tableName]] as DatabaseTables[T];
		return entity;
	}

	update<T extends TableName>(tableName: T, id: string, payload: Partial<TableEntity<T>>): TableEntity<T> | undefined {
		const rows = this.tables[tableName] as TableEntity<T>[];
		const index = rows.findIndex((row) => row.id === id);
		if (index === -1) {
			return undefined;
		}
		const updated = { ...rows[index], ...payload, id } as TableEntity<T>;
		rows[index] = updated;
		this.tables[tableName] = [...rows] as DatabaseTables[T];
		return updated;
	}

	delete<T extends TableName>(tableName: T, id: string): boolean {
		const currentLength = this.tables[tableName].length;
		this.tables[tableName] = this.tables[tableName].filter((row) => row.id !== id) as DatabaseTables[T];
		return this.tables[tableName].length < currentLength;
	}
}

export const mockDatabase = new MockDatabase();