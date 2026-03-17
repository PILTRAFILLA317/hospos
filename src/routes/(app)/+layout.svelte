<script lang="ts">
	import { page } from '$app/state';

	import MainLayout from '$lib/components/layout/MainLayout.svelte';

	let { data, children } = $props<{ data: App.PageData; children?: import('svelte').Snippet }>();
</script>

<MainLayout pathname={page.url.pathname} businessName={data.business?.name ?? 'HospOS'}>
	{@render children()}
</MainLayout>