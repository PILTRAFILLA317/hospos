import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const supplierService = new BaseService('suppliers', ['name', 'contact_name', 'email', 'phone']);
export const supplierEvaluationService = new BaseService('supplierEvaluations', ['notes']);

export const suppliersService = {
	getSuppliers: supplierService.list.bind(supplierService),
	getSupplierById(id: string) {
		const supplier = supplierService.getById(id);
		if (!supplier) {
			return undefined;
		}
		const products = mockDatabase
			.getTable('supplierProducts')
			.filter((item) => item.supplier_id === id)
			.map((item) => ({
				relation: item,
				product: mockDatabase.getById('products', item.product_id)
			}));
		return {
			supplier,
			products,
			evaluations: supplierEvaluationService.all().filter((evaluation) => evaluation.supplier_id === id),
			orders: mockDatabase.getTable('purchaseOrders').filter((order) => order.supplier_id === id)
		};
	},
	createSupplier: supplierService.create.bind(supplierService),
	updateSupplier: supplierService.update.bind(supplierService),
	deleteSupplier: supplierService.delete.bind(supplierService)
};