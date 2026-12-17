# Refinamiento cromático y edición descargable

## P1 — Paleta funcional y modo oscuro
- Blanco como fondo predeterminado. Acentos azul (Aprender), verde petróleo (Evaluar), violeta (Aplicar), ocre (Investigar).
- Cinco colores de pilar, sin significar estados de cumplimiento. Fondo suave y acento en títulos, etiquetas y navegación; no pintar todo.
- Tema oscuro opcional, persistente, con tokens para superficies, texto, tablas, fichas y controles. Figuras existentes conservan superficie clara.
- Pruebas de cambio de tema, persistencia y capturas. No tocar datos ni textos.

## P2 — PDF consolidado
- Generar en la compilación desde las 18 páginas y las 18 fichas existentes (los contenidos nuevos están en Astro/TypeScript, no todos en Markdown).
- Documento A4, portada, índice navegable, jerarquía de capítulos, párrafos justificados, numeración, tablas y figuras. Expandir fichas desplegables; quitar controles de navegación y paneles interactivos.
- Incorporar las figuras principales y referencias; mantener un solo origen de contenido.
- Publicar un PDF descargable en la vista previa, comprobar generación y texto, revisar paginación/figuras antes de aprobar el diseño final.

## Implementación
P1 implementada: acentos semánticos, modo oscuro persistente y prueba de navegador. P2 implementada: scripts/vertical-pdf.mjs construye la edición A4 a partir de las páginas generadas; incluye portada, índice con enlaces, texto justificado, figuras y fichas expandidas, numeración y comprobación de estructura/texto cuando está disponible pdftotext. El PDF se genera en CI antes de validar enlaces. Pendiente confirmar el pipeline y revisar visualmente la paginación real. No se ha modificado el contenido de origen.
