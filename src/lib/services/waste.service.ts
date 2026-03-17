import { BaseService } from './base.service';

export const wasteService = new BaseService('wasteEntries', ['notes', 'waste_type', 'shift']);

export const wasteModuleService = {
	getWasteEntries: wasteService.list.bind(wasteService),
	createWasteEntry: wasteService.create.bind(wasteService),
	updateWasteEntry: wasteService.update.bind(wasteService),
	deleteWasteEntry: wasteService.delete.bind(wasteService)
};