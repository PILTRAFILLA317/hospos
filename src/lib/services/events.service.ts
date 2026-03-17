import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const eventService = new BaseService('events', ['name', 'contact_name', 'notes']);

export const eventsService = {
	getEvents: eventService.list.bind(eventService),
	getEventById(id: string) {
		const event = eventService.getById(id);
		if (!event) {
			return undefined;
		}
		return {
			event,
			items: mockDatabase.getTable('eventItems').filter((item) => item.event_id === id)
		};
	},
	createEvent: eventService.create.bind(eventService),
	updateEvent: eventService.update.bind(eventService),
	deleteEvent: eventService.delete.bind(eventService)
};