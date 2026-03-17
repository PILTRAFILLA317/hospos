import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const analyticsService = {
	getDailyAnalytics() {
		return mockDatabase.getAll('dailyAnalytics', { sortBy: 'date', sortDirection: 'asc', pageSize: 120 });
	},
	getInsights() {
		return mockDatabase.getAll('aiInsights', { sortBy: 'created_at', sortDirection: 'desc', pageSize: 50 });
	},
	getForecasts() {
		return mockDatabase.getAll('aiForecasts', { sortBy: 'forecast_date', sortDirection: 'asc', pageSize: 20 });
	},
	getSummary() {
		const days = mockDatabase.getTable('dailyAnalytics');
		const latest = days.at(-1);
		const revenue30 = days.slice(-30).reduce((sum, day) => sum + day.total_revenue, 0);
		return {
			latest,
			revenue30,
			averageOccupancy: revenue30 > 0 ? days.slice(-30).reduce((sum, day) => sum + day.occupancy_rate, 0) / 30 : 0,
			averageRating: days.slice(-30).reduce((sum, day) => sum + (day.avg_rating ?? 0), 0) / 30
		};
	}
};

export const dailyAnalyticsService = new BaseService('dailyAnalytics', ['date']);