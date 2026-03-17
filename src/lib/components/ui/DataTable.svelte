<script lang="ts">
	import Button from './Button.svelte';
	import Badge from './Badge.svelte';
	import { getStatusTone, translateLabel } from '$lib/utils/helpers';

	type Column = {
		key: string;
		label: string;
		align?: 'left' | 'right';
		format?: (value: unknown, row: Record<string, unknown>) => string;
		status?: boolean;
	};

	let {
		rows = [],
		columns = [],
		emptyMessage = 'No hay datos disponibles.',
		searchPlaceholder = 'Buscar...',
		pageSize = 10,
		detailBaseHref = ''
	} = $props<{
		rows?: Array<Record<string, unknown>>;
		columns?: Column[];
		emptyMessage?: string;
		searchPlaceholder?: string;
		pageSize?: number;
		detailBaseHref?: string;
	}>();

	let search = $state('');
	let page = $state(1);
	let sortKey = $state('');
	let sortDirection = $state<'asc' | 'desc'>('asc');

	$effect(() => {
		if (!sortKey && columns[0]) {
			sortKey = columns[0].key;
		}
	});

	const filteredRows = $derived(
		rows
			.filter((row: Record<string, unknown>) =>
				!search ||
				Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(search.toLowerCase()))
			)
			.sort((left: Record<string, unknown>, right: Record<string, unknown>) => {
				if (!sortKey) return 0;
				const leftValue = left[sortKey];
				const rightValue = right[sortKey];
				const result = typeof leftValue === 'number' && typeof rightValue === 'number'
					? leftValue - rightValue
					: String(leftValue ?? '').localeCompare(String(rightValue ?? ''), 'es');
				return sortDirection === 'asc' ? result : result * -1;
			})
	);

	const pageCount = $derived(Math.max(1, Math.ceil(filteredRows.length / pageSize)));
	const pagedRows = $derived(filteredRows.slice((page - 1) * pageSize, page * pageSize));

	function toggleSort(key: string) {
		if (sortKey === key) {
			sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
			return;
		}
		sortKey = key;
		sortDirection = 'asc';
	}
</script>

<div class="surface-card overflow-hidden">
	<div class="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between">
		<input bind:value={search} class="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none md:max-w-xs" placeholder={searchPlaceholder} />
		<p class="text-sm text-slate-500">{filteredRows.length} registros</p>
	</div>
	<div class="overflow-x-auto">
		<table class="min-w-full text-left text-sm">
			<thead class="bg-slate-50 text-slate-500">
				<tr>
					{#each columns as column}
						<th class="px-4 py-3 font-semibold">
							<button class="inline-flex items-center gap-1" onclick={() => toggleSort(column.key)}>{column.label}</button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#if pagedRows.length === 0}
					<tr>
						<td class="px-4 py-10 text-center text-slate-500" colspan={columns.length}>{emptyMessage}</td>
					</tr>
				{:else}
					{#each pagedRows as row}
						<tr class="border-t border-slate-100 hover:bg-slate-50/70 {detailBaseHref ? 'cursor-pointer' : ''}" onclick={detailBaseHref ? () => { window.location.href = `${detailBaseHref}/${row.id}` } : undefined}>
							{#each columns as column}
								<td class={`px-4 py-3 ${column.align === 'right' ? 'text-right' : ''}`}>
									{#if column.status}
										<Badge tone={getStatusTone(String(row[column.key] ?? ''))}>{translateLabel(String(row[column.key] ?? ''))}</Badge>
									{:else}
										{column.format ? column.format(row[column.key], row) : String(row[column.key] ?? '-')}
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>
	<div class="flex items-center justify-between border-t border-slate-200 px-4 py-4">
		<p class="text-sm text-slate-500">Página {page} de {pageCount}</p>
		<div class="flex gap-2">
			<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => (page -= 1)}>Anterior</Button>
			<Button variant="secondary" size="sm" disabled={page >= pageCount} onclick={() => (page += 1)}>Siguiente</Button>
		</div>
	</div>
</div>