import { z } from 'zod';

export const loginSchema = z.object({
	email: z.email('Introduce un email valido.'),
	password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.')
});

export const productSchema = z.object({
	name: z.string().min(2, 'El nombre es obligatorio.'),
	sku: z.string().min(3, 'El SKU es obligatorio.'),
	category_id: z.string().min(1, 'Selecciona una categoria.'),
	unit_of_measure: z.string().min(1, 'Selecciona una unidad.'),
	cost_price: z.coerce.number().min(0, 'El coste no puede ser negativo.'),
	current_stock: z.coerce.number().min(0, 'El stock no puede ser negativo.'),
	min_stock: z.coerce.number().min(0),
	max_stock: z.coerce.number().min(1),
	storage_location_id: z.string().optional(),
	notes: z.string().optional()
});

export const supplierSchema = z.object({
	name: z.string().min(2, 'El nombre es obligatorio.'),
	contact_name: z.string().min(2, 'El contacto es obligatorio.'),
	email: z.email('Email invalido.'),
	phone: z.string().min(9, 'Telefono invalido.'),
	payment_terms_days: z.coerce.number().min(0),
	rating: z.coerce.number().min(0).max(5)
});

export const reservationSchema = z.object({
	guest_name: z.string().min(2, 'El nombre del cliente es obligatorio.'),
	guest_phone: z.string().min(9, 'Telefono invalido.').optional().or(z.literal('')),
	party_size: z.coerce.number().min(1).max(12),
	date: z.string().min(1, 'La fecha es obligatoria.'),
	time: z.string().min(1, 'La hora es obligatoria.'),
	status: z.string().min(1),
	source: z.string().min(1)
});

export const employeeSchema = z.object({
	first_name: z.string().min(2),
	last_name: z.string().min(2),
	email: z.email(),
	position: z.string().min(2),
	department: z.enum(['kitchen', 'service', 'bar', 'management', 'admin']),
	salary_monthly: z.coerce.number().min(0)
});

export const invoiceSchema = z.object({
	customer_name: z.string().min(2),
	issue_date: z.string().min(1),
	due_date: z.string().min(1),
	subtotal: z.coerce.number().min(0),
	tax_rate: z.coerce.number().min(0),
	status: z.string().min(1)
});