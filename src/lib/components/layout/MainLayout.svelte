<script lang="ts">
	import Sidebar from './Sidebar.svelte';
	import Topbar from './Topbar.svelte';
	import MobileNav from './MobileNav.svelte';

	let { pathname, businessName, children } = $props<{ pathname: string; businessName: string; children?: import('svelte').Snippet }>();
</script>

<div class="h-screen overflow-hidden bg-slate-50 text-slate-900 lg:flex">
	<Sidebar {pathname} />
	<div class="flex min-w-0 flex-1 flex-col overflow-y-auto">
		<Topbar {pathname} {businessName} />
		<main class="flex-1 px-5 py-6 pb-28 lg:px-8 lg:pb-8">
			{@render children?.()}
		</main>
	</div>
	<MobileNav {pathname} />
</div>