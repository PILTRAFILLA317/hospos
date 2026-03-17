import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const customerService = new BaseService('customers', ['first_name', 'last_name', 'email', 'phone']);

export const crmService = {
	getCustomers: customerService.list.bind(customerService),
	getCustomerById(id: string) {
		const customer = customerService.getById(id);
		if (!customer) {
			return undefined;
		}
		return {
			customer,
			visits: mockDatabase.getTable('customerVisits').filter((item) => item.customer_id === id),
			transactions: mockDatabase.getTable('loyaltyTransactions').filter((item) => item.customer_id === id),
			surveys: mockDatabase.getTable('satisfactionSurveys').filter((item) => item.customer_id === id)
		};
	},
	createCustomer: customerService.create.bind(customerService),
	updateCustomer: customerService.update.bind(customerService),
	deleteCustomer: customerService.delete.bind(customerService),
	getCampaigns() {
		return mockDatabase.getAll('marketingCampaigns', { sortBy: 'name', sortDirection: 'asc', pageSize: 50 });
	},
	getGiftCards() {
		return mockDatabase.getAll('giftCards', { sortBy: 'created_at', sortDirection: 'desc', pageSize: 50 });
	}
};