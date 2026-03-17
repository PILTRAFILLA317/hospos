import { mockDatabase } from '$lib/data/mock-database';

export const load = async ({ params }) => ({
	business: mockDatabase.getTable('businesses').find((item) => item.slug === params.businessSlug) ?? mockDatabase.getTable('businesses')[0],
	recipes: mockDatabase.getTable('recipes').filter((item) => !item.is_subrecipe)
});