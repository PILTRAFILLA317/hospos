import { clsx, type ClassValue } from 'clsx';

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const getInitials = (value: string) =>
	value
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase();

export const buildBreadcrumbs = (path: string, titles: Record<string, string>) => {
	const segments = path.split('/').filter(Boolean);
	return segments.map((segment, index) => {
		const href = `/${segments.slice(0, index + 1).join('/')}`;
		const key = segments.slice(0, index + 1).join('/');
		return {
			label: titles[key] ?? titles[segment] ?? capitalize(segment.replace(/-/g, ' ')),
			href
		};
	});
};

export const groupBy = <T>(items: T[], getKey: (item: T) => string) =>
	items.reduce<Record<string, T[]>>((groups, item) => {
		const key = getKey(item);
		groups[key] = [...(groups[key] ?? []), item];
		return groups;
	}, {});

export const sumBy = <T>(items: T[], getValue: (item: T) => number) =>
	items.reduce((sum, item) => sum + getValue(item), 0);

const LABEL_MAP: Record<string, string> = {
	// Estados genéricos
	confirmed: 'Confirmado',
	pending: 'Pendiente',
	completed: 'Completado',
	cancelled: 'Cancelado',
	draft: 'Borrador',
	sent: 'Enviado',
	paid: 'Pagado',
	overdue: 'Vencido',
	received: 'Recibido',
	partially_received: 'Rec. parcial',
	approved: 'Aprobado',
	rejected: 'Rechazado',
	disputed: 'Disputado',
	active: 'Activo',
	depleted: 'Agotado',
	expired: 'Caducado',
	in_progress: 'En progreso',
	scheduled: 'Programado',
	quoted: 'Presupuestado',
	inquiry: 'Consulta',
	seated: 'En mesa',
	no_show: 'No show',
	waiting: 'En espera',
	notified: 'Notificado',
	left: 'Se fue',
	valid: 'Válido',
	expiring: 'Por vencer',
	absent: 'Ausente',
	swapped: 'Cambiado',
	on_time: 'A tiempo',
	late: 'Tarde',
	early_leave: 'Salida antic.',
	operational: 'Operativo',
	needs_maintenance: 'Mantenimiento',
	broken: 'Averiado',
	retired: 'Retirado',
	published: 'Publicado',
	unpublished: 'Sin publicar',
	// Tipos de merma
	expiry: 'Caducidad',
	deterioration: 'Deterioro',
	preparation_error: 'Error preparación',
	customer_return: 'Devolución',
	overproduction: 'Sobreproducción',
	other: 'Otro',
	// Turnos
	morning: 'Mañana',
	afternoon: 'Tarde',
	night: 'Noche',
	split: 'Partido',
	// Ausencias
	vacation: 'Vacaciones',
	sick: 'Baja',
	personal: 'Personal',
	// Tesorería
	income: 'Ingreso',
	expense: 'Gasto',
	// Mantenimiento
	preventive: 'Preventivo',
	corrective: 'Correctivo',
	inspection: 'Inspección',
	// Eventos
	private_dinner: 'Cena privada',
	corporate: 'Corporativo',
	wedding: 'Boda',
	celebration: 'Celebración',
	// Recetas
	starter: 'Entrante',
	main: 'Principal',
	dessert: 'Postre',
	beverage: 'Bebida',
	side: 'Guarnición',
	sauce: 'Salsa',
	base: 'Base',
	// Plataformas
	google: 'Google',
	tripadvisor: 'TripAdvisor',
	thefork: 'TheFork',
	yelp: 'Yelp',
	internal: 'Interno',
	website: 'Web',
	phone: 'Teléfono',
	walk_in: 'Sin reserva',
	instagram: 'Instagram',
	// Sentimiento
	positive: 'Positivo',
	neutral: 'Neutral',
	negative: 'Negativo',
	// Notificaciones
	error: 'Error',
	warning: 'Aviso',
	info: 'Info',
	success: 'Correcto',
	// IA
	alert: 'Alerta',
	suggestion: 'Sugerencia',
	anomaly: 'Anomalía',
	opportunity: 'Oportunidad',
	demand: 'Demanda',
	revenue: 'Ingresos',
	// Departamentos
	kitchen: 'Cocina',
	service: 'Sala',
	bar: 'Barra',
	management: 'Dirección',
	admin: 'Administración',
	// Fidelización
	bronze: 'Bronce',
	silver: 'Plata',
	gold: 'Oro',
	platinum: 'Platino',
	earned: 'Ganados',
	redeemed: 'Canjeados',
	adjustment: 'Ajuste',
	discount_percentage: 'Descuento %',
	discount_fixed: 'Dto. fijo',
	free_item: 'Plato gratis',
	experience: 'Experiencia',
	// Segmentos cliente
	new: 'Nuevo',
	regular: 'Regular',
	vip: 'VIP',
	inactive: 'Inactivo',
	lost: 'Perdido',
	loyal: 'Fiel',
	// Campañas
	sms: 'SMS',
	push: 'Notif. push',
	// APPCC
	temperature: 'Temperatura',
	cleaning: 'Limpieza',
	pest_control: 'Plagas',
	allergens: 'Alérgenos',
	oil: 'Aceite',
	reception: 'Recepción',
	daily: 'Diaria',
	per_shift: 'Por servicio',
	weekly: 'Semanal',
	monthly: 'Mensual',
	// Documentos
	contract: 'Contrato',
	food_handler: 'Manipulador',
	prl: 'PRL',
	// Acciones audit
	create: 'Crear',
	update: 'Actualizar',
	approve: 'Aprobar',
	close: 'Cerrar',
	// Movimientos stock
	in: 'Entrada',
	out: 'Salida',
	transfer: 'Traslado',
	waste: 'Merma',
	// Booleanos
	'true': 'Sí',
	'false': 'No',
	// Formas de mesa
	round: 'Redonda',
	square: 'Cuadrada',
	rectangle: 'Rectangular',
	// Entidades audit
	purchase_order: 'Pedido',
	reservation: 'Reserva',
	invoice: 'Factura',
	employee: 'Empleado',
	product: 'Producto',
	recipe: 'Receta',
	customer: 'Cliente',
	supplier: 'Proveedor',
	event: 'Evento',
	shift: 'Turno',
	// Unidades
	kg: 'kg',
	l: 'l',
	ud: 'ud',
	g: 'g',
	ml: 'ml',
	docena: 'docena',
};

export const translateLabel = (value?: string): string => {
	if (!value) return '-';
	return LABEL_MAP[value] ?? value;
};

export const getStatusTone = (status?: string) => {
	if (!status) return 'slate';
	if (['paid', 'completed', 'confirmed', 'approved', 'received', 'operational', 'active', 'success', 'true', 'valid', 'published', 'loyal'].includes(status)) return 'emerald';
	if (['warning', 'pending', 'draft', 'scheduled', 'inquiry', 'sent', 'expiring', 'needs_maintenance', 'notified', 'quoted', 'in_progress'].includes(status)) return 'amber';
	if (['cancelled', 'overdue', 'broken', 'error', 'rejected', 'no_show', 'critical', 'disputed', 'false', 'expired', 'depleted', 'broken', 'retired', 'inactive', 'lost'].includes(status)) return 'rose';
	return 'sky';
};

export const isUuidLike = (value: string) => /^(?:[a-z]+-)?\d{3,4}$/.test(value) || value.includes('-00');