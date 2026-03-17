<script lang="ts">
	import { onMount } from 'svelte';
	import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';

	Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

	let { labels = [], values = [], label = 'Serie' } = $props<{ labels?: string[]; values?: number[]; label?: string }>();
	let canvas = $state<HTMLCanvasElement | null>(null);
	let chart: Chart | null = null;

	onMount(() => {
		if (!canvas) return;
		chart = new Chart(canvas, {
			type: 'bar',
			data: { labels, datasets: [{ label, data: values, backgroundColor: '#f59e0b', borderRadius: 10 }] },
			options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid: { color: 'rgba(148,163,184,0.16)' } }, x: { grid: { display: false } } } }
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
