import {
	addDays,
	addMonths,
	eachDayOfInterval,
	format,
	set,
	startOfMonth,
	subDays,
	subHours
} from 'date-fns';

import type {
	AbsenceRequest,
	AIForecast,
	AIInsight,
	AuditLogEntry,
	BankAccount,
	Business,
	CartaCategory,
	CartaItem,
	CashMovement,
	CleaningSchedule,
	Customer,
	CustomerVisit,
	DailyAnalytics,
	DailyMenu,
	DatabaseTables,
	Employee,
	EmployeeDocument,
	Equipment,
	Event,
	EventItem,
	ExpenseCategory,
	FloorPlan,
	GiftCard,
	GoodsReceipt,
	HACCPCheckType,
	HACCPLog,
	InventoryCount,
	InventoryCountItem,
	InvoiceItem,
	InvoiceSeries,
	IssuedInvoice,
	LoyaltyReward,
	LoyaltyTransaction,
	MaintenanceLog,
	MarketingCampaign,
	MenuEngineeringSnapshot,
	Notification,
	PayrollEntry,
	Product,
	ProductCategory,
	PurchaseOrder,
	PurchaseOrderItem,
	ReceivedInvoice,
	Recipe,
	RecipeIngredient,
	Reservation,
	ReservationSettings,
	Review,
	Role,
	SatisfactionSurvey,
	Shift,
	StockMovement,
	StorageLocation,
	Supplier,
	SupplierEvaluation,
	SupplierProduct,
	Table,
	TimeClockEntry,
	User,
	WaitlistEntry,
	WasteEntry,
	WebsiteConfig,
	WebsiteTemplate
} from '$lib/types';

const BUSINESS_ID = 'business-la-braseria';
const TODAY = new Date('2026-03-11T12:00:00.000Z');

const formatDate = (date: Date) => format(date, 'yyyy-MM-dd');
const formatTime = (date: Date) => format(date, 'HH:mm');
const formatDateTime = (date: Date) => date.toISOString();
const round = (value: number, digits = 2) => Number(value.toFixed(digits));
const slugify = (value: string) =>
	value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[^\w\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');

const toRange = (count: number) => Array.from({ length: count }, (_, index) => index);
const pick = <T>(items: T[], index: number) => items[index % items.length];
const makeId = (prefix: string, index: number) => `${prefix}-${String(index + 1).padStart(3, '0')}`;
const avatar = (seed: string) => `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}`;
const foodImage = (query: string, index: number) =>
	`https://images.unsplash.com/photo-${1550000000000 + index}?auto=format&fit=crop&w=1200&q=80&${slugify(query)}`;

const business: Business = {
	id: BUSINESS_ID,
	name: 'La Braseria de Carmen',
	slug: 'la-braseria-de-carmen',
	logo_url: avatar('HospOS Chef'),
	address: 'Calle de Ponzano 48, Chamberi, 28003 Madrid',
	phone: '+34 910 45 23 18',
	email: 'hola@labraseriadecarmen.es',
	tax_id: 'B45891234',
	currency: 'EUR',
	timezone: 'Europe/Madrid',
	settings: {
		language: 'es-ES',
		reservation_interval: 15,
		kitchen_close_minutes: 45,
		service_modes: ['comida', 'cena', 'privados'],
		vat_default: 0.1,
		digital_menu_languages: ['es', 'en', 'fr']
	},
	created_at: formatDateTime(subDays(TODAY, 620))
};

const users: User[] = [
	{
		id: 'user-admin',
		business_id: BUSINESS_ID,
		full_name: 'Carmen Rodriguez',
		email: 'admin@hospos.demo',
		avatar_url: avatar('Carmen Rodriguez'),
		role: 'admin',
		password_hash: 'demo1234',
		is_active: true,
		created_at: formatDateTime(subDays(TODAY, 500))
	},
	{
		id: 'user-chef',
		business_id: BUSINESS_ID,
		full_name: 'Miguel Torres',
		email: 'chef@hospos.demo',
		avatar_url: avatar('Miguel Torres'),
		role: 'chef',
		password_hash: 'demo1234',
		is_active: true,
		created_at: formatDateTime(subDays(TODAY, 480))
	},
	{
		id: 'user-manager',
		business_id: BUSINESS_ID,
		full_name: 'Ana Garcia',
		email: 'sala@hospos.demo',
		avatar_url: avatar('Ana Garcia'),
		role: 'manager',
		password_hash: 'demo1234',
		is_active: true,
		created_at: formatDateTime(subDays(TODAY, 460))
	}
];

const roles: Role[] = [
	{
		id: 'role-admin',
		business_id: BUSINESS_ID,
		name: 'Administracion',
		permissions: { '*': true }
	},
	{
		id: 'role-chef',
		business_id: BUSINESS_ID,
		name: 'Cocina',
		permissions: { inventory: true, recipes: true, waste: true, purchasing: true }
	},
	{
		id: 'role-manager',
		business_id: BUSINESS_ID,
		name: 'Sala',
		permissions: { reservations: true, crm: true, reviews: true, analytics: true }
	},
	{
		id: 'role-waiter',
		business_id: BUSINESS_ID,
		name: 'Camarero',
		permissions: { reservations: true, digital_menu: true }
	}
];

const notifications: Notification[] = [
	{
		id: 'notif-001',
		business_id: BUSINESS_ID,
		user_id: 'user-admin',
		title: 'Stock critico de solomillo',
		message: 'Quedan 4,8 kg en camara y la demanda prevista del fin de semana supera el minimo.',
		type: 'warning',
		priority: 3,
		is_read: false,
		action_url: '/inventory/alerts',
		created_at: formatDateTime(subHours(TODAY, 2))
	},
	{
		id: 'notif-002',
		business_id: BUSINESS_ID,
		user_id: 'user-manager',
		title: '8 reservas confirmadas para hoy',
		message: 'La ocupacion prevista para el servicio de comida es del 87%.',
		type: 'info',
		priority: 2,
		is_read: false,
		action_url: '/reservations',
		created_at: formatDateTime(subHours(TODAY, 1))
	},
	{
		id: 'notif-003',
		business_id: BUSINESS_ID,
		user_id: 'user-chef',
		title: 'Temperatura fuera de rango',
		message: 'Camara de pescados registrada a 7.4 C esta manana. Revisar equipo.',
		type: 'error',
		priority: 4,
		is_read: false,
		action_url: '/haccp/temperatures',
		created_at: formatDateTime(subHours(TODAY, 4))
	}
];

const auditLogs: AuditLogEntry[] = toRange(18).map((index) => ({
	id: makeId('audit', index),
	business_id: BUSINESS_ID,
	user_id: pick(users, index).id,
	action: pick(['create', 'update', 'approve', 'close'], index),
	entity_type: pick(['purchase_order', 'reservation', 'invoice', 'employee'], index),
	entity_id: makeId('entity', index),
	old_data: index % 2 === 0 ? { status: 'draft' } : undefined,
	new_data: { status: pick(['confirmed', 'approved', 'received', 'paid'], index) },
	created_at: formatDateTime(subHours(TODAY, index * 6))
}));

const categories: ProductCategory[] = [
	{ id: 'cat-carnes', business_id: BUSINESS_ID, name: 'Carnes', sort_order: 1, icon: 'Beef' },
	{ id: 'cat-vacuno', business_id: BUSINESS_ID, name: 'Vacuno', parent_id: 'cat-carnes', sort_order: 2, icon: 'Beef' },
	{ id: 'cat-cerdo', business_id: BUSINESS_ID, name: 'Cerdo', parent_id: 'cat-carnes', sort_order: 3, icon: 'Ham' },
	{ id: 'cat-aves', business_id: BUSINESS_ID, name: 'Aves', parent_id: 'cat-carnes', sort_order: 4, icon: 'Drumstick' },
	{ id: 'cat-pescados', business_id: BUSINESS_ID, name: 'Pescados', sort_order: 5, icon: 'Fish' },
	{ id: 'cat-blancos', business_id: BUSINESS_ID, name: 'Blancos', parent_id: 'cat-pescados', sort_order: 6, icon: 'Fish' },
	{ id: 'cat-azules', business_id: BUSINESS_ID, name: 'Azules', parent_id: 'cat-pescados', sort_order: 7, icon: 'FishSymbol' },
	{ id: 'cat-verduras', business_id: BUSINESS_ID, name: 'Verduras', sort_order: 8, icon: 'Leaf' },
	{ id: 'cat-lacteos', business_id: BUSINESS_ID, name: 'Lacteos', sort_order: 9, icon: 'Milk' },
	{ id: 'cat-bebidas', business_id: BUSINESS_ID, name: 'Bebidas', sort_order: 10, icon: 'GlassWater' },
	{ id: 'cat-vinos', business_id: BUSINESS_ID, name: 'Vinos', parent_id: 'cat-bebidas', sort_order: 11, icon: 'Wine' },
	{ id: 'cat-cervezas', business_id: BUSINESS_ID, name: 'Cervezas', parent_id: 'cat-bebidas', sort_order: 12, icon: 'Beer' },
	{ id: 'cat-refrescos', business_id: BUSINESS_ID, name: 'Refrescos', parent_id: 'cat-bebidas', sort_order: 13, icon: 'CupSoda' },
	{ id: 'cat-secos', business_id: BUSINESS_ID, name: 'Secos', sort_order: 14, icon: 'Package' },
	{ id: 'cat-aceites', business_id: BUSINESS_ID, name: 'Aceites', sort_order: 15, icon: 'Droplets' },
	{ id: 'cat-especias', business_id: BUSINESS_ID, name: 'Especias', sort_order: 16, icon: 'Flame' }
];

const storageLocations: StorageLocation[] = [
	{ id: 'loc-carnes', business_id: BUSINESS_ID, name: 'Camara de carnes', type: 'refrigerator', description: 'Zona controlada a 2 C' },
	{ id: 'loc-pescado', business_id: BUSINESS_ID, name: 'Camara de pescados', type: 'refrigerator', description: 'Recepcion y rotacion diaria' },
	{ id: 'loc-seco', business_id: BUSINESS_ID, name: 'Almacen seco', type: 'dry_storage', description: 'Despensa principal' },
	{ id: 'loc-barra', business_id: BUSINESS_ID, name: 'Barra y back office', type: 'bar', description: 'Bebidas y refrescos' },
	{ id: 'loc-bodega', business_id: BUSINESS_ID, name: 'Bodega climatizada', type: 'cellar', description: 'Vinos y espumosos' }
];

const productCatalog: Array<{
	categoryId: string;
	unit: string;
	locationId: string;
	items: Array<{ name: string; cost: number; allergens?: string[]; expiry?: boolean }>;
}> = [
	{
		categoryId: 'cat-vacuno',
		unit: 'kg',
		locationId: 'loc-carnes',
		items: [
			{ name: 'Chuleton de Avila', cost: 28.5 },
			{ name: 'Lomo alto madurado', cost: 24.8 },
			{ name: 'Solomillo de vaca', cost: 31.2 },
			{ name: 'Entraña de vacuno', cost: 17.9 },
			{ name: 'Carrillera iberica de vacuno', cost: 14.4 },
			{ name: 'Hamburguesa premium 180g', cost: 2.95, expiry: true }
		]
	},
	{
		categoryId: 'cat-cerdo',
		unit: 'kg',
		locationId: 'loc-carnes',
		items: [
			{ name: 'Secreto iberico', cost: 15.8 },
			{ name: 'Presa iberica', cost: 18.6 },
			{ name: 'Costillar glaseado', cost: 11.4 },
			{ name: 'Pluma iberica', cost: 19.2 },
			{ name: 'Panceta curada', cost: 8.9 },
			{ name: 'Chorizo parrillero', cost: 7.2, expiry: true }
		]
	},
	{
		categoryId: 'cat-aves',
		unit: 'kg',
		locationId: 'loc-carnes',
		items: [
			{ name: 'Pollo de corral suprema', cost: 9.6 },
			{ name: 'Muslo de pollo rustico', cost: 5.4 },
			{ name: 'Pato confitado', cost: 16.8 },
			{ name: 'Pechuga campera', cost: 8.4 },
			{ name: 'Alitas adobadas', cost: 4.8 },
			{ name: 'Codorniz limpia', cost: 13.2 }
		]
	},
	{
		categoryId: 'cat-blancos',
		unit: 'kg',
		locationId: 'loc-pescado',
		items: [
			{ name: 'Lubina de estero', cost: 18.9 },
			{ name: 'Merluza de pincho', cost: 16.2 },
			{ name: 'Bacalao desalado', cost: 19.6 },
			{ name: 'Rodaballo', cost: 24.1 },
			{ name: 'Rape negro', cost: 21.5 },
			{ name: 'Pulpo cocido premium', cost: 22.4 }
		]
	},
	{
		categoryId: 'cat-azules',
		unit: 'kg',
		locationId: 'loc-pescado',
		items: [
			{ name: 'Atun rojo lomo', cost: 29.8 },
			{ name: 'Salmon noruego fresco', cost: 17.4, allergens: ['pescado'] },
			{ name: 'Caballa fresca', cost: 9.2 },
			{ name: 'Sardina mediana', cost: 5.8 },
			{ name: 'Bonito del norte', cost: 15.2 },
			{ name: 'Anchoa en salazon', cost: 21.1, allergens: ['pescado'] }
		]
	},
	{
		categoryId: 'cat-verduras',
		unit: 'kg',
		locationId: 'loc-seco',
		items: [
			{ name: 'Patata agria', cost: 1.35 },
			{ name: 'Pimiento rojo', cost: 2.6 },
			{ name: 'Pimiento verde', cost: 2.2 },
			{ name: 'Tomate pera', cost: 2.1 },
			{ name: 'Cebolla dulce', cost: 1.45 },
			{ name: 'Ajo morado', cost: 3.8 },
			{ name: 'Seta shiitake', cost: 8.9 },
			{ name: 'Boletus edulis', cost: 18.4 },
			{ name: 'Espinaca baby', cost: 4.9 },
			{ name: 'Rucula', cost: 7.2 },
			{ name: 'Calabacin', cost: 1.8 },
			{ name: 'Berenjena', cost: 2.0 }
		]
	},
	{
		categoryId: 'cat-lacteos',
		unit: 'kg',
		locationId: 'loc-carnes',
		items: [
			{ name: 'Mantequilla', cost: 6.1, allergens: ['lacteos'] },
			{ name: 'Nata 35% MG', cost: 4.8, allergens: ['lacteos'] },
			{ name: 'Queso manchego curado', cost: 14.8, allergens: ['lacteos'] },
			{ name: 'Queso parmesano', cost: 19.4, allergens: ['lacteos'] },
			{ name: 'Leche fresca entera', cost: 1.2, allergens: ['lacteos'] },
			{ name: 'Yogur griego', cost: 3.6, allergens: ['lacteos'] }
		]
	},
	{
		categoryId: 'cat-vinos',
		unit: 'ud',
		locationId: 'loc-bodega',
		items: [
			{ name: 'Ribera Sur Roble', cost: 7.4 },
			{ name: 'Rioja Casas Altas Crianza', cost: 8.2 },
			{ name: 'Verdejo Sierra Clara', cost: 5.9 },
			{ name: 'Godello de Valdeorras', cost: 9.4 },
			{ name: 'Cava Brut Reserva', cost: 6.8 },
			{ name: 'Albariño Mar de Lúa', cost: 10.3 }
		]
	},
	{
		categoryId: 'cat-cervezas',
		unit: 'ud',
		locationId: 'loc-barra',
		items: [
			{ name: 'Mahou Cinco Estrellas', cost: 0.82 },
			{ name: 'IPA Artesana Madrid', cost: 1.9 },
			{ name: 'Lager sin gluten', cost: 1.2 },
			{ name: 'Tostada Doble Malta', cost: 1.15 },
			{ name: 'Estrella Galicia 1906', cost: 1.25 },
			{ name: 'Cerveza sin alcohol', cost: 0.94 }
		]
	},
	{
		categoryId: 'cat-refrescos',
		unit: 'ud',
		locationId: 'loc-barra',
		items: [
			{ name: 'Agua mineral 50cl', cost: 0.3 },
			{ name: 'Agua con gas 50cl', cost: 0.38 },
			{ name: 'Cola clasica', cost: 0.56 },
			{ name: 'Limonada artesanal', cost: 0.74 },
			{ name: 'Tonica premium', cost: 0.82 },
			{ name: 'Zumo de tomate', cost: 0.6 }
		]
	},
	{
		categoryId: 'cat-secos',
		unit: 'kg',
		locationId: 'loc-seco',
		items: [
			{ name: 'Arroz arborio', cost: 3.4 },
			{ name: 'Pasta fresca rellena', cost: 6.6, allergens: ['gluten', 'huevo'] },
			{ name: 'Harina de trigo', cost: 0.92, allergens: ['gluten'] },
			{ name: 'Pan cristal', cost: 2.8, allergens: ['gluten'] },
			{ name: 'Panko', cost: 4.1, allergens: ['gluten'] },
			{ name: 'Garbanzos cocidos', cost: 1.35 }
		]
	},
	{
		categoryId: 'cat-aceites',
		unit: 'l',
		locationId: 'loc-seco',
		items: [
			{ name: 'AOVE Picual', cost: 7.2 },
			{ name: 'Aceite de girasol alto oleico', cost: 2.2 },
			{ name: 'Vinagre de Jerez', cost: 4.1 },
			{ name: 'Reduccion balsamica', cost: 5.4 },
			{ name: 'Aceite ahumado', cost: 8.8 },
			{ name: 'Salsa de soja', cost: 3.9, allergens: ['soja'] }
		]
	},
	{
		categoryId: 'cat-especias',
		unit: 'kg',
		locationId: 'loc-seco',
		items: [
			{ name: 'Pimenton de la Vera', cost: 11.2 },
			{ name: 'Pimienta negra molida', cost: 14.1 },
			{ name: 'Sal marina', cost: 0.8 },
			{ name: 'Comino molido', cost: 8.6 },
			{ name: 'Oregano seco', cost: 7.5 },
			{ name: 'Azucar moreno', cost: 1.9 }
		]
	}
];

const products: Product[] = productCatalog.flatMap((group, groupIndex) =>
	group.items.map((item, itemIndex) => {
		const index = groupIndex * 10 + itemIndex;
		const stockBase = group.unit === 'ud' ? 80 : group.unit === 'kg' ? 18 : 14;
		return {
			id: makeId('prod', index),
			business_id: BUSINESS_ID,
			name: item.name,
			sku: `HOS-${String(index + 1).padStart(4, '0')}`,
			barcode: `84370${String(index + 100000).slice(-6)}`,
			category_id: group.categoryId,
			unit_of_measure: group.unit,
			cost_price: item.cost,
			current_stock: round(stockBase + (index % 7) * 3.4),
			min_stock: round(stockBase * 0.35),
			max_stock: round(stockBase * 2.8),
			optimal_stock: round(stockBase * 1.6),
			storage_location_id: group.locationId,
			allergens: item.allergens ?? [],
			image_url: foodImage(item.name, index),
			is_active: true,
			expiry_tracking: item.expiry ?? group.locationId !== 'loc-seco',
			notes: index % 5 === 0 ? 'Rotacion FEFO activa' : undefined,
			created_at: formatDateTime(subDays(TODAY, 300 - index)),
			updated_at: formatDateTime(subDays(TODAY, index % 14))
		};
	})
);

const productByName = new Map(products.map((product) => [product.name, product]));

const stockMovements: StockMovement[] = products.flatMap((product, index) => {
	const locationId = product.storage_location_id;
	const received = round(product.current_stock * 1.9);
	const consumed = round(product.current_stock * 0.75);
	const wasted = round(product.current_stock * 0.08);
	return [
		{
			id: `${product.id}-mov-1`,
			business_id: BUSINESS_ID,
			product_id: product.id,
			type: 'in',
			quantity: received,
			unit_cost: product.cost_price,
			reference_type: 'purchase_order',
			reference_id: makeId('po', index % 25),
			to_location_id: locationId,
			created_by: pick(users, index).id,
			created_at: formatDateTime(subDays(TODAY, 60 + (index % 18)))
		},
		{
			id: `${product.id}-mov-2`,
			business_id: BUSINESS_ID,
			product_id: product.id,
			type: 'out',
			quantity: consumed,
			reference_type: 'recipe_consumption',
			reference_id: makeId('recipe', index % 30),
			from_location_id: locationId,
			created_by: 'user-chef',
			created_at: formatDateTime(subDays(TODAY, 24 + (index % 20)))
		},
		{
			id: `${product.id}-mov-3`,
			business_id: BUSINESS_ID,
			product_id: product.id,
			type: index % 6 === 0 ? 'waste' : 'adjustment',
			quantity: wasted,
			from_location_id: locationId,
			notes: index % 6 === 0 ? 'Mermas por servicio y control de stock' : 'Regularizacion de inventario semanal',
			created_by: pick(users, index + 1).id,
			created_at: formatDateTime(subDays(TODAY, 6 + (index % 12)))
		}
	];
});

const inventoryCounts: InventoryCount[] = toRange(4).map((index) => ({
	id: makeId('count', index),
	business_id: BUSINESS_ID,
	status: index === 0 ? 'completed' : index === 1 ? 'in_progress' : 'draft',
	started_at: formatDateTime(subDays(TODAY, 30 - index * 7)),
	completed_at: index === 0 ? formatDateTime(subDays(TODAY, 29)) : undefined,
	created_by: 'user-admin',
	notes: pick(['Conteo general mensual', 'Conteo parcial de camaras', 'Revision de barra'], index)
}));

const inventoryCountItems: InventoryCountItem[] = products.slice(0, 28).map((product, index) => ({
	id: makeId('count-item', index),
	count_id: pick(inventoryCounts, index).id,
	product_id: product.id,
	expected_quantity: product.current_stock,
	counted_quantity: round(product.current_stock - ((index % 3) - 1) * 0.8),
	difference: round((((index % 3) - 1) * 0.8) * -1),
	notes: index % 8 === 0 ? 'Revisar merma no imputada' : undefined
}));

const suppliers: Supplier[] = [
	'MercaMadrid Carnes',
	'Distribuciones Garcia',
	'Bodega Ribera Sur',
	'Pesca Fresca Cantabrica',
	'Huerta de Aranjuez',
	'Lacteos Sierra Norte',
	'Secos del Centro',
	'Aceites Castillo Alto',
	'Especias La Latina',
	'Cervezas Artesanas Villa',
	'Bebidas Chamberi',
	'Granja San Isidro',
	'Congelados Moncayo',
	'Eventos Gourmet Iberia',
	'Provisiones Hosteleras Retiro'
].map((name, index) => ({
	id: makeId('supplier', index),
	business_id: BUSINESS_ID,
	name,
	tax_id: `B${45810000 + index}`,
	contact_name: pick(['Raul Martinez', 'Lucia Ortega', 'Sergio Vega', 'Beatriz Navas'], index),
	email: `${slugify(name)}@proveedores.demo`,
	phone: `+34 91${String(5200000 + index * 371).padStart(7, '0')}`,
	address: `${pick(['Leganes', 'Getafe', 'Alcorcon', 'Vallecas', 'Mercamadrid'], index)} - Madrid`,
	payment_terms_days: pick([15, 30, 30, 45], index),
	delivery_days: pick(
		[
			['lunes', 'miercoles', 'viernes'],
			['martes', 'jueves'],
			['lunes', 'martes', 'jueves'],
			['miercoles', 'viernes']
		],
		index
	),
	rating: round(3.8 + (index % 4) * 0.3, 1),
	notes: index % 3 === 0 ? 'Proveedor clave para fines de semana y eventos privados.' : undefined,
	is_active: true,
	created_at: formatDateTime(subDays(TODAY, 500 - index * 5))
}));

const supplierMatchByCategory: Record<string, number[]> = {
	'cat-vacuno': [0, 1, 13],
	'cat-cerdo': [0, 1, 14],
	'cat-aves': [11, 1, 14],
	'cat-blancos': [3, 12, 14],
	'cat-azules': [3, 12],
	'cat-verduras': [4, 14],
	'cat-lacteos': [5, 11],
	'cat-vinos': [2, 10],
	'cat-cervezas': [9, 10],
	'cat-refrescos': [10, 14],
	'cat-secos': [6, 14],
	'cat-aceites': [7, 14],
	'cat-especias': [8, 14]
};

const supplierProducts: SupplierProduct[] = products.flatMap((product, index) => {
	const supplierIndexes = supplierMatchByCategory[product.category_id] ?? [14];
	return supplierIndexes.map((supplierIndex, relationIndex) => ({
		id: `${product.id}-supp-${supplierIndex}`,
		supplier_id: suppliers[supplierIndex].id,
		product_id: product.id,
		supplier_sku: `${slugify(product.name).toUpperCase().slice(0, 6)}-${supplierIndex + 10}`,
		unit_price: round(product.cost_price * (1 + relationIndex * 0.06)),
		min_order_quantity: product.unit_of_measure === 'ud' ? 12 : relationIndex === 0 ? 2 : 5,
		lead_time_days: relationIndex === 0 ? 1 : 2 + relationIndex,
		is_preferred: relationIndex === 0,
		last_price_update: formatDate(subDays(TODAY, (index + relationIndex) % 24))
	}));
});

const supplierEvaluations: SupplierEvaluation[] = suppliers.map((supplier, index) => ({
	id: `${supplier.id}-eval`,
	supplier_id: supplier.id,
	evaluated_by: pick(users, index).id,
	quality_score: 7 + (index % 3),
	punctuality_score: 7 + ((index + 1) % 3),
	price_score: 6 + ((index + 2) % 4),
	communication_score: 8 + (index % 2),
	notes: index % 4 === 0 ? 'Mejora sostenida en tiempo de entrega durante el ultimo trimestre.' : undefined,
	created_at: formatDateTime(subDays(TODAY, 20 + index))
}));

const purchaseOrders: PurchaseOrder[] = toRange(25).map((index) => {
	const supplier = pick(suppliers, index);
	const status = pick(['draft', 'sent', 'partially_received', 'received', 'cancelled'] as const, index);
	return {
		id: makeId('po', index),
		business_id: BUSINESS_ID,
		supplier_id: supplier.id,
		status,
		order_date: formatDate(subDays(TODAY, 65 - index * 2)),
		expected_delivery_date: formatDate(subDays(TODAY, 63 - index * 2)),
		total_amount: 0,
		notes: index % 5 === 0 ? 'Pedido reforzado por previsiones de alta demanda.' : undefined,
		approved_by: status === 'draft' ? undefined : 'user-admin',
		created_by: pick(users, index).id,
		created_at: formatDateTime(subDays(TODAY, 65 - index * 2))
	};
});

const purchaseOrderItems: PurchaseOrderItem[] = purchaseOrders.flatMap((order, orderIndex) => {
	const supplierItems = supplierProducts.filter((item) => item.supplier_id === order.supplier_id).slice(0, 8);
	return supplierItems.slice(0, 3 + (orderIndex % 3)).map((supplierItem, itemIndex) => {
		const quantity = supplierItem.product_id.includes('prod-0') ? 6 + itemIndex : 3 + itemIndex * 2;
		const total = round(quantity * supplierItem.unit_price);
		return {
			id: `${order.id}-item-${itemIndex + 1}`,
			order_id: order.id,
			product_id: supplierItem.product_id,
			quantity_ordered: quantity,
			quantity_received: order.status === 'received' ? quantity : order.status === 'partially_received' ? quantity - 1 : 0,
			unit_price: supplierItem.unit_price,
			total_price: total
		};
	});
});

for (const order of purchaseOrders) {
	order.total_amount = round(
		purchaseOrderItems.filter((item) => item.order_id === order.id).reduce((sum, item) => sum + item.total_price, 0)
	);
}

const goodsReceipts: GoodsReceipt[] = purchaseOrders
	.filter((order) => order.status === 'received' || order.status === 'partially_received')
	.map((order, index) => ({
		id: `${order.id}-receipt`,
		business_id: BUSINESS_ID,
		order_id: order.id,
		received_by: index % 2 === 0 ? 'user-chef' : 'user-manager',
		received_at: formatDateTime(subDays(TODAY, 60 - index * 2)),
		temperature_ok: index % 5 !== 0,
		quality_ok: index % 6 !== 0,
		notes: index % 5 === 0 ? 'Se detecta temperatura elevada en pescado. Se acepta parcialmente.' : 'Recepcion conforme con checklist.',
		photos: index % 4 === 0 ? [foodImage('recepcion-mercancia', index)] : undefined
	}));

type RecipeDefinition = {
	name: string;
	category: Recipe['category'];
	price: number;
	servings: number;
	ingredients: Array<[string, number]>;
	subrecipe?: boolean;
	description?: string;
	allergens?: string[];
	extraIngredients?: Array<[string, number]>;
};

const recipeDefinitions: RecipeDefinition[] = [
	{ name: 'Salsa chimichurri', category: 'sauce', price: 1.8, servings: 10, subrecipe: true, ingredients: [['AOVE Picual', 0.25], ['Vinagre de Jerez', 0.05], ['Ajo morado', 0.03], ['Oregano seco', 0.01], ['Pimienta negra molida', 0.005], ['Sal marina', 0.01]] },
	{ name: 'Alioli casero', category: 'sauce', price: 1.6, servings: 8, subrecipe: true, ingredients: [['AOVE Picual', 0.2], ['Ajo morado', 0.04], ['Leche fresca entera', 0.08], ['Sal marina', 0.005]] },
	{ name: 'Caldo base de carne', category: 'base', price: 2.4, servings: 12, subrecipe: true, ingredients: [['Cebolla dulce', 0.35], ['Pimiento verde', 0.18], ['Pimiento rojo', 0.18], ['AOVE Picual', 0.05], ['Sal marina', 0.02]] },
	{ name: 'Salsa de boletus', category: 'sauce', price: 2.9, servings: 10, subrecipe: true, ingredients: [['Boletus edulis', 0.35], ['Nata 35% MG', 0.2], ['Mantequilla', 0.04], ['Pimienta negra molida', 0.004]] },
	{ name: 'Sofrito rustico', category: 'base', price: 1.9, servings: 12, subrecipe: true, ingredients: [['Tomate pera', 0.6], ['Cebolla dulce', 0.3], ['AOVE Picual', 0.06], ['Pimenton de la Vera', 0.01], ['Sal marina', 0.01]] },
	{ name: 'Caldo de pescado', category: 'base', price: 2.7, servings: 10, subrecipe: true, ingredients: [['Merluza de pincho', 0.25], ['Cebolla dulce', 0.15], ['Pimiento verde', 0.1], ['AOVE Picual', 0.03]] },
	{ name: 'Mermelada de pimiento', category: 'sauce', price: 1.7, servings: 9, subrecipe: true, ingredients: [['Pimiento rojo', 0.45], ['Azucar moreno', 0.08], ['Vinagre de Jerez', 0.03]] },
	{ name: 'Base de tarta de queso', category: 'base', price: 2.1, servings: 12, subrecipe: true, ingredients: [['Harina de trigo', 0.25], ['Mantequilla', 0.16], ['Azucar moreno', 0.07]] },
	{ name: 'Chuleton de Avila a la brasa', category: 'main', price: 58, servings: 2, ingredients: [['Chuleton de Avila', 1.1], ['Pimientos del padron', 0.15], ['Patata agria', 0.35], ['Salsa chimichurri', 0.18]], extraIngredients: [['Pimiento verde', 0.15]], description: 'Pieza premium madurada, terminada a la brasa con patata rota y chimichurri.', allergens: [] },
	{ name: 'Pulpo a la brasa con parmentier', category: 'main', price: 24, servings: 1, ingredients: [['Pulpo cocido premium', 0.24], ['Patata agria', 0.22], ['AOVE Picual', 0.03], ['Pimenton de la Vera', 0.005]], description: 'Pulpo marcado al carbon con parmentier fina y aceite ahumado.', allergens: ['moluscos'] },
	{ name: 'Risotto de setas y parmesano', category: 'main', price: 18.5, servings: 1, ingredients: [['Arroz arborio', 0.12], ['Seta shiitake', 0.09], ['Boletus edulis', 0.04], ['Queso parmesano', 0.025], ['Caldo base de carne', 0.18], ['Mantequilla', 0.02]], allergens: ['lacteos'] },
	{ name: 'Tarta de queso caramelizada', category: 'dessert', price: 7.5, servings: 1, ingredients: [['Base de tarta de queso', 0.08], ['Queso manchego curado', 0.05], ['Yogur griego', 0.06], ['Nata 35% MG', 0.04], ['Azucar moreno', 0.02]], allergens: ['gluten', 'lacteos'] },
	{ name: 'Secreto iberico con patatas y alioli', category: 'main', price: 21.5, servings: 1, ingredients: [['Secreto iberico', 0.28], ['Patata agria', 0.24], ['Alioli casero', 0.05], ['Sal marina', 0.005]], allergens: ['huevo'] },
	{ name: 'Lubina a la bilbaina', category: 'main', price: 23.5, servings: 1, ingredients: [['Lubina de estero', 0.34], ['AOVE Picual', 0.03], ['Ajo morado', 0.015], ['Patata agria', 0.18]], allergens: ['pescado'] },
	{ name: 'Croquetas de boletus', category: 'starter', price: 11.8, servings: 1, ingredients: [['Boletus edulis', 0.05], ['Leche fresca entera', 0.12], ['Harina de trigo', 0.03], ['Mantequilla', 0.02], ['Panko', 0.04]], allergens: ['gluten', 'lacteos'] },
	{ name: 'Tartar de atun rojo', category: 'starter', price: 18.9, servings: 1, ingredients: [['Atun rojo lomo', 0.14], ['Salsa de soja', 0.015], ['AOVE Picual', 0.01], ['Rucula', 0.02]], allergens: ['pescado', 'soja'] },
	{ name: 'Ensalada de burrata y tomate', category: 'starter', price: 13.5, servings: 1, ingredients: [['Tomate pera', 0.18], ['Queso manchego curado', 0.05], ['AOVE Picual', 0.02], ['Rucula', 0.02]], allergens: ['lacteos'] },
	{ name: 'Hamburguesa premium de vaca', category: 'main', price: 16.5, servings: 1, ingredients: [['Hamburguesa premium 180g', 1], ['Pan cristal', 0.16], ['Queso manchego curado', 0.02], ['Tomate pera', 0.05], ['Alioli casero', 0.03]], allergens: ['gluten', 'lacteos'] },
	{ name: 'Costillar glaseado a baja temperatura', category: 'main', price: 22.9, servings: 1, ingredients: [['Costillar glaseado', 0.42], ['Patata agria', 0.22], ['Mermelada de pimiento', 0.06]], allergens: [] },
	{ name: 'Merluza de pincho con pilpil suave', category: 'main', price: 22.4, servings: 1, ingredients: [['Merluza de pincho', 0.28], ['AOVE Picual', 0.03], ['Ajo morado', 0.008], ['Patata agria', 0.18]], allergens: ['pescado'] },
	{ name: 'Presa iberica con salsa de boletus', category: 'main', price: 23.9, servings: 1, ingredients: [['Presa iberica', 0.27], ['Salsa de boletus', 0.08], ['Patata agria', 0.2]], allergens: ['lacteos'] },
	{ name: 'Bacalao confitado con sofrito rustico', category: 'main', price: 21.7, servings: 1, ingredients: [['Bacalao desalado', 0.26], ['Sofrito rustico', 0.09], ['AOVE Picual', 0.02]], allergens: ['pescado'] },
	{ name: 'Pato confitado con reduccion balsamica', category: 'main', price: 24.8, servings: 1, ingredients: [['Pato confitado', 0.3], ['Reduccion balsamica', 0.03], ['Patata agria', 0.18]], allergens: [] },
	{ name: 'Parrillada de verduras y manchego', category: 'side', price: 10.8, servings: 1, ingredients: [['Calabacin', 0.1], ['Berenjena', 0.1], ['Pimiento rojo', 0.08], ['Pimiento verde', 0.08], ['Queso manchego curado', 0.03]], allergens: ['lacteos'] },
	{ name: 'Tosta de anchoa y tomate', category: 'starter', price: 9.2, servings: 1, ingredients: [['Anchoa en salazon', 0.03], ['Pan cristal', 0.1], ['Tomate pera', 0.05], ['AOVE Picual', 0.01]], allergens: ['gluten', 'pescado'] },
	{ name: 'Salmon glaseado y espinacas', category: 'main', price: 20.6, servings: 1, ingredients: [['Salmon noruego fresco', 0.24], ['Espinaca baby', 0.08], ['Salsa de soja', 0.012], ['AOVE Picual', 0.015]], allergens: ['pescado', 'soja'] },
	{ name: 'Sardinas a la brasa con ajoaceite', category: 'starter', price: 10.5, servings: 1, ingredients: [['Sardina mediana', 0.24], ['Alioli casero', 0.03], ['AOVE Picual', 0.01]], allergens: ['pescado', 'huevo'] },
	{ name: 'Pluma iberica con pimientos', category: 'main', price: 22.5, servings: 1, ingredients: [['Pluma iberica', 0.26], ['Pimiento rojo', 0.1], ['Pimiento verde', 0.1], ['AOVE Picual', 0.02]], allergens: [] },
	{ name: 'Arroz meloso de rape y shiitake', category: 'main', price: 19.8, servings: 1, ingredients: [['Arroz arborio', 0.12], ['Rape negro', 0.18], ['Seta shiitake', 0.06], ['Caldo de pescado', 0.2]], allergens: ['pescado'] },
	{ name: 'Codorniz asada con glaseado', category: 'main', price: 18.4, servings: 1, ingredients: [['Codorniz limpia', 0.28], ['Mermelada de pimiento', 0.03], ['Patata agria', 0.18]], allergens: [] },
	{ name: 'Crema suave de boletus', category: 'starter', price: 9.6, servings: 1, ingredients: [['Boletus edulis', 0.08], ['Nata 35% MG', 0.05], ['Caldo base de carne', 0.16], ['Mantequilla', 0.01]], allergens: ['lacteos'] },
	{ name: 'Taco crujiente de pollo', category: 'starter', price: 11.2, servings: 1, ingredients: [['Pechuga campera', 0.14], ['Panko', 0.03], ['Alioli casero', 0.03], ['Rucula', 0.01]], allergens: ['gluten', 'huevo'] },
	{ name: 'Lomo alto con mantequilla cafe de Paris', category: 'main', price: 29.5, servings: 1, ingredients: [['Lomo alto madurado', 0.38], ['Mantequilla', 0.03], ['Pimienta negra molida', 0.004], ['Sal marina', 0.005]], allergens: ['lacteos'] },
	{ name: 'Solomillo de vaca con foie', category: 'main', price: 31.5, servings: 1, ingredients: [['Solomillo de vaca', 0.24], ['Mantequilla', 0.02], ['Reduccion balsamica', 0.02], ['Patata agria', 0.18]], allergens: ['lacteos'] },
	{ name: 'Caballa marinada con tomate asado', category: 'starter', price: 12.4, servings: 1, ingredients: [['Caballa fresca', 0.16], ['Tomate pera', 0.12], ['AOVE Picual', 0.01]], allergens: ['pescado'] },
	{ name: 'Coulant de queso manchego', category: 'dessert', price: 7.9, servings: 1, ingredients: [['Harina de trigo', 0.04], ['Mantequilla', 0.03], ['Queso manchego curado', 0.04], ['Azucar moreno', 0.03]], allergens: ['gluten', 'lacteos'] },
	{ name: 'Tabla de quesos y mermelada', category: 'starter', price: 16.2, servings: 1, ingredients: [['Queso manchego curado', 0.09], ['Queso parmesano', 0.05], ['Mermelada de pimiento', 0.03]], allergens: ['lacteos'] },
	{ name: 'Copa de yogur y frutos rojos', category: 'dessert', price: 6.5, servings: 1, ingredients: [['Yogur griego', 0.1], ['Azucar moreno', 0.015]], allergens: ['lacteos'] }
];

const recipes: Recipe[] = recipeDefinitions.map((definition, index) => ({
	id: makeId('recipe', index),
	business_id: BUSINESS_ID,
	name: definition.name,
	category: definition.category,
	description: definition.description ?? 'Elaboracion de temporada con producto fresco y enfoque de brasa.',
	instructions: 'Mise en place, coccion controlada y emplatado final siguiendo la ficha tecnica.',
	prep_time_minutes: definition.subrecipe ? 15 : 20 + (index % 4) * 10,
	cook_time_minutes: definition.subrecipe ? 10 : 8 + (index % 5) * 6,
	servings: definition.servings,
	selling_price: definition.price,
	image_url: foodImage(definition.name, 100 + index),
	allergens: definition.allergens ?? [],
	nutritional_info: { kcal: 280 + index * 12, proteins: 18 + (index % 8), carbs: 9 + (index % 6), fats: 14 + (index % 5) },
	is_active: true,
	is_subrecipe: Boolean(definition.subrecipe),
	popularity_score: 68 + (index % 9) * 3,
	created_at: formatDateTime(subDays(TODAY, 220 - index * 2)),
	updated_at: formatDateTime(subDays(TODAY, index % 18))
}));

const recipeByName = new Map(recipes.map((recipe) => [recipe.name, recipe]));

const ingredientCost = (name: string, quantity: number) => round((productByName.get(name)?.cost_price ?? 0) * quantity);

const recipeIngredients: RecipeIngredient[] = recipeDefinitions.flatMap((definition, recipeIndex) => {
	const recipe = recipes[recipeIndex];
	return definition.ingredients.map(([ingredientName, quantity], ingredientIndex) => {
		const product = productByName.get(ingredientName);
		const subrecipe = recipeByName.get(ingredientName);
		return {
			id: `${recipe.id}-ing-${ingredientIndex + 1}`,
			recipe_id: recipe.id,
			product_id: product?.id,
			subrecipe_id: subrecipe?.id,
			quantity,
			unit: product?.unit_of_measure ?? 'kg',
			cost_at_creation: product ? ingredientCost(ingredientName, quantity) : round((subrecipe?.selling_price ?? 0) * quantity),
			notes: ingredientIndex === 0 && recipe.is_subrecipe ? 'Base de elaboracion interna' : undefined
		};
	});
});

const menuEngineeringSnapshots: MenuEngineeringSnapshot[] = [0, 1, 2].map((index) => ({
	id: makeId('menu-snap', index),
	business_id: BUSINESS_ID,
	period_start: formatDate(subDays(TODAY, 30 * (index + 1))),
	period_end: formatDate(subDays(TODAY, 30 * index)),
	data: recipes.filter((recipe) => !recipe.is_subrecipe).slice(index * 10, index * 10 + 10).map((recipe, recipeIndex) => ({
		recipe_id: recipe.id,
		contribution_margin: round(recipe.selling_price * (0.58 + (recipeIndex % 4) * 0.04)),
		popularity: 60 + (recipeIndex % 8) * 7
	})),
	created_at: formatDateTime(subDays(TODAY, index * 30))
}));

const employeeProfiles = [
	['Carmen', 'Rodriguez', 'Directora general', 'admin'],
	['Miguel', 'Torres', 'Jefe de cocina', 'kitchen'],
	['Ana', 'Garcia', 'Jefa de sala', 'management'],
	['Laura', 'Serrano', 'Sous chef', 'kitchen'],
	['Diego', 'Lopez', 'Parrillero', 'kitchen'],
	['Rocio', 'Mena', 'Cocinera caliente', 'kitchen'],
	['Javier', 'Santos', 'Cocinero frio', 'kitchen'],
	['Marina', 'Vidal', 'Pastelera', 'kitchen'],
	['Pablo', 'Navas', 'Maître', 'service'],
	['Claudia', 'Herrera', 'Camarera', 'service'],
	['Irene', 'Pastor', 'Camarera', 'service'],
	['Sergio', 'Prieto', 'Runner', 'service'],
	['Lucia', 'Campos', 'Bartender', 'bar'],
	['Alvaro', 'Molina', 'Ayudante de barra', 'bar'],
	['Nuria', 'Bravo', 'Administracion', 'admin'],
	['Oscar', 'Rey', 'Compras y almacen', 'admin'],
	['Sara', 'Blanco', 'Eventos y grupos', 'management'],
	['Hugo', 'Nieto', 'Mantenimiento', 'admin']
] as const;

const employees: Employee[] = employeeProfiles.map(([firstName, lastName, position, department], index) => ({
	id: makeId('employee', index),
	business_id: BUSINESS_ID,
	user_id: index === 0 ? 'user-admin' : index === 1 ? 'user-chef' : index === 2 ? 'user-manager' : undefined,
	first_name: firstName,
	last_name: lastName,
	email: `${slugify(`${firstName}.${lastName}`)}@labraseriadecarmen.es`,
	phone: `+34 6${String(20000000 + index * 3711).padStart(8, '0')}`,
	document_number: `53${String(100000 + index * 221).slice(-6)}${pick(['A', 'B', 'C', 'D', 'E'], index)}`,
	document_type: 'dni',
	position,
	department: department as Employee['department'],
	hire_date: formatDate(subDays(TODAY, 700 - index * 26)),
	contract_type: index < 8 ? 'indefinido' : index < 14 ? 'fijo discontinuo' : 'tiempo completo',
	salary_monthly: 1650 + index * 85,
	hourly_rate: round(11 + index * 0.45),
	is_active: true,
	avatar_url: avatar(`${firstName} ${lastName}`),
	emergency_contact_name: pick(['Maria', 'Juan', 'Celia', 'Ruben'], index),
	emergency_contact_phone: `+34 6${String(50000000 + index * 811).padStart(8, '0')}`,
	notes: index % 4 === 0 ? 'Formacion APPCC y PRL al dia.' : undefined,
	created_at: formatDateTime(subDays(TODAY, 680 - index * 16))
}));

const employeeDocuments: EmployeeDocument[] = employees.flatMap((employee, index) => [
	{
		id: `${employee.id}-doc-contract`,
		employee_id: employee.id,
		type: 'contract',
		name: `Contrato ${employee.first_name} ${employee.last_name}`,
		file_url: `/docs/${employee.id}/contrato.pdf`,
		expiry_date: undefined,
		status: 'valid',
		uploaded_at: formatDateTime(subDays(TODAY, 500 - index * 6))
	},
	{
		id: `${employee.id}-doc-food`,
		employee_id: employee.id,
		type: 'food_handler',
		name: 'Carnet manipulador de alimentos',
		file_url: `/docs/${employee.id}/manipulador.pdf`,
		expiry_date: formatDate(addDays(TODAY, 30 + index * 12)),
		status: index % 7 === 0 ? 'expiring' : 'valid',
		uploaded_at: formatDateTime(subDays(TODAY, 200 - index * 4))
	}
]);

const currentMonthDays = eachDayOfInterval({
	start: startOfMonth(TODAY),
	end: addDays(startOfMonth(addMonths(TODAY, 2)), -1)
});

const shifts: Shift[] = currentMonthDays.flatMap((day, dayIndex) =>
	employees.flatMap((employee, employeeIndex) => {
		if ((dayIndex + employeeIndex) % 3 === 0) {
			return [];
		}
		const isService = employee.department === 'service' || employee.department === 'bar';
		const shiftType = isService ? (dayIndex % 3 === 0 ? 'split' : 'afternoon') : dayIndex % 4 === 0 ? 'morning' : 'split';
		const start = shiftType === 'morning' ? '09:30' : shiftType === 'afternoon' ? '17:00' : '10:00';
		const end = shiftType === 'morning' ? '17:00' : shiftType === 'afternoon' ? '00:00' : '15:00';
		return [
			{
				id: `${employee.id}-shift-${format(day, 'yyyyMMdd')}`,
				business_id: BUSINESS_ID,
				employee_id: employee.id,
				date: formatDate(day),
				start_time: start,
				end_time: shiftType === 'split' ? '23:00' : end,
				break_minutes: shiftType === 'split' ? 120 : 30,
				shift_type: shiftType,
				status: day < TODAY ? 'completed' : dayIndex % 5 === 0 ? 'confirmed' : 'scheduled',
				notes: dayIndex % 13 === 0 ? 'Cobertura reforzada por grupo.' : undefined
			}
		];
	})
);

const timeClockEntries: TimeClockEntry[] = shifts
	.filter((shift) => shift.date <= formatDate(TODAY))
	.slice(0, 170)
	.map((shift, index) => ({
		id: `${shift.id}-clock`,
		employee_id: shift.employee_id,
		clock_in: formatDateTime(set(new Date(`${shift.date}T00:00:00.000Z`), { hours: Number(shift.start_time.slice(0, 2)), minutes: Number(shift.start_time.slice(3, 5)) - (index % 3) })) ,
		clock_out: formatDateTime(set(new Date(`${shift.date}T00:00:00.000Z`), { hours: shift.shift_type === 'split' ? 22 : Number(shift.end_time.slice(0, 2)), minutes: 5 + (index % 6) })),
		status: index % 8 === 0 ? 'late' : index % 11 === 0 ? 'early_leave' : 'on_time',
		hours_worked: shift.shift_type === 'split' ? 9 : 7.5,
		overtime_hours: index % 9 === 0 ? 0.75 : 0,
		notes: index % 17 === 0 ? 'Cierre de sala por evento privado.' : undefined
	}));

const absenceRequests: AbsenceRequest[] = toRange(20).map((index) => ({
	id: makeId('absence', index),
	employee_id: employees[index % employees.length].id,
	type: pick(['vacation', 'sick', 'personal', 'other'] as const, index),
	start_date: formatDate(addDays(TODAY, index - 12)),
	end_date: formatDate(addDays(TODAY, index - 10)),
	status: pick(['pending', 'approved', 'rejected'] as const, index),
	approved_by: index % 3 === 0 ? 'user-admin' : undefined,
	notes: index % 4 === 0 ? 'Coordinado con cuadrante del mes.' : undefined,
	created_at: formatDateTime(subDays(TODAY, 25 - index))
}));

const payrollEntries: PayrollEntry[] = employees.flatMap((employee, index) =>
	[1, 2].map((monthOffset) => ({
		id: `${employee.id}-pay-${monthOffset}`,
		employee_id: employee.id,
		period_month: addMonths(TODAY, -monthOffset).getMonth() + 1,
		period_year: addMonths(TODAY, -monthOffset).getFullYear(),
		base_salary: employee.salary_monthly,
		overtime_pay: round((employee.hourly_rate ?? 12) * (index % 4) * 3),
		bonuses: index % 5 === 0 ? 120 : 0,
		deductions: 90 + (index % 3) * 18,
		net_salary: round(employee.salary_monthly + ((employee.hourly_rate ?? 12) * (index % 4) * 3) + (index % 5 === 0 ? 120 : 0) - (90 + (index % 3) * 18)),
		status: monthOffset === 2 ? 'paid' : 'approved',
		paid_at: monthOffset === 2 ? formatDateTime(subDays(TODAY, 20)) : undefined
	}))
);

const customerFirstNames = ['Luis', 'Marta', 'Elena', 'Sofia', 'Daniel', 'Patricia', 'Jorge', 'Alba', 'Ruben', 'Paula', 'Nicolas', 'Celia', 'Alicia', 'Mario', 'Ines'];
const customerLastNames = ['Martin', 'Fernandez', 'Ruiz', 'Suarez', 'Morales', 'Crespo', 'Benitez', 'Romero', 'Gil', 'Navarro'];

let customers: Customer[] = toRange(150).map((index) => ({
	id: makeId('customer', index),
	business_id: BUSINESS_ID,
	first_name: pick(customerFirstNames, index),
	last_name: `${pick(customerLastNames, index)} ${pick(customerLastNames, index + 2)}`,
	email: `${slugify(`${pick(customerFirstNames, index)}.${pick(customerLastNames, index)}`)}${index}@maildemo.es`,
	phone: `+34 6${String(30000000 + index * 733).padStart(8, '0')}`,
	birth_date: formatDate(subDays(TODAY, 9000 + index * 30)),
	preferences: { mesa: index % 3 === 0 ? 'terraza' : 'sala', vino: index % 4 === 0 ? 'tinto' : 'blanco' },
	allergens: index % 9 === 0 ? ['gluten'] : index % 11 === 0 ? ['lacteos'] : [],
	notes: index % 8 === 0 ? 'Cliente recurrente en cenas de negocio.' : undefined,
	tags: index % 5 === 0 ? ['vip', 'empresa'] : index % 3 === 0 ? ['regular'] : ['nuevo'],
	total_visits: 0,
	total_spent: 0,
	average_ticket: 0,
	last_visit_date: undefined,
	loyalty_points: 0,
	loyalty_tier: 'bronze',
	segment: 'new',
	created_at: formatDateTime(subDays(TODAY, 420 - index))
}));

const floorPlans: FloorPlan[] = [
	{ id: 'floor-main', business_id: BUSINESS_ID, name: 'Sala principal', layout_data: { width: 960, height: 640, background: 'wood' }, is_active: true }
];

const zoneDefinitions = [
	{ zone: 'sala', count: 10, capacity: [2, 4, 4, 6], baseX: 60, baseY: 70 },
	{ zone: 'terraza', count: 8, capacity: [2, 2, 4, 4], baseX: 430, baseY: 80 },
	{ zone: 'privado', count: 4, capacity: [6, 8, 10], baseX: 760, baseY: 120 }
];

const tables: Table[] = zoneDefinitions.flatMap((zone, zoneIndex) =>
	toRange(zone.count).map((index) => ({
		id: `table-${zone.zone}-${index + 1}`,
		business_id: BUSINESS_ID,
		floor_plan_id: 'floor-main',
		table_number: `${zone.zone[0].toUpperCase()}${index + 1}`,
		capacity: pick(zone.capacity, index),
		zone: zone.zone,
		position_x: zone.baseX + (index % 3) * 110,
		position_y: zone.baseY + Math.floor(index / 3) * 110,
		shape: index % 3 === 0 ? 'round' : index % 3 === 1 ? 'square' : 'rectangle',
		is_active: true
	}))
);

const reservationSettings: ReservationSettings[] = [
	{
		id: 'reservation-settings-main',
		business_id: BUSINESS_ID,
		service_slots: {
			comida: ['13:00', '13:30', '14:00', '14:30', '15:00'],
			cena: ['20:00', '20:30', '21:00', '21:30', '22:00']
		},
		default_duration_minutes: 120,
		max_party_size: 12,
		min_advance_hours: 2,
		max_advance_days: 60,
		cancellation_policy: 'Cancelacion gratuita hasta 4 horas antes del servicio.',
		confirmation_required: true,
		overbooking_percentage: 6
	}
];

const reservationNames = ['Familia Ortega', 'Grupo Acciona', 'Mesa de Julia', 'Cena de empresa', 'Aniversario de Raul', 'Comida de Marta', 'Reserva Booking', 'Grupo de amigos'];
const reservationStatuses: Reservation['status'][] = ['pending', 'confirmed', 'seated', 'completed', 'no_show', 'cancelled'];
const reservationSources: Reservation['source'][] = ['website', 'phone', 'walk_in', 'google', 'thefork', 'instagram'];

const reservations: Reservation[] = toRange(220).map((index) => {
	const date = addDays(TODAY, (index % 90) - 55);
	const isLunch = index % 2 === 0;
	const table = tables.find((candidate) => candidate.capacity >= (2 + (index % 5))) ?? tables[0];
	const customer = index % 3 === 0 ? customers[index % customers.length] : undefined;
	const status = date < subDays(TODAY, 1) ? pick(['completed', 'completed', 'completed', 'no_show', 'cancelled'] as const, index) : date > TODAY ? pick(['pending', 'confirmed', 'confirmed'] as const, index) : pick(['confirmed', 'seated', 'completed'] as const, index);
	return {
		id: makeId('reservation', index),
		business_id: BUSINESS_ID,
		customer_id: customer?.id,
		table_id: table.id,
		guest_name: customer ? `${customer.first_name} ${customer.last_name}` : pick(reservationNames, index),
		guest_email: customer?.email,
		guest_phone: customer?.phone,
		party_size: 2 + (index % 5),
		date: formatDate(date),
		time: isLunch ? pick(['13:00', '13:30', '14:00', '14:30'], index) : pick(['20:00', '20:30', '21:00', '21:30'], index),
		duration_minutes: 120,
		status,
		source: pick(reservationSources, index),
		special_requests: index % 9 === 0 ? 'Mesa tranquila y vino recomendado.' : undefined,
		internal_notes: index % 11 === 0 ? 'Cliente con preferencia por zona interior.' : undefined,
		created_at: formatDateTime(subDays(date, 6 + (index % 14)))
	};
});

const waitlistEntries: WaitlistEntry[] = toRange(12).map((index) => ({
	id: makeId('waitlist', index),
	business_id: BUSINESS_ID,
	guest_name: pick(['Andrea Lopez', 'Carlos Ruiz', 'Lucia Mena', 'Mario Ortega'], index),
	guest_phone: `+34 6${String(70000000 + index * 719).padStart(8, '0')}`,
	party_size: 2 + (index % 4),
	requested_date: formatDate(addDays(TODAY, index - 2)),
	requested_time: pick(['13:30', '14:15', '20:30', '21:15'], index),
	status: pick(['waiting', 'notified', 'seated', 'left'] as const, index),
	estimated_wait_minutes: 15 + (index % 4) * 10,
	created_at: formatDateTime(subHours(TODAY, index * 3))
}));

const customerVisits: CustomerVisit[] = toRange(520).map((index) => {
	const customer = customers[index % customers.length];
	const date = subDays(TODAY, index % 180);
	const linkedReservation = reservations.find((reservation) => reservation.customer_id === customer.id && reservation.date === formatDate(date));
	return {
		id: makeId('visit', index),
		customer_id: customer.id,
		visit_date: formatDate(date),
		party_size: 2 + (index % 4),
		total_spent: round(38 + (index % 7) * 12 + ((index + 3) % 5) * 6.5),
		rating: 4 + (index % 2),
		feedback: index % 13 === 0 ? 'Excelente punto de carne y servicio muy agil.' : undefined,
		reservation_id: linkedReservation?.id
	};
});

customers = customers.map((customer) => {
	const visits = customerVisits.filter((visit) => visit.customer_id === customer.id);
	const totalSpent = visits.reduce((sum, visit) => sum + (visit.total_spent ?? 0), 0);
	const totalVisits = visits.length;
	const loyaltyPoints = Math.floor(totalSpent / 12);
	return {
		...customer,
		total_visits: totalVisits,
		total_spent: round(totalSpent),
		average_ticket: totalVisits > 0 ? round(totalSpent / totalVisits) : 0,
		last_visit_date: visits[0]?.visit_date,
		loyalty_points: loyaltyPoints,
		loyalty_tier: loyaltyPoints > 180 ? 'platinum' : loyaltyPoints > 110 ? 'gold' : loyaltyPoints > 60 ? 'silver' : 'bronze',
		segment: totalVisits > 8 ? 'vip' : totalVisits > 4 ? 'regular' : totalVisits > 0 ? 'new' : 'inactive'
	};
});

const loyaltyRewards: LoyaltyReward[] = [
	{ id: 'reward-001', business_id: BUSINESS_ID, name: 'Postre de cortesia', description: 'Disponible de lunes a jueves.', points_required: 45, reward_type: 'free_item', reward_value: 1, is_active: true },
	{ id: 'reward-002', business_id: BUSINESS_ID, name: '10% en carta', description: 'Aplicable a ticket maximo de 120 EUR.', points_required: 90, reward_type: 'discount_percentage', reward_value: 10, is_active: true },
	{ id: 'reward-003', business_id: BUSINESS_ID, name: 'Experiencia maridaje', description: 'Menu especial para dos personas.', points_required: 180, reward_type: 'experience', reward_value: 2, is_active: true }
];

const loyaltyTransactions: LoyaltyTransaction[] = customerVisits.slice(0, 180).map((visit, index) => ({
	id: makeId('loyalty', index),
	customer_id: visit.customer_id,
	points: index % 7 === 0 ? -25 : Math.max(5, Math.floor((visit.total_spent ?? 0) / 8)),
	type: index % 7 === 0 ? 'redeemed' : 'earned',
	reference: visit.id,
	created_at: formatDateTime(new Date(`${visit.visit_date}T14:00:00.000Z`))
}));

const marketingCampaigns: MarketingCampaign[] = [
	{ id: 'campaign-001', business_id: BUSINESS_ID, name: 'Semana del chuletón', type: 'email', segment_filter: { segment: 'vip' }, subject: 'Reserva tu mesa premium', content: 'Corte especial y maridaje sugerido.', status: 'completed', scheduled_at: formatDateTime(subDays(TODAY, 20)), sent_at: formatDateTime(subDays(TODAY, 19)), stats: { sent: 240, open_rate: 0.49, conversion: 0.12 } },
	{ id: 'campaign-002', business_id: BUSINESS_ID, name: 'Vuelve a cenar con nosotros', type: 'sms', segment_filter: { segment: 'inactive' }, subject: undefined, content: 'Te esperamos con una copa de bienvenida.', status: 'scheduled', scheduled_at: formatDateTime(addDays(TODAY, 3)), sent_at: undefined, stats: { audience: 62 } },
	{ id: 'campaign-003', business_id: BUSINESS_ID, name: 'Menu ejecutivo mediodia', type: 'push', segment_filter: { tags: ['empresa'] }, subject: 'Nuevo menu', content: 'Disponible de lunes a viernes.', status: 'draft', stats: { audience: 90 } }
];

const giftCards: GiftCard[] = toRange(10).map((index) => ({
	id: makeId('gift', index),
	business_id: BUSINESS_ID,
	code: `HOSP-${4100 + index}`,
	initial_value: 60 + (index % 3) * 40,
	current_balance: 15 + (index % 4) * 20,
	purchaser_name: `${pick(customerFirstNames, index)} ${pick(customerLastNames, index)}`,
	recipient_name: `${pick(customerFirstNames, index + 3)} ${pick(customerLastNames, index + 4)}`,
	recipient_email: `gift${index}@maildemo.es`,
	status: index % 6 === 0 ? 'depleted' : 'active',
	expires_at: formatDate(addDays(TODAY, 180 + index * 10)),
	created_at: formatDateTime(subDays(TODAY, 110 - index * 4))
}));

const satisfactionSurveys: SatisfactionSurvey[] = customerVisits.slice(0, 80).map((visit, index) => ({
	id: makeId('survey', index),
	business_id: BUSINESS_ID,
	customer_id: visit.customer_id,
	reservation_id: visit.reservation_id,
	overall_rating: 4 + (index % 2),
	food_rating: 4 + ((index + 1) % 2),
	service_rating: 4 + (index % 2),
	ambiance_rating: 4,
	comments: index % 9 === 0 ? 'Excelente experiencia en terraza.' : undefined,
	created_at: formatDateTime(new Date(`${visit.visit_date}T23:00:00.000Z`))
}));

const wasteEntries: WasteEntry[] = toRange(45).map((index) => {
	const product = products[index % products.length];
	const employee = employees[index % employees.length];
	const quantity = round(product.unit_of_measure === 'ud' ? 3 + (index % 4) : 0.2 + (index % 5) * 0.12);
	return {
		id: makeId('waste', index),
		business_id: BUSINESS_ID,
		product_id: product.id,
		recipe_id: index % 6 === 0 ? recipes[index % recipes.length].id : undefined,
		quantity,
		unit: product.unit_of_measure,
		cost: round(quantity * product.cost_price),
		waste_type: pick(['expiry', 'deterioration', 'preparation_error', 'customer_return', 'overproduction', 'other'] as const, index),
		responsible_employee_id: employee.id,
		shift: pick(['comida', 'cena'], index),
		notes: index % 7 === 0 ? 'Ajuste por sobreproduccion en pase.' : undefined,
		created_at: formatDateTime(subDays(TODAY, index * 2))
	};
});

const invoiceSeries: InvoiceSeries[] = [
	{ id: 'series-fv', business_id: BUSINESS_ID, prefix: 'FV26', current_number: 160, is_default: true }
];

const expenseCategories: ExpenseCategory[] = [
	{ id: 'expense-food', business_id: BUSINESS_ID, name: 'Materia prima', budget_monthly: 18000 },
	{ id: 'expense-supplies', business_id: BUSINESS_ID, name: 'Suministros', budget_monthly: 3200 },
	{ id: 'expense-rent', business_id: BUSINESS_ID, name: 'Alquiler', budget_monthly: 5400 },
	{ id: 'expense-marketing', business_id: BUSINESS_ID, name: 'Marketing', budget_monthly: 1200 }
];

const issuedInvoices: IssuedInvoice[] = toRange(60).map((index) => {
	const issueDate = subDays(TODAY, index + (index % 4) * 2);
	const subtotal = round(220 + (index % 8) * 85 + (index % 3) * 42);
	const taxRate = 0.1;
	const taxAmount = round(subtotal * taxRate);
	return {
		id: makeId('issued', index),
		business_id: BUSINESS_ID,
		series_id: 'series-fv',
		invoice_number: `FV26-${String(101 + index).padStart(4, '0')}`,
		customer_name: index % 5 === 0 ? 'Grupo empresarial Castellana' : `${pick(customerFirstNames, index)} ${pick(customerLastNames, index)}`,
		customer_tax_id: index % 4 === 0 ? `B${43000000 + index}` : undefined,
		customer_address: index % 4 === 0 ? 'Madrid, Espana' : undefined,
		issue_date: formatDate(issueDate),
		due_date: formatDate(addDays(issueDate, 15)),
		subtotal,
		tax_amount: taxAmount,
		tax_rate: taxRate,
		total: round(subtotal + taxAmount),
		status: issueDate < subDays(TODAY, 20) ? (index % 7 === 0 ? 'overdue' : 'paid') : index % 6 === 0 ? 'sent' : 'paid',
		payment_method: pick(['transferencia', 'tarjeta', 'efectivo'], index),
		notes: index % 9 === 0 ? 'Factura vinculada a evento corporativo.' : undefined,
		pdf_url: `/pdf/facturas/${101 + index}.pdf`,
		created_at: formatDateTime(issueDate)
	};
});

const invoiceItems: InvoiceItem[] = issuedInvoices.flatMap((invoice, index) => {
	const bases = [
		{ description: 'Servicio de restauracion', quantity: 1, unit_price: round(invoice.subtotal * 0.7) },
		{ description: 'Bebidas y maridaje', quantity: 1, unit_price: round(invoice.subtotal * 0.2) },
		{ description: 'Extras y sala privada', quantity: 1, unit_price: round(invoice.subtotal * 0.1) }
	];
	return bases.map((base, itemIndex) => ({
		id: `${invoice.id}-line-${itemIndex + 1}`,
		invoice_id: invoice.id,
		description: base.description,
		quantity: base.quantity,
		unit_price: base.unit_price,
		tax_rate: 0.1,
		total: base.unit_price
	}));
});

const receivedInvoices: ReceivedInvoice[] = toRange(40).map((index) => {
	const supplier = suppliers[index % suppliers.length];
	const order = purchaseOrders[index % purchaseOrders.length];
	const subtotal = round(180 + (index % 6) * 90 + (index % 4) * 35);
	const taxAmount = round(subtotal * 0.1);
	const issueDate = subDays(TODAY, 75 - index * 2);
	return {
		id: makeId('received', index),
		business_id: BUSINESS_ID,
		supplier_id: supplier.id,
		invoice_number: `PR-${String(870 + index).padStart(4, '0')}`,
		issue_date: formatDate(issueDate),
		due_date: formatDate(addDays(issueDate, 30)),
		subtotal,
		tax_amount: taxAmount,
		total: round(subtotal + taxAmount),
		status: index % 5 === 0 ? 'pending' : index % 7 === 0 ? 'disputed' : index % 2 === 0 ? 'approved' : 'paid',
		category: pick(['Materia prima', 'Bebidas', 'Suministros', 'Mantenimiento'], index),
		purchase_order_id: order.id,
		document_url: `/facturas-recibidas/${index + 1}.pdf`,
		created_at: formatDateTime(issueDate)
	};
});

const bankAccounts: BankAccount[] = [
	{ id: 'bank-main', business_id: BUSINESS_ID, name: 'Cuenta operativa', bank_name: 'Caixa Empresa', account_number: 'ES1201823901000200123456', current_balance: 48260, is_main: true },
	{ id: 'bank-tax', business_id: BUSINESS_ID, name: 'Cuenta fiscal', bank_name: 'BBVA Negocios', account_number: 'ES8601823901000200222222', current_balance: 13420, is_main: false },
	{ id: 'bank-petty', business_id: BUSINESS_ID, name: 'Caja diaria', bank_name: 'Caja interna', account_number: 'CAJA-001', current_balance: 2480, is_main: false }
];

const cashMovements: CashMovement[] = [
	...issuedInvoices.slice(0, 36).map((invoice, index) => ({
		id: `cash-in-${invoice.id}`,
		business_id: BUSINESS_ID,
		account_id: index % 5 === 0 ? 'bank-petty' : 'bank-main',
		type: 'income' as const,
		amount: invoice.total,
		category: 'Ventas',
		description: `Cobro ${invoice.invoice_number}`,
		reference_type: 'issued_invoice',
		reference_id: invoice.id,
		date: invoice.issue_date,
		created_at: invoice.created_at
	})),
	...receivedInvoices.slice(0, 32).map((invoice, index) => ({
		id: `cash-out-${invoice.id}`,
		business_id: BUSINESS_ID,
		account_id: index % 4 === 0 ? 'bank-tax' : 'bank-main',
		type: 'expense' as const,
		amount: invoice.total,
		category: invoice.category ?? 'Compras',
		description: `Pago ${invoice.invoice_number}`,
		reference_type: 'received_invoice',
		reference_id: invoice.id,
		date: invoice.issue_date,
		created_at: invoice.created_at
	}))
];

const reviewTexts = [
	'Carne espectacular y punto perfecto.',
	'Servicio atento incluso con el comedor lleno.',
	'La terraza se disfruta mucho en cenas de primavera.',
	'Buen producto, aunque el postre salio con retraso.',
	'Repetiremos por el pulpo y la bodega.'
];

const reviews: Review[] = toRange(80).map((index) => ({
	id: makeId('review', index),
	business_id: BUSINESS_ID,
	platform: pick(['google', 'tripadvisor', 'thefork', 'yelp', 'internal'] as const, index),
	author_name: `${pick(customerFirstNames, index)} ${pick(customerLastNames, index)}`,
	rating: index % 9 === 0 ? 3 : index % 13 === 0 ? 2 : 4 + (index % 2),
	text: pick(reviewTexts, index),
	response: index % 4 === 0 ? 'Gracias por visitarnos. Tomamos nota para seguir afinando el servicio.' : undefined,
	response_date: index % 4 === 0 ? formatDateTime(subDays(TODAY, index % 20)) : undefined,
	sentiment: index % 13 === 0 ? 'negative' : index % 9 === 0 ? 'neutral' : 'positive',
	tags: index % 5 === 0 ? ['carne', 'servicio'] : index % 3 === 0 ? ['terraza'] : ['producto'],
	published_at: formatDateTime(subDays(TODAY, index))
}));

const haccpCheckTypes: HACCPCheckType[] = [
	{ id: 'haccp-001', business_id: BUSINESS_ID, name: 'Temperatura camara carnes', category: 'temperature', frequency: 'daily', checklist_template: { min: 0, max: 4 } },
	{ id: 'haccp-002', business_id: BUSINESS_ID, name: 'Temperatura camara pescados', category: 'temperature', frequency: 'daily', checklist_template: { min: 0, max: 3 } },
	{ id: 'haccp-003', business_id: BUSINESS_ID, name: 'Checklist cierre cocina', category: 'cleaning', frequency: 'per_shift', checklist_template: ['planchas', 'campanas', 'suelos'] },
	{ id: 'haccp-004', business_id: BUSINESS_ID, name: 'Recepcion de mercancias', category: 'reception', frequency: 'per_shift', checklist_template: ['temperatura', 'etiquetado', 'roturas'] }
];

const haccpLogs: HACCPLog[] = toRange(30).map((index) => ({
	id: makeId('haccp-log', index),
	business_id: BUSINESS_ID,
	check_type_id: haccpCheckTypes[index % haccpCheckTypes.length].id,
	performed_by: employees[index % employees.length].id,
	value: index % 2 === 0 ? round(1.2 + (index % 6) * 0.9, 1) : undefined,
	unit: index % 2 === 0 ? 'C' : undefined,
	is_within_range: index % 7 !== 0,
	location: pick(['Camara carnes', 'Camara pescados', 'Office', 'Recepcion'], index),
	notes: index % 7 === 0 ? 'Incidencia abierta y seguimiento en mantenimiento.' : 'Control conforme.',
	photos: undefined,
	performed_at: formatDateTime(subDays(TODAY, index))
}));

const cleaningSchedules: CleaningSchedule[] = [
	{ id: 'clean-001', business_id: BUSINESS_ID, area: 'Parrilla', task: 'Desengrasado profundo', frequency: 'diario', assigned_to: employees[4].id, last_completed_at: formatDateTime(subDays(TODAY, 1)), next_due_at: formatDateTime(addDays(TODAY, 1)) },
	{ id: 'clean-002', business_id: BUSINESS_ID, area: 'Camara de pescados', task: 'Desinfeccion y revision', frequency: 'semanal', assigned_to: employees[5].id, last_completed_at: formatDateTime(subDays(TODAY, 5)), next_due_at: formatDateTime(addDays(TODAY, 2)) },
	{ id: 'clean-003', business_id: BUSINESS_ID, area: 'Barra', task: 'Limpieza integral', frequency: 'diario', assigned_to: employees[12].id, last_completed_at: formatDateTime(subDays(TODAY, 1)), next_due_at: formatDateTime(addDays(TODAY, 1)) }
];

const events: Event[] = [
	{ id: 'event-001', business_id: BUSINESS_ID, customer_id: customers[5].id, name: 'Cena privada despacho Castelar', type: 'corporate', date: formatDate(subDays(TODAY, 21)), start_time: '20:30', end_time: '00:30', guest_count: 24, status: 'completed', space: 'Privado', menu_notes: 'Maridaje tinto y opcion vegetariana', budget_amount: 1650, actual_cost: 910, deposit_amount: 300, deposit_paid: true, notes: 'Cliente muy satisfecho, posible repeticion trimestral.', contact_name: 'Marta Crespo', contact_phone: '+34 611111111', contact_email: 'marta@castelar.es', created_at: formatDateTime(subDays(TODAY, 60)) },
	{ id: 'event-002', business_id: BUSINESS_ID, customer_id: customers[12].id, name: 'Boda civil intima', type: 'wedding', date: formatDate(subDays(TODAY, 9)), start_time: '14:00', end_time: '19:00', guest_count: 36, status: 'completed', space: 'Sala principal', menu_notes: 'Coctel + sentado', budget_amount: 3850, actual_cost: 2140, deposit_amount: 1000, deposit_paid: true, notes: 'Se entrego dossier fotografico.', contact_name: 'Sofia Benitez', contact_phone: '+34 622222222', contact_email: 'sofia@maildemo.es', created_at: formatDateTime(subDays(TODAY, 90)) },
	{ id: 'event-003', business_id: BUSINESS_ID, customer_id: customers[20].id, name: 'Presentacion de producto', type: 'corporate', date: formatDate(addDays(TODAY, 14)), start_time: '19:30', end_time: '23:30', guest_count: 42, status: 'confirmed', space: 'Privado', menu_notes: 'Finger food premium', budget_amount: 4200, actual_cost: undefined, deposit_amount: 1200, deposit_paid: true, notes: 'Pendiente validacion final de cartelera.', contact_name: 'Jorge Navarro', contact_phone: '+34 633333333', contact_email: 'jorge@launch.es', created_at: formatDateTime(subDays(TODAY, 20)) },
	{ id: 'event-004', business_id: BUSINESS_ID, customer_id: customers[25].id, name: 'Comunión familiar', type: 'celebration', date: formatDate(addDays(TODAY, 27)), start_time: '13:30', end_time: '18:00', guest_count: 28, status: 'inquiry', space: 'Sala principal', menu_notes: 'Opcion infantil incluida', budget_amount: 2400, actual_cost: undefined, deposit_amount: 600, deposit_paid: false, notes: 'Esperando confirmacion de fecha.', contact_name: 'Elena Gil', contact_phone: '+34 644444444', contact_email: 'elena@maildemo.es', created_at: formatDateTime(subDays(TODAY, 8)) },
	{ id: 'event-005', business_id: BUSINESS_ID, customer_id: customers[31].id, name: 'Cena de aniversario premium', type: 'private_dinner', date: formatDate(addDays(TODAY, 35)), start_time: '21:00', end_time: '00:00', guest_count: 14, status: 'inquiry', space: 'Privado', menu_notes: 'Maridaje cerrado y pastel personalizado', budget_amount: 1600, actual_cost: undefined, deposit_amount: 400, deposit_paid: false, notes: 'Cliente solicita prueba de menu.', contact_name: 'Luis Morales', contact_phone: '+34 655555555', contact_email: 'luis@maildemo.es', created_at: formatDateTime(subDays(TODAY, 4)) }
];

const eventItems: EventItem[] = events.flatMap((event, index) => [
	{ id: `${event.id}-item-1`, event_id: event.id, description: 'Menu degustacion', quantity: event.guest_count, unit_price: 48 + index * 4, total: round(event.guest_count * (48 + index * 4)) },
	{ id: `${event.id}-item-2`, event_id: event.id, description: 'Bebidas y barra', quantity: 1, unit_price: 420 + index * 70, total: 420 + index * 70 }
]);

const equipment: Equipment[] = [
	'Horno Rational SCC',
	'Camara carnes Foster',
	'Camara pescados Polar',
	'Parrilla Josper',
	'Abatidor Irinox',
	'Lavavajillas Winterhalter',
	'Maquina de hielo Scotsman',
	'Cortadora fiambres Berkel',
	'Nevera barra Coreco',
	'Cafetera Victoria Arduino',
	'Envasadora vacio Orved',
	'Mesa fria Infrico',
	'Freidora doble Movilfrit',
	'Sistema climatizacion',
	'Cuadro electrico principal'
].map((name, index) => ({
	id: makeId('equipment', index),
	business_id: BUSINESS_ID,
	name,
	category: pick(['cocina caliente', 'frio', 'barra', 'infraestructura'], index),
	model: `Modelo ${2020 + index}`,
	serial_number: `SER-${42000 + index}`,
	purchase_date: formatDate(subDays(TODAY, 1600 - index * 40)),
	warranty_until: formatDate(addDays(TODAY, 90 + index * 20)),
	location: pick(['Cocina', 'Preparacion', 'Barra', 'Almacen'], index),
	status: index % 8 === 0 ? 'needs_maintenance' : index % 13 === 0 ? 'broken' : 'operational',
	last_maintenance_date: formatDate(subDays(TODAY, 20 + index * 6)),
	next_maintenance_date: formatDate(addDays(TODAY, 15 + index * 8)),
	notes: index % 5 === 0 ? 'Equipo critico para el servicio de fin de semana.' : undefined
}));

const maintenanceLogs: MaintenanceLog[] = equipment.flatMap((item, index) => [
	{ id: `${item.id}-maint-1`, equipment_id: item.id, type: 'preventive', description: 'Revision y limpieza programada', cost: 120 + index * 8, performed_by: 'Hugo Nieto', external_provider: index % 4 === 0 ? 'TecnoHostel Service' : undefined, date: formatDate(subDays(TODAY, 25 + index * 3)), next_scheduled_date: formatDate(addDays(TODAY, 30 + index * 6)) },
	{ id: `${item.id}-maint-2`, equipment_id: item.id, type: index % 6 === 0 ? 'corrective' : 'inspection', description: index % 6 === 0 ? 'Ajuste por incidencia operativa' : 'Inspeccion visual y checklist', cost: index % 6 === 0 ? 260 + index * 12 : 0, performed_by: index % 6 === 0 ? undefined : 'Hugo Nieto', external_provider: index % 6 === 0 ? 'TecnoHostel Service' : undefined, date: formatDate(subDays(TODAY, 6 + index)), next_scheduled_date: formatDate(addDays(TODAY, 40 + index * 4)) }
]);

const websiteTemplates: WebsiteTemplate[] = [
	{ id: 'template-001', name: 'Brasa Urbana', slug: 'brasa-urbana', description: 'Template editorial con foco en producto.', thumbnail_url: foodImage('template-brasa', 1), category: 'fine_dining', sections_config: { hero: true, gallery: true, menu: true, reviews: true } },
	{ id: 'template-002', name: 'Terraza Viva', slug: 'terraza-viva', description: 'Visual y muy orientado a reservas.', thumbnail_url: foodImage('template-terraza', 2), category: 'casual', sections_config: { hero: true, gallery: true, reservation_cta: true, map: true } },
	{ id: 'template-003', name: 'Bodega Moderna', slug: 'bodega-moderna', description: 'Estilo sobrio para carta y maridajes.', thumbnail_url: foodImage('template-bodega', 3), category: 'bar', sections_config: { hero: true, wines: true, menu: true, events: true } }
];

const websiteConfigs: WebsiteConfig[] = [
	{
		id: 'webcfg-001',
		business_id: BUSINESS_ID,
		template_id: 'template-001',
		is_published: true,
		custom_domain: 'www.labraseriadecarmen.es',
		primary_color: '#2563eb',
		secondary_color: '#f59e0b',
		logo_url: business.logo_url,
		hero_image_url: foodImage('fachada-restaurante', 10),
		gallery_images: [foodImage('carne-brasa', 11), foodImage('terraza-madrid', 12), foodImage('vino', 13)],
		about_text: 'Braseria contemporanea en Madrid con cocina de producto, bodega cuidada y servicio cercano.',
		slogan: 'Brasa y cocina de producto en Madrid',
		menu_price: 16.5,
		weekend_price: 22,
		schedule: { lunes: 'cerrado', martes: '13:00-16:00 / 20:00-23:30', miercoles: '13:00-16:00 / 20:00-23:30', jueves: '13:00-16:00 / 20:00-23:30', viernes: '13:00-16:30 / 20:00-00:00', sabado: '13:00-16:30 / 20:00-00:00', domingo: '13:00-16:30' },
		social_links: { instagram: '@labraseriadecarmen', facebook: 'labraseriadecarmen' },
		seo_title: 'La Braseria de Carmen | Brasa y cocina de producto en Madrid',
		seo_description: 'Reserva mesa, consulta la carta digital y descubre eventos privados.',
		legal_texts: { privacy: 'Proteccion de datos adaptada a RGPD.', cookies: 'Uso de cookies tecnicas y analiticas.' },
		updated_at: formatDateTime(subDays(TODAY, 3))
	}
];

const dailyMenus: DailyMenu[] = [
	{
		id: 'menu-001',
		business_id: BUSINESS_ID,
		menu_date: formatDate(TODAY),
		is_weekend: false,
		starters: ['Ensalada de temporada con vinagreta de mostaza', 'Crema de verduras asadas', 'Croquetas de jamon iberico (3 ud)'],
		mains: ['Entrecot de ternera a la brasa con patatas', 'Lubina a la plancha con verduras de temporada', 'Pasta fresca con salsa de tomate y albahaca'],
		desserts: ['Tarta de queso artesana', 'Mousse de chocolate negro', 'Fruta de temporada'],
		includes: 'bebida, pan y cafe',
		price: 16.5,
		notes: '',
		is_published: true,
		created_at: formatDateTime(subDays(TODAY, 0)),
		updated_at: formatDateTime(subDays(TODAY, 0))
	},
	{
		id: 'menu-002',
		business_id: BUSINESS_ID,
		menu_date: formatDate(subDays(TODAY, 1)),
		is_weekend: false,
		starters: ['Gazpacho andaluz', 'Ensaladilla rusa casera', 'Pimientos del padron a la plancha'],
		mains: ['Secreto iberico con pure de patata', 'Merluza al horno con salsa verde', 'Arroz del dia con verduras'],
		desserts: ['Flan casero con nata', 'Helado artesano de temporada', 'Yogur con miel y nueces'],
		includes: 'bebida, pan y cafe',
		price: 16.5,
		notes: '',
		is_published: true,
		created_at: formatDateTime(subDays(TODAY, 1)),
		updated_at: formatDateTime(subDays(TODAY, 1))
	},
	{
		id: 'menu-003',
		business_id: BUSINESS_ID,
		menu_date: formatDate(subDays(TODAY, 2)),
		is_weekend: true,
		starters: ['Jamon iberico de bellota cortado a cuchillo', 'Ceviche de corvina con leche de tigre', 'Foie mi-cuit con pan brioche tostado'],
		mains: ['Chuleton de buey a la brasa (500g)', 'Rodaballo al horno con patatas panadera', 'Risotto de setas con trufa negra'],
		desserts: ['Tarta de Santiago con helado de vanilla', 'Crema catalana flameada', 'Tabla de quesos nacionales'],
		includes: 'bebida, postre y cafe',
		price: 22,
		notes: 'Menu especial de fin de semana',
		is_published: true,
		created_at: formatDateTime(subDays(TODAY, 2)),
		updated_at: formatDateTime(subDays(TODAY, 2))
	},
	{
		id: 'menu-004',
		business_id: BUSINESS_ID,
		menu_date: formatDate(subDays(TODAY, 3)),
		is_weekend: true,
		starters: ['Vieiras a la plancha con cebolla caramelizada', 'Carpaccio de buey con parmesano y rucula', 'Sopa de cebolla gratinada'],
		mains: ['Cochinillo confitado crujiente', 'Rape con gambas al ajillo', 'Fideos a la cazuela con sepia'],
		desserts: ['Coulant de chocolate con helado', 'Panna cotta con coulis de frutos rojos', 'Sorbete de limon y menta'],
		includes: 'bebida, postre y cafe',
		price: 22,
		notes: '',
		is_published: true,
		created_at: formatDateTime(subDays(TODAY, 3)),
		updated_at: formatDateTime(subDays(TODAY, 3))
	},
	{
		id: 'menu-005',
		business_id: BUSINESS_ID,
		menu_date: formatDate(addDays(TODAY, 1)),
		is_weekend: false,
		starters: ['Ensalada cesar con pollo', 'Sopa minestrone', 'Boquerones en vinagre'],
		mains: ['Pollo a la brasa con patatas fritas', 'Bacalao al pil-pil', 'Macarrones a la bolonesa'],
		desserts: ['Tarta de manzana con helado', 'Brownie con nueces', 'Fruta del tiempo'],
		includes: 'bebida, pan y cafe',
		price: 16.5,
		notes: 'Menu del dia siguiente (borrador)',
		is_published: false,
		created_at: formatDateTime(TODAY),
		updated_at: formatDateTime(TODAY)
	}
];

const cartaCategories: CartaCategory[] = [
	{ id: 'carta-cat-001', business_id: BUSINESS_ID, name: 'Arroces y Pastas', sort_order: 1 },
	{ id: 'carta-cat-002', business_id: BUSINESS_ID, name: 'Carnes a la Brasa', sort_order: 2 },
	{ id: 'carta-cat-003', business_id: BUSINESS_ID, name: 'Pescados y Mariscos', sort_order: 3 },
	{ id: 'carta-cat-004', business_id: BUSINESS_ID, name: 'Postres', sort_order: 4 }
];

const cartaItems: CartaItem[] = [
	{ id: 'carta-item-001', business_id: BUSINESS_ID, category_id: 'carta-cat-001', name: 'Arroz con bogavante', description: 'Arroz meloso con bogavante fresco y sofrito de verduras', price: 28, is_available: true, sort_order: 1 },
	{ id: 'carta-item-002', business_id: BUSINESS_ID, category_id: 'carta-cat-001', name: 'Arroz negro con sepia', description: 'Arroz negro con tinta de calamar, sepia y alioli casero', price: 19, is_available: true, sort_order: 2 },
	{ id: 'carta-item-003', business_id: BUSINESS_ID, category_id: 'carta-cat-001', name: 'Pasta fresca al trufa', description: 'Tagliatelle con trufa negra, mantequilla y parmesano', price: 22, is_available: true, sort_order: 3 },
	{ id: 'carta-item-004', business_id: BUSINESS_ID, category_id: 'carta-cat-001', name: 'Fideos a la cazuela', description: 'Fideos guisados con sepia, gambas y caldo de pescado', price: 17, is_available: false, sort_order: 4 },
	{ id: 'carta-item-005', business_id: BUSINESS_ID, category_id: 'carta-cat-002', name: 'Chuleton de buey', description: 'Chuleton de buey gallego madurado 45 dias a la brasa (1kg aprox)', price: 68, is_available: true, sort_order: 1 },
	{ id: 'carta-item-006', business_id: BUSINESS_ID, category_id: 'carta-cat-002', name: 'Entrecot de ternera', description: 'Entrecot de ternera rubia gallega a la brasa con chimichurri', price: 32, is_available: true, sort_order: 2 },
	{ id: 'carta-item-007', business_id: BUSINESS_ID, category_id: 'carta-cat-002', name: 'Secreto iberico', description: 'Secreto iberico de bellota a la brasa con patatas al romero', price: 24, is_available: true, sort_order: 3 },
	{ id: 'carta-item-008', business_id: BUSINESS_ID, category_id: 'carta-cat-002', name: 'Cochinillo confitado', description: 'Cochinillo confitado a baja temperatura con piel crujiente', price: 29, is_available: true, sort_order: 4 },
	{ id: 'carta-item-009', business_id: BUSINESS_ID, category_id: 'carta-cat-003', name: 'Lubina salvaje a la sal', description: 'Lubina salvaje cocinada entera a la sal con aceite de oliva virgen', price: 34, is_available: true, sort_order: 1 },
	{ id: 'carta-item-010', business_id: BUSINESS_ID, category_id: 'carta-cat-003', name: 'Rodaballo al horno', description: 'Rodaballo del Cantabrico al horno con patatas y verduras', price: 38, is_available: true, sort_order: 2 },
	{ id: 'carta-item-011', business_id: BUSINESS_ID, category_id: 'carta-cat-003', name: 'Gambas al ajillo', description: 'Gambas rojas de Almeria al ajillo con guindilla y aceite de oliva', price: 21, is_available: true, sort_order: 3 },
	{ id: 'carta-item-012', business_id: BUSINESS_ID, category_id: 'carta-cat-004', name: 'Tarta de queso artesana', description: 'Tarta de queso cremosa al estilo vasco con coulis de frutos rojos', price: 8, is_available: true, sort_order: 1 },
	{ id: 'carta-item-013', business_id: BUSINESS_ID, category_id: 'carta-cat-004', name: 'Coulant de chocolate', description: 'Coulant de chocolate 70% con helado de vanilla artesano', price: 9, is_available: true, sort_order: 2 },
	{ id: 'carta-item-014', business_id: BUSINESS_ID, category_id: 'carta-cat-004', name: 'Crema catalana', description: 'Crema catalana flameada al momento con azucar moreno', price: 7, is_available: true, sort_order: 3 }
];

const analyticsDays = eachDayOfInterval({ start: subDays(TODAY, 89), end: TODAY });

const dailyAnalytics: DailyAnalytics[] = analyticsDays.map((day, index) => {
	const dayReservations = reservations.filter((reservation) => reservation.date === formatDate(day) && reservation.status !== 'cancelled');
	const covers = dayReservations.reduce((sum, reservation) => sum + reservation.party_size, 0);
	const averageTicket = round(34 + (index % 7) * 1.9);
	const dayOfWeek = day.getDay();
	const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
	const weekendBonus = isWeekend ? 1350 : 0;
	const revenue = round(1750 + weekendBonus + (index % 13) * 95 - (index % 8) * 55 + covers * averageTicket);
	const labor = round(23 + (index % 5) * 1.2, 1);
	const food = round(27 + (index % 6) * 1.1, 1);
	const noShowCount = dayReservations.filter((reservation) => reservation.status === 'no_show').length;
	const reviewSlice = reviews.filter((review) => formatDate(new Date(review.published_at)) === formatDate(day));
	const wasteCost = round(wasteEntries.filter((entry) => formatDate(new Date(entry.created_at)) === formatDate(day)).reduce((sum, entry) => sum + entry.cost, 0));
	return {
		id: makeId('analytics', index),
		business_id: BUSINESS_ID,
		date: formatDate(day),
		total_revenue: revenue,
		total_covers: covers,
		average_ticket: averageTicket,
		food_cost_percentage: food,
		labor_cost_percentage: labor,
		prime_cost_percentage: round(food + labor, 1),
		occupancy_rate: round(Math.min(98, 36 + covers * 0.7), 1),
		no_show_rate: dayReservations.length > 0 ? round((noShowCount / dayReservations.length) * 100, 1) : 0,
		new_customers: 3 + (index % 5),
		returning_customers: 8 + (index % 9),
		avg_rating: reviewSlice.length > 0 ? round(reviewSlice.reduce((sum, review) => sum + review.rating, 0) / reviewSlice.length, 1) : 4.6,
		reviews_count: reviewSlice.length,
		waste_cost: wasteCost,
		data: { lunch_covers: Math.floor(covers * 0.52), dinner_covers: Math.ceil(covers * 0.48), weather: pick(['soleado', 'nublado', 'lluvia suave'], index) }
	};
});

const aiInsights: AIInsight[] = toRange(20).map((index) => ({
	id: makeId('insight', index),
	business_id: BUSINESS_ID,
	type: pick(['alert', 'suggestion', 'anomaly', 'opportunity'] as const, index),
	title: pick(
		[
			'Incrementar compra de lubina para el viernes',
			'Riesgo de rotura de stock en secreto iberico',
			'Caida de conversión en reservas web de martes',
			'Oportunidad de upselling en maridajes premium'
		],
		index
	),
	description: pick(
		[
			'La previsión de covers y la tendencia de las últimas cuatro semanas sugieren reponer antes del jueves.',
			'El porcentaje de no show ha subido 2,1 puntos en cenas de jueves y conviene reforzar confirmaciones.',
			'Las reseñas recientes destacan el postre de queso, con margen suficiente para campaña en CRM.',
			'Los grupos corporativos convierten mejor cuando se ofrece sala privada con maridaje cerrado.'
		],
		index
	),
	severity: index % 6 === 0 ? 'critical' : index % 3 === 0 ? 'warning' : 'info',
	data: { module: pick(['inventory', 'reservations', 'crm', 'analytics'], index) },
	is_dismissed: index % 5 === 0,
	created_at: formatDateTime(subHours(TODAY, index * 5))
}));

const aiForecasts: AIForecast[] = toRange(10).map((index) => {
	const date = addDays(TODAY, index + 1);
	const covers = 82 + (index % 4) * 12;
	const revenue = round(covers * (36 + (index % 3) * 2.2));
	return {
		id: makeId('forecast', index),
		business_id: BUSINESS_ID,
		forecast_date: formatDate(date),
		forecast_type: pick(['demand', 'revenue', 'covers', 'ingredients'] as const, index),
		predictions: {
			covers,
			revenue,
			weather: pick(['soleado', 'nublado', 'lluvia'], index),
			recommended_staffing: 9 + (index % 3),
			ingredients_focus: pick(['lubina', 'solomillo', 'verduras de parrilla', 'vino tinto'], index)
		},
		accuracy_score: round(0.84 + (index % 4) * 0.03, 2),
		model_version: 'mock-v2.4',
		created_at: formatDateTime(subHours(TODAY, index))
	};
});

export const seedData: DatabaseTables = {
	businesses: [business],
	users,
	roles,
	auditLogs,
	notifications,
	categories,
	storageLocations,
	products,
	stockMovements,
	inventoryCounts,
	inventoryCountItems,
	suppliers,
	supplierProducts,
	supplierEvaluations,
	purchaseOrders,
	purchaseOrderItems,
	goodsReceipts,
	recipes,
	recipeIngredients,
	menuEngineeringSnapshots,
	wasteEntries,
	invoiceSeries,
	issuedInvoices,
	invoiceItems,
	receivedInvoices,
	expenseCategories,
	bankAccounts,
	cashMovements,
	employees,
	employeeDocuments,
	shifts,
	timeClockEntries,
	absenceRequests,
	payrollEntries,
	floorPlans,
	tables,
	reservationSettings,
	reservations,
	waitlistEntries,
	customers,
	customerVisits,
	loyaltyRewards,
	loyaltyTransactions,
	marketingCampaigns,
	giftCards,
	satisfactionSurveys,
	reviews,
	haccpCheckTypes,
	haccpLogs,
	cleaningSchedules,
	events,
	eventItems,
	equipment,
	maintenanceLogs,
	dailyMenus,
	cartaCategories,
	cartaItems,
	websiteConfigs,
	websiteTemplates,
	aiForecasts,
	aiInsights,
	dailyAnalytics
};