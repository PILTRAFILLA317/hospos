<script lang="ts">
	import { cn } from '$lib/utils/helpers';

	let { class: className = '', children } = $props<{ class?: string; children?: import('svelte').Snippet }>();
</script>

<section class={cn('surface-card p-5', className)}>
	{@render children?.()}
</section>