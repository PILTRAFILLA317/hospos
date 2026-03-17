import { fail, redirect } from '@sveltejs/kit';
import { message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

import { login, serializeSession, SESSION_COOKIE } from '$lib/services/auth.service';
import { DEMO_USERS } from '$lib/utils/constants';
import { loginSchema } from '$lib/utils/validators';

export const load = async ({ locals }) => {
	if (locals.session) {
		throw redirect(303, '/dashboard');
	}

	return {
		form: await superValidate(zod4(loginSchema)),
		users: DEMO_USERS
	};
};

export const actions = {
	login: async ({ request, cookies }) => {
		const form = await superValidate(request, zod4(loginSchema));
		if (!form.valid) {
			return fail(400, { form });
		}

		const session = login(String(form.data.email), String(form.data.password));
		if (!session) {
			return message(form, 'Credenciales incorrectas. Usa uno de los accesos demo.', { status: 401 });
		}

		cookies.set(SESSION_COOKIE, serializeSession(session), {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: false,
			maxAge: 60 * 60 * 12
		});

		throw redirect(303, '/dashboard');
	},
	logout: async ({ cookies }) => {
		cookies.delete(SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/login');
	}
};