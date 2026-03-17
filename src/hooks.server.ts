import type { Handle } from '@sveltejs/kit';

import { mockDatabase } from '$lib/data/mock-database';
import { parseSession, SESSION_COOKIE } from '$lib/services/auth.service';

export const handle: Handle = async ({ event, resolve }) => {
	const session = parseSession(event.cookies.get(SESSION_COOKIE));
	event.locals.session = session;
	event.locals.user = session ? mockDatabase.getById('users', session.userId) ?? null : null;
	event.locals.business = session ? mockDatabase.getById('businesses', session.businessId) ?? null : null;

	return resolve(event);
};