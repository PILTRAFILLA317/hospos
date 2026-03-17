import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const equipmentService = new BaseService('equipment', ['name', 'category', 'location']);

export const maintenanceService = {
	getEquipment: equipmentService.list.bind(equipmentService),
	getEquipmentById(id: string) {
		const equipment = equipmentService.getById(id);
		if (!equipment) {
			return undefined;
		}
		return {
			equipment,
			logs: mockDatabase.getTable('maintenanceLogs').filter((item) => item.equipment_id === id)
		};
	},
	createEquipment: equipmentService.create.bind(equipmentService),
	updateEquipment: equipmentService.update.bind(equipmentService),
	deleteEquipment: equipmentService.delete.bind(equipmentService)
};