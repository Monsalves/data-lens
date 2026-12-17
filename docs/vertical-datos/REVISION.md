# Revisión de la vertical

## Alcance de la entrega
Cuatro áreas, 18 capítulos, 18 fichas E6. Contenido formativo y consultivo, con ejemplos identificados como ilustrativos, diagramas y referencias. Se mantiene el portal histórico. No se modifica el prototipo.

## Comprobaciones
- npm test: estructura, identificadores y detalle de mediciones.
- npm run check: tipos y Astro.
- npm run build: compilación, integración de rutas históricas y validación de las páginas de la vertical.
- node scripts/validate-vertical.mjs --preview: comprueba el artefacto combinado final de Pages, incluyendo recursos y enlaces internos.
- Revisión documental: estados E6 frente al código, distinción entre medición y conformidad, cinco ámbitos y siete principios de soberanía según AWS; comparación funcional, no benchmark.

## Pendientes de revisión conjunta
- Diseño definitivo: colores, tipografía, navegación, densidad, tarjetas, tablas y diagramas; móvil y escritorio.
- Probar manualmente filtros, buscadores y desplegables en navegador.
- Revisar precisión de casos y totalidad de enlaces externos; las comprobaciones automáticas no son una auditoría externa.
- Aprobación previa a fusionar el portal con main. La vista previa se mantiene separada.

No declarar exitoso el pipeline hasta comprobar su resultado.
