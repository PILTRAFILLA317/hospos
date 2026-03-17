import { requireSession } from '$lib/services/auth.service';

export const load = async ({ locals }) => {
	requireSession(locals.session);

	return {
		session: locals.session,
		user: locals.user,
		business: locals.business
	};
};