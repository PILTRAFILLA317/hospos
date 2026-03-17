import { mockDatabase } from '$lib/data/mock-database';

export const load = async ({ params }) => ({
	business: mockDatabase.getTable('businesses').find((item) => item.slug === params.businessSlug) ?? mockDatabase.getTable('businesses')[0],
	settings: mockDatabase.getTable('reservationSettings')[0],
	tables: mockDatabase.getTable('tables').filter((item) => item.zone === 'terraza' || item.zone === 'sala')
});