<script lang="ts">
	import Card from './Card.svelte';
	import Badge from './Badge.svelte';
	import { formatPercent } from '$lib/utils/formatters';

	let { label, value, delta = 0, caption = '' } = $props<{ label: string; value: string; delta?: number; caption?: string }>();
</script>

<Card class="flex flex-col gap-3 p-4">
	<div class="flex items-start justify-between gap-3">
		<div>
			<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
			<p class="mt-2 text-3xl font-bold text-slate-900">{value}</p>
		</div>
		<Badge tone={delta >= 0 ? 'emerald' : 'rose'}>{delta >= 0 ? '+' : ''}{formatPercent(delta)}</Badge>
	</div>
	<p class="text-sm text-slate-500">{caption}</p>
</Card>