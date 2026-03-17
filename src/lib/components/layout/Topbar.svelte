<script lang="ts">
	import { Bell, CalendarRange, Command, Search } from 'lucide-svelte';
	import { translateLabel } from '$lib/utils/helpers';

	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { notificationsStore } from '$lib/stores/notifications.svelte';
	import { filtersStore, DATE_RANGE_OPTIONS } from '$lib/stores/filters.svelte';
	import { mockDatabase } from '$lib/data/mock-database';
	import { buildBreadcrumbs } from '$lib/utils/helpers';
	import { ROUTE_TITLES } from '$lib/utils/constants';
	import { formatRelativeTime } from '$lib/utils/formatters';

	let { pathname, businessName = 'Negocio actual' } = $props<{ pathname: string; businessName?: string }>();

	let searchOpen = $state(false);
	let search = $state('');
	let notificationsOpen = $state(false);
	let dateDropdownOpen = $state(false);

	$effect(() => {
		function handleKeydown(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
				e.preventDefault();
				searchOpen = !searchOpen;
			}
			if (e.key === 'Escape') {
				searchOpen = false;
				dateDropdownOpen = false;
			}
		}
		function handleClickOutside(e: MouseEvent) {
			const target = e.target as HTMLElement;
			if (dateDropdownOpen && !target.closest('[data-date-dropdown]')) {
				dateDropdownOpen = false;
			}
		}
		document.addEventListener('keydown', handleKeydown);
		document.addEventListener('click', handleClickOutside);
		return () => {
			document.removeEventListener('keydown', handleKeydown);
			document.removeEventListener('click', handleClickOutside);
		};
	});

	const breadcrumbs = $derived(buildBreadcrumbs(pathname, ROUTE_TITLES));
	const searchResults = $derived(
		[
			...mockDatabase.getTable('products').map((item) => ({ type: 'Producto', label: item.name, href: `/inventory/${item.id}` })),
			...mockDatabase.getTable('suppliers').map((item) => ({ type: 'Proveedor', label: item.name, href: `/suppliers/${item.id}` })),
			...mockDatabase.getTable('recipes').filter((item) => !item.is_subrecipe).map((item) => ({ type: 'Receta', label: item.name, href: `/recipes/${item.id}` })),
			...mockDatabase.getTable('employees').map((item) => ({ type: 'Empleado', label: `${item.first_name} ${item.last_name}`, href: `/staff/${item.id}` })),
			...mockDatabase.getTable('customers').map((item) => ({ type: 'Cliente', label: `${item.first_name} ${item.last_name}`, href: `/crm/${item.id}` })),
			...mockDatabase.getTable('reservations').map((item) => ({ type: 'Reserva', label: item.guest_name, href: `/reservations/${item.id}` })),
			...mockDatabase.getTable('issuedInvoices').map((item) => ({ type: 'Factura', label: item.invoice_number, href: `/invoicing/${item.id}` }))
		].filter((item) => !search || `${item.type} ${item.label}`.toLowerCase().includes(search.toLowerCase())).slice(0, 12)
	);
</script>

<div class="sticky top-0 z-20 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
	<div class="flex flex-col gap-4 px-5 py-4 lg:px-8">
		<div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
			<div>
				<div class="mb-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
					{#each breadcrumbs as breadcrumb, index}
						<a href={breadcrumb.href} class="hover:text-slate-900">{breadcrumb.label}</a>
						{#if index < breadcrumbs.length - 1}
							<span>/</span>
						{/if}
					{/each}
				</div>
				<p class="text-sm font-medium text-slate-500">{businessName}</p>
			</div>

			<div class="flex flex-wrap items-center gap-3">
				<button class="flex h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-500 shadow-sm transition hover:border-slate-300" onclick={() => (searchOpen = true)}>
					<Search size={16} />
					<span>Buscar en HospOS</span>
					<span class="ml-3 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-500"><Command size={12} /> K</span>
				</button>

				<div class="relative" data-date-dropdown>
					<button class="flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-600 shadow-sm transition hover:border-slate-300" onclick={() => (dateDropdownOpen = !dateDropdownOpen)}>
						<CalendarRange size={16} />
						<span>{filtersStore.dateRange.label}</span>
						<svg class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
					</button>
					{#if dateDropdownOpen}
						<div class="absolute right-0 mt-2 w-44 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl z-30">
							{#each DATE_RANGE_OPTIONS as option}
								<button
									class="w-full px-4 py-2 text-left text-sm transition hover:bg-slate-50 {filtersStore.dateRange.label === option ? 'font-semibold text-blue-600' : 'text-slate-700'}"
									onclick={() => { filtersStore.setDateRange(option); dateDropdownOpen = false; }}
								>{option}</button>
							{/each}
						</div>
					{/if}
				</div>

				<div class="relative">
					<button class="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600" onclick={() => (notificationsOpen = !notificationsOpen)}>
						<Bell size={18} />
						{#if notificationsStore.unreadCount > 0}
							<span class="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500"></span>
						{/if}
					</button>
					{#if notificationsOpen}
						<div class="absolute right-0 mt-3 w-90 rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl">
							<div class="mb-3 flex items-center justify-between px-2">
								<p class="font-semibold text-slate-900">Notificaciones</p>
								<Badge tone="amber">{notificationsStore.unreadCount} nuevas</Badge>
							</div>
							<div class="space-y-2">
								{#each notificationsStore.items.slice(0, 6) as notification}
									<button class="w-full rounded-2xl border border-slate-100 px-3 py-3 text-left hover:bg-slate-50" onclick={() => notificationsStore.markAsRead(notification.id)}>
										<div class="mb-1 flex items-center justify-between gap-3">
											<p class="font-medium text-slate-900">{notification.title}</p>
											<Badge tone={notification.type === 'error' ? 'rose' : notification.type === 'warning' ? 'amber' : 'sky'}>{translateLabel(notification.type)}</Badge>
										</div>
										<p class="text-sm text-slate-500">{notification.message}</p>
										<p class="mt-2 text-xs text-slate-400">{formatRelativeTime(notification.created_at)}</p>
									</button>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

{#if searchOpen}
	<div class="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 p-4 pt-24 backdrop-blur-sm" role="presentation" tabindex="-1" onclick={() => (searchOpen = false)} onkeydown={(event) => event.key === 'Escape' && (searchOpen = false)}>
		<div class="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl" role="presentation" onclick={(event) => event.stopPropagation()}>
			<div class="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
				<Search size={18} class="text-slate-400" />
				<input bind:value={search} class="w-full border-0 bg-transparent text-sm outline-none" placeholder="Buscar productos, proveedores, recetas, clientes o facturas..." />
				<Button variant="ghost" size="sm" onclick={() => (searchOpen = false)}>Cerrar</Button>
			</div>
			<div class="mt-4 space-y-2">
				{#each searchResults as result}
					<a href={result.href} class="flex items-center justify-between rounded-2xl px-3 py-3 hover:bg-slate-50">
						<div>
							<p class="font-medium text-slate-900">{result.label}</p>
							<p class="text-sm text-slate-500">{result.type}</p>
						</div>
						<Badge tone="sky">Abrir</Badge>
					</a>
				{/each}
			</div>
		</div>
	</div>
{/if}