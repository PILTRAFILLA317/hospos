<script lang="ts">
	import { cn } from '$lib/utils/helpers';

	let {
		type = 'button',
		variant = 'primary',
		size = 'md',
		class: className = '',
		disabled = false,
		onclick,
		name,
		value,
		formaction,
		children
	} = $props<{
		type?: 'button' | 'submit' | 'reset';
		variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
		size?: 'sm' | 'md' | 'lg';
		class?: string;
		disabled?: boolean;
		onclick?: (event: MouseEvent) => void;
		name?: string;
		value?: string;
		formaction?: string;
		children?: import('svelte').Snippet;
	}>();

	const variants = {
		primary: 'bg-blue-600 text-white hover:bg-blue-700',
		secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
		ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
		danger: 'bg-rose-600 text-white hover:bg-rose-700'
	};

	const sizes = {
		sm: 'h-9 px-3 text-sm',
		md: 'h-11 px-4 text-sm',
		lg: 'h-12 px-5 text-base'
	};
</script>

<button
	{type}
	{disabled}
	{onclick}
	{name}
	{value}
	{formaction}
	class={cn(
		'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-60',
		variants[variant as keyof typeof variants],
		sizes[size as keyof typeof sizes],
		className
	)}
>
	{@render children?.()}
</button>