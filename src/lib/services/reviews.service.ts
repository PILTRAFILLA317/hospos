import { BaseService } from './base.service';

export const reviewService = new BaseService('reviews', ['author_name', 'text']);

export const reviewsService = {
	getReviews: reviewService.list.bind(reviewService),
	createReview: reviewService.create.bind(reviewService),
	updateReview: reviewService.update.bind(reviewService),
	deleteReview: reviewService.delete.bind(reviewService)
};