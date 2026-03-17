import { mockDatabase } from '$lib/data/mock-database';

export const load = async ({ params }) => {
	const business = mockDatabase.getTable('businesses').find((item) => item.slug === params.businessSlug) ?? mockDatabase.getTable('businesses')[0];
	const config = mockDatabase.getTable('websiteConfigs')[0];
	const reviews = mockDatabase.getTable('reviews').slice(0, 6);
	const allMenus = mockDatabase.getTable('dailyMenus').filter((m) => m.is_published);
	const todayMenu = allMenus.sort((a, b) => b.menu_date.localeCompare(a.menu_date))[0] ?? null;
	const cartaCategories = mockDatabase.getTable('cartaCategories').sort((a, b) => a.sort_order - b.sort_order);
	const cartaItems = mockDatabase.getTable('cartaItems');
	return { business, config, reviews, todayMenu, cartaCategories, cartaItems };
};