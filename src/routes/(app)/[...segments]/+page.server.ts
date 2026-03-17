import { fail } from '@sveltejs/kit';

import { analyticsService } from '$lib/services/analytics.service';
import { crmService } from '$lib/services/crm.service';
import { eventsService } from '$lib/services/events.service';
import { haccpService } from '$lib/services/haccp.service';
import { inventoryService } from '$lib/services/inventory.service';
import { invoicingService } from '$lib/services/invoicing.service';
import { maintenanceService } from '$lib/services/maintenance.service';
import { purchasingService } from '$lib/services/purchasing.service';
import { recipesService } from '$lib/services/recipes.service';
import { reservationsService } from '$lib/services/reservations.service';
import { reviewsService } from '$lib/services/reviews.service';
import { staffService } from '$lib/services/staff.service';
import { suppliersService } from '$lib/services/suppliers.service';
import { treasuryService } from '$lib/services/treasury.service';
import { wasteModuleService } from '$lib/services/waste.service';
import { mockDatabase } from '$lib/data/mock-database';
import { ROUTE_TITLES } from '$lib/utils/constants';
import { generateCopilotResponse, generateDemandForecast, generateInsights, calculateMenuEngineering, suggestDynamicPricing } from '$lib/utils/ai-mock';

const staticViews = new Set(['alerts', 'movements', 'counts', 'categories', 'comparator', 'reception', 'suggestions', 'engineering', 'subrecipes', 'received', 'taxes', 'reconciliation', 'shifts', 'timeclock', 'absences', 'payroll', 'performance', 'floorplan', 'waitlist', 'editor', 'menu', 'carta', 'loyalty', 'campaigns', 'gift-cards', 'forecasting', 'pricing', 'temperatures', 'users', 'roles', 'integrations', 'audit']);

const formFields: Record<string, Array<{ name: string; label: string; type?: string; options?: string[] }>> = {
	inventory: [
		{ name: 'name', label: 'Nombre' },
		{ name: 'sku', label: 'SKU' },
		{ name: 'category_id', label: 'Categoría' },
		{ name: 'unit_of_measure', label: 'Unidad', options: ['kg', 'l', 'ud', 'g', 'ml', 'docena'] },
		{ name: 'cost_price', label: 'Precio coste (€)', type: 'number' },
		{ name: 'current_stock', label: 'Stock actual', type: 'number' },
		{ name: 'min_stock', label: 'Stock mínimo', type: 'number' },
		{ name: 'max_stock', label: 'Stock máximo', type: 'number' },
		{ name: 'notes', label: 'Notas' }
	],
	suppliers: [
		{ name: 'name', label: 'Nombre del proveedor' },
		{ name: 'contact_name', label: 'Persona de contacto' },
		{ name: 'email', label: 'Email', type: 'email' },
		{ name: 'phone', label: 'Teléfono' },
		{ name: 'tax_id', label: 'CIF/NIF' },
		{ name: 'address', label: 'Dirección' },
		{ name: 'payment_terms_days', label: 'Plazo pago (días)', type: 'number' },
		{ name: 'notes', label: 'Notas' }
	],
	purchasing: [
		{ name: 'supplier_id', label: 'Proveedor' },
		{ name: 'expected_delivery_date', label: 'Fecha entrega prevista', type: 'date' },
		{ name: 'notes', label: 'Notas del pedido' }
	],
	recipes: [
		{ name: 'name', label: 'Nombre de la receta' },
		{ name: 'category', label: 'Categoría', options: ['starter', 'main', 'dessert', 'beverage', 'side', 'sauce', 'base'] },
		{ name: 'selling_price', label: 'Precio de venta (€)', type: 'number' },
		{ name: 'servings', label: 'Raciones', type: 'number' },
		{ name: 'prep_time_minutes', label: 'Preparación (min)', type: 'number' },
		{ name: 'cook_time_minutes', label: 'Cocción (min)', type: 'number' },
		{ name: 'description', label: 'Descripción' }
	],
	waste: [
		{ name: 'waste_type', label: 'Tipo de merma', options: ['expiry', 'deterioration', 'preparation_error', 'customer_return', 'overproduction', 'other'] },
		{ name: 'quantity', label: 'Cantidad', type: 'number' },
		{ name: 'unit', label: 'Unidad', options: ['kg', 'l', 'ud'] },
		{ name: 'cost', label: 'Coste estimado (€)', type: 'number' },
		{ name: 'notes', label: 'Motivo / observaciones' }
	],
	invoicing: [
		{ name: 'customer_name', label: 'Cliente' },
		{ name: 'customer_tax_id', label: 'CIF/NIF del cliente' },
		{ name: 'customer_address', label: 'Dirección' },
		{ name: 'subtotal', label: 'Base imponible (€)', type: 'number' },
		{ name: 'tax_rate', label: 'Tipo IVA (%)', type: 'number' },
		{ name: 'payment_method', label: 'Forma de pago', options: ['transferencia', 'tarjeta', 'efectivo', 'domiciliación'] },
		{ name: 'notes', label: 'Observaciones' }
	],
	staff: [
		{ name: 'first_name', label: 'Nombre' },
		{ name: 'last_name', label: 'Apellidos' },
		{ name: 'email', label: 'Email', type: 'email' },
		{ name: 'phone', label: 'Teléfono' },
		{ name: 'document_number', label: 'DNI/NIE' },
		{ name: 'position', label: 'Puesto' },
		{ name: 'department', label: 'Departamento', options: ['kitchen', 'service', 'bar', 'management', 'admin'] },
		{ name: 'hire_date', label: 'Fecha contratación', type: 'date' },
		{ name: 'salary_monthly', label: 'Salario mensual (€)', type: 'number' }
	],
	reservations: [
		{ name: 'guest_name', label: 'Nombre del cliente' },
		{ name: 'guest_email', label: 'Email', type: 'email' },
		{ name: 'guest_phone', label: 'Teléfono' },
		{ name: 'party_size', label: 'Nº comensales', type: 'number' },
		{ name: 'date', label: 'Fecha', type: 'date' },
		{ name: 'time', label: 'Hora', type: 'time' },
		{ name: 'special_requests', label: 'Peticiones especiales' }
	],
	crm: [
		{ name: 'first_name', label: 'Nombre' },
		{ name: 'last_name', label: 'Apellidos' },
		{ name: 'email', label: 'Email', type: 'email' },
		{ name: 'phone', label: 'Teléfono' },
		{ name: 'birth_date', label: 'Fecha nacimiento', type: 'date' },
		{ name: 'notes', label: 'Notas' }
	],
	events: [
		{ name: 'name', label: 'Nombre del evento' },
		{ name: 'type', label: 'Tipo', options: ['private_dinner', 'corporate', 'wedding', 'celebration', 'other'] },
		{ name: 'date', label: 'Fecha', type: 'date' },
		{ name: 'start_time', label: 'Hora inicio', type: 'time' },
		{ name: 'end_time', label: 'Hora fin', type: 'time' },
		{ name: 'guest_count', label: 'Nº invitados', type: 'number' },
		{ name: 'contact_name', label: 'Contacto' },
		{ name: 'contact_phone', label: 'Teléfono contacto' },
		{ name: 'contact_email', label: 'Email contacto', type: 'email' },
		{ name: 'budget_amount', label: 'Presupuesto (€)', type: 'number' },
		{ name: 'menu_notes', label: 'Notas de menú' },
		{ name: 'notes', label: 'Observaciones' }
	],
	maintenance: [
		{ name: 'name', label: 'Nombre del equipo' },
		{ name: 'category', label: 'Categoría' },
		{ name: 'model', label: 'Modelo' },
		{ name: 'serial_number', label: 'Nº serie' },
		{ name: 'location', label: 'Ubicación' },
		{ name: 'purchase_date', label: 'Fecha compra', type: 'date' },
		{ name: 'warranty_until', label: 'Garantía hasta', type: 'date' },
		{ name: 'notes', label: 'Notas' }
	]
};

const services = {
	inventory: {
		list: () => inventoryService.getProducts({ sortBy: 'name', sortDirection: 'asc', pageSize: 200 }).data,
		detail: (id: string) => inventoryService.getProductById(id),
		create: (payload: Record<string, unknown>) => inventoryService.createProduct({
			business_id: 'business-la-braseria',
			name: String(payload.name ?? 'Nuevo producto'),
			sku: String(payload.sku ?? `HOS-${Date.now()}`),
			category_id: mockDatabase.getTable('categories').find((item) => !item.parent_id)?.id ?? 'cat-verduras',
			unit_of_measure: 'kg',
			cost_price: Number(payload.cost_price ?? 0),
			current_stock: Number(payload.current_stock ?? 0),
			min_stock: 2,
			max_stock: 12,
			optimal_stock: 8,
			storage_location_id: 'loc-seco',
			allergens: [],
			is_active: true,
			expiry_tracking: false,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString()
		}),
		update: inventoryService.updateProduct,
		delete: inventoryService.deleteProduct
	},
	suppliers: {
		list: () => suppliersService.getSuppliers({ sortBy: 'name', sortDirection: 'asc', pageSize: 100 }).data,
		detail: (id: string) => suppliersService.getSupplierById(id),
		create: (payload: Record<string, unknown>) => suppliersService.createSupplier({ business_id: 'business-la-braseria', name: String(payload.name ?? 'Nuevo proveedor'), contact_name: String(payload.contact_name ?? 'Contacto'), email: String(payload.email ?? 'proveedor@demo.es'), phone: String(payload.phone ?? '+34 000000000'), payment_terms_days: 30, delivery_days: ['lunes', 'jueves'], rating: 4.2, is_active: true, created_at: new Date().toISOString() }),
		update: suppliersService.updateSupplier,
		delete: suppliersService.deleteSupplier
	},
	purchasing: { list: () => purchasingService.getPurchaseOrders({ sortBy: 'order_date', sortDirection: 'desc', pageSize: 80 }).data, detail: (id: string) => purchasingService.getPurchaseOrderById(id), create: (payload: Record<string, unknown>) => purchasingService.createPurchaseOrder({ business_id: 'business-la-braseria', supplier_id: mockDatabase.getTable('suppliers')[0].id, status: 'draft', order_date: new Date().toISOString().slice(0, 10), expected_delivery_date: new Date().toISOString().slice(0, 10), total_amount: 0, notes: String(payload.notes ?? ''), created_by: 'user-admin', created_at: new Date().toISOString() }), update: purchasingService.updatePurchaseOrder, delete: purchasingService.deletePurchaseOrder },
	recipes: { list: () => recipesService.getRecipes({ sortBy: 'name', sortDirection: 'asc', pageSize: 100 }).data.filter((item) => !item.is_subrecipe), detail: (id: string) => recipesService.getRecipeById(id), create: (payload: Record<string, unknown>) => recipesService.createRecipe({ business_id: 'business-la-braseria', name: String(payload.name ?? 'Nueva receta'), category: 'main', servings: 1, selling_price: Number(payload.selling_price ?? 0), allergens: [], is_active: true, is_subrecipe: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }), update: recipesService.updateRecipe, delete: recipesService.deleteRecipe },
	waste: { list: () => wasteModuleService.getWasteEntries({ sortBy: 'created_at', sortDirection: 'desc', pageSize: 100 }).data, detail: (id: string) => mockDatabase.getById('wasteEntries', id), create: (payload: Record<string, unknown>) => wasteModuleService.createWasteEntry({ business_id: 'business-la-braseria', quantity: 1, unit: 'kg', cost: Number(payload.cost ?? 0), waste_type: 'other', notes: String(payload.notes ?? ''), created_at: new Date().toISOString() }), update: wasteModuleService.updateWasteEntry, delete: wasteModuleService.deleteWasteEntry },
	invoicing: { list: () => invoicingService.getIssuedInvoices({ sortBy: 'issue_date', sortDirection: 'desc', pageSize: 100 }).data, detail: (id: string) => invoicingService.getIssuedInvoiceById(id), create: (payload: Record<string, unknown>) => invoicingService.createIssuedInvoice({ business_id: 'business-la-braseria', series_id: 'series-fv', invoice_number: `FV26-${Date.now()}`, customer_name: String(payload.customer_name ?? 'Nuevo cliente'), issue_date: new Date().toISOString().slice(0, 10), due_date: new Date().toISOString().slice(0, 10), subtotal: Number(payload.subtotal ?? 0), tax_amount: Number(payload.subtotal ?? 0) * 0.1, tax_rate: 0.1, total: Number(payload.subtotal ?? 0) * 1.1, status: 'draft', created_at: new Date().toISOString() }), update: invoicingService.updateIssuedInvoice, delete: invoicingService.deleteIssuedInvoice },
	staff: { list: () => staffService.getEmployees({ sortBy: 'first_name', sortDirection: 'asc', pageSize: 100 }).data, detail: (id: string) => staffService.getEmployeeById(id), create: (payload: Record<string, unknown>) => staffService.createEmployee({ business_id: 'business-la-braseria', first_name: String(payload.first_name ?? 'Nuevo'), last_name: String(payload.last_name ?? 'Empleado'), email: `${Date.now()}@demo.es`, document_number: `TMP${Date.now()}`, position: String(payload.position ?? 'Personal'), department: 'service', hire_date: new Date().toISOString().slice(0, 10), salary_monthly: 1600, is_active: true, created_at: new Date().toISOString() }), update: staffService.updateEmployee, delete: staffService.deleteEmployee },
	reservations: { list: () => reservationsService.getReservations({ sortBy: 'date', sortDirection: 'desc', pageSize: 180 }).data, detail: (id: string) => reservationsService.getReservationById(id), create: (payload: Record<string, unknown>) => reservationsService.createReservation({ business_id: 'business-la-braseria', guest_name: String(payload.guest_name ?? 'Nueva reserva'), party_size: Number(payload.party_size ?? 2), date: String(payload.date ?? new Date().toISOString().slice(0, 10)), time: String(payload.time ?? '20:30'), status: 'pending', source: 'website', created_at: new Date().toISOString() }), update: reservationsService.updateReservation, delete: reservationsService.deleteReservation },
	crm: { list: () => crmService.getCustomers({ sortBy: 'first_name', sortDirection: 'asc', pageSize: 150 }).data, detail: (id: string) => crmService.getCustomerById(id), create: (payload: Record<string, unknown>) => crmService.createCustomer({ business_id: 'business-la-braseria', first_name: String(payload.first_name ?? 'Nuevo'), last_name: String(payload.last_name ?? 'Cliente'), email: String(payload.email ?? ''), allergens: [], tags: [], total_visits: 0, total_spent: 0, average_ticket: 0, loyalty_points: 0, loyalty_tier: 'bronze', segment: 'new', created_at: new Date().toISOString() }), update: crmService.updateCustomer, delete: crmService.deleteCustomer },
	events: { list: () => eventsService.getEvents({ sortBy: 'date', sortDirection: 'desc', pageSize: 50 }).data, detail: (id: string) => eventsService.getEventById(id), create: (payload: Record<string, unknown>) => eventsService.createEvent({ business_id: 'business-la-braseria', name: String(payload.name ?? 'Nuevo evento'), type: 'other', date: String(payload.date ?? new Date().toISOString().slice(0, 10)), guest_count: Number(payload.guest_count ?? 10), status: 'inquiry', created_at: new Date().toISOString() }), update: eventsService.updateEvent, delete: eventsService.deleteEvent },
	maintenance: { list: () => maintenanceService.getEquipment({ sortBy: 'name', sortDirection: 'asc', pageSize: 60 }).data, detail: (id: string) => maintenanceService.getEquipmentById(id), create: (payload: Record<string, unknown>) => maintenanceService.createEquipment({ business_id: 'business-la-braseria', name: String(payload.name ?? 'Nuevo equipo'), category: String(payload.category ?? 'General'), location: String(payload.location ?? 'Cocina'), status: 'operational' }), update: maintenanceService.updateEquipment, delete: maintenanceService.deleteEquipment }
};

function getModulePayload(module: string, subview: string | null, id: string | null) {
	const service = services[module as keyof typeof services];

	// --- Sub-view specific data ---
	if (module === 'inventory' && subview === 'movements') {
		return { rows: inventoryService.getMovements({ sortBy: 'created_at', sortDirection: 'desc', pageSize: 200 }).data };
	}
	if (module === 'inventory' && subview === 'alerts') {
		const products = inventoryService.getProducts({ pageSize: 200 }).data;
		return { rows: products.filter((p: any) => p.current_stock <= p.min_stock) };
	}
	if (module === 'inventory' && subview === 'counts') {
		return { rows: inventoryService.getCounts({ sortBy: 'started_at', sortDirection: 'desc', pageSize: 50 }).data };
	}
	if (module === 'inventory' && subview === 'categories') {
		return { rows: inventoryService.getCategories({ pageSize: 100 }).data };
	}
	if (module === 'suppliers' && subview === 'comparator') {
		const suppliers = suppliersService.getSuppliers({ pageSize: 100 }).data;
		const products = mockDatabase.getTable('supplierProducts');
		return { rows: suppliers, extra: { supplierProducts: products } };
	}
	if (module === 'purchasing' && subview === 'reception') {
		const orders = purchasingService.getPurchaseOrders({ pageSize: 80 }).data;
		return { rows: orders.filter((o: any) => o.status === 'sent' || o.status === 'partially_received') };
	}
	if (module === 'purchasing' && subview === 'suggestions') {
		const products = inventoryService.getProducts({ pageSize: 200 }).data;
		const lowStock = products.filter((p: any) => p.current_stock <= p.min_stock);
		return { rows: lowStock, extra: { suggestions: purchasingService.getSuggestions() } };
	}
	if (module === 'recipes' && subview === 'engineering') {
		const recipes = recipesService.getRecipes({ pageSize: 100 }).data.filter((r: any) => !r.is_subrecipe);
		return { rows: recipes, extra: { engineering: calculateMenuEngineering(recipes) } };
	}
	if (module === 'recipes' && subview === 'subrecipes') {
		const recipes = recipesService.getRecipes({ pageSize: 100 }).data.filter((r: any) => r.is_subrecipe);
		return { rows: recipes };
	}
	if (module === 'invoicing' && subview === 'received') {
		return { rows: invoicingService.getReceivedInvoices({ sortBy: 'issue_date', sortDirection: 'desc', pageSize: 100 }).data };
	}
	if (module === 'invoicing' && subview === 'taxes') {
		return { rows: [], extra: { taxSummary: invoicingService.getTaxSummary() } };
	}
	if (module === 'invoicing' && subview === 'reconciliation') {
		const issued = invoicingService.getIssuedInvoices({ pageSize: 100 }).data;
		const received = invoicingService.getReceivedInvoices({ pageSize: 100 }).data;
		return { rows: [...issued.map((i: any) => ({ ...i, direction: 'emitida' })), ...received.map((i: any) => ({ ...i, direction: 'recibida' }))] };
	}
	if (module === 'staff' && subview === 'shifts') {
		return { rows: staffService.getShifts().data, extra: { employees: staffService.getEmployees({ pageSize: 100 }).data } };
	}
	if (module === 'staff' && subview === 'timeclock') {
		return { rows: staffService.getTimeClockEntries().data };
	}
	if (module === 'staff' && subview === 'absences') {
		return { rows: staffService.getAbsenceRequests().data };
	}
	if (module === 'staff' && subview === 'payroll') {
		return { rows: staffService.getPayrollEntries().data };
	}
	if (module === 'staff' && subview === 'performance') {
		const employees = staffService.getEmployees({ pageSize: 100 }).data;
		return { rows: employees, extra: { type: 'performance' } };
	}
	if (module === 'reservations' && subview === 'floorplan') {
		const fp = reservationsService.getFloorPlan();
		const reservations = reservationsService.getReservations({ pageSize: 200 }).data;
		const today = new Date().toISOString().slice(0, 10);
		return { rows: fp.tables, extra: { floorPlan: fp.floorPlan, todayReservations: reservations.filter((r: any) => r.date === today) } };
	}
	if (module === 'reservations' && subview === 'waitlist') {
		return { rows: reservationsService.getWaitlist().data };
	}
	if (module === 'crm' && subview === 'loyalty') {
		const rewards = mockDatabase.getTable('loyaltyRewards');
		const transactions = mockDatabase.getTable('loyaltyTransactions');
		return { rows: rewards, extra: { transactions } };
	}
	if (module === 'crm' && subview === 'campaigns') {
		return { rows: crmService.getCampaigns().data };
	}
	if (module === 'crm' && subview === 'gift-cards') {
		return { rows: crmService.getGiftCards().data };
	}
	if (module === 'website' && subview === 'editor') {
		return { rows: mockDatabase.getTable('websiteTemplates'), extra: { config: mockDatabase.getTable('websiteConfigs')[0] } };
	}
	if (module === 'website' && subview === 'menu') {
		const menus = [...mockDatabase.getTable('dailyMenus')].sort((a, b) => b.menu_date.localeCompare(a.menu_date)).slice(0, 15);
		return { rows: menus, extra: { config: mockDatabase.getTable('websiteConfigs')[0], business: mockDatabase.getTable('businesses')[0] } };
	}
	if (module === 'website' && subview === 'carta') {
		return { rows: mockDatabase.getTable('cartaCategories'), extra: { cartaItems: mockDatabase.getTable('cartaItems'), config: mockDatabase.getTable('websiteConfigs')[0], business: mockDatabase.getTable('businesses')[0] } };
	}
	if (module === 'ai' && subview === 'forecasting') {
		const forecasts = analyticsService.getForecasts().data;
		return { rows: forecasts, extra: { forecast: generateDemandForecast('2026-03-12') } };
	}
	if (module === 'ai' && subview === 'pricing') {
		const recipes = recipesService.getRecipes({ pageSize: 100 }).data.filter((r: any) => !r.is_subrecipe);
		return { rows: recipes, extra: { pricing: recipes.slice(0, 10).map((r: any) => ({ recipe: r, ...suggestDynamicPricing(r) })) } };
	}
	if (module === 'haccp' && subview === 'temperatures') {
		const logs = haccpService.getLogs({ pageSize: 60 }).data;
		return { rows: logs.filter((l: any) => l.value !== undefined && l.value !== null) };
	}
	if (module === 'settings' && subview === 'audit') {
		return { rows: mockDatabase.getTable('auditLogs') };
	}
	if (module === 'settings' && subview === 'users') {
		return { rows: mockDatabase.getTable('users'), extra: { roles: mockDatabase.getTable('roles') } };
	}
	if (module === 'settings' && subview === 'roles') {
		return { rows: mockDatabase.getTable('roles') };
	}
	if (module === 'settings' && subview === 'integrations') {
		return { rows: [], extra: { integrations: [
			{ name: 'TheFork', status: 'connected', icon: 'utensils' },
			{ name: 'Google Business', status: 'connected', icon: 'map-pin' },
			{ name: 'TripAdvisor', status: 'disconnected', icon: 'star' },
			{ name: 'Deliveroo', status: 'disconnected', icon: 'bike' },
			{ name: 'Glovo', status: 'connected', icon: 'package' },
			{ name: 'Stripe', status: 'connected', icon: 'credit-card' },
			{ name: 'Mailchimp', status: 'disconnected', icon: 'mail' },
			{ name: 'WhatsApp Business', status: 'connected', icon: 'message-circle' }
		] } };
	}

	// --- Main module data ---
	if (module === 'treasury') {
		return {
			rows: treasuryService.getCashMovements({ sortBy: 'date', sortDirection: 'desc', pageSize: 100 }).data,
			extra: { accounts: treasuryService.getBankAccounts({ pageSize: 10 }).data }
		};
	}
	if (module === 'reputation') {
		return { rows: reviewsService.getReviews({ sortBy: 'published_at', sortDirection: 'desc', pageSize: 100 }).data };
	}
	if (module === 'analytics') {
		return { rows: analyticsService.getDailyAnalytics().data, extra: { insights: analyticsService.getInsights().data, forecasts: analyticsService.getForecasts().data } };
	}
	if (module === 'haccp') {
		return { rows: haccpService.getLogs({ sortBy: 'performed_at', sortDirection: 'desc', pageSize: 60 }).data, extra: haccpService.getDashboard() };
	}
	if (module === 'website') {
		const menus = [...mockDatabase.getTable('dailyMenus')].sort((a, b) => b.menu_date.localeCompare(a.menu_date)).slice(0, 15);
		return {
			rows: menus,
			extra: {
				config: mockDatabase.getTable('websiteConfigs')[0],
				business: mockDatabase.getTable('businesses')[0],
				cartaCategories: mockDatabase.getTable('cartaCategories'),
				cartaItems: mockDatabase.getTable('cartaItems'),
				templates: mockDatabase.getTable('websiteTemplates')
			}
		};
	}
	if (module === 'ai') {
		return { rows: analyticsService.getInsights().data, extra: { insights: generateInsights(), forecast: generateDemandForecast('2026-03-12'), copilot: generateCopilotResponse('estado general del negocio') } };
	}
	if (module === 'costs') {
		const analytics = analyticsService.getDailyAnalytics().data;
		return { rows: analytics, extra: { averageFoodCost: analytics.slice(-30).reduce((sum, day) => sum + day.food_cost_percentage, 0) / 30, averageLaborCost: analytics.slice(-30).reduce((sum, day) => sum + day.labor_cost_percentage, 0) / 30 } };
	}
	if (module === 'settings') {
		return { rows: mockDatabase.getTable('users'), extra: { roles: mockDatabase.getTable('roles'), users: mockDatabase.getTable('users') } };
	}
	if (!service) {
		return { rows: [] };
	}
	if (id) {
		return { rows: service.list(), detail: service.detail(id) };
	}
	return { rows: service.list() };
}

function tableColumns(module: string, subview: string | null) {
	// Sub-view columns
	if (module === 'inventory' && subview === 'movements') return [{ key: 'type', label: 'Tipo', status: true }, { key: 'quantity', label: 'Cantidad' }, { key: 'product_id', label: 'Producto' }, { key: 'created_at', label: 'Fecha' }];
	if (module === 'inventory' && subview === 'alerts') return [{ key: 'name', label: 'Producto' }, { key: 'current_stock', label: 'Stock actual' }, { key: 'min_stock', label: 'Stock mínimo' }, { key: 'unit_of_measure', label: 'Unidad' }];
	if (module === 'inventory' && subview === 'counts') return [{ key: 'status', label: 'Estado', status: true }, { key: 'started_at', label: 'Inicio' }, { key: 'completed_at', label: 'Fin' }, { key: 'created_by', label: 'Responsable' }];
	if (module === 'inventory' && subview === 'categories') return [{ key: 'name', label: 'Categoría' }, { key: 'sort_order', label: 'Orden' }, { key: 'parent_id', label: 'Padre' }, { key: 'id', label: 'ID' }];
	if (module === 'invoicing' && subview === 'received') return [{ key: 'invoice_number', label: 'Nº Factura' }, { key: 'issue_date', label: 'Fecha' }, { key: 'status', label: 'Estado', status: true }, { key: 'total', label: 'Total' }];
	if (module === 'invoicing' && subview === 'reconciliation') return [{ key: 'invoice_number', label: 'Factura' }, { key: 'direction', label: 'Tipo', status: true }, { key: 'issue_date', label: 'Fecha' }, { key: 'total', label: 'Importe' }];
	if (module === 'staff' && subview === 'shifts') return [{ key: 'employee_id', label: 'Empleado' }, { key: 'date', label: 'Fecha' }, { key: 'start_time', label: 'Entrada' }, { key: 'end_time', label: 'Salida' }, { key: 'shift_type', label: 'Tipo', status: true }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'staff' && subview === 'timeclock') return [{ key: 'employee_id', label: 'Empleado' }, { key: 'clock_in', label: 'Entrada' }, { key: 'clock_out', label: 'Salida' }, { key: 'hours_worked', label: 'Horas' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'staff' && subview === 'absences') return [{ key: 'employee_id', label: 'Empleado' }, { key: 'type', label: 'Tipo', status: true }, { key: 'start_date', label: 'Desde' }, { key: 'end_date', label: 'Hasta' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'staff' && subview === 'payroll') return [{ key: 'employee_id', label: 'Empleado' }, { key: 'period_month', label: 'Mes' }, { key: 'period_year', label: 'Año' }, { key: 'base_salary', label: 'Salario base' }, { key: 'net_salary', label: 'Neto' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'staff' && subview === 'performance') return [{ key: 'first_name', label: 'Nombre' }, { key: 'last_name', label: 'Apellidos' }, { key: 'position', label: 'Puesto' }, { key: 'department', label: 'Departamento', status: true }];
	if (module === 'reservations' && subview === 'floorplan') return [{ key: 'table_number', label: 'Mesa' }, { key: 'capacity', label: 'Capacidad' }, { key: 'zone', label: 'Zona' }, { key: 'shape', label: 'Forma', status: true }];
	if (module === 'reservations' && subview === 'waitlist') return [{ key: 'guest_name', label: 'Cliente' }, { key: 'party_size', label: 'Pax' }, { key: 'requested_date', label: 'Fecha' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'crm' && subview === 'loyalty') return [{ key: 'name', label: 'Recompensa' }, { key: 'points_required', label: 'Puntos' }, { key: 'reward_type', label: 'Tipo', status: true }, { key: 'reward_value', label: 'Valor' }];
	if (module === 'crm' && subview === 'campaigns') return [{ key: 'name', label: 'Campaña' }, { key: 'type', label: 'Canal', status: true }, { key: 'status', label: 'Estado', status: true }, { key: 'scheduled_at', label: 'Programada' }];
	if (module === 'crm' && subview === 'gift-cards') return [{ key: 'code', label: 'Código' }, { key: 'initial_value', label: 'Valor' }, { key: 'current_balance', label: 'Saldo' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'haccp' && subview === 'temperatures') return [{ key: 'value', label: 'Temperatura' }, { key: 'unit', label: 'Unidad' }, { key: 'location', label: 'Ubicación' }, { key: 'is_within_range', label: 'En rango', status: true }, { key: 'performed_at', label: 'Fecha' }];
	if (module === 'settings' && subview === 'users') return [{ key: 'full_name', label: 'Nombre' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Rol', status: true }, { key: 'is_active', label: 'Estado', status: true }];
	if (module === 'settings' && subview === 'roles') return [{ key: 'name', label: 'Rol' }, { key: 'id', label: 'ID' }];
	if (module === 'settings' && subview === 'audit') return [{ key: 'action', label: 'Acción', status: true }, { key: 'entity_type', label: 'Entidad', status: true }, { key: 'user_id', label: 'Usuario' }, { key: 'created_at', label: 'Fecha' }];
	if (module === 'ai' && subview === 'forecasting') return [{ key: 'forecast_date', label: 'Fecha' }, { key: 'forecast_type', label: 'Tipo', status: true }, { key: 'accuracy_score', label: 'Precisión' }, { key: 'created_at', label: 'Creado' }];
	if (module === 'recipes' && (subview === 'engineering' || subview === 'subrecipes')) return [{ key: 'name', label: 'Receta' }, { key: 'category', label: 'Categoría', status: true }, { key: 'selling_price', label: 'PVP' }, { key: 'popularity_score', label: 'Popularidad' }];

	// Main module columns
	if (module === 'inventory') return [{ key: 'name', label: 'Producto' }, { key: 'sku', label: 'SKU' }, { key: 'current_stock', label: 'Stock' }, { key: 'cost_price', label: 'Coste' }];
	if (module === 'suppliers') return [{ key: 'name', label: 'Proveedor' }, { key: 'contact_name', label: 'Contacto' }, { key: 'rating', label: 'Rating' }, { key: 'phone', label: 'Teléfono' }];
	if (module === 'purchasing') return [{ key: 'id', label: 'Pedido' }, { key: 'status', label: 'Estado', status: true }, { key: 'order_date', label: 'Fecha' }, { key: 'total_amount', label: 'Total' }];
	if (module === 'recipes') return [{ key: 'name', label: 'Receta' }, { key: 'category', label: 'Categoría', status: true }, { key: 'selling_price', label: 'PVP' }, { key: 'popularity_score', label: 'Popularidad' }];
	if (module === 'waste') return [{ key: 'waste_type', label: 'Tipo', status: true }, { key: 'quantity', label: 'Cantidad' }, { key: 'cost', label: 'Coste' }, { key: 'created_at', label: 'Fecha' }];
	if (module === 'invoicing') return [{ key: 'invoice_number', label: 'Factura' }, { key: 'customer_name', label: 'Cliente' }, { key: 'status', label: 'Estado', status: true }, { key: 'total', label: 'Total' }];
	if (module === 'staff') return [{ key: 'first_name', label: 'Nombre' }, { key: 'last_name', label: 'Apellidos' }, { key: 'position', label: 'Puesto' }, { key: 'department', label: 'Departamento', status: true }];
	if (module === 'reservations') return [{ key: 'guest_name', label: 'Cliente' }, { key: 'date', label: 'Fecha' }, { key: 'time', label: 'Hora' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'crm') return [{ key: 'first_name', label: 'Nombre' }, { key: 'last_name', label: 'Apellidos' }, { key: 'segment', label: 'Segmento', status: true }, { key: 'total_spent', label: 'Gasto total' }];
	if (module === 'events') return [{ key: 'name', label: 'Evento' }, { key: 'date', label: 'Fecha' }, { key: 'guest_count', label: 'Invitados' }, { key: 'status', label: 'Estado', status: true }];
	if (module === 'maintenance') return [{ key: 'name', label: 'Equipo' }, { key: 'category', label: 'Categoría' }, { key: 'status', label: 'Estado', status: true }, { key: 'location', label: 'Ubicación' }];
	if (module === 'treasury') return [{ key: 'date', label: 'Fecha' }, { key: 'category', label: 'Categoría' }, { key: 'type', label: 'Tipo', status: true }, { key: 'amount', label: 'Importe' }];
	if (module === 'reputation') return [{ key: 'author_name', label: 'Autor' }, { key: 'platform', label: 'Plataforma', status: true }, { key: 'rating', label: 'Rating' }, { key: 'sentiment', label: 'Sentimiento', status: true }];
	if (module === 'analytics' || module === 'costs') return [{ key: 'date', label: 'Fecha' }, { key: 'total_revenue', label: 'Ventas' }, { key: 'total_covers', label: 'Covers' }, { key: 'occupancy_rate', label: 'Ocupación' }];
	if (module === 'haccp') return [{ key: 'performed_at', label: 'Registro' }, { key: 'location', label: 'Ubicación' }, { key: 'is_within_range', label: 'En rango', status: true }, { key: 'notes', label: 'Notas' }];
	return [{ key: 'id', label: 'ID' }];
}

export const load = async ({ params, url }) => {
	const segments = (params.segments ?? '').split('/').filter(Boolean);
	const [module = 'inventory', second] = segments;
	const subview = second && staticViews.has(second) ? second : null;
	const id = second && !subview ? second : null;
	const payload = getModulePayload(module, subview, id);

	return {
		url: { pathname: url.pathname },
		module,
		subview,
		id,
		title: ROUTE_TITLES[[module, subview].filter(Boolean).join('/')] ?? ROUTE_TITLES[module] ?? 'Módulo',
		description: `Operativa demo del módulo ${ROUTE_TITLES[module] ?? module} con datos mock, navegación cruzada y acciones CRUD en memoria.`,
		rows: payload.rows,
		detail: payload.detail ?? null,
		extra: payload.extra ?? null,
		columns: tableColumns(module, subview),
		formFields: formFields[module] ?? []
	};
};

export const actions = {
	mutate: async ({ request }) => {
		const data = await request.formData();
		const module = String(data.get('module') ?? '');
		const intent = String(data.get('intent') ?? 'create');
		const id = String(data.get('id') ?? '');
		const payload = Object.fromEntries([...data.entries()].filter(([key]) => !['module', 'intent', 'id'].includes(key)));
		const service = services[module as keyof typeof services];
		if (!service) {
			return fail(400, { success: false, message: 'Módulo no soportado.' });
		}

		if (intent === 'create') service.create(payload);
		if (intent === 'update' && id) service.update(id, payload);
		if (intent === 'delete' && id) service.delete(id);

		return { success: true, message: 'Cambios guardados correctamente.' };
	},

	website: async ({ request }) => {
		const data = await request.formData();
		const intent = String(data.get('intent') ?? '');

		if (intent === 'updateConfig') {
			const config = mockDatabase.getTable('websiteConfigs')[0];
			if (config) {
				mockDatabase.update('websiteConfigs', config.id, {
					about_text: String(data.get('about_text') ?? config.about_text ?? ''),
					slogan: String(data.get('slogan') ?? config.slogan ?? ''),
					menu_price: Number(data.get('menu_price') ?? config.menu_price ?? 0),
					weekend_price: Number(data.get('weekend_price') ?? config.weekend_price ?? 0),
					updated_at: new Date().toISOString()
				});
			}
			const biz = mockDatabase.getTable('businesses')[0];
			if (biz) {
				mockDatabase.update('businesses', biz.id, {
					name: String(data.get('name') ?? biz.name),
					phone: String(data.get('phone') ?? biz.phone),
					address: String(data.get('address') ?? biz.address),
					email: String(data.get('email') ?? biz.email)
				});
			}
			return { success: true, message: 'Configuración actualizada.' };
		}

		if (intent === 'createMenu') {
			const starters = String(data.get('starters') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const mains = String(data.get('mains') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const desserts = String(data.get('desserts') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const isWeekend = data.get('is_weekend') === 'true';
			const config = mockDatabase.getTable('websiteConfigs')[0];
			const price = Number(data.get('price') ?? (isWeekend ? (config?.weekend_price ?? 22) : (config?.menu_price ?? 16.5)));
			mockDatabase.create('dailyMenus', {
				business_id: 'business-la-braseria',
				menu_date: String(data.get('menu_date') ?? new Date().toISOString().slice(0, 10)),
				is_weekend: isWeekend,
				starters,
				mains,
				desserts,
				includes: String(data.get('includes') ?? ''),
				price,
				notes: String(data.get('notes') ?? ''),
				is_published: false,
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString()
			});
			return { success: true, message: 'Menú creado.' };
		}

		if (intent === 'updateMenu') {
			const id = String(data.get('id') ?? '');
			const starters = String(data.get('starters') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const mains = String(data.get('mains') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const desserts = String(data.get('desserts') ?? '').split('\n').map(s => s.trim()).filter(Boolean);
			const isWeekend = data.get('is_weekend') === 'true';
			const config = mockDatabase.getTable('websiteConfigs')[0];
			const price = Number(data.get('price') ?? (isWeekend ? (config?.weekend_price ?? 22) : (config?.menu_price ?? 16.5)));
			mockDatabase.update('dailyMenus', id, {
				menu_date: String(data.get('menu_date') ?? ''),
				is_weekend: isWeekend,
				starters,
				mains,
				desserts,
				includes: String(data.get('includes') ?? ''),
				price,
				notes: String(data.get('notes') ?? ''),
				updated_at: new Date().toISOString()
			});
			return { success: true, message: 'Menú actualizado.' };
		}

		if (intent === 'publishMenu') {
			const id = String(data.get('id') ?? '');
			mockDatabase.update('dailyMenus', id, { is_published: true, updated_at: new Date().toISOString() });
			return { success: true, message: 'Menú publicado.' };
		}

		if (intent === 'unpublishMenu') {
			const id = String(data.get('id') ?? '');
			mockDatabase.update('dailyMenus', id, { is_published: false, updated_at: new Date().toISOString() });
			return { success: true, message: 'Menú despublicado.' };
		}

		if (intent === 'deleteMenu') {
			const id = String(data.get('id') ?? '');
			mockDatabase.delete('dailyMenus', id);
			return { success: true, message: 'Menú eliminado.' };
		}

		if (intent === 'createCategory') {
			const categories = mockDatabase.getTable('cartaCategories');
			mockDatabase.create('cartaCategories', {
				business_id: 'business-la-braseria',
				name: String(data.get('name') ?? 'Nueva categoría'),
				sort_order: categories.length + 1
			});
			return { success: true, message: 'Categoría creada.' };
		}

		if (intent === 'deleteCategory') {
			const id = String(data.get('id') ?? '');
			mockDatabase.delete('cartaCategories', id);
			const items = mockDatabase.getTable('cartaItems').filter((item) => item.category_id === id);
			items.forEach((item) => mockDatabase.delete('cartaItems', item.id));
			return { success: true, message: 'Categoría eliminada.' };
		}

		if (intent === 'createItem') {
			const catId = String(data.get('category_id') ?? '');
			const items = mockDatabase.getTable('cartaItems').filter((item) => item.category_id === catId);
			mockDatabase.create('cartaItems', {
				business_id: 'business-la-braseria',
				category_id: catId,
				name: String(data.get('name') ?? 'Nuevo plato'),
				description: String(data.get('description') ?? ''),
				price: Number(data.get('price') ?? 0),
				is_available: true,
				sort_order: items.length + 1
			});
			return { success: true, message: 'Plato añadido.' };
		}

		if (intent === 'updateItem') {
			const id = String(data.get('id') ?? '');
			mockDatabase.update('cartaItems', id, {
				name: String(data.get('name') ?? ''),
				description: String(data.get('description') ?? ''),
				price: Number(data.get('price') ?? 0)
			});
			return { success: true, message: 'Plato actualizado.' };
		}

		if (intent === 'toggleItem') {
			const id = String(data.get('id') ?? '');
			const item = mockDatabase.getById('cartaItems', id);
			if (item) mockDatabase.update('cartaItems', id, { is_available: !item.is_available });
			return { success: true, message: 'Disponibilidad actualizada.' };
		}

		if (intent === 'deleteItem') {
			const id = String(data.get('id') ?? '');
			mockDatabase.delete('cartaItems', id);
			return { success: true, message: 'Plato eliminado.' };
		}

		if (intent === 'applyTemplate') {
			const config = mockDatabase.getTable('websiteConfigs')[0];
			if (config) {
				mockDatabase.update('websiteConfigs', config.id, {
					template_id: String(data.get('template_id') ?? config.template_id),
					primary_color: String(data.get('primary_color') ?? config.primary_color),
					secondary_color: String(data.get('secondary_color') ?? config.secondary_color),
					updated_at: new Date().toISOString()
				});
			}
			return { success: true, message: 'Template aplicado correctamente.' };
		}

		return fail(400, { success: false, message: 'Intención no reconocida.' });
	}
};