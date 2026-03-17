<script lang="ts">
	import BarChart from '$lib/components/charts/BarChart.svelte';
	import LineChart from '$lib/components/charts/LineChart.svelte';
	import PageHeader from '$lib/components/layout/PageHeader.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import StatCard from '$lib/components/ui/StatCard.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { QUICK_ACTIONS } from '$lib/utils/constants';
	import { formatCompactCurrency, formatCurrency, formatDate, formatPercent, formatRelativeTime } from '$lib/utils/formatters';
	import { translateLabel } from '$lib/utils/helpers';
	import { filtersStore } from '$lib/stores/filters.svelte';

	let { data } = $props();

	const filteredAnalytics = $derived(
		data.analytics.filter((day: any) => day.date >= filtersStore.dateRange.from && day.date <= filtersStore.dateRange.to)
	);

	const revenueDelta = $derived.by(() => data.previous ? (((data.latest?.total_revenue ?? 0) - data.previous.total_revenue) / data.previous.total_revenue) * 100 : 0);
	const coversDelta = $derived.by(() => data.previous ? (((data.latest?.total_covers ?? 0) - data.previous.total_covers) / Math.max(data.previous.total_covers, 1)) * 100 : 0);
	const ticketDelta = $derived.by(() => data.previous ? (((data.latest?.average_ticket ?? 0) - data.previous.average_ticket) / Math.max(data.previous.average_ticket, 1)) * 100 : 0);
	const occupancyDelta = $derived.by(() => data.previous ? (((data.latest?.occupancy_rate ?? 0) - data.previous.occupancy_rate) / Math.max(data.previous.occupancy_rate, 1)) * 100 : 0);
</script>

<svelte:head>
	<title>Dashboard | HospOS</title>
</svelte:head>

<div class="space-y-6">
	<PageHeader title="Dashboard ejecutivo" description="Vista operativa diaria de La Braseria de Carmen con ventas, reservas, alertas, reputación y control sanitario." actionLabel="Nueva reserva" actionHref="/reservations" secondaryLabel="Ver analytics" secondaryHref="/analytics" />

	<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
		<StatCard label="Ventas hoy" value={formatCurrency(data.latest?.total_revenue ?? 0)} delta={revenueDelta} caption="Comparativa frente a ayer" />
		<StatCard label="Covers hoy" value={String(data.latest?.total_covers ?? 0)} delta={coversDelta} caption="Capacidad gestionada por sala y terraza" />
		<StatCard label="Ticket medio" value={formatCurrency(data.latest?.average_ticket ?? 0)} delta={ticketDelta} caption="Tendencia del último servicio" />
		<StatCard label="Ocupación" value={formatPercent(data.latest?.occupancy_rate ?? 0)} delta={occupancyDelta} caption="Incluye sala principal, terraza y privado" />
	</div>

	<div class="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
		<Card>
			<div class="mb-4 flex items-end justify-between gap-4">
				<div>
					<p class="section-title">Ventas</p>
					<h2 class="mt-2 text-xl font-semibold text-slate-900">{filtersStore.dateRange.label}</h2>
				</div>
				<p class="text-sm text-slate-500">{formatCompactCurrency(filteredAnalytics.reduce((sum: number, day: any) => sum + day.total_revenue, 0))} acumulados</p>
			</div>
			<LineChart labels={filteredAnalytics.map((day: any) => formatDate(day.date, 'dd/MM'))} values={filteredAnalytics.map((day: any) => day.total_revenue)} label="Ventas" />
		</Card>

		<Card>
			<div class="mb-4">
				<p class="section-title">Covers por servicio</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">{filtersStore.dateRange.label}</h2>
			</div>
			<BarChart labels={filteredAnalytics.map((day: any) => formatDate(day.date, 'EEE'))} values={filteredAnalytics.map((day: any) => day.total_covers)} label="Covers" />
		</Card>
	</div>

	<div class="grid gap-6 xl:grid-cols-12">
		<Card class="xl:col-span-5">
			<div class="mb-4 flex items-center justify-between">
				<div>
					<p class="section-title">Reservas</p>
					<h2 class="mt-2 text-xl font-semibold text-slate-900">Servicio de hoy</h2>
				</div>
				<Badge tone="sky">{data.todayReservations.length} turnos</Badge>
			</div>
			<div class="space-y-3">
				{#each data.todayReservations as reservation}
					<div class="flex items-center justify-between rounded-2xl border border-slate-200 p-3">
						<div>
							<p class="font-medium text-slate-900">{reservation.guest_name}</p>
							<p class="text-sm text-slate-500">{reservation.party_size} pax · {reservation.time}</p>
						</div>
						<Badge tone={reservation.status === 'confirmed' ? 'emerald' : reservation.status === 'pending' ? 'amber' : 'sky'}>{translateLabel(reservation.status)}</Badge>
					</div>
				{/each}
			</div>
		</Card>

		<Card class="xl:col-span-3">
			<div class="mb-4">
				<p class="section-title">Alertas</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Operativas</h2>
			</div>
			<div class="space-y-3">
				{#each data.lowStock.slice(0, 5) as product}
					<div class="rounded-2xl border border-amber-200 bg-amber-50 p-3">
						<p class="font-medium text-slate-900">{product.name}</p>
						<p class="text-sm text-slate-600">Stock actual {product.current_stock} {product.unit_of_measure}</p>
					</div>
				{/each}
				<div class="rounded-2xl border border-rose-200 bg-rose-50 p-3">
					<p class="font-medium text-slate-900">IVA neto estimado</p>
					<p class="text-sm text-slate-600">{formatCurrency(data.taxSummary.saldo)}</p>
				</div>
			</div>
		</Card>

		<Card class="xl:col-span-4">
			<div class="mb-4 flex items-center justify-between">
				<div>
					<p class="section-title">Reseñas</p>
					<h2 class="mt-2 text-xl font-semibold text-slate-900">Últimas opiniones</h2>
				</div>
				<a href="/reputation" class="text-sm font-medium text-blue-600">Ver todo</a>
			</div>
			<div class="space-y-3">
				{#each data.reviews as review}
					<div class="rounded-2xl border border-slate-200 p-3">
						<div class="mb-2 flex items-center justify-between gap-3">
							<p class="font-medium text-slate-900">{review.author_name}</p>
							<Badge tone={review.sentiment === 'positive' ? 'emerald' : review.sentiment === 'negative' ? 'rose' : 'amber'}>{translateLabel(review.platform)}</Badge>
						</div>
						<p class="text-sm text-slate-500">{review.text}</p>
						<p class="mt-2 text-xs text-slate-400">{formatRelativeTime(review.published_at)}</p>
					</div>
				{/each}
			</div>
		</Card>
	</div>

	<div class="grid gap-6 xl:grid-cols-12">
		<Card class="xl:col-span-5">
			<div class="mb-4">
				<p class="section-title">Tesorería</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Saldos bancarios</h2>
			</div>
			<div class="space-y-3">
				{#each data.accounts as account}
					<div class="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
						<div>
							<p class="font-medium text-slate-900">{account.name}</p>
							<p class="text-sm text-slate-500">{account.bank_name}</p>
						</div>
						<p class="text-lg font-semibold text-slate-900">{formatCurrency(account.current_balance)}</p>
					</div>
				{/each}
			</div>
		</Card>

		<Card class="xl:col-span-3">
			<div class="mb-4">
				<p class="section-title">APPCC</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Controles activos</h2>
			</div>
			<div class="space-y-3">
				{#each data.haccpDashboard.checkTypes as checkType}
					<div class="rounded-2xl border border-slate-200 p-3">
						<p class="font-medium text-slate-900">{checkType.name}</p>
						<p class="text-sm text-slate-500">Frecuencia {checkType.frequency}</p>
					</div>
				{/each}
			</div>
		</Card>

		<Card class="xl:col-span-4">
			<div class="mb-4">
				<p class="section-title">Acciones rápidas</p>
				<h2 class="mt-2 text-xl font-semibold text-slate-900">Operar en un clic</h2>
			</div>
			<div class="grid gap-3">
				{#each QUICK_ACTIONS as action}
					<a href={action.href} class="rounded-2xl border border-slate-200 p-4 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700">{action.label}</a>
				{/each}
			</div>
		</Card>
	</div>
</div>