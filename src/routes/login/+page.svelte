<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';

	let { data } = $props<{ data: any }>();

	const getError = (field: 'email' | 'password') => {
		const error = data.form.errors?.[field];
		if (Array.isArray(error)) {
			return error[0] ?? '';
		}
		if (error && typeof error === 'object' && '_errors' in error && Array.isArray(error._errors)) {
			return String(error._errors[0] ?? '');
		}
		return '';
	};
</script>

<svelte:head>
	<title>Acceso | HospOS</title>
</svelte:head>

<div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
	<div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.25),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.22),transparent_30%),linear-gradient(180deg,#eff6ff_0%,#f8fafc_100%)]"></div>
	<div class="relative grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
		<div class="hidden rounded-4xl border border-white/50 bg-slate-950 p-10 text-white shadow-2xl lg:flex lg:flex-col lg:justify-between">
			<div>
				<p class="section-title text-blue-300">Software operativo hostelero</p>
				<h1 class="mt-4 max-w-xl text-5xl font-extrabold leading-tight">HospOS centraliza compras, cocina, sala, finanzas y CRM en una sola vista.</h1>
				<p class="mt-4 max-w-xl text-base text-slate-300">Demo funcional con datos coherentes de La Braseria de Carmen, preparada para navegar, editar y analizar sin backend externo.</p>
			</div>
			<div class="grid grid-cols-2 gap-4">
				<div class="rounded-3xl border border-white/10 bg-white/5 p-5">
					<p class="text-sm text-slate-400">Módulos activos</p>
					<p class="mt-2 text-3xl font-bold">18</p>
				</div>
				<div class="rounded-3xl border border-white/10 bg-white/5 p-5">
					<p class="text-sm text-slate-400">Reservas próximas</p>
					<p class="mt-2 text-3xl font-bold">220+</p>
				</div>
			</div>
		</div>

		<Card class="mx-auto w-full max-w-xl rounded-4xl p-8 shadow-2xl">
			<div class="mb-8">
				<p class="section-title">Bienvenido</p>
				<h2 class="mt-2 text-3xl font-bold text-slate-950">Accede a HospOS</h2>
				<p class="mt-2 text-sm text-slate-500">Usa una cuenta demo o entra con email y contraseña.</p>
			</div>

			<form method="POST" action="?/login" class="space-y-5">
				<Input name="email" type="email" label="Email" value={String(data.form.data.email ?? '')} error={getError('email')} placeholder="admin@hospos.demo" />
				<Input name="password" type="password" label="Contraseña" value={String(data.form.data.password ?? '')} error={getError('password')} placeholder="demo1234" />

				{#if data.form.message}
					<p class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{data.form.message}</p>
				{/if}

				<Button type="submit" class="w-full">Entrar en la demo</Button>
			</form>

			<div class="mt-6">
				<p class="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Accesos rápidos demo</p>
				<div class="space-y-3">
					{#each data.users as user}
						<form method="POST" action="?/login" class="rounded-2xl border border-slate-200 p-4">
							<input type="hidden" name="email" value={user.email} />
							<input type="hidden" name="password" value={user.password} />
							<div class="flex items-center justify-between gap-4">
								<div>
									<p class="font-semibold text-slate-900">{user.label}</p>
									<p class="text-sm text-slate-500">{user.email} · {user.name}</p>
								</div>
								<Button type="submit" variant="secondary">Usar</Button>
							</div>
						</form>
					{/each}
				</div>
			</div>
		</Card>
	</div>
</div>