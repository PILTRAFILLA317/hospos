<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';

	let { data } = $props();
</script>

<div class="min-h-screen bg-slate-100 px-4 py-10">
	<div class="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_0.9fr]">
		<Card class="p-8">
			<p class="section-title">Reserva online</p>
			<h1 class="mt-2 text-4xl font-bold text-slate-950">Reserva en {data.business.name}</h1>
			<p class="mt-3 text-sm text-slate-500">Motor público de reservas demo con política, slots y capacidad simulados.</p>
			<form class="mt-8 grid gap-4 md:grid-cols-2">
				<Input name="guest_name" label="Nombre y apellidos" />
				<Input name="guest_phone" label="Teléfono" />
				<Input name="date" label="Fecha" type="date" />
				<Input name="time" label="Hora" type="time" />
				<Input name="party_size" label="Comensales" type="number" />
				<div class="md:col-span-2">
					<Button class="w-full">Solicitar reserva</Button>
				</div>
			</form>
		</Card>
		<Card class="p-8">
			<p class="section-title">Disponibilidad</p>
			<h2 class="mt-2 text-2xl font-semibold text-slate-950">Mesas configuradas</h2>
			<div class="mt-6 grid grid-cols-2 gap-3">
				{#each data.tables as table}
					<div class="rounded-2xl border border-slate-200 p-4">
						<p class="font-semibold text-slate-900">Mesa {table.table_number}</p>
						<p class="text-sm text-slate-500">{table.zone} · {table.capacity} pax</p>
					</div>
				{/each}
			</div>
		</Card>
	</div>
</div>