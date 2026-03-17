import { mockDatabase } from '$lib/data/mock-database';

class NotificationsStore {
	items = $state(mockDatabase.getTable('notifications'));

	markAsRead(id: string) {
		this.items = this.items.map((item) => (item.id === id ? { ...item, is_read: true } : item));
	}

	unreadCount = $derived(this.items.filter((item) => !item.is_read).length);
}

export const notificationsStore = new NotificationsStore();