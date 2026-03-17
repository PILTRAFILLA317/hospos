import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const reservationService = new BaseService('reservations', ['guest_name', 'guest_phone', 'special_requests']);

export const reservationsService = {
	getReservations: reservationService.list.bind(reservationService),
	getReservationById(id: string) {
		const reservation = reservationService.getById(id);
		if (!reservation) {
			return undefined;
		}
		return {
			reservation,
			customer: reservation.customer_id ? mockDatabase.getById('customers', reservation.customer_id) : undefined,
			table: reservation.table_id ? mockDatabase.getById('tables', reservation.table_id) : undefined
		};
	},
	createReservation: reservationService.create.bind(reservationService),
	updateReservation: reservationService.update.bind(reservationService),
	deleteReservation: reservationService.delete.bind(reservationService),
	getFloorPlan() {
		return {
			floorPlan: mockDatabase.getTable('floorPlans')[0],
			tables: mockDatabase.getTable('tables')
		};
	},
	getWaitlist() {
		return mockDatabase.getAll('waitlistEntries', { sortBy: 'created_at', sortDirection: 'desc', pageSize: 50 });
	}
};