import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const employeeService = new BaseService('employees', ['first_name', 'last_name', 'position', 'email']);

export const staffService = {
	getEmployees: employeeService.list.bind(employeeService),
	getEmployeeById(id: string) {
		const employee = employeeService.getById(id);
		if (!employee) {
			return undefined;
		}
		return {
			employee,
			documents: mockDatabase.getTable('employeeDocuments').filter((item) => item.employee_id === id),
			shifts: mockDatabase.getTable('shifts').filter((item) => item.employee_id === id),
			clockEntries: mockDatabase.getTable('timeClockEntries').filter((item) => item.employee_id === id),
			payroll: mockDatabase.getTable('payrollEntries').filter((item) => item.employee_id === id)
		};
	},
	createEmployee: employeeService.create.bind(employeeService),
	updateEmployee: employeeService.update.bind(employeeService),
	deleteEmployee: employeeService.delete.bind(employeeService),
	getShifts() {
		return mockDatabase.getAll('shifts', { sortBy: 'date', sortDirection: 'asc', pageSize: 500 });
	},
	getTimeClockEntries() {
		return mockDatabase.getAll('timeClockEntries', { sortBy: 'clock_in', sortDirection: 'desc', pageSize: 300 });
	},
	getAbsenceRequests() {
		return mockDatabase.getAll('absenceRequests', { sortBy: 'start_date', sortDirection: 'desc', pageSize: 50 });
	},
	getPayrollEntries() {
		return mockDatabase.getAll('payrollEntries', { sortBy: 'period_month', sortDirection: 'desc', pageSize: 100 });
	}
};