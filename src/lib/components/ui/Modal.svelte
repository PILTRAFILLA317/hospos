<script lang="ts">
	import Button from './Button.svelte';

	let { open = false, title = '', children, onClose = () => {} } = $props<{ open?: boolean; title?: string; children?: import('svelte').Snippet; onClose?: () => void }>();
</script>

{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
		<div class="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
			<div class="mb-4 flex items-center justify-between gap-4">
				<h3 class="text-xl font-semibold text-slate-900">{title}</h3>
				<Button variant="ghost" size="sm" onclick={onClose}>Cerrar</Button>
			</div>
			{@render children?.()}
		</div>
	</div>
{/if}