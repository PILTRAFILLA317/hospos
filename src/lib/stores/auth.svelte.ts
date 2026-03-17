import type { AuthSession } from '$lib/services/auth.service';

class AuthStore {
	session = $state<AuthSession | null>(null);

	setSession(session: AuthSession | null) {
		this.session = session;
	}

	clear() {
		this.session = null;
	}

	isAuthenticated = $derived(Boolean(this.session));
	userName = $derived(this.session?.name ?? 'Invitado');
	avatarUrl = $derived(this.session?.avatarUrl ?? '');
}

export const authStore = new AuthStore();