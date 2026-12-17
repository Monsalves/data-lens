# Avance inicial

- F1: índice, fuente del catálogo y conservación de rutas históricas.
- F2: portada, sidebar, búsqueda de temas, fichas y navegación; revisión visual pendiente.
- F3–F6: 18 temas y 18 fichas iniciales. Fuentes por tema, preguntas tipo, tablas, ejemplos y diagramas. El despliegue reutiliza el SVG/drawio v1.4 del workspace (P04), la derivación y TiDB reutilizan SVG del propio portal.
- F7: pruebas de estructura incorporadas; ejecución y revisión de enlaces/visual pendientes.

Pendientes editoriales: profundizar las fichas de motores y controles; cotejar reglas de estados y referencias precisas con la matriz definitiva; revisión del diagrama de despliegue con la implementación efectiva; ampliar diagramas si aportan comprensión. No se han publicado cambios en main.

## Iteración F3 — Aprender

Seis capítulos ampliados: fundamentos con ejemplos y ciclo de vida; siete fichas desplegables por modelo, motores y AWS; mecanismos internos y cargas; patrones de arquitectura; mapa de capacidades AWS con iconos oficiales; riesgos de datos para IA. Cinco SVG conceptuales nuevos. Referencias contrastadas con AWS Decision Guides, DMS, Bedrock/S3 Vectors y documentación de motores. Las fichas no son un catálogo exhaustivo de versiones o disponibilidad. Pendiente revisión visual y editorial, CI y fases F4–F6.

## Iteración F4 — Evaluar

Se ampliaron gobernanza, soberanía y assessment: dimensiones, roles, seis aspectos de calidad, cinco ámbitos y siete principios del Digital Sovereignty Lens (edición consultada 15-09-2026), mecanismos de AWS, inferencia regional/geográfica/global y ejemplo hipotético RAG; nueve categorías consultivas con 27 preguntas tipo, evidencias e interpretación. Tres figuras conceptuales adicionales. Las categorías son una propuesta editorial y no una rúbrica certificada; las restricciones legales se deben confirmar con el cliente. CI y revisión visual pendientes. Próxima fase F5: Aplicar.

## Iteración F5 — Aplicar

Se ampliaron los seis capítulos y las 18 fichas. Contraste con catálogo base, actualización 1.1, trazabilidad, e6_catalog.py, e6_model.py, e6_documents.py, e6_quality.py, model.ts y sovereigntyModel.ts. Se corrige la explicación histórica de estados: E6 informa disponibilidad de evidencia, no conformidad binaria. Las fichas contienen alcance, método, indicadores, buena práctica, ejemplo hipotético, acción y fuentes. Los criterios completos y excepciones siguen en el código y catálogo; no se atribuyen umbrales de negocio universales. Tres figuras SVG adicionales y pruebas de cobertura de fichas. Validación CI/visual pendiente. F6 sigue pendiente.

## Iteración F6 — Investigar

Se desarrollaron los tres capítulos: comparación por propósito de seis herramientas, estudio explicativo de TiDB con figuras originales y vínculo al estudio completo, tres líneas tecnológicas adicionales y biblioteca con glosario buscable. AWS Transform, Well-Architected, DataZone, Security Hub CSPM y TiDB se contrastaron con documentación oficial. La comparación es funcional y documental, no un benchmark. F5 pasó CI y despliegue. F6 pendiente de validación técnica.

## Iteración F7 — Validación y cierre de contenido

Se agrega comprobación del artefacto generado para las 37 páginas (portada, 18 temas, 18 fichas), existencia de recursos internos, anclas, un h1 por página y atributos alt de imágenes, tanto en build normal como en vista previa combinada. Se revisan las referencias del Digital Sovereignty Lens y OpenMetadata; se corrige la URL de registros de KB y terminología residual de estados. F3–F5 pasaron sus pipelines. El resultado de F6/F7 debe verificarse en Actions; la revisión visual con el usuario, la comprobación manual de interacciones y la auditoría exhaustiva de todos los enlaces externos quedan pendientes antes de un merge definitivo. El contenido de las cuatro áreas está desarrollado; futuras ampliaciones no requieren rehacer el portal.

## Refinamiento UX — UX-01 a UX-05

Plan detallado en PLAN-UX.md. Implementados sidebar persistente, menú móvil, panel lateral de mediciones reutilizando páginas existentes, filtro por pilar y búsqueda persistente, enlace directo, navegación anterior/siguiente, buscador global, índice de lectura y ampliación de figuras. Nueva hoja de estilos común, transiciones nativas progresivas y movimiento reducido. Se mantienen los datos y textos fuente. Se añade prueba de navegador en Chrome con capturas de escritorio y móvil, además de pruebas de compilación y enlaces existentes. Pendiente confirmar CI y revisión visual con el usuario; sin merge de contenido a main.
