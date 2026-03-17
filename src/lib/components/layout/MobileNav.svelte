<script lang="ts">
	import { NAV_SECTIONS } from '$lib/utils/constants';

	const items = NAV_SECTIONS.flatMap((section) => section.items).slice(0, 5);
	let { pathname } = $props<{ pathname: string }>();
</script>

<nav class="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden">
	<div class="grid grid-cols-5 gap-2">
		{#each items as item}
			{@const Icon = item.icon}
			<a href={item.href} class={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] ${pathname.startsWith(item.href) ? 'bg-blue-50 text-blue-700' : 'text-slate-500'}`}>
				<Icon size={18} />
				<span>{item.label}</span>
			</a>
		{/each}
	</div>
</nav>