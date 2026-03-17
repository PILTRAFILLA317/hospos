import { BaseService } from './base.service';

export const bankAccountService = new BaseService('bankAccounts', ['name', 'bank_name']);
export const cashMovementService = new BaseService('cashMovements', ['category', 'description']);

export const treasuryService = {
	getBankAccounts: bankAccountService.list.bind(bankAccountService),
	getCashMovements: cashMovementService.list.bind(cashMovementService),
	createCashMovement: cashMovementService.create.bind(cashMovementService),
	updateCashMovement: cashMovementService.update.bind(cashMovementService),
	deleteCashMovement: cashMovementService.delete.bind(cashMovementService)
};