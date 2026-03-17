<script lang="ts">
	import { slide } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { SvelteSet } from 'svelte/reactivity';
	import { ChefHat, ChevronDown, ChevronLeft, ChevronRight, LogOut } from 'lucide-svelte';

	import { NAV_SECTIONS } from '$lib/utils/constants';
	import { sidebarStore } from '$lib/stores/sidebar.svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { cn, getInitials } from '$lib/utils/helpers';

	let { pathname } = $props<{ pathname: string }>();
	let expandedItems = new SvelteSet<string>();

	function toggleExpand(href: string) {
		if (expandedItems.has(href)) {
			expandedItems.delete(href);
		} else {
			expandedItems.add(href);
		}
	}

	$effect(() => {
		for (const section of NAV_SECTIONS) {
			for (const item of section.items) {
				if (item.children && pathname.startsWith(item.href)) {
					expandedItems.add(item.href);
				}
			}
		}
	});
</script>

<aside class={cn('hidden h-screen shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-white lg:flex', sidebarStore.collapsed ? 'w-18' : 'w-70')}>
	<div class="flex items-center justify-between border-b border-slate-800 px-4 py-5">
		<a href="/dashboard" class="flex items-center gap-3 overflow-hidden">
			<div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
				<ChefHat size={20} />
			</div>
			{#if !sidebarStore.collapsed}
				<div>
					<p class="text-lg font-bold">HospOS</p>
					<p class="text-xs text-slate-400">Gestión integral hostelera</p>
				</div>
			{/if}
		</a>
		<button class="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white" onclick={() => sidebarStore.toggleCollapsed()}>
			{#if sidebarStore.collapsed}<ChevronRight size={18} />{:else}<ChevronLeft size={18} />{/if}
		</button>
	</div>

	<nav class="flex-1 overflow-y-auto px-3 py-4">
		{#each NAV_SECTIONS as section}
			<div class="mb-6">
				{#if !sidebarStore.collapsed}
					<p class="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">{section.label}</p>
				{/if}
				<div class="space-y-1">
					{#each section.items as item}
						{@const Icon = item.icon}
						{@const isActive = pathname === item.href || (pathname.startsWith(item.href + '/') && !section.items.some(s => s.href !== item.href && pathname.startsWith(s.href)))}
						{@const isExpanded = expandedItems.has(item.href)}
						<div>
							<div class="flex items-center">
								<a
									href={item.href}
									class={cn(
										'flex flex-1 items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition',
										isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/25' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
									)}
								>
									<Icon size={18} />
									{#if !sidebarStore.collapsed}
										<span class="truncate">{item.label}</span>
										{#if item.badge}
											<span class="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{item.badge}</span>
										{/if}
									{/if}
								</a>
								{#if item.children?.length && !sidebarStore.collapsed}
									<button class="rounded-xl p-2 text-slate-400 hover:text-white" onclick={() => toggleExpand(item.href)}>
										<ChevronDown size={14} class={cn('transition-transform duration-200', isExpanded && 'rotate-180')} />
									</button>
								{/if}
							</div>
							{#if item.children?.length && isExpanded && !sidebarStore.collapsed}
								<div
									transition:slide={{ duration: 220, easing: cubicOut }}
									class="ml-9 mt-1 space-y-1 border-l border-slate-700 pl-3"
								>
									{#each item.children as child}
										<a
											href={child.href}
											class={cn(
												'block rounded-xl px-3 py-2 text-sm transition',
												pathname === child.href ? 'bg-slate-800 font-medium text-white' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
											)}
										>
											{child.label}
										</a>
									{/each}
								</div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</nav>

	<div class="border-t border-slate-800 p-3">
		<div class="flex items-center gap-3 rounded-2xl bg-slate-900 px-3 py-3">
			<div class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold">{getInitials(authStore.userName)}</div>
			{#if !sidebarStore.collapsed}
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-semibold">{authStore.userName}</p>
					<p class="truncate text-xs text-slate-400">{authStore.session?.role}</p>
				</div>
				<form method="POST" action="/login?/logout">
					<button type="submit" class="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white" title="Cerrar sesión">
						<LogOut size={16} />
					</button>
				</form>
			{/if}
		</div>
	</div>
</aside>