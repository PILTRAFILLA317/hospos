import { BaseService } from './base.service';
import { mockDatabase } from '$lib/data/mock-database';

export const productService = new BaseService('products', ['name', 'sku', 'notes']);
export const categoryService = new BaseService('categories', ['name']);
export const stockMovementService = new BaseService('stockMovements', ['notes', 'reference_type']);
export const inventoryCountService = new BaseService('inventoryCounts', ['notes']);

export const inventoryService = {
	getProducts: productService.list.bind(productService),
	getProductById(id: string) {
		const product = productService.getById(id);
		if (!product) {
			return undefined;
		}
		return {
			product,
			category: categoryService.getById(product.category_id),
			location: product.storage_location_id ? mockDatabase.getById('storageLocations', product.storage_location_id) : undefined,
			movements: stockMovementService.all().filter((movement) => movement.product_id === id),
			suppliers: mockDatabase
				.getTable('supplierProducts')
				.filter((relation) => relation.product_id === id)
				.map((relation) => ({ relation, supplier: mockDatabase.getById('suppliers', relation.supplier_id) })),
			recipes: mockDatabase
				.getTable('recipeIngredients')
				.filter((ingredient) => ingredient.product_id === id)
				.map((ingredient) => mockDatabase.getById('recipes', ingredient.recipe_id))
				.filter(Boolean)
		};
	},
	createProduct: productService.create.bind(productService),
	updateProduct: productService.update.bind(productService),
	deleteProduct: productService.delete.bind(productService),
	getCategories: categoryService.list.bind(categoryService),
	getMovements: stockMovementService.list.bind(stockMovementService),
	getCounts: inventoryCountService.list.bind(inventoryCountService)
};