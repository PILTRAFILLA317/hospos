import type { AuthSession } from '$lib/services/auth.service';
import type { Business, User } from '$lib/types';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			session: AuthSession | null;
			user: User | null;
			business: Business | null;
		}
		interface PageData {
			session?: AuthSession | null;
			user?: User | null;
			business?: Business | null;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
