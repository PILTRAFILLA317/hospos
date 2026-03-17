<script lang="ts">
	import { cn } from '$lib/utils/helpers';

	let {
		label,
		name,
		type = 'text',
		value = '',
		placeholder = '',
		required = false,
		error,
		class: className = ''
	} = $props<{
		label?: string;
		name: string;
		type?: string;
		value?: string | number;
		placeholder?: string;
		required?: boolean;
		error?: string;
		class?: string;
	}>();
</script>

<label class={cn('flex flex-col gap-2 text-sm font-medium text-slate-700', className)}>
	{#if label}
		<span>{label}</span>
	{/if}
	<input
		{name}
		{type}
		{placeholder}
		{required}
		value={String(value)}
		class={cn(
			'h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none ring-0 transition placeholder:text-slate-400 focus:border-blue-500',
			error && 'border-rose-300 focus:border-rose-500'
		)}
	/>
	{#if error}
		<span class="text-xs text-rose-600">{error}</span>
	{/if}
</label>