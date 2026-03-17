import { analyticsService } from '$lib/services/analytics.service';
import { invoicingService } from '$lib/services/invoicing.service';
import { reservationsService } from '$lib/services/reservations.service';
import { reviewsService } from '$lib/services/reviews.service';
import { treasuryService } from '$lib/services/treasury.service';
import { inventoryService } from '$lib/services/inventory.service';
import { haccpService } from '$lib/services/haccp.service';

export const load = async () => {
	const analytics = analyticsService.getDailyAnalytics().data;
	const latest = analytics.at(-1);
	const previous = analytics.at(-2);
	const reservations = reservationsService.getReservations({ sortBy: 'date', sortDirection: 'asc', pageSize: 300 }).data;
	const todayReservations = reservations.filter((reservation) => reservation.date === latest?.date).slice(0, 12);
	const reviews = reviewsService.getReviews({ sortBy: 'published_at', sortDirection: 'desc', pageSize: 5 }).data;
	const accounts = treasuryService.getBankAccounts({ pageSize: 10 }).data;
	const taxSummary = invoicingService.getTaxSummary();
	const lowStock = inventoryService.getProducts({ pageSize: 100 }).data.filter((product) => product.current_stock <= product.min_stock + 2);
	const haccpDashboard = haccpService.getDashboard();

	return {
		latest,
		previous,
		analytics,
		todayReservations,
		reviews,
		accounts,
		taxSummary,
		lowStock,
		haccpDashboard
	};
};