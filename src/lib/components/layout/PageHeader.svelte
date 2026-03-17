<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';

	let {
		title,
		description = '',
		actionLabel,
		actionHref = '#',
		onaction,
		secondaryLabel,
		secondaryHref = '#'
	} = $props<{
		title: string;
		description?: string;
		actionLabel?: string;
		actionHref?: string;
		onaction?: () => void;
		secondaryLabel?: string;
		secondaryHref?: string;
	}>();
</script>

<header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
	<div>
		<p class="section-title">Operativa diaria</p>
		<h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-950">{title}</h1>
		<p class="mt-2 max-w-3xl text-sm text-slate-500">{description}</p>
	</div>
	<div class="flex flex-wrap gap-3">
		{#if secondaryLabel}
			<a href={secondaryHref}><Button variant="secondary">{secondaryLabel}</Button></a>
		{/if}
		{#if actionLabel}
			{#if onaction}
				<Button onclick={onaction}>{actionLabel}</Button>
			{:else}
				<a href={actionHref}><Button>{actionLabel}</Button></a>
			{/if}
		{/if}
	</div>
</header>