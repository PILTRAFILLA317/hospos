import { redirect } from '@sveltejs/kit';

import { mockDatabase } from '$lib/data/mock-database';

export const SESSION_COOKIE = 'hospos_session';

export interface AuthSession {
	userId: string;
	businessId: string;
	role: string;
	email: string;
	name: string;
	avatarUrl: string;
}

export function login(email: string, password: string): AuthSession | null {
	const user = mockDatabase
		.getTable('users')
		.find((candidate) => candidate.email.toLowerCase() === email.toLowerCase() && candidate.password_hash === password);

	if (!user) {
		return null;
	}

	return {
		userId: user.id,
		businessId: user.business_id,
		role: user.role,
		email: user.email,
		name: user.full_name,
		avatarUrl: user.avatar_url
	};
}

export function serializeSession(session: AuthSession) {
	return JSON.stringify(session);
}

export function parseSession(value?: string | null): AuthSession | null {
	if (!value) {
		return null;
	}

	try {
		return JSON.parse(value) as AuthSession;
	} catch {
		return null;
	}
}

export function requireSession(session: AuthSession | null) {
	if (!session) {
		throw redirect(303, '/login');
	}

	return session;
}