<script lang="ts">
	let { error, status } = $props();
</script>

<div class="flex min-h-screen items-center justify-center px-4 py-10">
	<div class="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
		<p class="section-title">Error de aplicación</p>
		<h1 class="mt-3 text-4xl font-bold text-slate-950">{status === 404 ? 'Página no encontrada' : 'Se ha producido un error'}</h1>
		<p class="mt-4 text-sm text-slate-500">{error?.message ?? 'La operación no pudo completarse correctamente.'}</p>
		<a href="/dashboard" class="mt-8 inline-flex rounded-2xl bg-blue-600 px-5 py-3 font-medium text-white">Volver al dashboard</a>
	</div>
</div>