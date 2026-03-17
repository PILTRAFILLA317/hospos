import { redirect } from '@sveltejs/kit';

export const load = async ({ locals }) => {
	throw redirect(303, locals.session ? '/dashboard' : '/login');
};