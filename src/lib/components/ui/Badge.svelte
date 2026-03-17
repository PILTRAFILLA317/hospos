<script lang="ts">
	import { cn } from '$lib/utils/helpers';

	let { tone = 'slate', children } = $props<{ tone?: 'slate' | 'emerald' | 'amber' | 'rose' | 'sky'; children?: import('svelte').Snippet }>();

	const tones = {
		slate: 'bg-slate-100 text-slate-700',
		emerald: 'bg-emerald-100 text-emerald-700',
		amber: 'bg-amber-100 text-amber-700',
		rose: 'bg-rose-100 text-rose-700',
		sky: 'bg-sky-100 text-sky-700'
	};
</script>

<span class={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone as keyof typeof tones])}>
	{@render children?.()}
</span>