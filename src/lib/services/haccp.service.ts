import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const haccpLogService = new BaseService('haccpLogs', ['location', 'notes']);

export const haccpService = {
	getLogs: haccpLogService.list.bind(haccpLogService),
	createLog: haccpLogService.create.bind(haccpLogService),
	updateLog: haccpLogService.update.bind(haccpLogService),
	deleteLog: haccpLogService.delete.bind(haccpLogService),
	getDashboard() {
		return {
			checkTypes: mockDatabase.getTable('haccpCheckTypes'),
			cleaningSchedules: mockDatabase.getTable('cleaningSchedules')
		};
	}
};