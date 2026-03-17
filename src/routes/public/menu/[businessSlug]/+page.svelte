<script lang="ts">
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { formatCurrency } from '$lib/utils/formatters';

	let { data } = $props<{ data: any }>();
	const categories = $derived.by(() => [...new Set(data.recipes.map((recipe: any) => recipe.category))] as string[]);
	let activeCategory = $state('');

	$effect(() => {
		if (!activeCategory && categories[0]) {
			activeCategory = categories[0];
		}
	});
</script>

<svelte:head>
	<title>Carta digital | {data.business.name}</title>
</svelte:head>

<div class="min-h-screen bg-slate-950 px-4 py-6 text-white">
	<div class="mx-auto max-w-lg space-y-5">
		<div class="rounded-3xl bg-linear-to-br from-blue-600 to-slate-900 p-6">
			<p class="section-title text-blue-200">Carta digital</p>
			<h1 class="mt-2 text-3xl font-bold">{data.business.name}</h1>
			<p class="mt-2 text-sm text-blue-100">Producto de brasa, cocina de temporada y maridajes seleccionados.</p>
		</div>
		<div class="flex gap-2 overflow-x-auto pb-2">
			{#each categories as category}
				<button class={`rounded-full px-4 py-2 text-sm ${activeCategory === category ? 'bg-white text-slate-900' : 'bg-white/10 text-white'}`} onclick={() => (activeCategory = category)}>{category}</button>
			{/each}
		</div>
		<div class="space-y-4">
			{#each data.recipes.filter((recipe: any) => recipe.category === activeCategory) as recipe}
				<Card class="bg-white/95 text-slate-900">
					<img src={recipe.image_url} alt={recipe.name} class="h-44 w-full rounded-2xl object-cover" />
					<div class="mt-4 flex items-start justify-between gap-4">
						<div>
							<h2 class="text-lg font-semibold">{recipe.name}</h2>
							<p class="mt-1 text-sm text-slate-500">{recipe.description}</p>
						</div>
						<p class="text-lg font-bold text-blue-700">{formatCurrency(recipe.selling_price)}</p>
					</div>
					<div class="mt-3 flex flex-wrap gap-2">
						{#each recipe.allergens as allergen}
							<Badge tone="amber">{allergen}</Badge>
						{/each}
					</div>
				</Card>
			{/each}
		</div>
	</div>
</div>