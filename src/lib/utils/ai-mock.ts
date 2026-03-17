import { analyticsService } from '$lib/services/analytics.service';
import { mockDatabase } from '$lib/data/mock-database';
import type { Reservation, Review, Recipe } from '$lib/types';

export const generateDemandForecast = (date: string) => {
	const forecast = mockDatabase.getTable('aiForecasts').find((item) => item.forecast_date === date);
	return forecast?.predictions ?? { covers: 96, revenue: 3620, recommended_staffing: 10 };
};

export const generatePurchaseSuggestions = (productIds?: string[]) => {
	const products = mockDatabase
		.getTable('products')
		.filter((product) => !productIds || productIds.includes(product.id))
		.filter((product) => product.current_stock <= product.min_stock + 2);
	return products.map((product) => ({
		product: product.name,
		recommended_quantity: Math.max(1, Math.ceil(product.max_stock - product.current_stock)),
		reason: 'Stock bajo frente a previsión de demanda de próximos 5 días.'
	}));
};

export const generateReviewResponse = (review: Review) => {
	if (review.rating >= 4) {
		return `Gracias, ${review.author_name}. Nos alegra saber que disfrutaste de la experiencia. Te esperamos pronto de nuevo en La Braseria de Carmen.`;
	}
	return `Gracias por compartir tu experiencia, ${review.author_name}. Hemos revisado tu comentario con el equipo para corregir el punto indicado y mejorar en tu próxima visita.`;
};

export const generateInsights = () => analyticsService.getInsights().data.slice(0, 6);

export const generateCopilotResponse = (message: string) => {
	const lower = message.toLowerCase();
	if (lower.includes('stock') || lower.includes('inventario') || lower.includes('compra')) {
		return 'Detecté riesgo de rotura en 3 productos clave: secreto ibérico (stock: 1,2 kg · mínimo: 4 kg), lubina salvaje (0,8 kg · mínimo: 3 kg) y tarta de queso (2 ud · mínimo: 6 ud). Recomiendo emitir pedido a Ibericos del Valle y Pescados Atlántico antes de las 17:00 de hoy para garantizar servicio del viernes.';
	}
	if (lower.includes('reserv')) {
		return 'La cena del viernes tiene 18 reservas confirmadas para 74 covers, proyectando ocupación del 92%. Hay 2 grupos de 8+ personas sin mesa asignada aún. Recomiendo asignar la sala privada al grupo Fernández (8 pax) y activar confirmaciones automáticas para reducir no-shows, que esta semana están en el 8,3%.';
	}
	if (lower.includes('personal') || lower.includes('turno') || lower.includes('plantilla')) {
		return 'Para la previsión de 74 covers del viernes noche, con el mix actual de platos a la brasa, necesitas refuerzo en cocina. Sugerencia: incorporar 1 cocinero extra de 19:00 a 23:30 y 2 camareros en terraza desde las 20:00. Elena Martín tiene turno partido disponible si confirma antes de las 12:00.';
	}
	if (lower.includes('coste') || lower.includes('margen') || lower.includes('rentab')) {
		return 'El food cost esta semana está en 28,4%, dentro del objetivo (<30%). El prime cost combinado es 57,1%, dejando margen bruto del 42,9%. El plato con peor ratio es el arroz con bogavante (food cost 38%), pero tiene el mayor ticket medio y fideliza a clientes VIP. Los postres tienen el mejor margen: 18% de food cost.';
	}
	if (lower.includes('merma') || lower.includes('desperdicio')) {
		return 'Esta semana acumuláis 3,2 kg de merma, coste estimado 47€. El 60% se concentra en pescado (lubina y rape) por exceso de género pedido los martes. Sugerencia: reducir pedido de pescado los lunes en un 20% y ajustar previsión con la demanda real de los últimos 4 martes.';
	}
	if (lower.includes('reseña') || lower.includes('opinion') || lower.includes('reputation')) {
		return 'Rating medio esta semana: 4,6 ⭐. Hay 2 reseñas negativas recientes en Google (3 estrellas) centradas en tiempos de espera en barra. El 78% de las reseñas positivas menciona explícitamente la calidad de la carne a la brasa. Recomiendo responder las negativas antes de 24h para preservar ranking.';
	}
	if (lower.includes('tesorería') || lower.includes('caja') || lower.includes('liquidez')) {
		return 'La cuenta principal tiene saldo de 18.340€. Esta semana entran 3 facturas de proveedores por 2.890€ con vencimiento el viernes. El flujo neto proyectado para los próximos 14 días es positivo en ~6.200€ asumiendo ocupación media del 80%.';
	}
	if (lower.includes('hoy') || lower.includes('estado') || lower.includes('resumen') || lower.includes('general')) {
		return 'Buenos días. Estado del negocio hoy (12 mar): 14 reservas para comida (52 covers) y 18 para cena (74 covers). Stock en nivel correcto salvo lubina y secreto ibérico. 2 reseñas pendientes de respuesta. Facturación proyectada del día: ~4.420€. Prime cost estimado: 57,1%. Todo en rango operativo normal.';
	}
	if (lower.includes('menú') || lower.includes('menu') || lower.includes('carta')) {
		return 'El menú del día de hoy está publicado con 3 primeros, 3 segundos y 3 postres a 16,50€. Los platos más pedidos esta semana son el entrecot a la brasa (42 raciones) y la tarta de queso artesana (38 raciones). El plato con menor rotación es el arroz negro, con 8 raciones. Considera sustituirlo mañana por algo de mayor salida.';
	}
	return 'El negocio mantiene buen equilibrio: ocupación media del 83%, ticket medio de 34€ y prime cost del 57,1%. Los dos focos de mejora para esta semana son: reducir mermas de pescado (−20% en pedido del lunes) y activar campaña CRM para los 47 clientes regulares que llevan más de 30 días sin visitar. ¿Quieres que profundice en alguno?';
};

export const calculateMenuEngineering = (recipes: Recipe[]) =>
	recipes.map((recipe, index) => ({
		id: recipe.id,
		name: recipe.name,
		marginScore: 65 + (index % 8) * 4,
		popularityScore: recipe.popularity_score ?? 70,
		quadrant: index % 4 === 0 ? 'estrella' : index % 4 === 1 ? 'rompecabezas' : index % 4 === 2 ? 'caballo' : 'perro'
	}));

export const suggestDynamicPricing = (recipe: Recipe) => {
	const seed = recipe.name.charCodeAt(0) + (recipe.name.charCodeAt(2) ?? 0);
	const scenarios = [
		{ mult: 1.08, confidence: 94, reason: 'Alta demanda en fin de semana. Elasticidad baja detectada en últimas 4 semanas.', action: 'subir' },
		{ mult: 1.05, confidence: 88, reason: 'Popularidad alta y food cost por debajo del 28%. Margen para ajuste sin impacto en conversión.', action: 'subir' },
		{ mult: 1.12, confidence: 79, reason: 'Plato top 3 en ventas. Precio inferior al benchmark de competidores similares en la zona.', action: 'subir' },
		{ mult: 0.95, confidence: 82, reason: 'Rotación baja en últimos 7 días. Reducción temporal para estimular demanda y reducir merma.', action: 'bajar' },
		{ mult: 1.0,  confidence: 91, reason: 'Precio óptimo según elasticidad actual. No se recomienda ajuste esta semana.', action: 'mantener' },
		{ mult: 1.06, confidence: 85, reason: 'Temporada alta. Incremento gradual recomendado para maximizar RevPAC sin afectar satisfacción.', action: 'subir' },
	];
	const s = scenarios[seed % scenarios.length];
	return {
		currentPrice: recipe.selling_price,
		suggestedPrice: Number((recipe.selling_price * s.mult).toFixed(2)),
		confidence: s.confidence,
		reason: s.reason,
		action: s.action,
		uplift: Number(((s.mult - 1) * 100).toFixed(1))
	};
};

export const predictNoShowProbability = (reservation: Reservation) => {
	let score = 0.08;
	if (reservation.source === 'instagram' || reservation.source === 'google') score += 0.06;
	if (reservation.party_size >= 6) score += 0.09;
	if (!reservation.guest_phone) score += 0.08;
	return Number(Math.min(0.42, score).toFixed(2));
};

export const generateStaffingSuggestion = (forecast: { covers?: number; recommended_staffing?: number }) => ({
	teamSize: forecast.recommended_staffing ?? 9,
	recommendation: `Planifica ${forecast.recommended_staffing ?? 9} personas en sala/cocina para absorber ${forecast.covers ?? 90} covers previstos sin penalizar tiempos.`
});

export const detectAnomalies = (data: Array<{ value: number }>) =>
	data.filter((item, index) => index > 0 && item.value > data[index - 1].value * 1.35);