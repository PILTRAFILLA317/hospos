import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const issuedInvoiceService = new BaseService('issuedInvoices', ['invoice_number', 'customer_name', 'notes']);
export const receivedInvoiceService = new BaseService('receivedInvoices', ['invoice_number', 'category']);

export const invoicingService = {
	getIssuedInvoices: issuedInvoiceService.list.bind(issuedInvoiceService),
	getIssuedInvoiceById(id: string) {
		const invoice = issuedInvoiceService.getById(id);
		if (!invoice) {
			return undefined;
		}
		return {
			invoice,
			items: mockDatabase.getTable('invoiceItems').filter((item) => item.invoice_id === id),
			series: mockDatabase.getById('invoiceSeries', invoice.series_id)
		};
	},
	createIssuedInvoice: issuedInvoiceService.create.bind(issuedInvoiceService),
	updateIssuedInvoice: issuedInvoiceService.update.bind(issuedInvoiceService),
	deleteIssuedInvoice: issuedInvoiceService.delete.bind(issuedInvoiceService),
	getReceivedInvoices: receivedInvoiceService.list.bind(receivedInvoiceService),
	getTaxSummary() {
		const issued = mockDatabase.getTable('issuedInvoices').reduce((sum, item) => sum + item.tax_amount, 0);
		const received = mockDatabase.getTable('receivedInvoices').reduce((sum, item) => sum + item.tax_amount, 0);
		return { ivaRepercutido: issued, ivaSoportado: received, saldo: issued - received };
	}
};