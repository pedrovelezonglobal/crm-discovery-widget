(function(root){
'use strict';
const q=(id,title,help,options=null,condition=null)=>({id,title,help,options,condition});
const dims=[
{id:'business',name:'Negocio y objetivos',icon:'◇',desc:'Entiende a quién vende, qué busca cambiar y cómo medirá el éxito.',questions:[
q('model','¿A quién le vende el negocio?','Distingue consumidor final, empresas y una operación mixta.',['B2C · consumidor final','B2B · empresas','B2B + B2C']),
q('offer','¿Qué vende y cuál es su propuesta de valor?','Productos físicos, digitales o servicios; categorías, diferenciadores y razones de compra.'),
q('markets','¿Qué mercados y segmentos atiende?','Países, idiomas, monedas y perfiles de comprador. Separa usuario, comprador y decisor.'),
q('outcome','¿Qué resultado de negocio necesita?','Describe el problema y su costo. En la visión, define un resultado medible y un plazo.'),
q('baseline','¿Qué indicadores describen el negocio?','Ventas, pedidos/mes, ticket promedio, margen y conversión. Anota periodo y fuente; no estimes sin evidencia.') ]},
{id:'channels',name:'Canales y presencia',icon:'▤',desc:'Mapea dónde se descubre, compra y atiende al cliente.',questions:[
q('website','¿Tiene una tienda en línea propia?','Distingue un sitio informativo de un canal que realmente procesa pedidos.',['Sin sitio','Sitio informativo','Tienda en línea']),
q('domain','¿Tiene dominio y acceso a su administración?','Registra quién es titular y quién puede administrar DNS; no captures contraseñas.',['No tiene dominio','Tiene dominio, acceso pendiente','Tiene dominio y acceso']),
q('platform','¿Qué plataforma y canales propios utiliza?','Plataforma actual, redes, WhatsApp, sucursales y participación de cada canal.'),
q('marketplaces','¿Vende en marketplaces?','Identifica si existen ventas en canales externos.',['No vende','Amazon','Mercado Libre','Amazon + Mercado Libre','Otros / varios']),
q('marketplace_ops','¿Cómo coordina sus marketplaces?','Cuentas, catálogo, precios, stock, pedidos y quién resuelve diferencias.',null,{id:'marketplaces',not:['No vende']}),
q('channel_strategy','¿Qué papel debe tener cada canal?','Adquisición, rentabilidad, alcance, experiencia y conflictos entre distribuidores.') ]},
{id:'catalog',name:'Catálogo y producto',icon:'▦',desc:'Comprende la complejidad del producto antes de definir la tienda.',questions:[
q('catalog','¿Cómo está estructurado el catálogo?','Cantidad de SKU, variantes, kits, personalización, unidades y productos relacionados.'),
q('content','¿Qué tan listo está el contenido de producto?','Fotos, fichas, atributos, categorías, traducciones y responsable de calidad.',['Sin catálogo estructurado','Información parcial','Catálogo completo y mantenido']),
q('stockmodel','¿Cómo se produce o abastece lo que vende?','Bajo demanda describe producción o entrega; no significa necesariamente suscripción.',['Inventario disponible','Fabricación bajo demanda','Dropshipping','Productos digitales / servicios','Modelo mixto']),
q('ondemand','¿Qué reglas tiene la venta bajo demanda?','Plazos de fabricación, anticipos, capacidad, personalización y cancelaciones.',null,{id:'stockmodel',in:['Fabricación bajo demanda','Modelo mixto']}),
q('discovery','¿Cómo encuentra y elige un producto el comprador?','Búsqueda, filtros, compatibilidad, comparadores, asesoría y accesibilidad.') ]},
{id:'experience',name:'Compra y cuentas',icon:'◎',desc:'Define la experiencia de compra y el valor real de una cuenta.',questions:[
q('login','¿Se requiere una cuenta para comprar?','Separa el acceso a catálogo, los precios y la autorización para pagar.',['Compra sin cuenta','Cuenta obligatoria','Invitado o cuenta opcional','No hay compra en línea']),
q('account','¿Qué necesita hacer el cliente en su cuenta?','Historial, direcciones, facturas, recompra, devoluciones y preferencias.',null,{id:'login',in:['Cuenta obligatoria','Invitado o cuenta opcional']}),
q('checkout','¿Cómo es el proceso desde carrito hasta confirmación?','Pasos, fricciones móviles, carritos abandonados, errores y notificaciones.'),
q('b2b','¿Cómo compran y se autorizan los pedidos B2B?','Organizaciones, compradores, aprobadores, cotizaciones, órdenes de compra y mínimos.',null,{id:'model',in:['B2B · empresas','B2B + B2C']}),
q('service','¿Cómo recibe soporte el comprador?','Canales, horarios, tiempos de respuesta, responsable y autoservicio.') ]},
{id:'payments',name:'Pagos y recurrencia',icon:'▣',desc:'Separa frecuencia de compra, forma de cobro y condiciones comerciales.',questions:[
q('billing','¿Cómo se cobra la venta?','Una recompra frecuente no implica cargos automáticos.',['Compra única','Cargos recurrentes','Compra única + recurrente','Cotización y pago posterior']),
q('recurrence','¿Cómo funciona la recurrencia?','Periodicidad, consentimiento, renovaciones, pausas, cancelación, cobros fallidos y prorrateo.',null,{id:'billing',in:['Cargos recurrentes','Compra única + recurrente']}),
q('payment_methods','¿Qué métodos de pago y conciliación necesita?','Tarjeta, transferencia, efectivo, moneda, devoluciones, conciliación y proveedor actual.'),
q('credit','¿Qué condiciones de crédito o pago diferido maneja?','Límites, anticipos, plazos, cuentas por cobrar y autorización.',null,{id:'model',in:['B2B · empresas','B2B + B2C']}),
q('invoicing','¿Cómo gestiona facturación, impuestos y reembolsos?','Países y reglas a validar con el responsable contable; datos requeridos y sistema emisor.') ]},
{id:'pricing',name:'Precios y descuentos',icon:'◈',desc:'Haz explícitas las reglas comerciales y sus excepciones.',questions:[
q('pricing','¿Cómo define precios y descuentos?','Identifica segmentación, no solamente cupones públicos.',['Precio único','Promociones y cupones','Precios por cliente / segmento','Precios por volumen','Esquema mixto']),
q('personal_prices','¿Qué reglas tienen los precios personalizados?','Listas por empresa, contratos, volumen, vigencia, acumulación y aprobación.',null,{id:'pricing',in:['Precios por cliente / segmento','Precios por volumen','Esquema mixto']}),
q('promotions','¿Cómo administra promociones y rentabilidad?','Cupones, bundles, envío gratis, exclusiones, margen mínimo y responsable.'),
q('loyalty','¿Qué mecanismos de retención o lealtad utiliza?','Puntos, membresías, recompra, recomendaciones y medición de rentabilidad.') ]},
{id:'inventory',name:'Inventario y operación',icon:'▥',desc:'Ubica la fuente confiable del stock y cómo se ejecuta un pedido.',questions:[
q('inventory','¿Dónde controla el inventario?','Señala el sistema que manda cuando dos canales muestran cantidades diferentes.',['Sin control formal','Hojas de cálculo','En la plataforma ecommerce','ERP / WMS','Varios sistemas sin sincronizar','No aplica']),
q('warehouses','¿Cómo distribuye y reserva el stock?','Almacenes, sucursales, stock de seguridad, lotes, caducidad y reservas.',null,{id:'inventory',not:['No aplica']}),
q('sync','¿Cómo sincroniza existencias entre canales?','Frecuencia, sobreventa, devoluciones al stock y responsable de discrepancias.',null,{id:'inventory',not:['No aplica']}),
q('orders','¿Cómo se procesa un pedido internamente?','Captura, validación, picking, packing, excepciones, responsables y tiempos.'),
q('purchasing','¿Cómo planea compras, reposición y demanda?','Proveedores, lead time, alertas, estacionalidad y capacidad de producción.') ]},
{id:'logistics',name:'Logística y posventa',icon:'▱',desc:'Aterriza promesas de entrega, costos y manejo de excepciones.',questions:[
q('fulfillment','¿Cómo entrega productos o servicios?','Puede combinar varios esquemas según región y producto.',['Envío propio','Paqueterías / agregador','Fulfillment de marketplace','Recogida en tienda','Entrega digital / servicio','Esquema mixto']),
q('shipping','¿Qué reglas definen envío y entrega?','Cobertura, tarifas, peso, costo real, promesa, tracking y entregas fallidas.',null,{id:'fulfillment',not:['Entrega digital / servicio']}),
q('returns','¿Cómo gestiona cambios, devoluciones y garantías?','Elegibilidad, autorización, costo, reembolso y reintegro a inventario.'),
q('aftercare','¿Cómo mide y atiende problemas de posventa?','Tickets, satisfacción, causas de devolución y tiempos de resolución.') ]},
{id:'systems',name:'Sistemas y datos',icon:'⌘',desc:'Identifica herramientas, dueños del dato y dependencias de integración.',questions:[
q('erp','¿Utiliza un ERP?','No supongas que tener ERP significa tener una integración disponible.',['No','Sí','En implementación']),
q('erp_detail','¿Qué ERP usa y qué puede integrarse?','Producto y versión, módulos, responsable, documentación, API disponible y restricciones.',null,{id:'erp',in:['Sí','En implementación']}),
q('crm','¿Dónde gestiona prospectos y clientes?','Herramienta, etapas, propietario del lead, deduplicación y consentimiento.',['Sin CRM','Hojas de cálculo','CRM implementado','CRM en implementación']),
q('integrations','¿Qué sistemas necesitan intercambiar datos?','Objetos, dirección, frecuencia, identificadores, sistema maestro y manejo de errores.'),
q('data','¿Qué datos deben migrarse y con qué calidad?','Productos, clientes, pedidos e históricos; duplicados, limpieza, permisos y responsable.') ]},
{id:'growth',name:'Marketing y medición',icon:'↗',desc:'Conecta adquisición y retención con resultados observables.',questions:[
q('acquisition','¿Cómo consigue clientes y cuánto le cuesta?','SEO, anuncios, redes, referidos, ventas directas; inversión, CAC y fuente del dato.'),
q('analytics','¿Qué puede medir del recorrido de compra?','Eventos, embudo, atribución, consentimiento y quién interpreta los resultados.',['Sin medición','Métricas básicas','Embudo medido','Medición validada y utilizada']),
q('retention','¿Cómo activa la recompra y recupera clientes?','Email, mensajes, segmentación, automatización y frecuencia de recompra.'),
q('experiments','¿Cómo decide y evalúa mejoras?','Hipótesis, responsable, KPI, línea base, objetivo, periodo y criterio de éxito.') ]},
{id:'governance',name:'Equipo y control',icon:'♧',desc:'Valida quién operará la solución y qué restricciones debe respetar.',questions:[
q('team','¿Quién administra cada parte del ecommerce?','Catálogo, precios, pedidos, contenido, soporte, tecnología y capacidad semanal.'),
q('access','¿Cómo controla accesos y continuidad?','Roles, altas/bajas, revisión de accesos, respaldos y recuperación; nunca credenciales.'),
q('privacy','¿Qué requisitos de datos, privacidad y políticas debe validar?','Países, responsables, consentimientos, retención y políticas. Registrar para revisión especializada.'),
q('constraints','¿Qué restricciones y riesgos condicionan el proyecto?','Contratos, proveedores, seguridad, accesibilidad, temporada alta y dependencias.') ]},
{id:'roadmap',name:'Decisión y roadmap',icon:'⚑',desc:'Convierte el interés en un alcance validado y un siguiente paso.',questions:[
q('budget','¿Qué inversión y capacidad operativa contempla?','Rango, moneda, presupuesto aprobado vs. exploratorio, costos recurrentes y responsable.'),
q('timeline','¿Qué fechas y dependencias son reales?','Fecha objetivo, razón de urgencia, hitos, migración y ventanas operativas.'),
q('decision','¿Quién decide y quién valida el proyecto?','Sponsor, usuarios operativos, compras, tecnología y criterio de aprobación.'),
q('mvp','¿Qué debe incluir la primera fase y qué puede esperar?','Separa imprescindible, siguiente fase y fuera de alcance; registra la razón.'),
q('next_step','¿Cuál es el siguiente compromiso concreto?','Acción, responsable, fecha y evidencia esperada antes de preparar una propuesta.') ]}
];
const allQ=dims.flatMap(d=>d.questions.map(q=>({...q,dim:d.id,dimension:d.name})));

const catalog={dims,allQ,version:'2026-11-25'};
if(typeof module==='object'&&module.exports)module.exports=catalog;else root.DiscoveryCatalog=catalog;
})(globalThis);
