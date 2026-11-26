# OnGlobal Commerce Discovery

Widget de Zoho CRM para diagnosticar ecommerce. Cada lead guarda **un documento JSON versionado en `Leads.Discovery_JSON`**. El campo de CRM es la fuente persistente; el navegador conserva únicamente el borrador de la sesión en memoria.

Incluye las 57 preguntas y 12 dimensiones del prototipo, modo junta y resumen consultivo. No requiere backend propio ni una base de datos adicional.

## Versión temporal en GitHub Pages (guardado en el navegador)

Mientras se instala el widget en CRM, la app se publica en GitHub Pages desde `app/index.html`: <https://pedrovelezonglobal.github.io/crm-discovery-widget/>. En ese modo los diagnósticos se guardan **solo en el `localStorage` de ese navegador** (clave `onglobal.discovery.v1`). No hay servidor ni CRM: otro equipo, otro navegador, una ventana privada o borrar los datos del sitio no los ve o los pierde. Es un puente hasta integrar un almacenamiento formal.

- **+ Nuevo diagnóstico**: captura empresa, contacto, sector, consultor y contexto. El sector es un dropdown con la clasificación de [onglobal.io/casos](https://www.onglobal.io/casos/) (Agro, Alimentos y Bebidas, Autopartes, Farma & Salud, Industria, Marketplace, Mayoristas & Distribuidores, Mobiliario, Organizaciones & Gobiernos, Retail, SaaS) más “Otro…” con texto libre. Se edita en `app/index.html`. Cada cambio se guarda en el navegador a los 0.3 s (“✓ Guardado en este navegador”).
- **Copiar JSON / Descargar JSON**: exporta el diagnóstico abierto.
- **Exportar todos**: descarga un paquete (`onglobal.discovery-export-bundle`) con todos los diagnósticos del navegador. Úsalo como respaldo.
- **Importar JSON**: pega o elige un export individual, un paquete o el contenido de un `Discovery_JSON`. Si el diagnóstico ya existe (mismo `record.id`), se reemplaza.
- **Eliminar**: borra el diagnóstico abierto de este navegador, previa confirmación.

Si el navegador bloquea `localStorage` o los datos guardados no se pueden leer, la página trabaja solo en memoria, avisa y **no sobrescribe** lo que había.

El JSON exportado está pensado para que una IA lo lea después:

```json
{
  "format": "onglobal.discovery-export",
  "exportVersion": 1,
  "lead": { "company": "…", "contact": "…", "email": "…", "sector": "…", "website": "…" },
  "document": { "…": "documento Discovery_JSON con el contrato de abajo" },
  "readable": [{ "id": "model", "dimension": "Negocio y objetivos", "question": "¿A quién le vende el negocio?", "current": "B2C · consumidor final", "desired": "B2B + B2C", "priority": "must_have", "evidence": "client_statement", "notes": "" }]
}
```

`document` se puede guardar tal cual en `Leads.Discovery_JSON` cuando el widget esté en CRM. El workflow `.github/workflows/pages.yml` publica en cada push a `main` solo los archivos del modo Pages (no el widget de Zoho, la demo ni el standalone). Vista local: `npm run preview` y abre `http://127.0.0.1:8766/app/index.html`.

## Ubicación y entregables

Repositorio local: `~/Code/OnGlobal/crm-discovery-widget`. Dentro de `~/Code/OnGlobal/`, git y `gh` usan la identidad de OnGlobal (`~/Code/OnGlobal/.gitconfig` y `.envrc`).

- `app/index.html`: versión de GitHub Pages con guardado en localStorage (`js/local.js`, `js/local-ui.js`).
- `app/widget.html`: entrada de producción para Zoho CRM.
- `dist/onglobal-discovery-widget.zip`: paquete validado y generado con el CLI oficial de Zoho.
- `app/demo.html`: demostración con dos leads ficticios y SDK simulado; no conecta con CRM y reinicia al recargar.
- `standalone/index.html`: HTML original independiente, con almacenamiento local.
- `schema/discovery.schema.json`: contrato JSON Schema 2020-12 del campo.
- `schema/questionnaire.json`: catálogo de preguntas, dimensiones, condiciones y códigos de opciones.
- `examples/lead-discovery.json`: documento de ejemplo completo.
- `examples/update-lead-payload.json`: cuerpo de una actualización REST de ejemplo.

## Instalación en Zoho CRM

1. En **Configuración → Personalización → Módulos y campos → Leads**, crea un campo de **texto multilínea grande, texto plano**. Etiqueta sugerida: `Discovery JSON`. Confirma que su **nombre API** sea exactamente `Discovery_JSON`.
2. Concede lectura y edición del campo a los perfiles que usarán el widget. El widget valida el nombre, tipo y disponibilidad. No modifica el esquema de tu organización automáticamente.
3. Revisa `app/js/config.js`. Por defecto utiliza la sesión del usuario mediante el SDK de widgets, sin tokens en el frontend. La carga utiliza COQL; el perfil debe tener acceso a la API y los leads que corresponda consultar.
4. En **Configuración → Developer Hub → Widgets**, crea un widget con alojamiento interno de Zoho. Sube `dist/onglobal-discovery-widget.zip` y establece **Index URL `/app/widget.html`**.
5. Para buscar en toda la cartera, asócialo como **Web Tab**. Para abrir directamente un registro, crea/asocia la misma aplicación como **Custom Button** o **Related List** en Leads. Cada tipo puede requerir su propia definición de widget en Zoho.
6. Prueba primero con un lead de prueba: abrir → editar → esperar “Guardado en CRM” → cerrar/reabrir → comprobar `Discovery_JSON`. Repite con el perfil real de un consultor.

No se ha instalado el widget ni creado el campo en una organización real desde este proyecto. Las pruebas de integración utilizan un SDK simulado; hace falta la comprobación final dentro de tu CRM.

Documentación oficial: [crear un widget](https://www.zoho.com/crm/developer/docs/widgets/create-widget.html), [instalar y asociar widgets](https://www.zoho.com/crm/developer/docs/widgets/usage.html), [metadatos del campo](https://www.zoho.com/crm/developer/docs/api/v8/field-meta.html).

## Flujo de datos

```text
SDK de widgets / sesión de Zoho
  → COQL: listar leads por páginas de hasta 200, con cursor por ID
  → getRecord: leer el lead seleccionado y su Discovery_JSON más reciente
  → validar JSON, versión, opciones y vinculación con el ID del lead
  → poblar formulario y editar un borrador en memoria
  → pausa de 1.8 segundos o botón Guardar en CRM
  → generar respuestas normalizadas + resumen + revisión
  → releer el campo y comprobar que no cambió desde la carga
  → actualizar solo { id, Discovery_JSON }
  → releer y verificar el valor persistido
```

La paginación usa `id > último_id`, orden ascendente y IDs de texto; no convierte IDs largos a `Number`. La carga recorre todas las páginas disponibles para el usuario y muestra el progreso. Si una página falla, informa **lista incompleta**; no la presenta como una carga total. No realiza escrituras al listar o abrir leads.

Se consulta el JSON al abrir el lead incluso si se recibió durante el listado, para evitar usar un documento desactualizado. Las ediciones de empresa, contacto y email se realizan en CRM; en el widget esos campos son de lectura. Etapa de discovery, consultor, junta y contexto pertenecen al JSON. No se crean ni eliminan leads desde el widget.

## Contrato del documento

| Propiedad | Uso |
|---|---|
| `schema`, `schemaVersion` | Identidad y versión del contrato. |
| `questionnaireVersion` | Versión del catálogo que interpreta las respuestas. |
| `record.module`, `record.id` | Vinculación con el lead. El ID siempre es texto. |
| `revision` | Contador por documento; aumenta al guardar. No sustituye un control de concurrencia. |
| `updatedAt`, `updatedBy` | Fecha ISO y usuario que guardó. |
| `discovery` | Etapa, consultor, fecha de junta y contexto. |
| `answers` | Mapa por ID estable de pregunta. Solo se almacenan temas tocados; ausencia significa no respondido. |
| `summary` | Progreso, cambios, prioridades, pendientes e hipótesis derivadas. Se recalcula al guardar. |

Una respuesta tiene esta forma:

```json
{
  "dimension": "business",
  "current": { "status": "known", "value": "b2c" },
  "desired": { "status": "known", "value": "b2b_b2c" },
  "priority": "must_have",
  "evidence": {
    "status": "client_statement",
    "notes": "Actual y visión confirmados con la responsable comercial."
  },
  "updatedAt": "2026-11-25T18:00:00.000Z"
}
```

- `status`: `known`, `unknown`, `not_applicable`, `unanswered`. En los últimos tres, `value` es `null`. “No” es un valor conocido, no un dato faltante.
- `priority`: `unprioritized`, `explore`, `later`, `must_have`.
- `evidence.status`: `unverified`, `research`, `client_statement`, `verified`. La fuente se registra por tema; las notas distinguen el origen de cada estado cuando difieren.
- Las opciones usan códigos estables; los textos españoles están en el catálogo. Las respuestas abiertas conservan su texto.
- Las respuestas de ramas inactivas se conservan en `answers`, pero no contribuyen al resumen de temas aplicables.
- Las oportunidades contienen IDs de pregunta como evidencia de la regla que las activó. Son hipótesis locales, no recomendaciones generadas por IA.

`JSON.parse(lead.Discovery_JSON)` devuelve el documento. Para escribir mediante REST, el valor del campo es **`JSON.stringify(documento)`**, no el objeto anidado directamente. El ejemplo REST contiene el documento ya serializado dentro del campo. Si otra aplicación modifica respuestas, debe validar el contrato e incrementar la revisión; el resumen derivado debe recalcularse. No edites el texto manualmente en CRM salvo para reparar con un respaldo validado.

## Límite del campo y recuperación

El campo multilínea grande de Zoho admite hasta **32,000 caracteres**. El widget cuenta el JSON compacto completo, incluidos metadatos y escapes; usa un límite conservador en unidades UTF-16 y también respeta una longitud menor reportada por el campo. Rechaza un documento excesivo y conserva el borrador sin truncarlo. Con texto libre extenso, un campo único no es almacenamiento ilimitado.

Un campo vacío (`null` o cadena vacía) inicia un diagnóstico. Un campo ausente, JSON malformado, una versión incompatible, una pregunta desconocida o un ID de otro lead **no se convierten en un diagnóstico vacío**. Se bloquea la edición y se permite exportar el original cuando se recibió.

Los cambios se agrupan y se guardan secuencialmente. Si escribes mientras hay una petición en curso, esa edición se guarda en la siguiente revisión. Al cambiar de lead, primero se intenta guardar; si falla, se conserva el lead actual y el borrador. Después de un error no hay reintentos automáticos indefinidos: corrige el problema y pulsa Guardar, o descarga el borrador desde el aviso de error y recarga.

No se persisten leads ni credenciales en `localStorage`. Un cierre abrupto puede perder un borrador aún no confirmado; espera el indicador de guardado. El navegador intenta avisar de cambios pendientes, aunque un CRM puede desmontar un iframe sin mostrar ese aviso.

## Edición simultánea

El modo SDK predeterminado hace **relectura previa y verificación posterior**. Detecta cambios ya presentes, pero no ofrece una escritura atómica: dos usuarios podrían leer la misma versión y escribir dentro del intervalo entre comprobación y actualización. El contador `revision` no elimina esa carrera.

Para varios consultores editando el mismo lead simultáneamente, utiliza la opción de **Zoho Connection** ya implementada:

1. Crea una Connection OAuth de Zoho CRM con nombre de enlace propio y permiso de actualización de Leads. Prefiere autorización por usuario para conservar los permisos individuales.
2. Establece `connectionName` en `app/js/config.js` y `apiDomain` correspondiente al centro de datos de tu organización.
3. Reempaqueta e instala. Las lecturas siguen usando el SDK; el guardado usa REST v8 a través de `ZOHO.CRM.CONNECTION.invoke` con `If-Unmodified-Since` obtenido de la relectura.
4. Ante HTTP 412 / `ALREADY_MODIFIED`, el borrador se conserva y se pide reconciliarlo con CRM. No existe un botón para sobrescribir a ciegas.

Esta ruta se prueba con respuestas simuladas de Connection. Verifica la autorización, forma de respuesta y rechazo 412 en tu organización antes de usarla con datos reales. La Connection no debe ampliar los permisos del consultor mediante una cuenta administradora compartida.

Referencias: [SDK de Connection](https://help.zwidgets.com/help/v1.2/ZOHO.CRM.CONNECTION.html), [actualización condicional REST v8](https://www.zoho.com/crm/developer/docs/api/v8/update-records.html).

## Automatizaciones y reporting

El widget envía `Trigger: []` (SDK) o `trigger: []` (REST). No solicita ejecutar workflows de forma implícita. El comportamiento de validaciones, cadencias u otras automatizaciones propias de tu organización debe verificarse en la prueba de instalación.

El JSON funciona como documento del diagnóstico; los campos nativos de Leads siguen siendo la fuente de empresa/contacto. Para dashboards o filtros nativos de CRM, convendrá materializar después unos pocos campos resumen (avance, modelo B2B/B2C, prioridad) sin duplicar todo el cuestionario. Esa sincronización adicional no está activada.

## Desarrollo y validación

Node 18+ para pruebas; Python 3 y el CLI oficial `zet` para empaquetar. No hay dependencias de aplicación ni framework.

```sh
npm test
npm run schema
npm run preview
```

Abre `http://127.0.0.1:8766/app/demo.html` para probar los flujos sin CRM. `app/widget.html` necesita el iframe real de Zoho; fuera de él muestra instrucciones y no carga credenciales ni datos ficticios.

```sh
npm run validate:zoho
npm run pack
```

El empaquetador ejecuta `zet validate` y `zet pack` en un directorio temporal. El ZIP contiene solo activos de producción y el manifiesto; excluye la demo, sus leads, pruebas y el HTML standalone.

Las pruebas cubren normalización y reconstrucción del JSON, ramas condicionales, límite de campo, errores, permisos, paginación de más de 2,000 leads, aislamiento de registros, conflicto, Connection condicional y cambios durante un guardado.

## Marca y conexión MCP

La interfaz usa el logo oficial, turquesa `#00C4B3`, oscuro `#101820`, gris azulado `#233344`, Reddit Sans y Raleway del sitio de OnGlobal. Los recursos y licencias están incluidos localmente; consulta `docs/BRAND.md`.

La conexión MCP de Codex es independiente de la autenticación del widget. El servidor se registra en la configuración personal de Codex, nunca en este repositorio. Su URL y credenciales no deben incluirse en `config.js`, ejemplos, commits ni ZIP. La autorización de MCP no sustituye instalar el widget ni asignar permisos en CRM.
