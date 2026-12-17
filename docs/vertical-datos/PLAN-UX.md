# Refinamiento UX de la Vertical de Datos

Base aprobada: a1b616f994e0d61381b0e99cccb8c7d68ec3a198. Alcance exclusivamente visual, navegación e interacción. No reescribir textos, fuentes, ejemplos, mediciones ni diagramas. Mantener las 37 rutas, Astro estático y vista previa aislada.

| Etapa | Implementación | Aceptación |
|---|---|---|
| UX-01 Continuidad | Sidebar ocultable con preferencia persistente; navegación móvil superpuesta; catálogo con selección de pilar, búsqueda persistente y panel de ficha, anterior/siguiente, selector y enlace a página completa. | Cerrar conserva posición, filtro y búsqueda; retroceso cierra panel; enlaces directos y navegación sin JS siguen disponibles. |
| UX-02 Sistema visual | Tokens comunes, tipografía de sistema, superficies neutras, bordes suaves, ritmo editorial, listas en lugar de contenedores redundantes, controles y foco consistentes. | No se modifica contenido; legibilidad móvil y escritorio, jerarquía clara, sin animaciones excesivas. |
| UX-03 Lectura | Buscador global de temas y mediciones, índice interno generado desde encabezados, sección activa, figuras ampliables, filtros de pilar. | Consultar desde cualquier página; saltar dentro de capítulo; cerrar figura devuelve foco. No convertir todo en ventanas emergentes. |
| UX-04 Fluidez | Transiciones nativas entre documentos cuando se soportan, breves microinteracciones, persistencia de desplegables y campos, respeto a movimiento reducido. | Sin dependencias de runtime nuevas; fallback a navegación normal. |
| UX-05 Validación | Tests de estructura, Astro check, build, enlaces, comparación de fuentes de contenido y pruebas de navegador de navegación, catálogo, búsqueda y zoom. | CI verde y revisión manual conjunta antes de fusionar. Registrar limitaciones y resultado real. |

## Decisiones
- Panel de detalle usa la misma página estática: no duplicar ni abreviar contenido. Modal lateral en escritorio y pantalla amplia en móvil; selector y anterior/siguiente para consultar otras fichas sin volver a la lista.
- Guardar estado local en sessionStorage; preferencia del sidebar en localStorage. Sin datos personales ni nuevas dependencias de producción.
- Transiciones de documento como mejora progresiva; navegadores sin soporte conservan funcionalidad.
- Buscador global indexa títulos, descripciones, identificadores y pilares, no todo el corpus.
- Índice de lectura para capítulos; evitar navegación redundante dentro de fichas superpuestas.
- Mantener la publicación bajo /preview/ y no fusionar sin aprobación.

## Registro
El siguiente cambio se realiza sobre la rama feature/data-knowledge-portal. Validaciones pendientes de ejecución.
