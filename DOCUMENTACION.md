# HospOS — Documentación completa de la aplicación

HospOS es una plataforma de gestión integral para restaurantes. Está construida con SvelteKit y utiliza una base de datos mock en memoria que simula todos los datos de un restaurante real llamado **La Braseria de Carmen** (Madrid, Chamberí).

---

## Índice

1. [Dashboard](#1-dashboard)
2. [Inventario](#2-inventario)
3. [Proveedores](#3-proveedores)
4. [Compras](#4-compras)
5. [Recetas](#5-recetas)
6. [Mermas](#6-mermas)
7. [Facturación](#7-facturación)
8. [Tesorería](#8-tesorería)
9. [Costes](#9-costes)
10. [Personal](#10-personal)
11. [Reservas](#11-reservas)
12. [CRM](#12-crm)
13. [Reputación](#13-reputación)
14. [Mi Web](#14-mi-web)
15. [IA Copilot](#15-ia-copilot)
16. [Predicciones](#16-predicciones)
17. [Pricing Dinámico](#17-pricing-dinámico)
18. [APPCC](#18-appcc)
19. [Eventos](#19-eventos)
20. [Mantenimiento](#20-mantenimiento)
21. [Analytics](#21-analytics)
22. [Configuración](#22-configuración)

---

## 1. Dashboard

**Ruta:** `/dashboard`

El Dashboard es la pantalla principal de la aplicación. Ofrece una vista ejecutiva del estado operativo diario del restaurante. Es la primera pantalla que ve cualquier usuario al iniciar sesión.

### KPIs principales (tarjetas superiores)

Cuatro métricas del día actual, cada una con un indicador de variación respecto al día anterior:

| Métrica | Descripción |
|---|---|
| **Ventas hoy** | Ingresos totales del día en curso (€) |
| **Covers hoy** | Número total de comensales servidos |
| **Ticket medio** | Gasto medio por comensal (€) |
| **Ocupación** | Porcentaje de capacidad del local utilizada |

### Gráficos

- **Ventas** — Gráfico de línea que muestra la evolución de ingresos diarios en el rango de fechas seleccionado en el filtro global. El acumulado total del período se muestra en la esquina superior derecha.
- **Covers por servicio** — Gráfico de barras que muestra el número de comensales por día en el rango de fechas seleccionado.

Ambos gráficos reaccionan al filtro de fechas del topbar (Últimos 7 días / Últimos 14 días / Este mes / Últimos 30 días).

### Widgets informativos

- **Reservas del servicio de hoy** — Listado de hasta 12 reservas del día en curso con nombre del cliente, número de comensales, hora y estado (confirmed / pending / seated).
- **Alertas operativas** — Muestra hasta 5 productos con stock bajo (en nivel de alerta) y el IVA neto estimado pendiente de liquidar.
- **Últimas reseñas** — Las 5 reseñas más recientes de clientes con plataforma de origen (Google, TripAdvisor, TheFork), sentimiento y tiempo transcurrido.
- **Saldos bancarios** — Listado de todas las cuentas bancarias con su saldo actual.
- **Controles APPCC activos** — Tipos de control de seguridad alimentaria activos y su frecuencia.
- **Acciones rápidas** — Cuatro accesos directos: Nueva reserva, Crear pedido, Registrar merma, Emitir factura.

---

## 2. Inventario

**Ruta:** `/inventory`
**Subapartados:** Movimientos, Alertas, Conteos

El módulo de Inventario gestiona el catálogo completo de materias primas y productos del restaurante: carnes, pescados, verduras, lácteos, bebidas, etc.

### Vista principal — Listado de productos

Tabla con todos los productos del almacén. Columnas visibles:

- **Nombre** del producto
- **SKU** (código interno)
- **Stock actual** con la unidad de medida (kg, l, ud, g, ml, docena)
- **Precio de coste** por unidad (€)

Incluye un campo de búsqueda en tiempo real que filtra por nombre o SKU.

El botón **Nuevo registro** abre un modal con el formulario de creación:

| Campo | Tipo |
|---|---|
| Nombre | Texto |
| SKU | Texto |
| Categoría | Selector |
| Unidad de medida | Selector (kg / l / ud / g / ml / docena) |
| Precio de coste (€) | Número |
| Stock actual | Número |
| Stock mínimo | Número |
| Stock máximo | Número |
| Notas | Texto |

### /inventory/movements — Movimientos de stock

Historial de todas las entradas y salidas de stock. Cada movimiento registra: producto afectado, tipo de movimiento (entrada por compra, salida por uso, ajuste manual), cantidad, fecha y usuario responsable.

### /inventory/alerts — Alertas de stock

Vista filtrada que muestra únicamente los productos cuyo stock actual está por debajo o cerca del stock mínimo definido. Permite actuar rápidamente para generar un pedido de reposición.

### /inventory/counts — Conteos de inventario

Registro de auditorías físicas de inventario. Permite cotejar el stock teórico (calculado por el sistema) con el stock real contado manualmente, detectando diferencias por errores, robos o mermas no registradas.

---

## 3. Proveedores

**Ruta:** `/suppliers`
**Subapartados:** Comparador

Gestión del directorio de proveedores con los que trabaja el restaurante (carniceros, pescaderos, distribuidores de bebidas, etc.).

### Vista principal — Listado de proveedores

Tabla con todos los proveedores. Columnas:

- **Nombre** del proveedor
- **Persona de contacto**
- **Valoración** (rating numérico)
- **Teléfono**

El botón **Nuevo registro** abre un modal de creación con:

| Campo | Tipo |
|---|---|
| Nombre del proveedor | Texto |
| Persona de contacto | Texto |
| Email | Email |
| Teléfono | Texto |
| CIF/NIF | Texto |
| Dirección | Texto |
| Plazo de pago (días) | Número |
| Notas | Texto |

### /suppliers/comparator — Comparador de proveedores

Vista analítica que permite comparar proveedores entre sí en base a precio, valoración, plazo de entrega y condiciones de pago. Útil para decisiones de compra cuando varios proveedores ofrecen el mismo producto.

---

## 4. Compras

**Ruta:** `/purchasing`
**Subapartados:** Recepción, Sugerencias

Gestión del ciclo completo de pedidos a proveedores: desde la creación del pedido hasta la recepción en almacén.

### Vista principal — Listado de pedidos

Tabla con todos los pedidos de compra. Columnas:

- **Proveedor**
- **Fecha del pedido**
- **Estado** (pendiente, confirmado, recibido, cancelado)
- **Total** (€)

El botón **Nuevo registro** abre un modal con:

| Campo | Tipo |
|---|---|
| Proveedor | Selector |
| Fecha de entrega prevista | Fecha |
| Notas del pedido | Texto |

### /purchasing/reception — Recepción de pedidos

Vista de los pedidos pendientes de recibir. Permite confirmar la llegada de mercancía, verificar cantidades y registrar posibles discrepancias con lo pedido (albarán vs. pedido).

### /purchasing/suggestions — Sugerencias de compra

Vista generada automáticamente por el sistema. Analiza el stock actual de todos los productos, lo compara con el stock mínimo y máximo, y propone una lista de productos a reponer con las cantidades sugeridas. Tiene en cuenta el proveedor habitual de cada producto.

---

## 5. Recetas

**Ruta:** `/recipes`
**Subapartados:** Ingeniería de menú

Gestión del recetario completo del restaurante con control de costes y rentabilidad por plato.

### Vista principal — Listado de recetas

Tabla con todas las recetas (platos, bebidas, salsas, bases). Columnas:

- **Nombre** de la receta
- **Categoría** (entrante / principal / postre / bebida / guarnición / salsa / base)
- **Precio de venta** (€)
- **Popularidad** (score calculado)

El botón **Nuevo registro** permite crear recetas con:

| Campo | Tipo |
|---|---|
| Nombre | Texto |
| Categoría | Selector (starter / main / dessert / beverage / side / sauce / base) |
| Precio de venta (€) | Número |
| Raciones | Número |
| Tiempo de preparación (min) | Número |
| Tiempo de cocción (min) | Número |
| Descripción | Texto |

### /recipes/engineering — Ingeniería de menú

Análisis de rentabilidad de la carta completa basado en el método clásico de Menu Engineering (BCG aplicado a restauración). Clasifica cada plato en una de cuatro categorías:

| Categoría | Definición |
|---|---|
| **Estrella** | Alta popularidad + alto margen. Los mejores platos del menú. |
| **Caballo de batalla** | Alta popularidad + bajo margen. Muy pedidos pero poco rentables. |
| **Puzzle** | Baja popularidad + alto margen. Rentables pero poco pedidos. |
| **Perro** | Baja popularidad + bajo margen. Candidatos a retirar de la carta. |

Permite tomar decisiones estratégicas sobre qué platos promocionar, cuáles reformular y cuáles eliminar.

---

## 6. Mermas

**Ruta:** `/waste`

Registro y control de todas las pérdidas de producto que se producen en el restaurante, sean por causa que sea.

### Vista principal — Listado de mermas

Tabla con todas las entradas de merma registradas. Columnas:

- **Tipo de merma**
- **Cantidad**
- **Unidad**
- **Coste estimado** (€)
- **Fecha**

El botón **Nuevo registro** permite registrar una merma con:

| Campo | Tipo | Opciones |
|---|---|---|
| Tipo de merma | Selector | Caducidad / Deterioro / Error de preparación / Devolución de cliente / Sobreproducción / Otro |
| Cantidad | Número | — |
| Unidad | Selector | kg / l / ud |
| Coste estimado (€) | Número | — |
| Motivo / observaciones | Texto | — |

### Utilidad del módulo

Permite calcular el coste real de las mermas por período, identificar los tipos de pérdida más frecuentes (¿se produce más por caducidades o por errores de cocina?), y detectar patrones para reducirlas. Es un indicador clave del control de food cost.

---

## 7. Facturación

**Ruta:** `/invoicing`
**Subapartados:** Facturas recibidas, IVA

Gestión del ciclo completo de facturación: tanto las facturas que el restaurante emite a sus clientes como las que recibe de sus proveedores.

### Vista principal — Facturas emitidas

Listado de todas las facturas emitidas por el restaurante. Columnas:

- **Número de factura**
- **Cliente**
- **Estado** (borrador, enviada, cobrada, vencida)
- **Total** (€)

El botón **Nuevo registro** permite emitir una factura con:

| Campo | Tipo |
|---|---|
| Cliente | Texto |
| CIF/NIF del cliente | Texto |
| Dirección | Texto |
| Base imponible (€) | Número |
| Tipo de IVA (%) | Número |
| Forma de pago | Selector (transferencia / tarjeta / efectivo / domiciliación) |
| Observaciones | Texto |

### /invoicing/received — Facturas recibidas

Listado de todas las facturas de proveedores recibidas por el restaurante. Permite llevar el control del IVA soportado (el que el restaurante puede deducirse) y gestionar los pagos pendientes.

### /invoicing/taxes — Resumen fiscal

Panel de liquidación trimestral del IVA que muestra:

- **IVA repercutido** — IVA de las ventas (facturas emitidas). Es el que el restaurante cobra a sus clientes y debe ingresar a Hacienda.
- **IVA soportado** — IVA de las compras (facturas recibidas). Es el que el restaurante paga a sus proveedores y puede deducirse.
- **Saldo neto** — Diferencia entre IVA repercutido e IVA soportado. Si es positivo, el restaurante debe pagar a Hacienda; si es negativo, puede solicitar devolución.

---

## 8. Tesorería

**Ruta:** `/treasury`

Gestión de la liquidez y flujos de caja del restaurante. Controla el dinero real disponible en cuentas bancarias y caja.

### Vista principal

Listado de todas las cuentas bancarias y cajas del restaurante con su saldo actual. Columnas:

- **Nombre** de la cuenta
- **Banco**
- **Tipo** (corriente, ahorro, caja)
- **Saldo actual** (€)

Permite registrar movimientos de tesorería (cobros de clientes, pagos a proveedores, gastos de operaciones) y llevar un histórico detallado de todos los flujos de dinero, categorizados por tipo (ingreso por ventas, pago a proveedor, nómina, alquiler, suministros, etc.).

---

## 9. Costes

**Ruta:** `/costs`

Módulo de análisis de costes operativos. Muestra la evolución de los principales costes del restaurante en el tiempo:

- **Coste de materia prima** (food cost y beverage cost)
- **Coste de personal** (labor cost)
- **Coste total** de operaciones

Incluye los mismos gráficos interactivos que el módulo de Analytics (gráfico de línea y gráfico de barras), filtrados por el rango de fechas seleccionado en el topbar. Permite identificar tendencias, picos de coste y su relación con los ingresos.

---

## 10. Personal

**Ruta:** `/staff`
**Subapartados:** Turnos, Fichaje, Nóminas

Gestión integral del equipo humano del restaurante: empleados, horarios, control de presencia y nóminas.

### Vista principal — Ficha de empleados

Listado de todos los empleados del restaurante. Columnas:

- **Nombre**
- **Apellidos**
- **Puesto**
- **Departamento** (Cocina / Sala / Barra / Dirección / Admin)

El botón **Nuevo registro** permite dar de alta un empleado con:

| Campo | Tipo |
|---|---|
| Nombre | Texto |
| Apellidos | Texto |
| Email | Email |
| Teléfono | Texto |
| DNI/NIE | Texto |
| Puesto | Texto |
| Departamento | Selector (kitchen / service / bar / management / admin) |
| Fecha de contratación | Fecha |
| Salario mensual (€) | Número |

### /staff/shifts — Turnos

Gestión del cuadrante de turnos. Muestra los turnos planificados para cada empleado, con tipo (mañana, tarde, partido), hora de inicio y fin, y estado (planificado, confirmado, completado). Permite crear y modificar turnos.

### /staff/timeclock — Fichaje

Registro de control de presencia. Muestra las entradas y salidas reales de cada empleado, horas trabajadas efectivas, horas extra y desviaciones respecto al turno planificado. Detecta fichas tardías o salidas anticipadas.

### /staff/payroll — Nóminas

Registro mensual de nóminas por empleado. Muestra el salario base, complementos, retenciones de IRPF y el neto a pagar. Permite hacer seguimiento del coste de personal mensual y acumulado anual.

---

## 11. Reservas

**Ruta:** `/reservations`
**Subapartados:** Plano de sala, Waitlist

Gestión completa del sistema de reservas del restaurante.

### Vista principal — Libro de reservas

Listado de todas las reservas, agrupadas por fecha (orden cronológico descendente, mostrando las más próximas primero). Para cada reserva se muestra: nombre del cliente, número de comensales, hora y estado.

Los estados posibles son:

| Estado | Significado |
|---|---|
| **pending** | Reserva recibida, pendiente de confirmar |
| **confirmed** | Confirmada con el cliente |
| **seated** | Cliente ya en mesa |
| **completed** | Servicio finalizado |
| **no_show** | El cliente no se presentó |
| **cancelled** | Cancelada |

Incluye un filtro por fecha para ver únicamente las reservas de un día concreto.

Las reservas pueden llegar de múltiples canales: web propia, teléfono, walk-in, Google, TheFork, Instagram.

El botón **Nuevo registro** permite crear una reserva con:

| Campo | Tipo |
|---|---|
| Nombre del cliente | Texto |
| Email | Email |
| Teléfono | Texto |
| Nº de comensales | Número |
| Fecha | Fecha |
| Hora | Hora |
| Peticiones especiales | Texto |

### /reservations/floorplan — Plano de sala

Vista visual del plano del restaurante con todas las mesas. Muestra en tiempo real qué mesas están libres, ocupadas o reservadas. Permite asignar reservas a mesas concretas y gestionar la distribución de la sala de manera visual.

### /reservations/waitlist — Lista de espera

Gestión de clientes en lista de espera cuando no hay mesa disponible. Permite registrar clientes que esperan una mesa, anotar su número de comensales y avisar cuando se libere una mesa adecuada.

---

## 12. CRM

**Ruta:** `/crm`
**Subapartados:** Fidelización, Campañas, Gift cards

Gestión de la relación con los clientes y estrategias de fidelización.

### Vista principal — Base de clientes

Directorio completo de clientes con su historial de visitas y perfil. Columnas:

- **Nombre**
- **Apellidos**
- **Email**
- **Teléfono**

El botón **Nuevo registro** permite añadir un cliente con:

| Campo | Tipo |
|---|---|
| Nombre | Texto |
| Apellidos | Texto |
| Email | Email |
| Teléfono | Texto |
| Fecha de nacimiento | Fecha |
| Notas | Texto |

Cada cliente tiene asociado:
- Número total de visitas
- Gasto acumulado total
- Fecha de última visita
- Segmento (nuevo / regular / fiel / VIP)
- Nivel de fidelización (bronce / plata / oro / platino)
- Alergias alimentarias
- Preferencias de mesa y bebida

### /crm/loyalty — Fidelización

Programa de puntos y niveles de fidelidad. Muestra el estado del programa para cada cliente: puntos acumulados, nivel actual (bronce, plata, oro, platino), puntos necesarios para subir de nivel y transacciones de puntos (acumulación por visitas, canje de recompensas).

### /crm/campaigns — Campañas de marketing

Gestión de campañas de comunicación con clientes (email marketing, SMS, notificaciones). Permite crear campañas segmentadas por tipo de cliente (por ejemplo: "clientes VIP que no han venido en 30 días") y hacer seguimiento de su efectividad.

### /crm/gift-cards — Gift cards

Gestión de tarjetas regalo emitidas por el restaurante. Muestra el código de cada tarjeta, el importe cargado, el saldo disponible y si está activa o canjeada.

---

## 13. Reputación

**Ruta:** `/reputation`

Seguimiento y gestión de la reputación online del restaurante en las principales plataformas de reseñas.

### Vista principal

Listado de todas las reseñas recibidas ordenadas por fecha (más recientes primero). Para cada reseña se muestra:

- **Autor** de la reseña
- **Plataforma** de origen (Google, TripAdvisor, TheFork)
- **Puntuación** (1 a 5 estrellas)
- **Sentimiento** detectado (positivo / neutral / negativo)
- **Texto** de la reseña
- **Estado** de respuesta (si el restaurante ha respondido o no)

Permite filtrar por plataforma y por sentimiento para priorizar las respuestas.

Incluye un asistente de IA para generar borradores de respuesta a reseñas negativas de manera profesional y personalizada.

El gráfico de Doughnut muestra la distribución de reseñas por sentimiento (positivas / neutrales / negativas), filtrado por el período seleccionado.

---

## 14. Mi Web

**Ruta:** `/website`
**Subapartados:** Menú del día, Carta, Editor web

Gestión del sitio web público del restaurante y los contenidos que se muestran a los clientes online.

### Vista principal

Panel de control de la web pública. Muestra el estado general del sitio: si está publicado, la URL pública, el número de menús activos y elementos de la carta.

### /website/menu — Menú del día

Gestión de los menús del día. Permite crear y publicar el menú diario que verán los clientes en la web. Cada menú incluye:

- **Fecha** del menú
- **Tipo** (entre semana o fin de semana, con precios diferentes: €16,50 entre semana / €22 fin de semana)
- **Primeros platos** (lista)
- **Segundos platos** (lista)
- **Postres** (lista)
- **Incluye** (bebida, pan, café...)
- **Notas** adicionales
- **Estado** (borrador o publicado)

Permite editar menús existentes, publicarlos o despublicarlos con un solo clic.

### /website/carta — Carta del restaurante

Editor de la carta completa del restaurante organizada por categorías (entrantes, principales, postres, bebidas...). Permite:

- Crear y eliminar categorías
- Añadir platos a cada categoría con nombre, descripción y precio
- Editar platos existentes in-line
- Activar o desactivar platos sin eliminarlos (para temporadas o disponibilidad)

### /website/editor — Editor web

Editor visual para personalizar el aspecto y contenido de la página web pública del restaurante: textos de bienvenida, descripción del local, horarios, dirección, fotos y configuración general. Incluye plantillas prediseñadas que se pueden aplicar con un clic.

---

## 15. IA Copilot

**Ruta:** `/ai`

Asistente de inteligencia artificial conversacional integrado en la plataforma. Funciona como un consultor de negocio disponible 24/7 con conocimiento total de los datos del restaurante.

### Interfaz de chat

Interfaz tipo chat donde el usuario puede hacer preguntas en lenguaje natural sobre cualquier aspecto del negocio. El asistente tiene acceso al contexto completo del restaurante y puede responder sobre:

- Análisis de ventas y tendencias
- Estado del inventario y alertas de stock
- Rentabilidad de platos y recetas
- Comportamiento de clientes
- Situación financiera
- Métricas operativas

### Ejemplos de uso

- *"¿Cuáles son los platos más rentables este mes?"*
- *"¿Qué productos están a punto de agotarse?"*
- *"¿Cuántas reservas tenemos este fin de semana?"*
- *"¿Qué proveedor tiene mejor relación calidad-precio para las carnes?"*

---

## 16. Predicciones

**Ruta:** `/ai/forecasting`

Módulo de predicción de demanda basado en inteligencia artificial. Analiza el histórico de datos del restaurante para proyectar la demanda futura.

### Qué predice

- **Número de comensales esperados** por día en las próximas semanas
- **Ingresos proyectados** por período
- **Ocupación esperada** por servicio
- **Demanda por plato** (qué platos se pedirán más)

### Cómo usarlo

Las predicciones permiten planificar con antelación:
- Compras de materia prima ajustadas a la demanda real esperada
- Dimensionamiento del equipo (turnos de personal)
- Preparación de mise en place más precisa
- Gestión de reservas y capacidad

Cada predicción incluye un indicador de **nivel de confianza** para que el usuario sepa con qué fiabilidad se está haciendo la proyección.

---

## 17. Pricing Dinámico

**Ruta:** `/ai/pricing`

Herramienta de recomendación de precios basada en datos. Analiza el rendimiento actual de la carta y sugiere ajustes de precio para maximizar el margen y los ingresos.

### Lógica de recomendaciones

El sistema tiene en cuenta:
- **Elasticidad de demanda** de cada plato (cómo cambia la demanda si sube el precio)
- **Coste actual** de cada plato (ingredientes)
- **Margen actual** vs. margen objetivo
- **Popularidad** del plato
- **Precios de la competencia** (benchmarking)

### Resultado

Para cada plato del menú se muestra:
- Precio actual
- Precio recomendado
- Impacto estimado en margen e ingresos si se aplica el cambio

---

## 18. APPCC

**Ruta:** `/haccp`
**Subapartados:** Control de temperaturas

Sistema de control de seguridad alimentaria basado en el protocolo APPCC (Análisis de Peligros y Puntos de Control Crítico), también conocido como HACCP en su denominación anglosajona. Es el sistema obligatorio de autocontrol sanitario para establecimientos de restauración.

### Vista principal — Panel de control APPCC

Resumen del estado de todos los controles activos:

- **Tipos de control** activos (temperatura de cámara, temperatura de cocción, pH, humedad relativa, etc.)
- **Frecuencia** de cada control (diaria, semanal, por servicio)
- **Estado** de cumplimiento: si los controles del día se han realizado o no
- **Alertas** de valores fuera de rango

### /haccp/temperatures — Control de temperaturas

Registro detallado de todas las mediciones de temperatura. Para cada registro:

- Zona o equipo medido (cámara frigorífica, congelador, línea caliente, etc.)
- Temperatura medida (ºC)
- Temperatura mínima y máxima permitida
- Resultado (correcto / fuera de rango)
- Responsable de la medición
- Fecha y hora

Permite ver el histórico completo de mediciones y detectar equipos con problemas de temperatura recurrentes.

---

## 19. Eventos

**Ruta:** `/events`

Gestión de eventos privados y especiales celebrados en el restaurante: cenas privadas, eventos corporativos, bodas, celebraciones familiares, etc.

### Vista principal — Listado de eventos

Tabla con todos los eventos. Columnas:

- **Nombre** del evento
- **Tipo** (cena privada / corporativo / boda / celebración / otro)
- **Fecha**
- **Número de invitados**
- **Estado** (cotización, confirmado, completado, cancelado)

El botón **Nuevo registro** permite crear un evento con:

| Campo | Tipo |
|---|---|
| Nombre del evento | Texto |
| Tipo | Selector (private_dinner / corporate / wedding / celebration / other) |
| Fecha | Fecha |
| Hora de inicio | Hora |
| Hora de fin | Hora |
| Nº de invitados | Número |
| Nombre de contacto | Texto |
| Teléfono de contacto | Texto |
| Email de contacto | Email |
| Presupuesto (€) | Número |
| Notas de menú | Texto |
| Observaciones | Texto |

### Gestión completa del evento

Cada evento tiene asociados:
- Menú personalizado con los platos acordados
- Presupuesto y precio final
- Histórico de comunicaciones con el cliente
- Factura vinculada al evento

---

## 20. Mantenimiento

**Ruta:** `/maintenance`

Gestión del parque de equipos e instalaciones del restaurante: cocina industrial, maquinaria de frío, equipos de sala, etc.

### Vista principal — Inventario de equipos

Tabla con todos los equipos del restaurante. Columnas:

- **Nombre** del equipo
- **Categoría** (cocina, frío, sala, bar, limpieza...)
- **Estado** (operativo, necesita mantenimiento, averiado)
- **Ubicación** en el local

El botón **Nuevo registro** permite registrar un equipo con:

| Campo | Tipo |
|---|---|
| Nombre del equipo | Texto |
| Categoría | Texto |
| Modelo | Texto |
| Número de serie | Texto |
| Ubicación | Texto |
| Fecha de compra | Fecha |
| Garantía hasta | Fecha |
| Notas | Texto |

### Historial de mantenimiento

Cada equipo tiene un historial detallado con:
- Fecha de cada intervención
- Tipo de mantenimiento (preventivo, correctivo, revisión)
- Descripción del trabajo realizado
- Técnico o empresa responsable
- Coste de la intervención
- Próxima revisión programada

Permite anticipar averías, controlar costes de mantenimiento y tener toda la documentación de los equipos en un solo lugar.

---

## 21. Analytics

**Ruta:** `/analytics`

Módulo de análisis de datos históricos del restaurante. Es la fuente de datos para decisiones estratégicas a medio y largo plazo.

### Qué muestra

- **Gráfico de línea** con la evolución de ventas diarias en el período seleccionado
- **Gráfico de barras** con los covers diarios en el mismo período
- **Métricas de resumen**: ventas totales del período, media diaria, mejor día, peor día

Todos los gráficos responden al filtro de fechas del topbar (Últimos 7 días / Últimos 14 días / Este mes / Últimos 30 días).

### Datos disponibles por día

Cada jornada registra:
- Ingresos totales (€)
- Número de covers
- Ticket medio
- Tasa de ocupación
- Coste de materia prima del día
- Coste de personal del día
- Número de reservas (confirmadas / no-show / canceladas)
- Valoración media de reseñas del día

---

## 22. Configuración

**Ruta:** `/settings`
**Subapartados:** Usuarios, Roles, Integraciones, Audit log

Gestión del sistema, usuarios y configuración global de la plataforma.

### /settings/users — Usuarios

Gestión de las cuentas de usuario con acceso a HospOS. Muestra todos los usuarios del negocio con su nombre, email y rol asignado. Permite crear nuevos usuarios, modificar sus datos y desactivar cuentas.

Los usuarios demo disponibles son:

| Usuario | Email | Rol |
|---|---|---|
| Carmen Rodriguez | admin@hospos.demo | Admin |
| Miguel Torres | chef@hospos.demo | Chef |
| Ana Garcia | sala@hospos.demo | Jefa de Sala |

### /settings/roles — Roles y permisos

Gestión de los roles de acceso y sus permisos. Cada rol define qué módulos puede ver y qué acciones puede realizar cada tipo de usuario.

Roles predefinidos:

| Rol | Acceso |
|---|---|
| **Admin** | Acceso total a todos los módulos |
| **Chef** | Inventario, Recetas, Mermas, Compras |
| **Manager** | Reservas, CRM, Reputación, Analytics |
| **Camarero** | Reservas, Carta digital |

### /settings/integrations — Integraciones

Gestión de las conexiones con servicios externos:
- **Plataformas de reservas** (TheFork, Google Reserve)
- **Plataformas de reseñas** (Google My Business, TripAdvisor)
- **TPV / POS** (sistema de punto de venta)
- **Pasarelas de pago**
- **Servicios de email marketing**
- **Contabilidad** (conexión con software de gestión contable)

### /settings/audit — Audit log

Registro inmutable de todas las acciones realizadas en el sistema. Para cada acción se registra:

- **Quién** realizó la acción (usuario)
- **Qué** acción realizó (crear, modificar, eliminar)
- **Sobre qué** registro (módulo + ID)
- **Cuándo** (fecha y hora exacta)
- **Desde dónde** (IP / dispositivo)

Permite auditar cualquier cambio en el sistema para cumplimiento normativo, detección de errores y trazabilidad completa de operaciones.

---

## Filtro global de fechas

El topbar incluye un selector de rango de fechas que afecta a todos los gráficos y análisis de la aplicación:

| Opción | Período |
|---|---|
| **Últimos 7 días** | Los 7 días naturales anteriores (incluido hoy) |
| **Últimos 14 días** | Las dos últimas semanas |
| **Este mes** | Desde el día 1 del mes en curso hasta hoy |
| **Últimos 30 días** | Los 30 días naturales anteriores (incluido hoy) |

Las fechas se calculan dinámicamente en cada sesión, siempre relativas a la fecha actual.

---

## Arquitectura de datos

La aplicación trabaja con los siguientes volúmenes de datos de prueba:

| Entidad | Registros |
|---|---|
| Productos en inventario | ~67 |
| Proveedores | 15 |
| Pedidos de compra | 25+ |
| Recetas | 35+ (28 platos + 7 subrecetas) |
| Empleados | 18 |
| Reservas | 220+ (90 días) |
| Clientes | 150+ |
| Facturas emitidas | 50+ |
| Facturas recibidas | 40+ |
| Reseñas | 100+ |
| Días de analytics | 90 días |
| Eventos | 50+ |
| Equipos en mantenimiento | 60+ |
