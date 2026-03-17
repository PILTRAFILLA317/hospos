<script lang="ts">
	import { toast } from 'svelte-sonner';

	import BarChart from '$lib/components/charts/BarChart.svelte';
	import DoughnutChart from '$lib/components/charts/DoughnutChart.svelte';
	import LineChart from '$lib/components/charts/LineChart.svelte';
	import PageHeader from '$lib/components/layout/PageHeader.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import DataTable from '$lib/components/ui/DataTable.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import StatCard from '$lib/components/ui/StatCard.svelte';
	import { formatCurrency, formatDate, formatPercent } from '$lib/utils/formatters';
	import { getStatusTone, translateLabel } from '$lib/utils/helpers';
	import { calculateMenuEngineering, generatePurchaseSuggestions, generateReviewResponse, predictNoShowProbability, suggestDynamicPricing, generateCopilotResponse } from '$lib/utils/ai-mock';
	import { filtersStore } from '$lib/stores/filters.svelte';

	let { data, form } = $props<{ data: any; form?: any }>();

	let modalOpen = $state(false);
	let deleteConfirmOpen = $state(false);
	let deleteId = $state('');
	let copilotInput = $state('');
	let copilotMessages = $state<Array<{role: string; text: string; time: string}>>([]);
	let copilotTyping = $state(false);

	// Website module state
	let menuFormDate = $state(new Date().toISOString().slice(0, 10));
	let menuFormIsWeekend = $state(false);
	let menuFormStarters = $state('');
	let menuFormMains = $state('');
	let menuFormDesserts = $state('');
	let menuFormIncludes = $state('bebida, pan y café');
	let menuFormNotes = $state('');
	let menuFormId = $state('');
	let selectedCategoryId = $state('');
	let cartaNewCategoryName = $state('');
	let cartaNewItemName = $state('');
	let cartaNewItemDescription = $state('');
	let cartaNewItemPrice = $state(0);
	let editingItemId = $state('');
	let editingItemName = $state('');
	let editingItemDescription = $state('');
	let editingItemPrice = $state(0);
	let inventorySearch = $state('');
	let reservationDateFilter = $state('');
	let staffDeptFilter = $state('all');
	let reputationFilter = $state('all');
	let crmSegmentFilter = $state('all');

	function loadMenuIntoForm(menu: any) {
		menuFormId = menu.id;
		menuFormDate = menu.menu_date;
		menuFormIsWeekend = menu.is_weekend;
		menuFormStarters = (menu.starters ?? []).join('\n');
		menuFormMains = (menu.mains ?? []).join('\n');
		menuFormDesserts = (menu.desserts ?? []).join('\n');
		menuFormIncludes = menu.includes ?? '';
		menuFormNotes = menu.notes ?? '';
	}

	function resetMenuForm() {
		menuFormId = '';
		menuFormDate = new Date().toISOString().slice(0, 10);
		menuFormIsWeekend = false;
		menuFormStarters = '';
		menuFormMains = '';
		menuFormDesserts = '';
		menuFormIncludes = 'bebida, pan y café';
		menuFormNotes = '';
	}

	function startEditItem(item: any) {
		editingItemId = item.id;
		editingItemName = item.name;
		editingItemDescription = item.description ?? '';
		editingItemPrice = item.price;
	}

	function cancelEditItem() {
		editingItemId = '';
	}

	const menuPrice = $derived.by(() => {
		if (data.module !== 'website') return 0;
		const cfg = data.extra?.config;
		return menuFormIsWeekend ? (cfg?.weekend_price ?? 22) : (cfg?.menu_price ?? 16.5);
	});

	$effect(() => {
		if (form?.success) {
			toast.success(form.message);
			modalOpen = false;
			deleteConfirmOpen = false;
		}
	});

	function confirmDelete(id: string) {
		deleteId = id;
		deleteConfirmOpen = true;
	}

	function now() {
		return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
	}

	function sendCopilot(prefill?: string) {
		const text = (prefill ?? copilotInput).trim();
		if (!text) return;
		copilotInput = '';
		copilotMessages = [...copilotMessages, { role: 'user', text, time: now() }];
		copilotTyping = true;
		setTimeout(() => {
			const response = generateCopilotResponse(text);
			copilotMessages = [...copilotMessages, { role: 'assistant', text: response, time: now() }];
			copilotTyping = false;
		}, 800 + Math.random() * 600);
	}

	const summaryMetrics = $derived.by(() => {
		if (data.module === 'inventory' && !data.subview) return [
			{ label: 'Productos activos', value: String(data.rows.length) },
			{ label: 'Stock total', value: String(data.rows.reduce((s: number, r: any) => s + Number(r.current_stock ?? 0), 0)) },
			{ label: 'Valor inventario', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.current_stock ?? 0) * Number(r.cost_price ?? 0), 0)) },
			{ label: 'Bajo stock', value: String(data.rows.filter((r: any) => r.current_stock <= r.min_stock).length) }
		];
		if (data.module === 'inventory' && data.subview === 'alerts') return [
			{ label: 'Alertas activas', value: String(data.rows.length) },
			{ label: 'Crítico (<50%)', value: String(data.rows.filter((r: any) => r.current_stock < r.min_stock * 0.5).length) }
		];
		if (data.module === 'suppliers') return [
			{ label: 'Proveedores', value: String(data.rows.length) },
			{ label: 'Rating medio', value: (data.rows.reduce((s: number, r: any) => s + Number(r.rating ?? 0), 0) / Math.max(data.rows.length, 1)).toFixed(1) },
			{ label: 'Activos', value: String(data.rows.filter((r: any) => r.is_active !== false).length) }
		];
		if (data.module === 'purchasing') return [
			{ label: 'Pedidos', value: String(data.rows.length) },
			{ label: 'Borrador', value: String(data.rows.filter((r: any) => r.status === 'draft').length) },
			{ label: 'Enviados', value: String(data.rows.filter((r: any) => r.status === 'sent').length) },
			{ label: 'Importe total', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.total_amount ?? 0), 0)) }
		];
		if (data.module === 'recipes' && !data.subview) return [
			{ label: 'Recetas', value: String(data.rows.length) },
			{ label: 'PVP medio', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.selling_price ?? 0), 0) / Math.max(data.rows.length, 1)) },
			{ label: 'Activas', value: String(data.rows.filter((r: any) => r.is_active !== false).length) }
		];
		if (data.module === 'waste') return [
			{ label: 'Registros de merma', value: String(data.rows.length) },
			{ label: 'Coste total', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.cost ?? 0), 0)) },
			{ label: 'Tipos distintos', value: String(new Set(data.rows.map((r: any) => r.waste_type)).size) }
		];
		if (data.module === 'invoicing' && !data.subview) return [
			{ label: 'Facturas emitidas', value: String(data.rows.length) },
			{ label: 'Facturación total', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.total ?? 0), 0)) },
			{ label: 'Cobradas', value: String(data.rows.filter((r: any) => r.status === 'paid').length) },
			{ label: 'Pendientes', value: String(data.rows.filter((r: any) => r.status === 'sent' || r.status === 'overdue').length) }
		];
		if (data.module === 'invoicing' && data.subview === 'received') return [
			{ label: 'Facturas recibidas', value: String(data.rows.length) },
			{ label: 'Total', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.total ?? 0), 0)) },
			{ label: 'Pagadas', value: String(data.rows.filter((r: any) => r.status === 'paid').length) }
		];
		if (data.module === 'treasury') return [
			{ label: 'Movimientos', value: String(data.rows.length) },
			{ label: 'Ingresos', value: formatCurrency(data.rows.filter((r: any) => r.type === 'income').reduce((s: number, r: any) => s + Number(r.amount ?? 0), 0)) },
			{ label: 'Gastos', value: formatCurrency(data.rows.filter((r: any) => r.type === 'expense').reduce((s: number, r: any) => s + Number(r.amount ?? 0), 0)) }
		];
		if (data.module === 'staff' && !data.subview) return [
			{ label: 'Empleados', value: String(data.rows.length) },
			{ label: 'Activos', value: String(data.rows.filter((r: any) => r.is_active).length) },
			{ label: 'Cocina', value: String(data.rows.filter((r: any) => r.department === 'kitchen').length) },
			{ label: 'Sala', value: String(data.rows.filter((r: any) => r.department === 'service').length) }
		];
		if (data.module === 'reservations' && !data.subview) return [
			{ label: 'Reservas', value: String(data.rows.length) },
			{ label: 'Confirmadas', value: String(data.rows.filter((r: any) => r.status === 'confirmed').length) },
			{ label: 'Pendientes', value: String(data.rows.filter((r: any) => r.status === 'pending').length) },
			{ label: 'No show', value: String(data.rows.filter((r: any) => r.status === 'no_show').length) }
		];
		if (data.module === 'crm' && !data.subview) return [
			{ label: 'Clientes', value: String(data.rows.length) },
			{ label: 'VIP', value: String(data.rows.filter((r: any) => r.segment === 'vip').length) },
			{ label: 'Gasto medio', value: formatCurrency(data.rows.reduce((s: number, r: any) => s + Number(r.average_ticket ?? 0), 0) / Math.max(data.rows.length, 1)) },
			{ label: 'Fidelización total', value: String(data.rows.reduce((s: number, r: any) => s + Number(r.loyalty_points ?? 0), 0)) + ' pts' }
		];
		if (data.module === 'reputation') return [
			{ label: 'Reseñas', value: String(data.rows.length) },
			{ label: 'Rating medio', value: (data.rows.reduce((s: number, r: any) => s + Number(r.rating ?? 0), 0) / Math.max(data.rows.length, 1)).toFixed(1) },
			{ label: 'Positivas', value: String(data.rows.filter((r: any) => r.sentiment === 'positive').length) },
			{ label: 'Negativas', value: String(data.rows.filter((r: any) => r.sentiment === 'negative').length) }
		];
		if (data.module === 'events') return [
			{ label: 'Eventos', value: String(data.rows.length) },
			{ label: 'Confirmados', value: String(data.rows.filter((r: any) => r.status === 'confirmed').length) },
			{ label: 'En consulta', value: String(data.rows.filter((r: any) => r.status === 'inquiry').length) },
			{ label: 'Completados', value: String(data.rows.filter((r: any) => r.status === 'completed').length) }
		];
		if (data.module === 'maintenance') return [
			{ label: 'Equipos', value: String(data.rows.length) },
			{ label: 'Operativos', value: String(data.rows.filter((r: any) => r.status === 'operational').length) },
			{ label: 'En mantenimiento', value: String(data.rows.filter((r: any) => r.status === 'needs_maintenance').length) },
			{ label: 'Averiados', value: String(data.rows.filter((r: any) => r.status === 'broken').length) }
		];
		return [{ label: 'Registros', value: String(data.rows.length) }];
	});

	const filteredInventoryRows = $derived.by(() => {
		if (data.module !== 'inventory' || data.subview) return data.rows;
		const q = inventorySearch.toLowerCase();
		return q ? data.rows.filter((r: any) => r.name?.toLowerCase().includes(q) || r.sku?.toLowerCase().includes(q)) : data.rows;
	});

	const reservationGroups = $derived.by(() => {
		if (data.module !== 'reservations' || data.subview) return [] as [string, any[]][];
		return Object.entries(
			data.rows
				.filter((r: any) => !reservationDateFilter || r.date === reservationDateFilter)
				.reduce((acc: Record<string, any[]>, r: any) => { (acc[r.date] ??= []).push(r); return acc; }, {})
		).sort(([a], [b]) => b.localeCompare(a)).slice(0, 10) as [string, any[]][];
	});

	const chartData = $derived.by(() => {
		if (data.module === 'analytics' || data.module === 'costs') {
			const filtered = data.rows.filter((r: any) => r.date >= filtersStore.dateRange.from && r.date <= filtersStore.dateRange.to);
			return {
				line: { labels: filtered.map((r: any) => formatDate(r.date, 'dd/MM')), values: filtered.map((r: any) => Number(r.total_revenue ?? 0)) },
				bar: { labels: filtered.map((r: any) => formatDate(r.date, 'dd/MM')), values: filtered.map((r: any) => Number(r.total_covers ?? 0)) }
			};
		}
		if (data.module === 'waste') {
			const wasteLabels: string[] = Array.from(new Set(data.rows.map((r: any) => String(r.waste_type ?? 'Otro'))));
			return {
				doughnut: {
					labels: wasteLabels,
					values: wasteLabels.map((l) => data.rows.filter((r: any) => String(r.waste_type) === l).length)
				}
			};
		}
		if (data.module === 'reputation') return {
			doughnut: {
				labels: ['Positivas', 'Neutrales', 'Negativas'],
				values: [
					data.rows.filter((r: any) => r.sentiment === 'positive').length,
					data.rows.filter((r: any) => r.sentiment === 'neutral').length,
					data.rows.filter((r: any) => r.sentiment === 'negative').length
				]
			}
		};
		return null;
	});
</script>

<svelte:head>
	<title>{data.title} | HospOS</title>
</svelte:head>

<div class="space-y-6">
	<PageHeader title={data.title} description={data.description} actionLabel={data.formFields.length && !data.subview ? `Nuevo registro` : undefined} onaction={data.formFields.length && !data.subview ? () => (modalOpen = true) : undefined} secondaryLabel={data.id ? 'Volver al listado' : data.subview ? `Volver a ${data.module}` : undefined} secondaryHref={data.id ? `/${data.module}` : data.subview ? `/${data.module}` : undefined} />

	<!-- Summary Metrics -->
	{#if summaryMetrics.length > 1}
		<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
			{#each summaryMetrics as metric}
				<Card class="p-4">
					<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
					<p class="mt-3 text-3xl font-bold text-slate-900">{metric.value}</p>
				</Card>
			{/each}
		</div>
	{/if}

	<!-- Charts -->
	{#if chartData?.line || chartData?.bar || chartData?.doughnut}
		<div class="grid gap-6 xl:grid-cols-12">
			{#if chartData.line}
				<Card class="xl:col-span-8">
					<div class="mb-4">
						<p class="section-title">Ingresos</p>
						<h2 class="mt-2 text-xl font-semibold text-slate-900">{filtersStore.dateRange.label}</h2>
					</div>
					<LineChart labels={chartData.line.labels} values={chartData.line.values} label="Ventas (€)" />
				</Card>
			{/if}
			{#if chartData.bar}
				<Card class="xl:col-span-4">
					<div class="mb-4">
						<p class="section-title">Covers</p>
						<h2 class="mt-2 text-xl font-semibold text-slate-900">{filtersStore.dateRange.label}</h2>
					</div>
					<BarChart labels={chartData.bar.labels} values={chartData.bar.values} label="Covers" />
				</Card>
			{/if}
			{#if chartData.doughnut}
				<Card class={chartData.line ? 'xl:col-span-12' : 'xl:col-span-5'}>
					<div class="mb-4">
						<p class="section-title">Distribución</p>
						<h2 class="mt-2 text-xl font-semibold text-slate-900">{data.module === 'waste' ? 'Tipos de merma' : data.module === 'reputation' ? 'Sentimiento' : 'Composición'}</h2>
					</div>
					<div class="mx-auto max-w-xs">
						<DoughnutChart labels={chartData.doughnut.labels} values={chartData.doughnut.values} />
					</div>
				</Card>
			{/if}
		</div>
	{/if}

	<!-- Tax summary for invoicing/taxes -->
	{#if data.module === 'invoicing' && data.subview === 'taxes' && data.extra?.taxSummary}
		<div class="grid gap-4 md:grid-cols-3">
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">IVA Repercutido</p>
				<p class="mt-3 text-3xl font-bold text-emerald-600">{formatCurrency(data.extra.taxSummary.ivaRepercutido)}</p>
				<p class="mt-2 text-sm text-slate-500">IVA cobrado en facturas emitidas</p>
			</Card>
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">IVA Soportado</p>
				<p class="mt-3 text-3xl font-bold text-rose-600">{formatCurrency(data.extra.taxSummary.ivaSoportado)}</p>
				<p class="mt-2 text-sm text-slate-500">IVA pagado en facturas recibidas</p>
			</Card>
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Saldo IVA</p>
				<p class="mt-3 text-3xl font-bold" class:text-emerald-600={data.extra.taxSummary.saldo >= 0} class:text-rose-600={data.extra.taxSummary.saldo < 0}>{formatCurrency(data.extra.taxSummary.saldo)}</p>
				<p class="mt-2 text-sm text-slate-500">{data.extra.taxSummary.saldo >= 0 ? 'A pagar a Hacienda' : 'A compensar'}</p>
			</Card>
		</div>
	{/if}

	<!-- Treasury bank accounts -->
	{#if data.module === 'treasury' && data.extra?.accounts}
		<div class="grid gap-4 md:grid-cols-3">
			{#each data.extra.accounts as account}
				<Card class="p-5">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{account.name}</p>
							<p class="mt-2 text-sm text-slate-500">{account.bank_name}</p>
						</div>
						{#if account.is_main}<Badge tone="emerald">Principal</Badge>{/if}
					</div>
					<p class="mt-3 text-3xl font-bold text-slate-900">{formatCurrency(account.current_balance)}</p>
				</Card>
			{/each}
		</div>
	{/if}

	<!-- Costs module with averages -->
	{#if data.module === 'costs' && data.extra}
		<div class="grid gap-4 md:grid-cols-3">
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Food Cost medio</p>
				<p class="mt-3 text-3xl font-bold text-amber-600">{formatPercent(data.extra.averageFoodCost)}</p>
				<p class="mt-2 text-sm text-slate-500">Objetivo: 28-32%</p>
			</Card>
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Labor Cost medio</p>
				<p class="mt-3 text-3xl font-bold text-blue-600">{formatPercent(data.extra.averageLaborCost)}</p>
				<p class="mt-2 text-sm text-slate-500">Objetivo: 28-33%</p>
			</Card>
			<Card class="p-6">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Prime Cost medio</p>
				<p class="mt-3 text-3xl font-bold text-purple-600">{formatPercent(data.extra.averageFoodCost + data.extra.averageLaborCost)}</p>
				<p class="mt-2 text-sm text-slate-500">Objetivo: &lt;65%</p>
			</Card>
		</div>
	{/if}

	<!-- Website: overview -->
	{#if data.module === 'website' && !data.subview}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-5">
				<p class="section-title">Sitio publicado</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">{data.extra?.business?.name ?? 'Mi restaurante'}</h2>
				<div class="mt-4 space-y-2 text-sm text-slate-600">
					<p><span class="font-medium text-slate-900">Dominio:</span> {data.extra?.config?.custom_domain ?? 'Sin configurar'}</p>
					<p><span class="font-medium text-slate-900">Slogan:</span> {data.extra?.config?.slogan ?? '–'}</p>
					<p><span class="font-medium text-slate-900">Precio menú:</span> {data.extra?.config?.menu_price ?? 0}€ · Fin de semana {data.extra?.config?.weekend_price ?? 0}€</p>
					<p><span class="font-medium text-slate-900">Menús publicados:</span> {data.rows.filter((r: any) => r.is_published).length} / {data.rows.length}</p>
					<p><span class="font-medium text-slate-900">Platos en carta:</span> {data.extra?.cartaItems?.length ?? 0}</p>
				</div>
				<div class="mt-5 flex flex-wrap gap-2">
					<a href="/public/site/la-braseria-de-carmen" target="_blank" class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Ver sitio web</a>
					<a href="/website/menu" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Menú del día</a>
					<a href="/website/carta" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Carta</a>
				</div>
			</Card>
			<Card class="xl:col-span-7">
				<p class="section-title">Últimos menús</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Historial de menús del día</h2>
				<div class="mt-4 space-y-2">
					{#each data.rows.slice(0, 6) as menu}
						<div class="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
							<div>
								<p class="font-medium text-slate-900">{menu.menu_date} {menu.is_weekend ? '· Fin de semana' : ''}</p>
								<p class="text-sm text-slate-500">{menu.price}€ · {menu.starters?.length ?? 0}P / {menu.mains?.length ?? 0}S / {menu.desserts?.length ?? 0}Po</p>
							</div>
							<Badge tone={menu.is_published ? 'positive' : 'neutral'}>{menu.is_published ? 'Publicado' : 'Borrador'}</Badge>
						</div>
					{/each}
				</div>
				<div class="mt-4"><a href="/website/menu" class="text-sm font-medium text-blue-600 hover:underline">Ver todos los menús →</a></div>
			</Card>
		</div>

	<!-- Website: daily menu management -->
	{:else if data.module === 'website' && data.subview === 'menu'}
		<div class="grid gap-6 xl:grid-cols-12">
			<!-- Form -->
			<Card class="xl:col-span-7">
				<p class="section-title">{menuFormId ? 'Editar menú' : 'Nuevo menú del día'}</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">{menuFormId ? 'Modificar menú existente' : 'Crear menú del día'}</h2>
				<form method="POST" action="?/website" class="mt-6 space-y-5">
					<input type="hidden" name="intent" value={menuFormId ? 'updateMenu' : 'createMenu'} />
					{#if menuFormId}<input type="hidden" name="id" value={menuFormId} />{/if}
					<input type="hidden" name="price" value={menuPrice} />
					<div class="grid gap-4 sm:grid-cols-2">
						<div>
							<label class="block text-sm font-medium text-slate-700 mb-1" for="menu_date">Fecha</label>
							<input id="menu_date" type="date" name="menu_date" bind:value={menuFormDate} class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
						</div>
						<div class="flex items-end gap-3 pb-1">
							<label class="flex items-center gap-2 cursor-pointer">
								<input type="checkbox" name="is_weekend" value="true" bind:checked={menuFormIsWeekend} class="rounded" />
								<span class="text-sm font-medium text-slate-700">Fin de semana</span>
							</label>
							<span class="ml-auto text-lg font-bold text-blue-600">{menuPrice}€</span>
						</div>
					</div>
					<div>
						<label class="block text-sm font-medium text-slate-700 mb-1" for="starters">Primeros (uno por línea)</label>
						<textarea id="starters" name="starters" bind:value={menuFormStarters} rows="3" placeholder="Ensalada de temporada&#10;Crema de verduras&#10;Croquetas caseras" class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 resize-none"></textarea>
					</div>
					<div>
						<label class="block text-sm font-medium text-slate-700 mb-1" for="mains">Segundos (uno por línea)</label>
						<textarea id="mains" name="mains" bind:value={menuFormMains} rows="3" placeholder="Entrecot a la brasa&#10;Lubina a la plancha&#10;Pasta del día" class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 resize-none"></textarea>
					</div>
					<div>
						<label class="block text-sm font-medium text-slate-700 mb-1" for="desserts">Postres (uno por línea)</label>
						<textarea id="desserts" name="desserts" bind:value={menuFormDesserts} rows="2" placeholder="Tarta de queso&#10;Fruta del tiempo" class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 resize-none"></textarea>
					</div>
					<div class="grid gap-4 sm:grid-cols-2">
						<div>
							<label class="block text-sm font-medium text-slate-700 mb-1" for="includes">Incluye</label>
							<input id="includes" type="text" name="includes" bind:value={menuFormIncludes} placeholder="bebida, pan y café" class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
						</div>
						<div>
							<label class="block text-sm font-medium text-slate-700 mb-1" for="notes">Notas</label>
							<input id="notes" type="text" name="notes" bind:value={menuFormNotes} placeholder="Opcional" class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
						</div>
					</div>
					<div class="flex gap-3 pt-2">
						<Button type="submit">{menuFormId ? 'Guardar cambios' : 'Guardar borrador'}</Button>
						{#if menuFormId}
							<button type="button" onclick={resetMenuForm} class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancelar</button>
						{/if}
					</div>
				</form>
			</Card>

			<!-- History -->
			<div class="xl:col-span-5 space-y-3">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Historial ({data.rows.length})</p>
				{#each data.rows as menu}
					<div class="rounded-2xl border border-slate-200 bg-white p-4 {menu.is_published ? 'border-l-4 border-l-green-500' : ''}">
						<div class="flex items-start justify-between gap-2">
							<div class="min-w-0">
								<p class="font-semibold text-slate-900">{menu.menu_date}{menu.is_weekend ? ' · 🌟' : ''}</p>
								<p class="text-sm text-slate-500">{menu.price}€ · {(menu.starters?.length ?? 0) + (menu.mains?.length ?? 0) + (menu.desserts?.length ?? 0)} platos</p>
								{#if menu.notes}<p class="text-xs text-slate-400 mt-1">{menu.notes}</p>{/if}
							</div>
							<Badge tone={menu.is_published ? 'positive' : 'neutral'}>{menu.is_published ? 'Publicado' : 'Borrador'}</Badge>
						</div>
						<div class="mt-3 flex flex-wrap gap-2">
							<button type="button" onclick={() => loadMenuIntoForm(menu)} class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">Editar</button>
							<form method="POST" action="?/website" class="inline">
								<input type="hidden" name="intent" value={menu.is_published ? 'unpublishMenu' : 'publishMenu'} />
								<input type="hidden" name="id" value={menu.id} />
								<button type="submit" class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium {menu.is_published ? 'text-amber-700' : 'text-green-700'} hover:bg-slate-50">{menu.is_published ? 'Despublicar' : 'Publicar'}</button>
							</form>
							<form method="POST" action="?/website" class="inline" onsubmit={(e) => { if (!confirm('¿Eliminar este menú?')) e.preventDefault(); }}>
								<input type="hidden" name="intent" value="deleteMenu" />
								<input type="hidden" name="id" value={menu.id} />
								<button type="submit" class="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50">Eliminar</button>
							</form>
						</div>
					</div>
				{/each}
			</div>
		</div>

	<!-- Website: carta management -->
	{:else if data.module === 'website' && data.subview === 'carta'}
		<div class="grid gap-6 xl:grid-cols-12">
			<!-- Categories -->
			<div class="xl:col-span-4 space-y-4">
				<Card>
					<p class="section-title">Categorías</p>
					<div class="mt-4 space-y-2">
						{#each data.rows as cat}
							<div class="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 cursor-pointer {selectedCategoryId === cat.id ? 'bg-blue-50 border-blue-300' : 'hover:bg-slate-50'}" onclick={() => { selectedCategoryId = cat.id; cartaNewItemName = ''; cartaNewItemDescription = ''; cartaNewItemPrice = 0; }} role="button" tabindex="0" onkeydown={(e) => e.key === 'Enter' && (selectedCategoryId = cat.id)}>
								<p class="font-medium text-slate-900">{cat.name}</p>
								<div class="flex items-center gap-2">
									<span class="text-xs text-slate-400">{data.extra.cartaItems.filter((i: any) => i.category_id === cat.id).length} platos</span>
									<form method="POST" action="?/website" class="inline" onsubmit={(e) => { if (!confirm('¿Eliminar categoría y todos sus platos?')) e.preventDefault(); }}>
										<input type="hidden" name="intent" value="deleteCategory" />
										<input type="hidden" name="id" value={cat.id} />
										<button type="submit" class="text-xs text-red-500 hover:text-red-700">×</button>
									</form>
								</div>
							</div>
						{/each}
					</div>
					<form method="POST" action="?/website" class="mt-4 flex gap-2">
						<input type="hidden" name="intent" value="createCategory" />
						<input type="text" name="name" bind:value={cartaNewCategoryName} placeholder="Nueva categoría" class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" required />
						<Button type="submit" onclick={() => cartaNewCategoryName = ''}>Añadir</Button>
					</form>
				</Card>
			</div>

			<!-- Items -->
			<div class="xl:col-span-8 space-y-4">
				{#if selectedCategoryId}
					{@const cat = data.rows.find((c: any) => c.id === selectedCategoryId)}
					{@const items = data.extra.cartaItems.filter((i: any) => i.category_id === selectedCategoryId)}
					<Card>
						<p class="section-title">Platos</p>
						<h2 class="mt-2 text-xl font-semibold text-slate-900">{cat?.name}</h2>
						<div class="mt-4 space-y-3">
							{#each items as item}
								{#if editingItemId === item.id}
									<form method="POST" action="?/website" class="rounded-2xl border border-blue-200 bg-blue-50 p-4 space-y-3">
										<input type="hidden" name="intent" value="updateItem" />
										<input type="hidden" name="id" value={item.id} />
										<div class="grid gap-3 sm:grid-cols-3">
											<div class="sm:col-span-2">
												<input type="text" name="name" bind:value={editingItemName} class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300" placeholder="Nombre" required />
											</div>
											<div>
												<div class="relative">
													<input type="number" name="price" bind:value={editingItemPrice} step="0.5" min="0" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300 pr-6" placeholder="Precio" />
													<span class="absolute right-3 top-2 text-slate-400 text-sm">€</span>
												</div>
											</div>
										</div>
										<input type="text" name="description" bind:value={editingItemDescription} class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300" placeholder="Descripción (opcional)" />
										<div class="flex gap-2">
											<Button type="submit">Guardar</Button>
											<button type="button" onclick={cancelEditItem} class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white">Cancelar</button>
										</div>
									</form>
								{:else}
									<div class="flex items-start justify-between rounded-2xl border border-slate-200 p-4 {!item.is_available ? 'opacity-50' : ''}">
										<div class="min-w-0 flex-1">
											<div class="flex items-center gap-2">
												<p class="font-semibold text-slate-900 {!item.is_available ? 'line-through' : ''}">{item.name}</p>
												{#if !item.is_available}<Badge tone="neutral">No disponible</Badge>{/if}
											</div>
											{#if item.description}<p class="text-sm text-slate-500 mt-1">{item.description}</p>{/if}
											<p class="text-base font-bold text-blue-600 mt-2">{item.price}€</p>
										</div>
										<div class="flex gap-2 ml-3">
											<button type="button" onclick={() => startEditItem(item)} class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">Editar</button>
											<form method="POST" action="?/website" class="inline">
												<input type="hidden" name="intent" value="toggleItem" />
												<input type="hidden" name="id" value={item.id} />
												<button type="submit" class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">{item.is_available ? 'Ocultar' : 'Mostrar'}</button>
											</form>
											<form method="POST" action="?/website" class="inline" onsubmit={(e) => { if (!confirm('¿Eliminar este plato?')) e.preventDefault(); }}>
												<input type="hidden" name="intent" value="deleteItem" />
												<input type="hidden" name="id" value={item.id} />
												<button type="submit" class="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50">×</button>
											</form>
										</div>
									</div>
								{/if}
							{/each}
							{#if items.length === 0}
								<p class="text-sm text-slate-400 py-4 text-center">No hay platos en esta categoría</p>
							{/if}
						</div>
						<!-- Add item form -->
						<div class="mt-6 border-t border-slate-100 pt-5">
							<p class="text-sm font-semibold text-slate-700 mb-3">Añadir plato</p>
							<form method="POST" action="?/website" class="space-y-3">
								<input type="hidden" name="intent" value="createItem" />
								<input type="hidden" name="category_id" value={selectedCategoryId} />
								<div class="grid gap-3 sm:grid-cols-3">
									<div class="sm:col-span-2">
										<input type="text" name="name" bind:value={cartaNewItemName} class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" placeholder="Nombre del plato" required />
									</div>
									<div>
										<div class="relative">
											<input type="number" name="price" bind:value={cartaNewItemPrice} step="0.5" min="0" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 pr-6" placeholder="Precio" required />
											<span class="absolute right-3 top-2 text-slate-400 text-sm">€</span>
										</div>
									</div>
								</div>
								<input type="text" name="description" bind:value={cartaNewItemDescription} class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" placeholder="Descripción (opcional)" />
								<Button type="submit" onclick={() => { cartaNewItemName = ''; cartaNewItemDescription = ''; cartaNewItemPrice = 0; }}>Añadir plato</Button>
							</form>
						</div>
					</Card>
				{:else}
					<div class="flex items-center justify-center h-64 rounded-2xl border-2 border-dashed border-slate-200">
						<p class="text-slate-400">Selecciona una categoría para ver sus platos</p>
					</div>
				{/if}
			</div>
		</div>
	<!-- Website: editor -->
	{:else if data.module === 'website' && data.subview === 'editor'}
		{@const activeId = data.extra?.config?.template_id ?? 'template-001'}
		{@const templates = [
			{
				id: 'template-001',
				name: 'Brasa Urbana',
				tagline: 'Editorial · Producto',
				description: 'Fondo oscuro, acentos en ámbar. Elegante y centrado en la cocina.',
				primary: '#1e293b',
				secondary: '#f59e0b',
				heroBg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
				accentText: '#f59e0b',
				accentBg: '#f59e0b',
				pill: 'Fine dining',
				pillColor: '#f59e0b'
			},
			{
				id: 'template-002',
				name: 'Terraza Viva',
				tagline: 'Fresco · Reservas',
				description: 'Verde vivo y amarillo. Ideal para terrazas y locales de ambiente.',
				primary: '#15803d',
				secondary: '#facc15',
				heroBg: 'linear-gradient(135deg, #15803d 0%, #166534 100%)',
				accentText: '#facc15',
				accentBg: '#15803d',
				pill: 'Casual',
				pillColor: '#15803d'
			},
			{
				id: 'template-003',
				name: 'Bodega Moderna',
				tagline: 'Vinos · Maridajes',
				description: 'Burdeos y gris. Sobrio y sofisticado, perfecto para carta de vinos.',
				primary: '#7f1d1d',
				secondary: '#e2e8f0',
				heroBg: 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)',
				accentText: '#fca5a5',
				accentBg: '#7f1d1d',
				pill: 'Bar · Bodega',
				pillColor: '#7f1d1d'
			}
		]}
		<div class="space-y-6">
			<div class="grid gap-6 lg:grid-cols-3">
				{#each templates as tpl}
					{@const isActive = activeId === tpl.id}
					<div class="rounded-2xl border-2 overflow-hidden transition {isActive ? 'border-blue-500 shadow-lg shadow-blue-100' : 'border-slate-200 hover:border-slate-300'}">
						<!-- Mini preview -->
						<div class="h-48 relative overflow-hidden" style="background: {tpl.heroBg}">
							<!-- Fake nav -->
							<div class="flex items-center justify-between px-4 py-3 border-b border-white/10">
								<div class="w-16 h-2 rounded-full bg-white/80"></div>
								<div class="flex gap-2">
									<div class="w-8 h-1.5 rounded-full bg-white/40"></div>
									<div class="w-8 h-1.5 rounded-full bg-white/40"></div>
									<div class="w-8 h-1.5 rounded-full bg-white/40"></div>
								</div>
							</div>
							<!-- Fake hero content -->
							<div class="px-4 pt-4">
								<div class="w-12 h-1.5 rounded-full mb-2" style="background: {tpl.accentText}; opacity: 0.8"></div>
								<div class="w-28 h-3 rounded-full bg-white/90 mb-1.5"></div>
								<div class="w-20 h-2 rounded-full bg-white/50 mb-4"></div>
								<div class="flex gap-2">
									<div class="h-6 w-20 rounded-lg flex items-center justify-center text-xs font-bold" style="background: {tpl.accentBg}; color: white;">Reservar</div>
									<div class="h-6 w-16 rounded-lg border border-white/30 flex items-center justify-center text-xs text-white/70">Ver carta</div>
								</div>
							</div>
							<!-- Fake menu strip at bottom -->
							<div class="absolute bottom-0 left-0 right-0 flex gap-2 px-4 py-2" style="background: rgba(0,0,0,0.3)">
								<div class="flex-1 h-1.5 rounded-full bg-white/30"></div>
								<div class="flex-1 h-1.5 rounded-full bg-white/30"></div>
								<div class="flex-1 h-1.5 rounded-full bg-white/30"></div>
							</div>
							{#if isActive}
								<div class="absolute top-2 right-2 rounded-full bg-blue-500 text-white text-xs font-bold px-2 py-0.5">Activo</div>
							{/if}
						</div>
						<!-- Info -->
						<div class="p-5">
							<div class="flex items-start justify-between gap-2 mb-2">
								<div>
									<p class="font-bold text-slate-900">{tpl.name}</p>
									<p class="text-xs text-slate-400 mt-0.5">{tpl.tagline}</p>
								</div>
								<span class="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-white" style="background: {tpl.pillColor}">{tpl.pill}</span>
							</div>
							<p class="text-sm text-slate-500 mb-4">{tpl.description}</p>
							<!-- Palette -->
							<div class="flex items-center gap-2 mb-4">
								<div class="h-5 w-5 rounded-full border border-slate-200" style="background: {tpl.primary}"></div>
								<div class="h-5 w-5 rounded-full border border-slate-200" style="background: {tpl.secondary}"></div>
								<span class="text-xs text-slate-400 ml-1">{tpl.primary} · {tpl.secondary}</span>
							</div>
							<form method="POST" action="?/website">
								<input type="hidden" name="intent" value="applyTemplate" />
								<input type="hidden" name="template_id" value={tpl.id} />
								<input type="hidden" name="primary_color" value={tpl.primary} />
								<input type="hidden" name="secondary_color" value={tpl.secondary} />
								<button type="submit" disabled={isActive} class="w-full rounded-xl py-2 text-sm font-semibold transition {isActive ? 'bg-blue-50 text-blue-600 cursor-default border border-blue-200' : 'bg-slate-900 text-white hover:bg-slate-700'}">
									{isActive ? 'Template aplicado' : 'Aplicar template'}
								</button>
							</form>
						</div>
					</div>
				{/each}
			</div>
			<!-- Preview hint -->
			<Card>
				<div class="flex items-center justify-between">
					<div>
						<p class="section-title">Previsualización</p>
						<h2 class="mt-1 text-xl font-semibold text-slate-900">Ver cómo queda el sitio</h2>
						<p class="mt-1 text-sm text-slate-500">Los cambios de template se aplican al sitio público en tiempo real.</p>
					</div>
					<a href="/public/site/la-braseria-de-carmen" target="_blank" class="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition shrink-0">Abrir sitio →</a>
				</div>
			</Card>
		</div>

	<!-- AI Copilot -->
	{:else if data.module === 'ai' && !data.subview}
		<div class="grid gap-6 xl:grid-cols-12">
			<!-- Chat -->
			<div class="xl:col-span-7 flex flex-col gap-4">
				<!-- Header bar -->
				<div class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3">
					<div class="relative">
						<div class="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-sm font-bold">IA</div>
						<span class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-400 border-2 border-white"></span>
					</div>
					<div>
						<p class="font-semibold text-slate-900 text-sm">HospOS Copilot</p>
						<p class="text-xs text-green-600 font-medium">Activo · Analizando datos en tiempo real</p>
					</div>
					<div class="ml-auto flex items-center gap-4 text-xs text-slate-400">
						<span>12 mar 2026</span>
						<span class="rounded-full bg-blue-50 px-2 py-0.5 text-blue-600 font-medium">GPT-4o</span>
					</div>
				</div>

				<!-- Messages -->
				<Card class="flex flex-col gap-0 p-0 overflow-hidden">
					<div class="flex-1 overflow-y-auto p-5 space-y-4 max-h-[420px] min-h-[280px]">
						<!-- Welcome message -->
						<div class="flex gap-3">
							<div class="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold mt-0.5">IA</div>
							<div class="flex-1">
								<div class="rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-100 px-4 py-3">
									<p class="text-sm text-slate-700 leading-relaxed">{data.extra?.copilot ?? 'Hola. Soy el copiloto IA de HospOS. Tengo acceso a todos los datos operativos del restaurante: stock, reservas, personal, costes, reseñas y tesorería. ¿En qué te ayudo hoy?'}</p>
								</div>
								<p class="text-xs text-slate-400 mt-1 ml-1">09:00</p>
							</div>
						</div>
						<!-- Dynamic messages -->
						{#each copilotMessages as msg}
							{#if msg.role === 'user'}
								<div class="flex gap-3 justify-end">
									<div class="max-w-[80%]">
										<div class="rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3">
											<p class="text-sm text-white leading-relaxed">{msg.text}</p>
										</div>
										<p class="text-xs text-slate-400 mt-1 mr-1 text-right">{msg.time}</p>
									</div>
									<div class="h-7 w-7 shrink-0 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold mt-0.5">Tú</div>
								</div>
							{:else}
								<div class="flex gap-3">
									<div class="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold mt-0.5">IA</div>
									<div class="flex-1">
										<div class="rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-100 px-4 py-3">
											<p class="text-sm text-slate-700 leading-relaxed">{msg.text}</p>
										</div>
										<p class="text-xs text-slate-400 mt-1 ml-1">{msg.time}</p>
									</div>
								</div>
							{/if}
						{/each}
						<!-- Typing indicator -->
						{#if copilotTyping}
							<div class="flex gap-3">
								<div class="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold mt-0.5">IA</div>
								<div class="rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-100 px-4 py-3 flex items-center gap-1">
									<span class="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style="animation-delay:0ms"></span>
									<span class="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style="animation-delay:150ms"></span>
									<span class="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style="animation-delay:300ms"></span>
								</div>
							</div>
						{/if}
					</div>

					<!-- Quick prompts -->
					<div class="border-t border-slate-100 px-5 py-3 flex flex-wrap gap-2">
						{#each ['Estado general', '¿Cómo va el stock?', 'Previsión de reservas', 'Costes esta semana', 'Resumen de mermas'] as prompt}
							<button type="button" onclick={() => sendCopilot(prompt)} class="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition">{prompt}</button>
						{/each}
					</div>

					<!-- Input -->
					<div class="border-t border-slate-100 px-5 py-4 flex gap-3">
						<input bind:value={copilotInput} class="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 focus:bg-white transition" placeholder="Pregunta sobre stock, reservas, costes, personal..." onkeydown={(e) => e.key === 'Enter' && sendCopilot()} />
						<button onclick={() => sendCopilot()} disabled={copilotTyping} class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition">Enviar</button>
					</div>
				</Card>
			</div>

			<!-- Insights sidebar -->
			<div class="xl:col-span-5 space-y-4">
				<Card>
					<div class="flex items-center justify-between mb-4">
						<div>
							<p class="section-title">Alertas IA</p>
							<h2 class="mt-1 text-xl font-semibold text-slate-900">Insights activos</h2>
						</div>
						<span class="rounded-full bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5">{(data.extra?.insights ?? []).filter((i: any) => i.severity === 'critical').length} críticos</span>
					</div>
					<div class="space-y-3">
						{#each (data.extra?.insights ?? []).filter((i: any) => !i.is_dismissed).slice(0, 5) as insight}
							{@const icon = insight.severity === 'critical' ? '🔴' : insight.severity === 'warning' ? '🟡' : '🔵'}
							{@const bg = insight.severity === 'critical' ? 'bg-red-50 border-red-100' : insight.severity === 'warning' ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}
							{@const link = insight.data?.module ? `/${insight.data.module}` : null}
							<div class="rounded-2xl border p-4 {bg}">
								<div class="flex items-start gap-2">
									<span class="text-base mt-0.5 shrink-0">{icon}</span>
									<div class="min-w-0 flex-1">
										<p class="font-semibold text-slate-900 text-sm">{insight.title}</p>
										<p class="text-xs text-slate-500 mt-1 leading-relaxed">{insight.description}</p>
										{#if link}
											<a href={link} class="text-xs font-medium text-blue-600 hover:underline mt-2 inline-block">Ver módulo →</a>
										{/if}
									</div>
								</div>
							</div>
						{/each}
					</div>
				</Card>

				<!-- Stats strip -->
				<div class="grid grid-cols-2 gap-3">
					<Card class="p-4 text-center">
						<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Consultas hoy</p>
						<p class="text-2xl font-bold text-blue-600">{copilotMessages.filter(m => m.role === 'user').length + 1}</p>
					</Card>
					<Card class="p-4 text-center">
						<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Alertas activas</p>
						<p class="text-2xl font-bold text-amber-500">{(data.extra?.insights ?? []).filter((i: any) => !i.is_dismissed).length}</p>
					</Card>
				</div>
			</div>
		</div>
	<!-- AI Forecasting -->
	{:else if data.module === 'ai' && data.subview === 'forecasting'}
		{@const fc = data.extra?.forecast ?? {}}
		{@const nextDays = data.rows.slice(0, 7)}
		{@const maxCovers = Math.max(...nextDays.map((r: any) => r.predictions?.covers ?? 0), 1)}
		<div class="grid gap-6 xl:grid-cols-12">
			<!-- Main metrics -->
			<div class="xl:col-span-4 space-y-4">
				<Card class="border-l-4 border-l-blue-500">
					<p class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-500 mb-2">Mañana · 13 mar</p>
					<div class="space-y-4">
						<div>
							<p class="text-xs text-slate-400 uppercase tracking-widest mb-1">Covers previstos</p>
							<p class="text-4xl font-bold text-slate-900">{fc.covers ?? 96}</p>
							<div class="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
								<div class="h-full rounded-full bg-blue-500 transition-all" style="width: {Math.min(100, ((fc.covers ?? 96) / 130) * 100)}%"></div>
							</div>
							<p class="text-xs text-slate-400 mt-1">sobre capacidad máx. 130 pax</p>
						</div>
						<div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
							<div>
								<p class="text-xs text-slate-400 mb-1">Ingresos est.</p>
								<p class="text-xl font-bold text-emerald-600">{formatCurrency(fc.revenue ?? 3620)}</p>
							</div>
							<div>
								<p class="text-xs text-slate-400 mb-1">Equipo rec.</p>
								<p class="text-xl font-bold text-amber-600">{fc.recommended_staffing ?? 10} pers.</p>
							</div>
						</div>
					</div>
				</Card>

				<!-- Factors -->
				<Card>
					<p class="section-title mb-3">Factores detectados</p>
					<div class="space-y-2 text-sm">
						<div class="flex items-center justify-between py-2 border-b border-slate-100">
							<span class="flex items-center gap-2 text-slate-600"><span>🌤️</span> Tiempo previsto</span>
							<span class="font-medium text-slate-900 capitalize">{fc.weather ?? 'soleado'}</span>
						</div>
						<div class="flex items-center justify-between py-2 border-b border-slate-100">
							<span class="flex items-center gap-2 text-slate-600"><span>📅</span> Día de semana</span>
							<span class="font-medium text-slate-900">Viernes</span>
						</div>
						<div class="flex items-center justify-between py-2 border-b border-slate-100">
							<span class="flex items-center gap-2 text-slate-600"><span>🎯</span> Ingrediente clave</span>
							<span class="font-medium text-slate-900 capitalize">{fc.ingredients_focus ?? 'lubina'}</span>
						</div>
						<div class="flex items-center justify-between py-2">
							<span class="flex items-center gap-2 text-slate-600"><span>📊</span> Confianza modelo</span>
							<span class="font-semibold text-blue-600">87%</span>
						</div>
					</div>
				</Card>
			</div>

			<!-- 7-day chart -->
			<div class="xl:col-span-8 space-y-4">
				<Card>
					<p class="section-title">Próximos 7 días</p>
					<h2 class="mt-1 text-xl font-semibold text-slate-900">Previsión de cobertura y ventas</h2>
					<div class="mt-6 space-y-3">
						{#each nextDays as row}
							{@const covers = row.predictions?.covers ?? 80}
							{@const revenue = row.predictions?.revenue ?? 2800}
							{@const pct = Math.round((covers / maxCovers) * 100)}
							{@const dayLabel = new Date(row.forecast_date + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
							<div class="flex items-center gap-4">
								<p class="w-24 shrink-0 text-sm font-medium text-slate-600 capitalize">{dayLabel}</p>
								<div class="flex-1 relative h-8 rounded-xl bg-slate-100 overflow-hidden">
									<div class="h-full rounded-xl transition-all duration-500" style="width:{pct}%; background: linear-gradient(90deg, #3b82f6, #6366f1)"></div>
									<span class="absolute inset-0 flex items-center px-3 text-xs font-semibold text-white mix-blend-screen">{covers} covers</span>
								</div>
								<p class="w-20 shrink-0 text-right text-sm font-semibold text-slate-700">{formatCurrency(revenue)}</p>
								<Badge tone={pct > 80 ? 'rose' : pct > 60 ? 'amber' : 'sky'}>{pct > 80 ? 'Alta' : pct > 60 ? 'Media' : 'Normal'}</Badge>
							</div>
						{/each}
					</div>
				</Card>

				<!-- Staffing breakdown -->
				<Card>
					<p class="section-title mb-3">Planificación de personal recomendada para mañana</p>
					<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
						{#each [{ role: 'Cocina', count: 4, icon: '👨‍🍳', color: 'bg-orange-50 text-orange-700' }, { role: 'Sala', count: 3, icon: '🍽️', color: 'bg-blue-50 text-blue-700' }, { role: 'Barra', count: 2, icon: '🍷', color: 'bg-violet-50 text-violet-700' }, { role: 'Gestión', count: 1, icon: '📋', color: 'bg-slate-50 text-slate-700' }] as dept}
							<div class="rounded-2xl {dept.color} p-4 text-center">
								<p class="text-2xl mb-1">{dept.icon}</p>
								<p class="text-2xl font-bold">{dept.count}</p>
								<p class="text-xs font-medium mt-0.5">{dept.role}</p>
							</div>
						{/each}
					</div>
				</Card>
			</div>
		</div>

	<!-- AI Pricing -->
	{:else if data.module === 'ai' && data.subview === 'pricing'}
		{@const pricing = data.extra?.pricing ?? []}
		{@const toRaise = pricing.filter((p: any) => p.action === 'subir')}
		{@const toLower = pricing.filter((p: any) => p.action === 'bajar')}
		{@const totalUplift = pricing.reduce((s: number, p: any) => s + Math.max(0, p.suggestedPrice - p.currentPrice), 0)}
		<div class="space-y-6">
			<!-- Summary bar -->
			<div class="grid gap-4 sm:grid-cols-4">
				<Card class="p-5 border-l-4 border-l-emerald-500">
					<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Uplift potencial</p>
					<p class="text-3xl font-bold text-emerald-600">+{formatCurrency(totalUplift * 40)}</p>
					<p class="text-xs text-slate-400 mt-1">est. mensual · 40 servicios</p>
				</Card>
				<Card class="p-5 border-l-4 border-l-blue-500">
					<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Platos analizados</p>
					<p class="text-3xl font-bold text-blue-600">{pricing.length}</p>
					<p class="text-xs text-slate-400 mt-1">de la carta activa</p>
				</Card>
				<Card class="p-5 border-l-4 border-l-amber-500">
					<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Subir precio</p>
					<p class="text-3xl font-bold text-amber-600">{toRaise.length}</p>
					<p class="text-xs text-slate-400 mt-1">recomendaciones</p>
				</Card>
				<Card class="p-5 border-l-4 border-l-rose-500">
					<p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Bajar precio</p>
					<p class="text-3xl font-bold text-rose-600">{toLower.length}</p>
					<p class="text-xs text-slate-400 mt-1">para activar demanda</p>
				</Card>
			</div>

			<!-- Cards grid -->
			<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{#each pricing as item}
					{@const diff = item.suggestedPrice - item.currentPrice}
					{@const pct = ((diff / item.currentPrice) * 100).toFixed(1)}
					{@const isUp = item.action === 'subir'}
					{@const isDown = item.action === 'bajar'}
					{@const isSame = item.action === 'mantener'}
					<div class="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md transition">
						<div class="flex items-start justify-between gap-2 mb-3">
							<div class="min-w-0">
								<p class="font-semibold text-slate-900 leading-snug">{item.recipe.name}</p>
								<Badge tone="sky" class="mt-1">{translateLabel(item.recipe.category)}</Badge>
							</div>
							<span class="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold {isUp ? 'bg-emerald-100 text-emerald-700' : isDown ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}">
								{isUp ? '↑' : isDown ? '↓' : '='} {Math.abs(Number(pct))}%
							</span>
						</div>

						<!-- Price visual -->
						<div class="flex items-center gap-3 mb-3">
							<div class="flex-1 rounded-xl bg-slate-50 px-4 py-2.5 text-center">
								<p class="text-xs text-slate-400 mb-0.5">Actual</p>
								<p class="text-xl font-bold text-slate-700">{formatCurrency(item.currentPrice)}</p>
							</div>
							<span class="text-slate-300 text-lg font-light">{isUp ? '→' : isDown ? '→' : '='}</span>
							<div class="flex-1 rounded-xl px-4 py-2.5 text-center {isUp ? 'bg-emerald-50' : isDown ? 'bg-rose-50' : 'bg-slate-50'}">
								<p class="text-xs {isUp ? 'text-emerald-400' : isDown ? 'text-rose-400' : 'text-slate-400'} mb-0.5">Sugerido</p>
								<p class="text-xl font-bold {isUp ? 'text-emerald-600' : isDown ? 'text-rose-600' : 'text-slate-600'}">{formatCurrency(item.suggestedPrice)}</p>
							</div>
						</div>

						<!-- Confidence bar -->
						<div class="mb-3">
							<div class="flex justify-between text-xs text-slate-400 mb-1">
								<span>Confianza del modelo</span>
								<span class="font-medium text-slate-600">{item.confidence}%</span>
							</div>
							<div class="h-1.5 rounded-full bg-slate-100 overflow-hidden">
								<div class="h-full rounded-full bg-blue-400 transition-all" style="width:{item.confidence}%"></div>
							</div>
						</div>

						<p class="text-xs text-slate-500 leading-relaxed">{item.reason}</p>
					</div>
				{/each}
			</div>
		</div>
	<!-- Floor Plan -->
	{:else if data.module === 'reservations' && data.subview === 'floorplan'}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-8">
				<p class="section-title">Plano de sala</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">{data.extra?.floorPlan?.name ?? 'Plano principal'}</h2>
				<div class="mt-4 grid gap-3 grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
					{#each data.rows as table}
						{@const todayRes = (data.extra?.todayReservations ?? []).find((r: any) => r.table_id === table.id)}
						<div class="relative flex flex-col items-center justify-center rounded-2xl border-2 p-4 transition {todayRes ? (todayRes.status === 'seated' ? 'border-emerald-400 bg-emerald-50' : todayRes.status === 'confirmed' ? 'border-blue-400 bg-blue-50' : 'border-amber-400 bg-amber-50') : 'border-slate-200 bg-white hover:border-slate-300'}">
							<p class="text-lg font-bold text-slate-900">{table.table_number}</p>
							<p class="text-xs text-slate-500">{table.capacity} pax</p>
							<p class="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">{table.zone ?? 'Sala'}</p>
							{#if todayRes}
								<p class="mt-1 text-[10px] font-medium text-slate-600">{todayRes.guest_name}</p>
							{/if}
						</div>
					{/each}
				</div>
				<div class="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
					<span class="flex items-center gap-1"><span class="h-3 w-3 rounded-full bg-white border border-slate-300"></span> Libre</span>
					<span class="flex items-center gap-1"><span class="h-3 w-3 rounded-full bg-blue-100 border border-blue-400"></span> Confirmada</span>
					<span class="flex items-center gap-1"><span class="h-3 w-3 rounded-full bg-emerald-100 border border-emerald-400"></span> Sentada</span>
					<span class="flex items-center gap-1"><span class="h-3 w-3 rounded-full bg-amber-100 border border-amber-400"></span> Pendiente</span>
				</div>
			</Card>
			<Card class="xl:col-span-4">
				<p class="section-title">Reservas de hoy</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Servicio actual</h2>
				<div class="mt-4 space-y-2">
					{#each (data.extra?.todayReservations ?? []).slice(0, 10) as res}
						<div class="rounded-xl border border-slate-200 p-3">
							<div class="flex items-center justify-between">
								<p class="font-medium text-slate-900">{res.guest_name}</p>
								<Badge tone={getStatusTone(res.status)}>{translateLabel(res.status)}</Badge>
							</div>
							<p class="text-sm text-slate-500">{res.time} · {res.party_size} pax</p>
						</div>
					{/each}
					{#if (data.extra?.todayReservations ?? []).length === 0}
						<p class="text-sm text-slate-400">No hay reservas para hoy.</p>
					{/if}
				</div>
			</Card>
		</div>
	<!-- Recipe Engineering -->
	{:else if data.module === 'recipes' && data.subview === 'engineering'}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-7">
				<p class="section-title">Ingeniería de menú</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Análisis de rentabilidad y popularidad</h2>
				<div class="mt-4 overflow-x-auto">
					<table class="w-full text-sm">
						<thead>
							<tr class="border-b border-slate-200 text-left">
								<th class="pb-3 font-semibold text-slate-500">Plato</th>
								<th class="pb-3 text-right font-semibold text-slate-500">Margen</th>
								<th class="pb-3 text-right font-semibold text-slate-500">Popularidad</th>
								<th class="pb-3 font-semibold text-slate-500">Cuadrante</th>
							</tr>
						</thead>
						<tbody>
							{#each (data.extra?.engineering ?? []) as item}
								<tr class="border-b border-slate-100">
									<td class="py-3 font-medium text-slate-900">{item.name}</td>
									<td class="py-3 text-right">{item.marginScore.toFixed(1)}</td>
									<td class="py-3 text-right">{item.popularityScore.toFixed(1)}</td>
									<td class="py-3">
										<Badge tone={item.quadrant === 'estrella' ? 'emerald' : item.quadrant === 'caballo' ? 'sky' : item.quadrant === 'rompecabezas' ? 'amber' : 'rose'}>{item.quadrant}</Badge>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</Card>
			<Card class="xl:col-span-5">
				<p class="section-title">Cuadrantes</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Clasificación BCG</h2>
				<div class="mt-4 grid grid-cols-2 gap-3">
					{#each [{ q: 'estrella', label: 'Estrellas', desc: 'Alta rentabilidad + popularidad', bg: 'bg-emerald-50', text: 'text-emerald-700', sub: 'text-emerald-600', subDesc: 'text-emerald-500' }, { q: 'caballo', label: 'Caballos', desc: 'Alta popularidad, bajo margen', bg: 'bg-sky-50', text: 'text-sky-700', sub: 'text-sky-600', subDesc: 'text-sky-500' }, { q: 'rompecabezas', label: 'Rompecabezas', desc: 'Alta rentabilidad, baja demanda', bg: 'bg-amber-50', text: 'text-amber-700', sub: 'text-amber-600', subDesc: 'text-amber-500' }, { q: 'perro', label: 'Perros', desc: 'Baja rentabilidad y demanda', bg: 'bg-rose-50', text: 'text-rose-700', sub: 'text-rose-600', subDesc: 'text-rose-500' }] as quadrant}
						{@const count = (data.extra?.engineering ?? []).filter((e: any) => e.quadrant === quadrant.q).length}
						<div class="rounded-2xl {quadrant.bg} p-4 text-center">
							<p class="text-2xl font-bold {quadrant.text}">{count}</p>
							<p class="text-xs font-semibold uppercase {quadrant.sub}">{quadrant.label}</p>
							<p class="mt-1 text-xs {quadrant.subDesc}">{quadrant.desc}</p>
						</div>
					{/each}
				</div>
			</Card>
		</div>
	<!-- Settings / Integrations -->
	{:else if data.module === 'settings' && data.subview === 'integrations'}
		<Card>
			<p class="section-title">Integraciones</p>
			<h2 class="mt-2 text-xl font-semibold text-slate-900">Servicios conectados</h2>
			<div class="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{#each (data.extra?.integrations ?? []) as integration}
					<div class="rounded-2xl border border-slate-200 p-4">
						<div class="flex items-center justify-between">
							<p class="font-semibold text-slate-900">{integration.name}</p>
							<Badge tone={integration.status === 'connected' ? 'emerald' : 'rose'}>{integration.status === 'connected' ? 'Conectado' : 'Desconectado'}</Badge>
						</div>
						<button class="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
							{integration.status === 'connected' ? 'Configurar' : 'Conectar'}
						</button>
					</div>
				{/each}
			</div>
		</Card>
	<!-- HACCP Dashboard -->
	{:else if data.module === 'haccp' && !data.subview && data.extra?.checkTypes}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-4">
				<p class="section-title">Controles APPCC</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Tipos de control</h2>
				<div class="mt-4 space-y-3">
					{#each data.extra.checkTypes as checkType}
						<div class="rounded-2xl border border-slate-200 p-4">
							<p class="font-medium text-slate-900">{checkType.name}</p>
							<div class="mt-1 flex gap-2">
								<Badge tone="sky">{translateLabel(checkType.category)}</Badge>
								<Badge tone="amber">{translateLabel(checkType.frequency)}</Badge>
							</div>
						</div>
					{/each}
				</div>
			</Card>
			<Card class="xl:col-span-4">
				<p class="section-title">Limpieza</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Programación</h2>
				<div class="mt-4 space-y-3">
					{#each (data.extra.cleaningSchedules ?? []) as schedule}
						<div class="rounded-2xl border border-slate-200 p-4">
							<p class="font-medium text-slate-900">{schedule.area}</p>
							<p class="text-sm text-slate-500">{schedule.task}</p>
							<Badge tone="sky">{translateLabel(schedule.frequency)}</Badge>
						</div>
					{/each}
				</div>
			</Card>
			<Card class="xl:col-span-4">
				<p class="section-title">Últimos registros</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Historial APPCC</h2>
				<div class="mt-4">
					<DataTable rows={data.rows} columns={data.columns} emptyMessage="Sin registros APPCC." pageSize={5} />
				</div>
			</Card>
		</div>
	<!-- Detail view for a specific record -->
	{:else if data.id && data.detail}
		{@const entity = data.detail.product ?? data.detail.supplier ?? data.detail.order ?? data.detail.recipe ?? data.detail.invoice ?? data.detail.employee ?? data.detail.reservation ?? data.detail.customer ?? data.detail.event ?? data.detail.equipment ?? {}}
		{@const entityName = entity.name ?? entity.first_name ?? entity.guest_name ?? entity.invoice_number ?? entity.id ?? 'Registro'}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-5">
				<p class="section-title">Ficha</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">{entityName}</h2>
				<div class="mt-4 space-y-3 text-sm">
					{#each Object.entries(entity).filter(([k, v]) => v !== null && v !== undefined && typeof v !== 'object' && k !== 'id' && k !== 'business_id') as [field, value]}
						<div class="flex justify-between border-b border-slate-100 py-2">
							<span class="font-medium text-slate-500">{field.replace(/_/g, ' ')}</span>
							<span class="text-slate-900">{typeof value === 'boolean' ? (value ? 'Sí' : 'No') : typeof value === 'number' && field.includes('price') || field.includes('cost') || field.includes('salary') || field.includes('amount') || field.includes('balance') || field.includes('total') || field.includes('spent') ? formatCurrency(value as number) : String(value)}</span>
						</div>
					{/each}
				</div>
				<!-- Related data lists -->
				{#each Object.entries(data.detail).filter(([k, v]) => Array.isArray(v) && v.length > 0) as [listName, items]}
					<div class="mt-6">
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{listName.replace(/_/g, ' ')} ({(items as any[]).length})</p>
						<div class="mt-2 max-h-60 space-y-2 overflow-y-auto">
							{#each (items as any[]).slice(0, 10) as item}
								<div class="rounded-xl border border-slate-100 p-3 text-xs">
									{#each Object.entries(item).filter(([k, v]) => v && k !== 'id' && k !== 'business_id' && typeof v !== 'object').slice(0, 4) as [k, v]}
										<p><span class="font-medium text-slate-500">{k.replace(/_/g, ' ')}:</span> {String(v)}</p>
									{/each}
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</Card>

			<Card class="xl:col-span-7">
				<p class="section-title">Editar registro</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Actualización</h2>
				<form method="POST" action="?/mutate" class="mt-4 grid gap-4 md:grid-cols-2">
					<input type="hidden" name="module" value={data.module} />
					<input type="hidden" name="intent" value="update" />
					<input type="hidden" name="id" value={data.id} />
					{#each data.formFields as field}
						{#if field.options}
							<div>
								<label for={field.name} class="mb-1 block text-sm font-medium text-slate-700">{field.label}</label>
								<select id={field.name} name={field.name} class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100">
									{#each field.options as opt}
										<option value={opt} selected={String(entity[field.name]) === opt}>{opt}</option>
									{/each}
								</select>
							</div>
						{:else}
							<Input name={field.name} type={field.type ?? 'text'} label={field.label} value={String(entity[field.name] ?? '')} />
						{/if}
					{/each}
					<div class="md:col-span-2 flex gap-3">
						<Button type="submit">Guardar cambios</Button>
						<Button type="button" variant="danger" onclick={() => confirmDelete(data.id)}>Eliminar</Button>
					</div>
				</form>
			</Card>
		</div>

	<!-- Inventory: product stock list -->
	{:else if data.module === 'inventory' && !data.subview}
		<div class="space-y-4">
			<div class="flex items-center gap-3">
				<input bind:value={inventorySearch} placeholder="Buscar producto o SKU..." class="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
				<Button onclick={() => (modalOpen = true)}>+ Nuevo producto</Button>
			</div>
			<Card class="p-0 overflow-hidden">
				<div class="divide-y divide-slate-100">
					{#each filteredInventoryRows as product}
						{@const maxStock = product.max_stock || product.min_stock * 4 || 1}
						{@const stockPct = Math.min(100, Math.max(0, (product.current_stock / maxStock) * 100))}
						{@const isLow = product.current_stock <= product.min_stock}
						{@const isCritical = product.current_stock < product.min_stock * 0.5}
						<div class="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition">
							<div class="min-w-0 flex-1">
								<div class="flex flex-wrap items-center gap-2">
									<p class="font-medium text-slate-900">{product.name}</p>
									{#if isCritical}<Badge tone="rose">Crítico</Badge>{:else if isLow}<Badge tone="amber">Bajo stock</Badge>{/if}
								</div>
								<p class="mt-0.5 text-xs text-slate-400">{product.sku} · {product.unit_of_measure}</p>
							</div>
							<div class="w-40 shrink-0">
								<div class="mb-1 flex justify-between text-xs">
									<span class="font-semibold {isCritical ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-700'}">{product.current_stock} {product.unit_of_measure}</span>
									<span class="text-slate-400">mín {product.min_stock}</span>
								</div>
								<div class="h-1.5 overflow-hidden rounded-full bg-slate-100">
									<div class="h-full rounded-full transition-all {isCritical ? 'bg-rose-500' : isLow ? 'bg-amber-400' : 'bg-emerald-500'}" style="width:{stockPct}%"></div>
								</div>
							</div>
							<p class="w-20 shrink-0 text-right text-sm font-semibold text-slate-700">{formatCurrency(product.cost_price ?? 0)}/u</p>
							<a href="/{data.module}/{product.id}" class="shrink-0 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100">Ver →</a>
						</div>
					{/each}
					{#if filteredInventoryRows.length === 0}
						<p class="py-10 text-center text-sm text-slate-400">Sin resultados{inventorySearch ? ` para "${inventorySearch}"` : ''}</p>
					{/if}
				</div>
			</Card>
		</div>

	<!-- Reservations: main list grouped by date -->
	{:else if data.module === 'reservations' && !data.subview}
		<div class="grid gap-6 xl:grid-cols-12">
			<div class="xl:col-span-8 space-y-4">
				<div class="flex items-center gap-3">
					<input bind:value={reservationDateFilter} type="date" class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
					{#if reservationDateFilter}<button type="button" onclick={() => (reservationDateFilter = '')} class="text-xs text-slate-400 hover:text-slate-600">× Limpiar</button>{/if}
					<div class="ml-auto"><Button onclick={() => (modalOpen = true)}>+ Nueva reserva</Button></div>
				</div>
				{#each reservationGroups as [date, reservations]}
					<Card class="p-0 overflow-hidden">
						<div class="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
							<p class="font-semibold capitalize text-slate-800">{new Date(date + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
							<div class="flex items-center gap-2 text-xs text-slate-400">
								<span>{(reservations as any[]).reduce((s: number, r: any) => s + (r.party_size ?? 0), 0)} covers</span>
								<span class="text-slate-300">·</span>
								<span>{(reservations as any[]).length} reservas</span>
							</div>
						</div>
						<div class="divide-y divide-slate-50">
							{#each (reservations as any[]).sort((a: any, b: any) => (a.time ?? '').localeCompare(b.time ?? '')) as res}
								<div class="flex items-center gap-4 px-5 py-3 transition hover:bg-slate-50">
									<span class="w-12 shrink-0 font-mono text-sm font-semibold text-slate-500">{res.time}</span>
									<div class="min-w-0 flex-1">
										<p class="font-medium text-slate-900">{res.guest_name}</p>
										{#if res.special_requests}<p class="truncate text-xs text-slate-400">{res.special_requests}</p>{/if}
									</div>
									<span class="shrink-0 text-sm font-medium text-slate-600">{res.party_size} pax</span>
									<Badge tone={getStatusTone(res.status)}>{translateLabel(res.status)}</Badge>
									<a href="/{data.module}/{res.id}" class="shrink-0 text-xs font-medium text-blue-600 hover:underline">Ver →</a>
								</div>
							{/each}
						</div>
					</Card>
				{/each}
				{#if reservationGroups.length === 0}
					<div class="flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-16">
						<p class="text-slate-400">No hay reservas para la fecha seleccionada</p>
					</div>
				{/if}
			</div>
			<div class="xl:col-span-4 space-y-4">
				<Card>
					<p class="section-title">No-show risk</p>
					<h2 class="mt-1 text-lg font-semibold text-slate-900">Reservas confirmadas</h2>
					<div class="mt-4 space-y-3">
						{#each data.rows.filter((r: any) => r.status === 'confirmed' || r.status === 'pending').slice(0, 6) as reservation}
							{@const prob = predictNoShowProbability(reservation)}
							<div class="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
								<div class="min-w-0 flex-1">
									<p class="text-sm font-medium text-slate-900">{reservation.guest_name}</p>
									<p class="text-xs text-slate-400">{reservation.date} {reservation.time}</p>
								</div>
								<Badge tone={prob > 0.3 ? 'rose' : prob > 0.15 ? 'amber' : 'emerald'}>{formatPercent(prob * 100)}</Badge>
							</div>
						{/each}
					</div>
				</Card>
			</div>
		</div>

	<!-- Staff: employee grid by department -->
	{:else if data.module === 'staff' && !data.subview}
		<div class="space-y-4">
			<div class="flex flex-wrap items-center gap-2">
				{#each ['all', 'kitchen', 'service', 'bar', 'management', 'admin'] as dept}
					{@const label = dept === 'all' ? 'Todos' : dept === 'kitchen' ? 'Cocina' : dept === 'service' ? 'Sala' : dept === 'bar' ? 'Barra' : dept === 'management' ? 'Gestión' : 'Admin'}
					{@const count = dept === 'all' ? data.rows.length : data.rows.filter((r: any) => r.department === dept).length}
					{#if count > 0 || dept === 'all'}
						<button type="button" onclick={() => (staffDeptFilter = dept)} class="rounded-full px-4 py-1.5 text-sm font-medium transition {staffDeptFilter === dept ? 'bg-slate-900 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}">{label} ({count})</button>
					{/if}
				{/each}
				<div class="ml-auto"><Button onclick={() => (modalOpen = true)}>+ Nuevo empleado</Button></div>
			</div>
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{#each data.rows.filter((r: any) => staffDeptFilter === 'all' || r.department === staffDeptFilter) as emp}
					{@const initials = `${(emp.first_name?.[0] ?? '').toUpperCase()}${(emp.last_name?.[0] ?? '').toUpperCase()}`}
					{@const deptColor = emp.department === 'kitchen' ? 'bg-orange-100 text-orange-700' : emp.department === 'service' ? 'bg-blue-100 text-blue-700' : emp.department === 'bar' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-700'}
					<a href="/{data.module}/{emp.id}" class="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-md">
						<div class="mb-3 flex items-start justify-between">
							<div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-lg font-semibold text-slate-700">{initials}</div>
							<div class="flex items-center gap-1">
								<span class="h-2 w-2 rounded-full {emp.is_active ? 'bg-green-400' : 'bg-slate-300'}"></span>
								<span class="text-xs text-slate-400">{emp.is_active ? 'Activo' : 'Baja'}</span>
							</div>
						</div>
						<p class="font-semibold text-slate-900">{emp.first_name} {emp.last_name}</p>
						<p class="mt-0.5 text-sm text-slate-500">{emp.position}</p>
						<div class="mt-3 flex items-center justify-between">
							<span class="rounded-full px-2 py-0.5 text-xs font-medium {deptColor}">{translateLabel(emp.department)}</span>
							{#if emp.salary_monthly}<span class="text-xs text-slate-400">{formatCurrency(emp.salary_monthly)}/mes</span>{/if}
						</div>
					</a>
				{/each}
			</div>
		</div>

	<!-- Reputation: review cards with AI responses -->
	{:else if data.module === 'reputation'}
		<div class="grid gap-6 xl:grid-cols-12">
			<div class="xl:col-span-8 space-y-4">
				<div class="flex flex-wrap items-center gap-3">
					<select bind:value={reputationFilter} class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-300">
						<option value="all">Todas las plataformas</option>
						{#each [...new Set(data.rows.map((r: any) => String(r.platform)))] as platform}
							<option value={platform}>{platform}</option>
						{/each}
					</select>
					<span class="text-xs text-slate-400">{data.rows.filter((r: any) => reputationFilter === 'all' || r.platform === reputationFilter).length} reseñas</span>
				</div>
				<div class="space-y-3">
					{#each data.rows.filter((r: any) => reputationFilter === 'all' || r.platform === reputationFilter).slice(0, 15) as review}
						<Card class="p-5">
							<div class="flex items-start gap-4">
								<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base font-semibold text-slate-600">{(review.author_name?.[0] ?? '?').toUpperCase()}</div>
								<div class="min-w-0 flex-1">
									<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
										<div class="flex items-center gap-2">
											<p class="font-semibold text-slate-900">{review.author_name}</p>
											<Badge tone="sky">{translateLabel(review.platform)}</Badge>
										</div>
										<div class="flex items-center gap-0.5">
											{#each [1,2,3,4,5] as star}
												<span class="text-sm {star <= review.rating ? 'text-amber-400' : 'text-slate-200'}">★</span>
											{/each}
										</div>
									</div>
									{#if review.text}<p class="text-sm leading-relaxed text-slate-600">{review.text}</p>{/if}
									{#if !review.response}
										<div class="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
											<p class="mb-1 text-xs font-semibold text-blue-600">Sugerencia IA</p>
											<p class="text-xs leading-relaxed text-blue-700">{generateReviewResponse(review)}</p>
										</div>
									{:else}
										<div class="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
											<p class="mb-1 text-xs font-semibold text-emerald-600">Respondida</p>
											<p class="text-xs leading-relaxed text-emerald-700">{review.response}</p>
										</div>
									{/if}
								</div>
							</div>
						</Card>
					{/each}
				</div>
			</div>
			<div class="xl:col-span-4 space-y-4">
				<Card>
					<p class="text-xs font-semibold uppercase tracking-widest text-slate-400">Rating medio</p>
					<p class="mt-2 text-5xl font-bold text-slate-900">{(data.rows.reduce((s: number, r: any) => s + (r.rating ?? 0), 0) / Math.max(data.rows.length, 1)).toFixed(1)}</p>
					<div class="mt-2 flex gap-0.5">
						{#each [1,2,3,4,5] as star}
							<span class="text-xl text-amber-400">★</span>
						{/each}
					</div>
					<p class="mt-2 text-sm text-slate-400">{data.rows.length} reseñas totales</p>
				</Card>
				<Card>
					<p class="section-title mb-3">Sentimiento</p>
					<div class="space-y-3">
						{#each [{ k: 'positive', label: 'Positivas', bar: 'bg-emerald-500' }, { k: 'neutral', label: 'Neutrales', bar: 'bg-amber-400' }, { k: 'negative', label: 'Negativas', bar: 'bg-rose-500' }] as s}
							{@const count = data.rows.filter((r: any) => r.sentiment === s.k).length}
							{@const pct = Math.round((count / Math.max(data.rows.length, 1)) * 100)}
							<div class="flex items-center gap-3">
								<span class="w-20 text-sm font-medium text-slate-700">{s.label}</span>
								<div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
									<div class="h-full rounded-full {s.bar}" style="width:{pct}%"></div>
								</div>
								<span class="w-6 text-right text-xs font-medium text-slate-600">{count}</span>
							</div>
						{/each}
					</div>
				</Card>
				<Card class="p-5">
					<p class="section-title mb-2">Sin responder</p>
					<p class="text-3xl font-bold text-amber-500">{data.rows.filter((r: any) => !r.response).length}</p>
					<p class="mt-1 text-sm text-slate-400">reseñas pendientes</p>
				</Card>
			</div>
		</div>

	<!-- CRM: customer cards with tier badges -->
	{:else if data.module === 'crm' && !data.subview}
		<div class="space-y-4">
			<div class="flex flex-wrap items-center gap-2">
				{#each ['all', 'vip', 'loyal', 'regular', 'new', 'at_risk'] as seg}
					{@const label = seg === 'all' ? 'Todos' : seg === 'vip' ? 'VIP' : seg === 'loyal' ? 'Fiel' : seg === 'regular' ? 'Regular' : seg === 'new' ? 'Nuevo' : 'En riesgo'}
					{@const count = seg === 'all' ? data.rows.length : data.rows.filter((r: any) => r.segment === seg).length}
					{#if count > 0 || seg === 'all'}
						<button type="button" onclick={() => (crmSegmentFilter = seg)} class="rounded-full px-4 py-1.5 text-sm font-medium transition {crmSegmentFilter === seg ? 'bg-slate-900 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}">{label} ({count})</button>
					{/if}
				{/each}
				<div class="ml-auto"><Button onclick={() => (modalOpen = true)}>+ Nuevo cliente</Button></div>
			</div>
			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.rows.filter((r: any) => crmSegmentFilter === 'all' || r.segment === crmSegmentFilter).slice(0, 24) as customer}
					{@const tierColor = customer.loyalty_tier === 'platinum' ? 'bg-violet-100 text-violet-700' : customer.loyalty_tier === 'gold' ? 'bg-amber-100 text-amber-700' : customer.loyalty_tier === 'silver' ? 'bg-slate-200 text-slate-700' : 'bg-orange-100 text-orange-700'}
					{@const segTone = customer.segment === 'vip' ? 'rose' : customer.segment === 'loyal' ? 'emerald' : customer.segment === 'new' ? 'sky' : customer.segment === 'at_risk' ? 'amber' : 'neutral'}
					<a href="/{data.module}/{customer.id}" class="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-md">
						<div class="mb-3 flex items-start justify-between gap-2">
							<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700">{(customer.first_name?.[0] ?? '').toUpperCase()}{(customer.last_name?.[0] ?? '').toUpperCase()}</div>
							<span class="rounded-full px-2 py-0.5 text-xs font-semibold {tierColor}">{customer.loyalty_tier ?? 'bronze'}</span>
						</div>
						<p class="font-semibold text-slate-900">{customer.first_name} {customer.last_name}</p>
						{#if customer.email}<p class="mt-0.5 truncate text-xs text-slate-400">{customer.email}</p>{/if}
						<div class="mt-3 flex items-center justify-between gap-2">
							<div>
								<p class="text-xs text-slate-400">Gasto total</p>
								<p class="text-sm font-bold text-slate-900">{formatCurrency(customer.total_spent ?? 0)}</p>
							</div>
							<div class="text-right">
								<p class="text-xs text-slate-400">Visitas</p>
								<p class="text-sm font-bold text-slate-900">{customer.total_visits ?? 0}</p>
							</div>
							<Badge tone={segTone as any}>{translateLabel(customer.segment)}</Badge>
						</div>
					</a>
				{/each}
			</div>
		</div>

	<!-- Suppliers: rating cards -->
	{:else if data.module === 'suppliers' && !data.subview}
		<div class="space-y-4">
			<div class="flex items-center justify-between">
				<p class="text-sm text-slate-500">{data.rows.length} proveedores registrados</p>
				<Button onclick={() => (modalOpen = true)}>+ Nuevo proveedor</Button>
			</div>
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.rows as supplier}
					{@const rating = Number(supplier.rating ?? 0)}
					<a href="/{data.module}/{supplier.id}" class="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-md">
						<div class="mb-3 flex items-start justify-between">
							<div class="min-w-0">
								<p class="font-bold text-slate-900">{supplier.name}</p>
								{#if supplier.contact_name}<p class="mt-0.5 text-sm text-slate-500">{supplier.contact_name}</p>{/if}
							</div>
							{#if supplier.is_active !== false}<Badge tone="emerald">Activo</Badge>{:else}<Badge tone="rose">Inactivo</Badge>{/if}
						</div>
						<div class="mb-3 flex items-center gap-1">
							{#each [1,2,3,4,5] as star}
								<span class="text-base {star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-200'}">★</span>
							{/each}
							<span class="ml-1 text-sm font-semibold text-slate-700">{rating.toFixed(1)}</span>
						</div>
						<div class="space-y-1 text-xs text-slate-500">
							{#if supplier.phone}<p>📞 {supplier.phone}</p>{/if}
							{#if supplier.payment_terms_days}<p>💳 Pago a {supplier.payment_terms_days} días</p>{/if}
						</div>
					</a>
				{/each}
			</div>
		</div>

	<!-- Events: pipeline kanban -->
	{:else if data.module === 'events'}
		<div class="space-y-4">
			<div class="flex items-center justify-between">
				<p class="text-sm text-slate-500">{data.rows.length} eventos registrados</p>
				<Button onclick={() => (modalOpen = true)}>+ Nuevo evento</Button>
			</div>
			<div class="grid gap-4 lg:grid-cols-5">
				{#each [{ status: 'inquiry', label: 'Consulta', icon: '📧' }, { status: 'quoted', label: 'Presupuesto', icon: '📋' }, { status: 'confirmed', label: 'Confirmado', icon: '✅' }, { status: 'in_progress', label: 'En curso', icon: '🎉' }, { status: 'completed', label: 'Completado', icon: '✔️' }] as col}
					{@const colEvents = data.rows.filter((r: any) => r.status === col.status)}
					<div class="space-y-3">
						<div class="flex items-center gap-2 px-1">
							<span class="text-base">{col.icon}</span>
							<p class="text-xs font-semibold uppercase tracking-widest text-slate-500">{col.label}</p>
							<span class="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">{colEvents.length}</span>
						</div>
						{#each colEvents as event}
							<a href="/{data.module}/{event.id}" class="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-md">
								<p class="text-sm font-semibold leading-snug text-slate-900">{event.name}</p>
								<p class="mt-1 text-xs text-slate-400">{event.date}</p>
								<div class="mt-2 flex items-center justify-between">
									<span class="text-xs text-slate-500">{event.guest_count} inv.</span>
									{#if event.budget_amount}<span class="text-xs font-semibold text-slate-700">{formatCurrency(event.budget_amount)}</span>{/if}
								</div>
							</a>
						{/each}
						{#if colEvents.length === 0}
							<div class="rounded-2xl border-2 border-dashed border-slate-200 p-4 text-center text-xs text-slate-300">Sin eventos</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>

	<!-- Maintenance: equipment status board -->
	{:else if data.module === 'maintenance'}
		<div class="space-y-4">
			<div class="flex items-center justify-between">
				<p class="text-sm text-slate-500">{data.rows.length} equipos registrados</p>
				<Button onclick={() => (modalOpen = true)}>+ Registrar equipo</Button>
			</div>
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{#each data.rows as equipment}
					{@const statusColor = equipment.status === 'operational' ? 'border-emerald-200 bg-emerald-50' : equipment.status === 'needs_maintenance' ? 'border-amber-200 bg-amber-50' : equipment.status === 'broken' ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'}
					{@const statusIcon = equipment.status === 'operational' ? '✅' : equipment.status === 'needs_maintenance' ? '⚠️' : equipment.status === 'broken' ? '🔴' : '⬜'}
					{@const statusLabel = equipment.status === 'operational' ? 'Operativo' : equipment.status === 'needs_maintenance' ? 'Mantenimiento' : equipment.status === 'broken' ? 'Averiado' : equipment.status}
					{@const badgeTone = equipment.status === 'operational' ? 'emerald' : equipment.status === 'needs_maintenance' ? 'amber' : 'rose'}
					<a href="/{data.module}/{equipment.id}" class="block rounded-2xl border p-5 transition hover:shadow-md {statusColor}">
						<div class="mb-3 flex items-start justify-between">
							<span class="text-2xl">{statusIcon}</span>
							<Badge tone={badgeTone as any}>{statusLabel}</Badge>
						</div>
						<p class="font-bold text-slate-900">{equipment.name}</p>
						<p class="mt-0.5 text-sm text-slate-500">{equipment.category}</p>
						{#if equipment.location}<p class="mt-2 text-xs text-slate-400">📍 {equipment.location}</p>{/if}
						{#if equipment.model}<p class="text-xs text-slate-400">{equipment.model}</p>{/if}
					</a>
				{/each}
			</div>
		</div>

	<!-- Default list view -->
	{:else}
		<div class="grid gap-6 xl:grid-cols-12">
			<Card class="xl:col-span-8">
				<div class="mb-4 flex items-center justify-between gap-4">
					<div>
						<p class="section-title">Listado</p>
						<h2 class="mt-2 text-xl font-semibold text-slate-900">{data.title}</h2>
					</div>
					{#if data.formFields.length && !data.subview}
						<Button onclick={() => (modalOpen = true)}>Crear registro</Button>
					{/if}
				</div>
				<DataTable rows={data.rows} columns={data.columns} emptyMessage="No hay registros en este módulo." detailBaseHref={data.formFields.length ? `/${data.module}` : undefined} />
			</Card>

			<Card class="xl:col-span-4">
				<p class="section-title">Contexto operativo</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Lecturas rápidas</h2>
				<div class="mt-4 space-y-3 text-sm text-slate-600">
					{#if data.module === 'purchasing'}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Sugerencias de compra</p>
						{#each generatePurchaseSuggestions().slice(0, 5) as suggestion}
							<div class="rounded-2xl border border-slate-200 p-4">
								<p class="font-medium text-slate-900">{suggestion.product}</p>
								<p>{suggestion.reason}</p>
							</div>
						{/each}
					{:else if data.module === 'recipes' && !data.subview}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Ingeniería de menú</p>
						{#each calculateMenuEngineering(data.rows.slice(0, 8)) as recipe}
							<div class="rounded-2xl border border-slate-200 p-4">
								<div class="flex items-center justify-between">
									<p class="font-medium text-slate-900">{recipe.name}</p>
									<Badge tone={recipe.quadrant === 'estrella' ? 'emerald' : recipe.quadrant === 'perro' ? 'rose' : 'amber'}>{recipe.quadrant}</Badge>
								</div>
							</div>
						{/each}
					{:else if data.module === 'reservations' && !data.subview}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Probabilidad no-show</p>
						{#each data.rows.filter((r: any) => r.status === 'confirmed' || r.status === 'pending').slice(0, 5) as reservation}
							{@const prob = predictNoShowProbability(reservation)}
							<div class="rounded-2xl border border-slate-200 p-4">
								<div class="flex items-center justify-between">
									<div>
										<p class="font-medium text-slate-900">{reservation.guest_name}</p>
										<p class="text-xs text-slate-400">{reservation.date} · {reservation.time}</p>
									</div>
									<Badge tone={prob > 0.3 ? 'rose' : prob > 0.15 ? 'amber' : 'emerald'}>{formatPercent(prob * 100)}</Badge>
								</div>
							</div>
						{/each}
					{:else if data.module === 'reputation'}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Respuestas sugeridas (IA)</p>
						{#each data.rows.filter((r: any) => !r.response).slice(0, 3) as review}
							<div class="rounded-2xl border border-slate-200 p-4">
								<div class="mb-2 flex items-center justify-between">
									<p class="font-medium text-slate-900">{review.author_name}</p>
									<Badge tone={review.sentiment === 'positive' ? 'emerald' : review.sentiment === 'negative' ? 'rose' : 'amber'}>{translateLabel(review.platform)}</Badge>
								</div>
								<p class="text-xs italic text-slate-400">"{review.text?.slice(0, 80) ?? ''}..."</p>
								<p class="mt-2 rounded-xl bg-blue-50 p-2 text-xs text-blue-700">{generateReviewResponse(review)}</p>
							</div>
						{/each}
					{:else if data.module === 'staff' && data.subview === 'shifts'}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Resumen de turnos</p>
						{@const shiftTypes = ['morning', 'afternoon', 'night', 'split']}
						{#each shiftTypes as type}
							{@const count = data.rows.filter((r: any) => r.shift_type === type).length}
							{#if count > 0}
								<div class="flex items-center justify-between rounded-xl border border-slate-100 p-3">
									<span class="font-medium text-slate-700">{type === 'morning' ? 'Mañana' : type === 'afternoon' ? 'Tarde' : type === 'night' ? 'Noche' : 'Partido'}</span>
									<Badge tone="sky">{count}</Badge>
								</div>
							{/if}
						{/each}
					{:else if data.module === 'events'}
						<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Pipeline de eventos</p>
						{@const statuses = ['inquiry', 'quoted', 'confirmed', 'in_progress', 'completed']}
						{#each statuses as status}
							{@const count = data.rows.filter((r: any) => r.status === status).length}
							{#if count > 0}
								<div class="flex items-center justify-between rounded-xl border border-slate-100 p-3">
									<span class="font-medium text-slate-700">{status === 'inquiry' ? 'Consulta' : status === 'quoted' ? 'Presupuestado' : status === 'confirmed' ? 'Confirmado' : status === 'in_progress' ? 'En curso' : 'Completado'}</span>
									<Badge tone={getStatusTone(status)}>{count}</Badge>
								</div>
							{/if}
						{/each}
					{:else}
						<p class="text-slate-400">Los registros se gestionan en memoria durante esta sesión de navegación. Las mutaciones (crear, editar, eliminar) son funcionales.</p>
						{#if data.module === 'crm' && data.subview === 'loyalty'}
							<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 mt-4">Transacciones recientes</p>
							{#each (data.extra?.transactions ?? []).slice(0, 5) as tx}
								<div class="rounded-xl border border-slate-100 p-3">
									<div class="flex justify-between">
										<Badge tone={tx.type === 'earned' ? 'emerald' : tx.type === 'redeemed' ? 'amber' : 'slate'}>{translateLabel(tx.type)}</Badge>
										<span class="font-semibold">{tx.points > 0 ? '+' : ''}{tx.points} pts</span>
									</div>
								</div>
							{/each}
						{/if}
					{/if}
				</div>
			</Card>
		</div>
	{/if}

	<!-- Create Modal -->
	<Modal open={modalOpen} title={`Nuevo registro — ${data.title}`} onClose={() => (modalOpen = false)}>
		<form method="POST" action="?/mutate" class="grid gap-4 md:grid-cols-2">
			<input type="hidden" name="module" value={data.module} />
			<input type="hidden" name="intent" value="create" />
			{#each data.formFields as field}
				{#if field.options}
					<div>
						<label for={`create-${field.name}`} class="mb-1 block text-sm font-medium text-slate-700">{field.label}</label>
						<select id={`create-${field.name}`} name={field.name} class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100">
							{#each field.options as opt}
								<option value={opt}>{opt}</option>
							{/each}
						</select>
					</div>
				{:else}
					<Input name={field.name} type={field.type ?? 'text'} label={field.label} />
				{/if}
			{/each}
			<div class="md:col-span-2 flex gap-3">
				<Button type="submit">Crear</Button>
				<Button type="button" variant="secondary" onclick={() => (modalOpen = false)}>Cancelar</Button>
			</div>
		</form>
	</Modal>

	<!-- Delete Confirm Modal -->
	<Modal open={deleteConfirmOpen} title="Confirmar eliminación" onClose={() => (deleteConfirmOpen = false)}>
		<p class="mb-4 text-sm text-slate-600">¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.</p>
		<form method="POST" action="?/mutate" class="flex gap-3">
			<input type="hidden" name="module" value={data.module} />
			<input type="hidden" name="intent" value="delete" />
			<input type="hidden" name="id" value={deleteId} />
			<Button type="submit" variant="danger">Eliminar</Button>
			<Button type="button" variant="secondary" onclick={() => (deleteConfirmOpen = false)}>Cancelar</Button>
		</form>
	</Modal>
</div>