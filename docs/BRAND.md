# Identidad visual de onGlobal

Fuente: https://www.onglobal.io/ — consultada el 25 de noviembre de 2026.

El widget utiliza el logo PNG original del sitio, conservado sin redibujar ni recolorear:
https://www.onglobal.io/wp-content/uploads/sites/6/2026/10/onglobal-cfondo.png

Paleta observada en las variables CSS del sitio:

| Color | Valor | Aplicación |
|---|---|---|
| Turquesa principal | `#00C4B3` | Botones, progreso, selección y acentos |
| Oscuro principal | `#101820` | Navegación y fondos oscuros |
| Gris azulado | `#233344` | Texto principal |
| Gris | `#76777A` | Referencia de texto secundario |
| Fondo claro | `#F8F8F8` | Área de trabajo |
| Blanco | `#FFFFFF` | Tarjetas y contraste |

Los tonos teal oscuros y fondos suaves son derivados para mantener contraste en etiquetas pequeñas. Los estados de advertencia/error conservan colores semánticos.

Se incluyen Reddit Sans (cuerpo y encabezados) y Raleway (botones y etiquetas), descargadas de los archivos que utiliza el sitio. Ambas tipografías se distribuyen bajo SIL Open Font License; las licencias están en `app/assets/licenses/`.

Todos estos recursos son locales al ZIP. El widget no necesita contactar onglobal.io ni Google Fonts para renderizar. El HTML standalone conserva logo y fuentes embebidos para seguir funcionando como un único archivo.
