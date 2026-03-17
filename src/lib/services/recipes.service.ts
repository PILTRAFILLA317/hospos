import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const recipeService = new BaseService('recipes', ['name', 'description']);

export const recipesService = {
	getRecipes: recipeService.list.bind(recipeService),
	getRecipeById(id: string) {
		const recipe = recipeService.getById(id);
		if (!recipe) {
			return undefined;
		}
		return {
			recipe,
			ingredients: mockDatabase.getTable('recipeIngredients').filter((item) => item.recipe_id === id),
			menuEngineering: mockDatabase.getTable('menuEngineeringSnapshots')
		};
	},
	createRecipe: recipeService.create.bind(recipeService),
	updateRecipe: recipeService.update.bind(recipeService),
	deleteRecipe: recipeService.delete.bind(recipeService)
};