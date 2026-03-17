<script lang="ts">
	import { onMount } from 'svelte';
	import { ArcElement, Chart, DoughnutController, Tooltip } from 'chart.js';

	Chart.register(DoughnutController, ArcElement, Tooltip);

	let { labels = [], values = [] } = $props<{ labels?: string[]; values?: number[] }>();
	let canvas = $state<HTMLCanvasElement | null>(null);
	let chart: Chart | null = null;

	onMount(() => {
		if (!canvas) return;
		chart = new Chart(canvas, {
			type: 'doughnut',
			data: {
				labels,
				datasets: [{ data: values, backgroundColor: ['#2563eb', '#f59e0b', '#10b981', '#ef4444', '#0ea5e9'] }]
			},
			options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
		});
		return () => { chart?.destroy(); chart = null; };
	});

	$effect(() => {
		if (!chart) return;
		chart.data.labels = labels;
		chart.data.datasets[0].data = values;
		chart.update();
	});
</script>

<div class="h-72"><canvas bind:this={canvas}></canvas></div>
