<script lang="ts">
	let { data } = $props();

	const formatDate = (dateStr: string) => {
		const d = new Date(dateStr + 'T12:00:00Z');
		return d.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
	};

	// Template colors from websiteConfig
	const primary = data.config?.primary_color ?? '#1e293b';
	const secondary = data.config?.secondary_color ?? '#f59e0b';

	// Derived styles per template
	const heroBg = `background: ${primary}`;
	const accentStyle = `background: ${secondary}; color: #fff`;
	const accentTextStyle = `color: ${secondary}`;
	const sectionAccentStyle = `color: ${primary}`;
	const borderAccentStyle = `border-color: ${secondary}`;
</script>

<svelte:head>
	<title>{data.config?.seo_title ?? data.business.name}</title>
	<meta name="description" content={data.config?.seo_description ?? data.config?.about_text ?? ''} />
</svelte:head>

<div class="min-h-screen bg-white text-slate-900">

	<!-- Hero -->
	<section class="relative isolate overflow-hidden px-6 py-24 text-white" style="{heroBg}">
		{#if data.config?.hero_image_url}
			<img src={data.config.hero_image_url} alt={data.business.name} class="absolute inset-0 h-full w-full object-cover opacity-10" />
		{/if}
		<div class="relative mx-auto max-w-5xl">
			<p class="text-sm font-semibold uppercase tracking-[0.2em]" style="{accentTextStyle}">{data.business.address}</p>
			<h1 class="mt-4 max-w-3xl text-5xl font-bold leading-tight">{data.business.name}</h1>
			{#if data.config?.slogan}
				<p class="mt-3 max-w-xl text-xl text-white/70">{data.config.slogan}</p>
			{/if}
			{#if data.config?.about_text}
				<p class="mt-4 max-w-2xl text-base text-white/50">{data.config.about_text}</p>
			{/if}
			<div class="mt-8 flex flex-wrap items-center gap-4">
				<a href={`/public/reserve/${data.business.slug}`} class="rounded-2xl px-6 py-3 text-sm font-semibold transition hover:opacity-90" style="{accentStyle}">Reservar mesa</a>
				<a href="#carta" class="rounded-2xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">Ver carta</a>
				{#if data.todayMenu}
					<a href="#menu" class="rounded-2xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">Menú del día</a>
				{/if}
			</div>
			<div class="mt-8 flex flex-wrap gap-6 text-sm text-white/50">
				<span>📞 {data.business.phone}</span>
				<span>✉️ {data.business.email}</span>
			</div>
		</div>
	</section>

	<!-- Menú del día -->
	{#if data.todayMenu}
		<section id="menu" class="px-6 py-16 bg-slate-50">
			<div class="mx-auto max-w-5xl">
				<p class="text-xs font-semibold uppercase tracking-[0.2em]" style="{sectionAccentStyle}">Hoy en {data.business.name}</p>
				<h2 class="mt-2 text-3xl font-bold text-slate-900">Menú del día</h2>
				<p class="mt-1 text-slate-500">{formatDate(data.todayMenu.menu_date)}{data.todayMenu.is_weekend ? ' · Fin de semana' : ''}</p>

				<div class="mt-8 grid gap-6 md:grid-cols-3">
					<!-- Primeros -->
					<div class="rounded-2xl bg-white p-6 shadow-sm">
						<p class="text-xs font-semibold uppercase tracking-widest mb-4" style="{sectionAccentStyle}">Primeros</p>
						<ul class="space-y-3">
							{#each data.todayMenu.starters as dish}
								<li class="text-slate-700 text-sm leading-snug">{dish}</li>
							{/each}
						</ul>
					</div>
					<!-- Segundos -->
					<div class="rounded-2xl bg-white p-6 shadow-sm">
						<p class="text-xs font-semibold uppercase tracking-widest mb-4" style="{sectionAccentStyle}">Segundos</p>
						<ul class="space-y-3">
							{#each data.todayMenu.mains as dish}
								<li class="text-slate-700 text-sm leading-snug">{dish}</li>
							{/each}
						</ul>
					</div>
					<!-- Postres -->
					<div class="rounded-2xl bg-white p-6 shadow-sm">
						<p class="text-xs font-semibold uppercase tracking-widest mb-4" style="{sectionAccentStyle}">Postres</p>
						<ul class="space-y-3">
							{#each data.todayMenu.desserts as dish}
								<li class="text-slate-700 text-sm leading-snug">{dish}</li>
							{/each}
						</ul>
					</div>
				</div>

				<div class="mt-6 flex flex-wrap items-center gap-6">
					<div class="rounded-2xl px-8 py-4 text-white" style="{accentStyle}">
						<p class="text-xs font-semibold uppercase tracking-widest opacity-80">Precio</p>
						<p class="text-3xl font-bold mt-1">{data.todayMenu.price}€</p>
						{#if data.todayMenu.includes}
							<p class="text-xs mt-1 opacity-80">Incluye {data.todayMenu.includes}</p>
						{/if}
					</div>
					{#if data.todayMenu.notes}
						<p class="text-sm text-slate-500 italic max-w-xs">{data.todayMenu.notes}</p>
					{/if}
				</div>
			</div>
		</section>
	{/if}

	<!-- Carta -->
	{#if data.cartaCategories.length > 0}
		<section id="carta" class="px-6 py-16">
			<div class="mx-auto max-w-5xl">
				<p class="text-xs font-semibold uppercase tracking-[0.2em]" style="{sectionAccentStyle}">Nuestra cocina</p>
				<h2 class="mt-2 text-3xl font-bold text-slate-900">Carta</h2>

				<div class="mt-10 space-y-12">
					{#each data.cartaCategories as category}
						{@const items = data.cartaItems.filter((i: any) => i.category_id === category.id && i.is_available)}
						{#if items.length > 0}
							<div>
								<h3 class="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-6">{category.name}</h3>
								<div class="grid gap-4 md:grid-cols-2">
									{#each items as item}
										<div class="flex justify-between gap-4 py-3 border-b border-slate-50">
											<div class="min-w-0">
												<p class="font-semibold text-slate-900">{item.name}</p>
												{#if item.description}
													<p class="text-sm text-slate-500 mt-1 leading-snug">{item.description}</p>
												{/if}
											</div>
											<p class="text-base font-bold shrink-0" style="{accentTextStyle}">{item.price}€</p>
										</div>
									{/each}
								</div>
							</div>
						{/if}
					{/each}
				</div>
			</div>
		</section>
	{/if}

	<!-- Reseñas -->
	{#if data.reviews.length > 0}
		<section class="bg-slate-50 px-6 py-16">
			<div class="mx-auto max-w-5xl">
				<p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Lo que dicen</p>
				<h2 class="mt-2 text-3xl font-bold text-slate-900">Opiniones</h2>
				<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each data.reviews as review}
						<div class="rounded-2xl bg-white p-5 shadow-sm">
							<div class="flex items-center gap-2 mb-3">
								<span class="text-amber-500">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
								<span class="text-xs text-slate-400">{review.platform}</span>
							</div>
							<p class="font-semibold text-slate-900 text-sm">{review.author_name}</p>
							{#if review.text}
								<p class="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-3">{review.text}</p>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	<!-- Footer -->
	<footer class="text-white/60 px-6 py-10" style="{heroBg}">
		<div class="mx-auto max-w-5xl flex flex-wrap gap-8 justify-between items-start">
			<div>
				<p class="text-white font-bold text-lg">{data.business.name}</p>
				{#if data.config?.slogan}<p class="text-sm mt-1">{data.config.slogan}</p>{/if}
			</div>
			<div class="text-sm space-y-1">
				<p>{data.business.address}</p>
				<p>{data.business.phone}</p>
				<p>{data.business.email}</p>
			</div>
		</div>
		<div class="mx-auto max-w-5xl mt-8 border-t border-slate-800 pt-6 text-xs">
			<p>© {new Date().getFullYear()} {data.business.name} · Gestionado con HospOS</p>
		</div>
	</footer>
</div>
