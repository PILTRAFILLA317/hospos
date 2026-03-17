import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (id.includes('node_modules/svelte') || id.includes('node_modules/@sveltejs') || id.includes('node_modules/svelte-sonner')) {
						return 'svelte-vendor';
					}

					return undefined;
				}
			}
		}
	}
});
