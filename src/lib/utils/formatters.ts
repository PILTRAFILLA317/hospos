import { format, formatDistanceToNowStrict } from 'date-fns';
import { es } from 'date-fns/locale';

export const formatCurrency = (value: number, currency = 'EUR') =>
	new Intl.NumberFormat('es-ES', {
		style: 'currency',
		currency,
		maximumFractionDigits: value > 100 ? 0 : 2
	}).format(value);

export const formatNumber = (value: number, digits = 0) =>
	new Intl.NumberFormat('es-ES', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	}).format(value);

export const formatPercent = (value: number) => `${formatNumber(value, 1)}%`;

export const formatDate = (value: string | Date, pattern = 'dd MMM yyyy') =>
	format(typeof value === 'string' ? new Date(value) : value, pattern, { locale: es });

export const formatDateTime = (value: string | Date) => formatDate(value, 'dd MMM yyyy, HH:mm');

export const formatRelativeTime = (value: string | Date) =>
	formatDistanceToNowStrict(typeof value === 'string' ? new Date(value) : value, {
		locale: es,
		addSuffix: true
	});

export const formatCompactCurrency = (value: number) =>
	new Intl.NumberFormat('es-ES', {
		style: 'currency',
		currency: 'EUR',
		notation: 'compact',
		maximumFractionDigits: 1
	}).format(value);