import { mockDatabase, type QueryOptions, type QueryResult } from '$lib/data/mock-database';
import type { TableEntity, TableName } from '$lib/types';

export class BaseService<T extends TableName> {
	constructor(
		private readonly tableName: T,
		private readonly searchFields: Array<keyof TableEntity<T>> = []
	) {}

	list(options: QueryOptions<TableEntity<T>> = {}): QueryResult<TableEntity<T>> {
		return mockDatabase.getAll(this.tableName, {
			...options,
			searchFields: options.searchFields ?? this.searchFields
		});
	}

	all(): TableEntity<T>[] {
		return [...mockDatabase.getTable(this.tableName)] as TableEntity<T>[];
	}

	getById(id: string) {
		return mockDatabase.getById(this.tableName, id);
	}

	create(payload: Omit<TableEntity<T>, 'id'> & Partial<Pick<TableEntity<T>, 'id'>>) {
		return mockDatabase.create(this.tableName, payload);
	}

	update(id: string, payload: Partial<TableEntity<T>>) {
		return mockDatabase.update(this.tableName, id, payload);
	}

	delete(id: string) {
		return mockDatabase.delete(this.tableName, id);
	}
	}

export type { QueryOptions, QueryResult } from '$lib/data/mock-database';