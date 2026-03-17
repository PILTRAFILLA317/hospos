export type EntityId = string;

export type JsonValue =
	| string
	| number
	| boolean
	| null
	| JsonValue[]
	| { [key: string]: JsonValue };

export type RoleName = 'admin' | 'chef' | 'manager' | 'waiter';
export type NotificationType = 'info' | 'warning' | 'error' | 'success';

export interface Business {
	id: EntityId;
	name: string;
	slug: string;
	logo_url: string;
	address: string;
	phone: string;
	email: string;
	tax_id: string;
	currency: string;
	timezone: string;
	settings: Record<string, JsonValue>;
	created_at: string;
}

export interface User {
	id: EntityId;
	business_id: EntityId;
	full_name: string;
	email: string;
	avatar_url: string;
	role: RoleName;
	password_hash: string;
	is_active: boolean;
	created_at: string;
}

export interface Role {
	id: EntityId;
	business_id: EntityId;
	name: string;
	permissions: Record<string, boolean>;
}

export interface AuditLogEntry {
	id: EntityId;
	business_id: EntityId;
	user_id: EntityId;
	action: string;
	entity_type: string;
	entity_id: EntityId;
	old_data?: Record<string, JsonValue>;
	new_data?: Record<string, JsonValue>;
	created_at: string;
}

export interface Notification {
	id: EntityId;
	business_id: EntityId;
	user_id: EntityId;
	title: string;
	message: string;
	type: NotificationType;
	priority: number;
	is_read: boolean;
	action_url?: string;
	created_at: string;
}

export interface ProductCategory {
	id: EntityId;
	business_id: EntityId;
	name: string;
	parent_id?: EntityId;
	sort_order: number;
	icon?: string;
}

export interface StorageLocation {
	id: EntityId;
	business_id: EntityId;
	name: string;
	type: 'refrigerator' | 'freezer' | 'dry_storage' | 'bar' | 'cellar';
	description?: string;
}

export interface Product {
	id: EntityId;
	business_id: EntityId;
	name: string;
	sku: string;
	barcode?: string;
	category_id: EntityId;
	unit_of_measure: string;
	cost_price: number;
	current_stock: number;
	min_stock: number;
	max_stock: number;
	optimal_stock?: number;
	storage_location_id?: EntityId;
	allergens: string[];
	image_url?: string;
	is_active: boolean;
	expiry_tracking: boolean;
	notes?: string;
	created_at: string;
	updated_at: string;
}

export interface StockMovement {
	id: EntityId;
	business_id: EntityId;
	product_id: EntityId;
	type: 'in' | 'out' | 'adjustment' | 'transfer' | 'waste';
	quantity: number;
	unit_cost?: number;
	reference_type?: string;
	reference_id?: EntityId;
	from_location_id?: EntityId;
	to_location_id?: EntityId;
	notes?: string;
	created_by: EntityId;
	created_at: string;
}

export interface InventoryCount {
	id: EntityId;
	business_id: EntityId;
	status: 'draft' | 'in_progress' | 'completed';
	started_at: string;
	completed_at?: string;
	created_by: EntityId;
	notes?: string;
}

export interface InventoryCountItem {
	id: EntityId;
	count_id: EntityId;
	product_id: EntityId;
	expected_quantity: number;
	counted_quantity?: number;
	difference?: number;
	notes?: string;
}

export interface Supplier {
	id: EntityId;
	business_id: EntityId;
	name: string;
	tax_id?: string;
	contact_name: string;
	email: string;
	phone: string;
	address?: string;
	payment_terms_days: number;
	delivery_days: string[];
	rating: number;
	notes?: string;
	is_active: boolean;
	created_at: string;
}

export interface SupplierProduct {
	id: EntityId;
	supplier_id: EntityId;
	product_id: EntityId;
	supplier_sku?: string;
	unit_price: number;
	min_order_quantity?: number;
	lead_time_days?: number;
	is_preferred: boolean;
	last_price_update: string;
}

export interface SupplierEvaluation {
	id: EntityId;
	supplier_id: EntityId;
	evaluated_by: EntityId;
	quality_score: number;
	punctuality_score: number;
	price_score: number;
	communication_score: number;
	notes?: string;
	created_at: string;
}

export interface PurchaseOrder {
	id: EntityId;
	business_id: EntityId;
	supplier_id: EntityId;
	status: 'draft' | 'sent' | 'partially_received' | 'received' | 'cancelled';
	order_date: string;
	expected_delivery_date?: string;
	total_amount: number;
	notes?: string;
	approved_by?: EntityId;
	created_by: EntityId;
	created_at: string;
}

export interface PurchaseOrderItem {
	id: EntityId;
	order_id: EntityId;
	product_id: EntityId;
	quantity_ordered: number;
	quantity_received: number;
	unit_price: number;
	total_price: number;
}

export interface GoodsReceipt {
	id: EntityId;
	business_id: EntityId;
	order_id: EntityId;
	received_by: EntityId;
	received_at: string;
	temperature_ok: boolean;
	quality_ok: boolean;
	notes?: string;
	photos?: string[];
}

export interface Recipe {
	id: EntityId;
	business_id: EntityId;
	name: string;
	category: 'starter' | 'main' | 'dessert' | 'beverage' | 'side' | 'sauce' | 'base';
	description?: string;
	instructions?: string;
	prep_time_minutes?: number;
	cook_time_minutes?: number;
	servings: number;
	selling_price: number;
	image_url?: string;
	allergens: string[];
	nutritional_info?: Record<string, JsonValue>;
	is_active: boolean;
	is_subrecipe: boolean;
	popularity_score?: number;
	created_at: string;
	updated_at: string;
}

export interface RecipeIngredient {
	id: EntityId;
	recipe_id: EntityId;
	product_id?: EntityId;
	subrecipe_id?: EntityId;
	quantity: number;
	unit: string;
	cost_at_creation?: number;
	notes?: string;
}

export interface MenuEngineeringSnapshot {
	id: EntityId;
	business_id: EntityId;
	period_start: string;
	period_end: string;
	data: JsonValue;
	created_at: string;
}

export interface WasteEntry {
	id: EntityId;
	business_id: EntityId;
	product_id?: EntityId;
	recipe_id?: EntityId;
	quantity: number;
	unit: string;
	cost: number;
	waste_type:
		| 'expiry'
		| 'deterioration'
		| 'preparation_error'
		| 'customer_return'
		| 'overproduction'
		| 'other';
	responsible_employee_id?: EntityId;
	shift?: string;
	notes?: string;
	created_at: string;
}

export interface InvoiceSeries {
	id: EntityId;
	business_id: EntityId;
	prefix: string;
	current_number: number;
	is_default: boolean;
}

export interface IssuedInvoice {
	id: EntityId;
	business_id: EntityId;
	series_id: EntityId;
	invoice_number: string;
	customer_name: string;
	customer_tax_id?: string;
	customer_address?: string;
	issue_date: string;
	due_date: string;
	subtotal: number;
	tax_amount: number;
	tax_rate: number;
	total: number;
	status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
	payment_method?: string;
	notes?: string;
	pdf_url?: string;
	created_at: string;
}

export interface InvoiceItem {
	id: EntityId;
	invoice_id: EntityId;
	description: string;
	quantity: number;
	unit_price: number;
	tax_rate: number;
	total: number;
}

export interface ReceivedInvoice {
	id: EntityId;
	business_id: EntityId;
	supplier_id?: EntityId;
	invoice_number: string;
	issue_date: string;
	due_date: string;
	subtotal: number;
	tax_amount: number;
	total: number;
	status: 'pending' | 'approved' | 'paid' | 'disputed';
	category?: string;
	purchase_order_id?: EntityId;
	document_url?: string;
	created_at: string;
}

export interface ExpenseCategory {
	id: EntityId;
	business_id: EntityId;
	name: string;
	parent_id?: EntityId;
	budget_monthly?: number;
}

export interface BankAccount {
	id: EntityId;
	business_id: EntityId;
	name: string;
	bank_name: string;
	account_number: string;
	current_balance: number;
	is_main: boolean;
}

export interface CashMovement {
	id: EntityId;
	business_id: EntityId;
	account_id: EntityId;
	type: 'income' | 'expense';
	amount: number;
	category: string;
	description?: string;
	reference_type?: string;
	reference_id?: EntityId;
	date: string;
	created_at: string;
}

export interface Employee {
	id: EntityId;
	business_id: EntityId;
	user_id?: EntityId;
	first_name: string;
	last_name: string;
	email: string;
	phone?: string;
	document_number: string;
	document_type?: string;
	position: string;
	department: 'kitchen' | 'service' | 'bar' | 'management' | 'admin';
	hire_date: string;
	contract_type?: string;
	salary_monthly: number;
	hourly_rate?: number;
	is_active: boolean;
	avatar_url?: string;
	emergency_contact_name?: string;
	emergency_contact_phone?: string;
	notes?: string;
	created_at: string;
}

export interface EmployeeDocument {
	id: EntityId;
	employee_id: EntityId;
	type: 'contract' | 'id' | 'food_handler' | 'prl' | 'other';
	name: string;
	file_url?: string;
	expiry_date?: string;
	status: 'valid' | 'expiring' | 'expired';
	uploaded_at: string;
}

export interface Shift {
	id: EntityId;
	business_id: EntityId;
	employee_id: EntityId;
	date: string;
	start_time: string;
	end_time: string;
	break_minutes?: number;
	shift_type: 'morning' | 'afternoon' | 'night' | 'split';
	status: 'scheduled' | 'confirmed' | 'completed' | 'absent' | 'swapped';
	notes?: string;
}

export interface TimeClockEntry {
	id: EntityId;
	employee_id: EntityId;
	clock_in: string;
	clock_out?: string;
	status: 'on_time' | 'late' | 'early_leave';
	hours_worked?: number;
	overtime_hours?: number;
	notes?: string;
}

export interface AbsenceRequest {
	id: EntityId;
	employee_id: EntityId;
	type: 'vacation' | 'sick' | 'personal' | 'other';
	start_date: string;
	end_date: string;
	status: 'pending' | 'approved' | 'rejected';
	approved_by?: EntityId;
	notes?: string;
	created_at: string;
}

export interface PayrollEntry {
	id: EntityId;
	employee_id: EntityId;
	period_month: number;
	period_year: number;
	base_salary: number;
	overtime_pay?: number;
	bonuses?: number;
	deductions?: number;
	net_salary: number;
	status: 'draft' | 'approved' | 'paid';
	paid_at?: string;
}

export interface FloorPlan {
	id: EntityId;
	business_id: EntityId;
	name: string;
	layout_data: JsonValue;
	is_active: boolean;
}

export interface Table {
	id: EntityId;
	business_id: EntityId;
	floor_plan_id?: EntityId;
	table_number: string;
	capacity: number;
	zone?: string;
	position_x: number;
	position_y: number;
	shape: 'round' | 'square' | 'rectangle';
	is_active: boolean;
}

export interface ReservationSettings {
	id: EntityId;
	business_id: EntityId;
	service_slots: JsonValue;
	default_duration_minutes: number;
	max_party_size: number;
	min_advance_hours: number;
	max_advance_days: number;
	cancellation_policy?: string;
	confirmation_required: boolean;
	overbooking_percentage?: number;
}

export interface Reservation {
	id: EntityId;
	business_id: EntityId;
	customer_id?: EntityId;
	table_id?: EntityId;
	guest_name: string;
	guest_email?: string;
	guest_phone?: string;
	party_size: number;
	date: string;
	time: string;
	duration_minutes?: number;
	status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'no_show' | 'cancelled';
	source: 'website' | 'phone' | 'walk_in' | 'google' | 'thefork' | 'instagram';
	special_requests?: string;
	internal_notes?: string;
	created_at: string;
}

export interface WaitlistEntry {
	id: EntityId;
	business_id: EntityId;
	guest_name: string;
	guest_phone?: string;
	party_size: number;
	requested_date: string;
	requested_time?: string;
	status: 'waiting' | 'notified' | 'seated' | 'left';
	estimated_wait_minutes?: number;
	created_at: string;
}

export interface Customer {
	id: EntityId;
	business_id: EntityId;
	first_name: string;
	last_name: string;
	email?: string;
	phone?: string;
	birth_date?: string;
	preferences?: Record<string, JsonValue>;
	allergens: string[];
	notes?: string;
	tags: string[];
	total_visits: number;
	total_spent: number;
	average_ticket: number;
	last_visit_date?: string;
	loyalty_points: number;
	loyalty_tier: 'bronze' | 'silver' | 'gold' | 'platinum';
	segment: 'new' | 'regular' | 'vip' | 'inactive' | 'lost';
	created_at: string;
}

export interface CustomerVisit {
	id: EntityId;
	customer_id: EntityId;
	visit_date: string;
	party_size?: number;
	total_spent?: number;
	rating?: number;
	feedback?: string;
	reservation_id?: EntityId;
}

export interface LoyaltyReward {
	id: EntityId;
	business_id: EntityId;
	name: string;
	description?: string;
	points_required: number;
	reward_type: 'discount_percentage' | 'discount_fixed' | 'free_item' | 'experience';
	reward_value: number;
	is_active: boolean;
}

export interface LoyaltyTransaction {
	id: EntityId;
	customer_id: EntityId;
	points: number;
	type: 'earned' | 'redeemed' | 'expired' | 'adjustment';
	reference?: string;
	created_at: string;
}

export interface MarketingCampaign {
	id: EntityId;
	business_id: EntityId;
	name: string;
	type: 'email' | 'sms' | 'push';
	segment_filter?: JsonValue;
	subject?: string;
	content?: string;
	status: 'draft' | 'scheduled' | 'sent' | 'completed';
	scheduled_at?: string;
	sent_at?: string;
	stats?: JsonValue;
}

export interface GiftCard {
	id: EntityId;
	business_id: EntityId;
	code: string;
	initial_value: number;
	current_balance: number;
	purchaser_name?: string;
	recipient_name?: string;
	recipient_email?: string;
	status: 'active' | 'depleted' | 'expired' | 'cancelled';
	expires_at?: string;
	created_at: string;
}

export interface SatisfactionSurvey {
	id: EntityId;
	business_id: EntityId;
	customer_id?: EntityId;
	reservation_id?: EntityId;
	overall_rating: number;
	food_rating?: number;
	service_rating?: number;
	ambiance_rating?: number;
	comments?: string;
	created_at: string;
}

export interface Review {
	id: EntityId;
	business_id: EntityId;
	platform: 'google' | 'tripadvisor' | 'thefork' | 'yelp' | 'internal';
	author_name: string;
	rating: number;
	text?: string;
	response?: string;
	response_date?: string;
	sentiment: 'positive' | 'neutral' | 'negative';
	tags: string[];
	published_at: string;
}

export interface HACCPCheckType {
	id: EntityId;
	business_id: EntityId;
	name: string;
	category: 'temperature' | 'cleaning' | 'pest_control' | 'allergens' | 'oil' | 'reception';
	frequency: 'daily' | 'per_shift' | 'weekly' | 'monthly';
	checklist_template?: JsonValue;
}

export interface HACCPLog {
	id: EntityId;
	business_id: EntityId;
	check_type_id: EntityId;
	performed_by: EntityId;
	value?: number;
	unit?: string;
	is_within_range: boolean;
	location?: string;
	notes?: string;
	photos?: string[];
	performed_at: string;
}

export interface CleaningSchedule {
	id: EntityId;
	business_id: EntityId;
	area: string;
	task: string;
	frequency: string;
	assigned_to?: EntityId;
	last_completed_at?: string;
	next_due_at?: string;
}

export interface Event {
	id: EntityId;
	business_id: EntityId;
	customer_id?: EntityId;
	name: string;
	type: 'private_dinner' | 'corporate' | 'wedding' | 'celebration' | 'other';
	date: string;
	start_time?: string;
	end_time?: string;
	guest_count: number;
	status: 'inquiry' | 'quoted' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
	space?: string;
	menu_notes?: string;
	budget_amount?: number;
	actual_cost?: number;
	deposit_amount?: number;
	deposit_paid?: boolean;
	notes?: string;
	contact_name?: string;
	contact_phone?: string;
	contact_email?: string;
	created_at: string;
}

export interface EventItem {
	id: EntityId;
	event_id: EntityId;
	description: string;
	quantity: number;
	unit_price: number;
	total: number;
}

export interface Equipment {
	id: EntityId;
	business_id: EntityId;
	name: string;
	category?: string;
	model?: string;
	serial_number?: string;
	purchase_date?: string;
	warranty_until?: string;
	location?: string;
	status: 'operational' | 'needs_maintenance' | 'broken' | 'retired';
	last_maintenance_date?: string;
	next_maintenance_date?: string;
	notes?: string;
}

export interface MaintenanceLog {
	id: EntityId;
	equipment_id: EntityId;
	type: 'preventive' | 'corrective' | 'inspection';
	description: string;
	cost?: number;
	performed_by?: string;
	external_provider?: string;
	date: string;
	next_scheduled_date?: string;
}

export interface DailyMenu {
	id: EntityId;
	business_id: EntityId;
	menu_date: string;
	is_weekend: boolean;
	starters: string[];
	mains: string[];
	desserts: string[];
	includes?: string;
	price: number;
	notes?: string;
	is_published: boolean;
	created_at: string;
	updated_at: string;
}

export interface CartaCategory {
	id: EntityId;
	business_id: EntityId;
	name: string;
	sort_order: number;
}

export interface CartaItem {
	id: EntityId;
	business_id: EntityId;
	category_id: EntityId;
	name: string;
	description?: string;
	price: number;
	is_available: boolean;
	sort_order: number;
}

export interface WebsiteConfig {
	id: EntityId;
	business_id: EntityId;
	template_id: EntityId;
	is_published: boolean;
	custom_domain?: string;
	primary_color?: string;
	secondary_color?: string;
	logo_url?: string;
	hero_image_url?: string;
	gallery_images: string[];
	about_text?: string;
	slogan?: string;
	menu_price?: number;
	weekend_price?: number;
	schedule?: JsonValue;
	social_links?: JsonValue;
	seo_title?: string;
	seo_description?: string;
	legal_texts?: JsonValue;
	updated_at: string;
}

export interface WebsiteTemplate {
	id: EntityId;
	name: string;
	slug: string;
	description?: string;
	thumbnail_url?: string;
	category: 'casual' | 'fine_dining' | 'cafe' | 'bar' | 'hotel' | 'catering' | 'beach';
	sections_config?: JsonValue;
}

export interface AIForecast {
	id: EntityId;
	business_id: EntityId;
	forecast_date: string;
	forecast_type: 'demand' | 'revenue' | 'covers' | 'ingredients';
	predictions: JsonValue;
	accuracy_score?: number;
	model_version?: string;
	created_at: string;
}

export interface AIInsight {
	id: EntityId;
	business_id: EntityId;
	type: 'alert' | 'suggestion' | 'anomaly' | 'opportunity';
	title: string;
	description: string;
	severity: 'info' | 'warning' | 'critical';
	data?: JsonValue;
	is_dismissed: boolean;
	created_at: string;
}

export interface DailyAnalytics {
	id: EntityId;
	business_id: EntityId;
	date: string;
	total_revenue: number;
	total_covers: number;
	average_ticket: number;
	food_cost_percentage: number;
	labor_cost_percentage: number;
	prime_cost_percentage: number;
	occupancy_rate: number;
	no_show_rate: number;
	new_customers: number;
	returning_customers: number;
	avg_rating?: number;
	reviews_count: number;
	waste_cost: number;
	data?: JsonValue;
}

export interface DatabaseTables {
	businesses: Business[];
	users: User[];
	roles: Role[];
	auditLogs: AuditLogEntry[];
	notifications: Notification[];
	categories: ProductCategory[];
	storageLocations: StorageLocation[];
	products: Product[];
	stockMovements: StockMovement[];
	inventoryCounts: InventoryCount[];
	inventoryCountItems: InventoryCountItem[];
	suppliers: Supplier[];
	supplierProducts: SupplierProduct[];
	supplierEvaluations: SupplierEvaluation[];
	purchaseOrders: PurchaseOrder[];
	purchaseOrderItems: PurchaseOrderItem[];
	goodsReceipts: GoodsReceipt[];
	recipes: Recipe[];
	recipeIngredients: RecipeIngredient[];
	menuEngineeringSnapshots: MenuEngineeringSnapshot[];
	wasteEntries: WasteEntry[];
	invoiceSeries: InvoiceSeries[];
	issuedInvoices: IssuedInvoice[];
	invoiceItems: InvoiceItem[];
	receivedInvoices: ReceivedInvoice[];
	expenseCategories: ExpenseCategory[];
	bankAccounts: BankAccount[];
	cashMovements: CashMovement[];
	employees: Employee[];
	employeeDocuments: EmployeeDocument[];
	shifts: Shift[];
	timeClockEntries: TimeClockEntry[];
	absenceRequests: AbsenceRequest[];
	payrollEntries: PayrollEntry[];
	floorPlans: FloorPlan[];
	tables: Table[];
	reservationSettings: ReservationSettings[];
	reservations: Reservation[];
	waitlistEntries: WaitlistEntry[];
	customers: Customer[];
	customerVisits: CustomerVisit[];
	loyaltyRewards: LoyaltyReward[];
	loyaltyTransactions: LoyaltyTransaction[];
	marketingCampaigns: MarketingCampaign[];
	giftCards: GiftCard[];
	satisfactionSurveys: SatisfactionSurvey[];
	reviews: Review[];
	haccpCheckTypes: HACCPCheckType[];
	haccpLogs: HACCPLog[];
	cleaningSchedules: CleaningSchedule[];
	events: Event[];
	eventItems: EventItem[];
	equipment: Equipment[];
	maintenanceLogs: MaintenanceLog[];
	dailyMenus: DailyMenu[];
	cartaCategories: CartaCategory[];
	cartaItems: CartaItem[];
	websiteConfigs: WebsiteConfig[];
	websiteTemplates: WebsiteTemplate[];
	aiForecasts: AIForecast[];
	aiInsights: AIInsight[];
	dailyAnalytics: DailyAnalytics[];
}

export type TableName = keyof DatabaseTables;
export type TableEntity<T extends TableName> = DatabaseTables[T][number];