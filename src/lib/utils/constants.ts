import {
	BadgeEuro,
	BarChart3,
	Beef,
	Bot,
	Boxes,
	Building2,
	CalendarClock,
	ChefHat,
	ClipboardCheck,
	Cog,
	ContactRound,
	CreditCard,
	FileStack,
	Forklift,
	Handshake,
	LayoutDashboard,
	Megaphone,
	ReceiptText,
	ShieldCheck,
	ShoppingCart,
	Sparkles,
	Star,
	Users,
	Wrench
} from 'lucide-svelte';

export interface NavItem {
	label: string;
	href: string;
	icon: any;
	badge?: string;
	children?: Array<{ label: string; href: string }>;
}

export interface NavSection {
	label: string;
	items: NavItem[];
}

export const DEMO_USERS = [
	{ label: 'Entrar como Admin', email: 'admin@hospos.demo', password: 'demo1234', name: 'Carmen Rodriguez' },
	{ label: 'Entrar como Chef', email: 'chef@hospos.demo', password: 'demo1234', name: 'Miguel Torres' },
	{ label: 'Entrar como Jefa de Sala', email: 'sala@hospos.demo', password: 'demo1234', name: 'Ana Garcia' }
];

export const NAV_SECTIONS: NavSection[] = [
	{ label: 'General', items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }] },
	{ label: 'Operaciones', items: [
		{ label: 'Inventario', href: '/inventory', icon: Boxes, badge: '3', children: [{ label: 'Movimientos', href: '/inventory/movements' }, { label: 'Alertas', href: '/inventory/alerts' }, { label: 'Conteos', href: '/inventory/counts' }] },
		{ label: 'Proveedores', href: '/suppliers', icon: Handshake, children: [{ label: 'Comparador', href: '/suppliers/comparator' }] },
		{ label: 'Compras', href: '/purchasing', icon: ShoppingCart, children: [{ label: 'Recepción', href: '/purchasing/reception' }, { label: 'Sugerencias', href: '/purchasing/suggestions' }] },
		{ label: 'Recetas', href: '/recipes', icon: ChefHat, children: [{ label: 'Ingeniería', href: '/recipes/engineering' }] },
		{ label: 'Mermas', href: '/waste', icon: Forklift }
	] },
	{ label: 'Finanzas', items: [
		{ label: 'Facturación', href: '/invoicing', icon: ReceiptText, children: [{ label: 'Recibidas', href: '/invoicing/received' }, { label: 'IVA', href: '/invoicing/taxes' }] },
		{ label: 'Tesorería', href: '/treasury', icon: CreditCard },
		{ label: 'Costes', href: '/costs', icon: BadgeEuro }
	] },
	{ label: 'Equipo', items: [
		{ label: 'Personal', href: '/staff', icon: Users, children: [{ label: 'Turnos', href: '/staff/shifts' }, { label: 'Fichaje', href: '/staff/timeclock' }, { label: 'Nóminas', href: '/staff/payroll' }] }
	] },
	{ label: 'Clientes', items: [
		{ label: 'Reservas', href: '/reservations', icon: CalendarClock, badge: '12', children: [{ label: 'Plano', href: '/reservations/floorplan' }, { label: 'Waitlist', href: '/reservations/waitlist' }] },
		{ label: 'CRM', href: '/crm', icon: ContactRound, children: [{ label: 'Fidelización', href: '/crm/loyalty' }, { label: 'Campañas', href: '/crm/campaigns' }, { label: 'Gift cards', href: '/crm/gift-cards' }] },
		{ label: 'Reputación', href: '/reputation', icon: Star }
	] },
	{ label: 'Web', items: [
		{ label: 'Mi Web', href: '/website', icon: Building2, children: [{ label: 'Menú del día', href: '/website/menu' }, { label: 'Carta', href: '/website/carta' }, { label: 'Editor', href: '/website/editor' }] }
	] },
	{ label: 'Inteligencia', items: [
		{ label: 'IA Copilot', href: '/ai', icon: Bot },
		{ label: 'Predicciones', href: '/ai/forecasting', icon: Sparkles },
		{ label: 'Pricing', href: '/ai/pricing', icon: BarChart3 }
	] },
	{ label: 'Control', items: [
		{ label: 'APPCC', href: '/haccp', icon: ShieldCheck, children: [{ label: 'Temperaturas', href: '/haccp/temperatures' }] },
		{ label: 'Eventos', href: '/events', icon: Megaphone },
		{ label: 'Mantenimiento', href: '/maintenance', icon: Wrench }
	] },
	{ label: 'Sistema', items: [
		{ label: 'Analytics', href: '/analytics', icon: FileStack },
		{ label: 'Configuración', href: '/settings', icon: Cog, children: [{ label: 'Usuarios', href: '/settings/users' }, { label: 'Roles', href: '/settings/roles' }, { label: 'Integraciones', href: '/settings/integrations' }, { label: 'Audit log', href: '/settings/audit' }] }
	] }
];

export const ROUTE_TITLES: Record<string, string> = {
	dashboard: 'Dashboard',
	inventory: 'Inventario',
	'inventory/alerts': 'Alertas de stock',
	'inventory/movements': 'Movimientos de stock',
	'inventory/counts': 'Conteos de inventario',
	'inventory/categories': 'Categorías',
	suppliers: 'Proveedores',
	'suppliers/comparator': 'Comparador de proveedores',
	purchasing: 'Compras',
	'purchasing/reception': 'Recepción de pedidos',
	'purchasing/suggestions': 'Sugerencias de compra',
	recipes: 'Recetas',
	'recipes/engineering': 'Ingeniería de menú',
	waste: 'Mermas',
	invoicing: 'Facturación',
	'invoicing/received': 'Facturas recibidas',
	'invoicing/taxes': 'Resumen fiscal',
	'invoicing/reconciliation': 'Conciliación',
	treasury: 'Tesorería',
	costs: 'Costes',
	staff: 'Personal',
	'staff/shifts': 'Turnos',
	'staff/timeclock': 'Fichaje',
	'staff/absences': 'Ausencias',
	'staff/payroll': 'Nóminas',
	'staff/performance': 'Rendimiento',
	reservations: 'Reservas',
	'reservations/floorplan': 'Plano de sala',
	'reservations/waitlist': 'Lista de espera',
	website: 'Mi web',
	'website/menu': 'Menú del día',
	'website/carta': 'Carta',
	'website/editor': 'Editor web',
	crm: 'CRM',
	'crm/loyalty': 'Fidelización',
	'crm/campaigns': 'Campañas',
	'crm/gift-cards': 'Gift cards',
	reputation: 'Reputación',
	ai: 'IA Copilot',
	'ai/forecasting': 'Predicción de demanda',
	'ai/pricing': 'Pricing dinámico',
	haccp: 'APPCC',
	'haccp/temperatures': 'Control de temperaturas',
	events: 'Eventos',
	maintenance: 'Mantenimiento',
	analytics: 'Analytics',
	settings: 'Configuración',
	'settings/users': 'Usuarios',
	'settings/roles': 'Roles',
	'settings/integrations': 'Integraciones',
	'settings/audit': 'Audit log'
};

export const QUICK_ACTIONS = [
	{ label: 'Nueva reserva', href: '/reservations' },
	{ label: 'Crear pedido', href: '/purchasing' },
	{ label: 'Registrar merma', href: '/waste' },
	{ label: 'Emitir factura', href: '/invoicing' }
];