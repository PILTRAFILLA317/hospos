import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const purchaseOrderService = new BaseService('purchaseOrders', ['notes', 'status']);

export const purchasingService = {
	getPurchaseOrders: purchaseOrderService.list.bind(purchaseOrderService),
	getPurchaseOrderById(id: string) {
		const order = purchaseOrderService.getById(id);
		if (!order) {
			return undefined;
		}
		return {
			order,
			supplier: mockDatabase.getById('suppliers', order.supplier_id),
			items: mockDatabase.getTable('purchaseOrderItems').filter((item) => item.order_id === id),
			receipt: mockDatabase.getTable('goodsReceipts').find((receipt) => receipt.order_id === id)
		};
	},
	createPurchaseOrder: purchaseOrderService.create.bind(purchaseOrderService),
	updatePurchaseOrder: purchaseOrderService.update.bind(purchaseOrderService),
	deletePurchaseOrder: purchaseOrderService.delete.bind(purchaseOrderService),
	getSuggestions() {
		return mockDatabase.getTable('products').filter((product) => product.current_stock <= product.min_stock + 2);
	}
};