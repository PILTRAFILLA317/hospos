export const load = async ({ locals }) => ({
	session: locals.session,
	user: locals.user,
	business: locals.business
});