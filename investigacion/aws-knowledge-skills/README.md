# Skills de AWS Knowledge para las mediciones de Data Lens

**Investigación exploratoria · 11 de diciembre de 2026 · Alcance documental**

**Recomendación.** Conservar las 18 guías de medición. Seis skills permiten acortar la investigación sobre configuración, errores y controles de AWS. Ninguna de las revisadas sustituye una guía completa con su alcance, evidencia y criterio de interpretación. La sustitución viable es parcial y se limita a preguntas técnicas repetidas.

| Consultas | Apariciones | Nombres únicos | Repeticiones eliminadas | Fichas leídas | Referencias leídas |
|---:|---:|---:|---:|---:|---:|
| 25 | 250 | 85 | 165 | 26 | 43 |

[Selección por medición](#selección-por-medición) · [Fichas](#inventario-analizado) · [Consultas](#consultas-y-resultados) · [Descarte](#resultados-descartados-en-el-cribado) · [Esquemas completos](esquemas.json) · [Registro de recuperación](registro.json)

## Propuesta de selección

1. **Primera prioridad, controles delimitados.** Extraer las preguntas de auditoría de `securing-s3-buckets`, las comprobaciones de confianza y alcance de `aws-iam` y la separación entre configuración y hallazgos de `aws-security`. Es posible sustituir parte de la búsqueda inicial de SEG-03, SEG-04, SEG-08 y CUM-01. Conservar la evaluación local de cada recurso y su evidencia.
2. **Segunda prioridad, diagnóstico por tecnología.** Combinar `amazon-bedrock` con `aws-observability` para interpretar la ingesta. Añadir `amazon-opensearch-service` únicamente cuando corresponda a ese almacén. Si se identifica S3 Vectors, usar las referencias específicas de almacenamiento y filtros. Si se desconoce el motor, dejar pendiente la interpretación de sus métricas.
3. **Uso condicionado.** Consultar las fichas de catálogo, inventario, red y notificaciones solo cuando esa infraestructura figure en el alcance. Reservar `aws-well-architected-review` para revisión transversal y `aws-investigation` para comprobar conclusiones. Excluir las ocho fichas de baja pertinencia de la selección inicial.

Una prueba posterior podría comparar la guía vigente y una versión abreviada sobre los mismos casos sintéticos. Comprobaría si ambas conservan el identificador, el alcance, las fuentes y la incertidumbre, y si la abreviada reduce consultas sin añadir permisos ni conclusiones sin respaldo. No se realizó esa prueba.

## Selección por medición

Se usaron las claves operativas de [las guías 1.0](https://github.com/Monsalves/data-lens-prototipo/blob/c5ed9d0ddb81bbb8415d69b835c1a35ebf49d608/recommendations/measurement_guides.py) y el [catálogo E6 1.1](https://github.com/Monsalves/data-lens-prototipo/blob/c5ed9d0ddb81bbb8415d69b835c1a35ebf49d608/assessment/e6_catalog.py) del 4 de diciembre. E6 agrupa indicadores del catálogo 6.1. Por ejemplo, CAL-07 abarca ejecuciones y errores documentales. Los enlaces fijan la revisión analizada y pueden requerir acceso a ese repositorio. La tabla prioriza las fuentes principales de cada guía.

| Medición | Fichas | Uso propuesto y límite que conserva Data Lens |
|---|---|---|
| RES-01-M01 · Responsabilidad | S06, S15, S16 | Complementar con propiedad registrada y etiquetas. Exigir claves válidas, vínculo con el activo y reglas de herencia. |
| VIS-02-M01 · Metadatos adicionales | S06, S08, S15 | Comparar presencia y valor por atributo exigido. Mantener el universo de activos y las excepciones. |
| VIS-02-M02 · Archivos de metadatos RAG | S10, S15 | Mantener guía propia. Los filtros y el inventario no validan la correspondencia documento–archivo, el formato ni la cobertura. |
| VIS-04-M01 · Procesamiento | S10, S11, S43 | Sustituir parcialmente la búsqueda de opciones de fragmentación e índice. Verificar las etapas y valores predeterminados realmente aplicables. |
| VIS-05-M02 · Registros y alarmas | S09, S49 | Reutilizar preguntas sobre períodos, datos ausentes y notificación. Comprobar por separado registro y alarma de cada proceso. |
| CAL-02 · Frescura | S10, S05 | Mantener el cálculo local entre última ingesta completa, corte y cambios candidatos. La fecha del trabajo no certifica sincronización. |
| CAL-04 · Indexación | S10, S03 | Mantener elegibilidad, estados parciales y denominadores por documento. Un estado global no los reemplaza. |
| CAL-07 · Fiabilidad | S10, S09, S44 | Sustituir parte del diagnóstico de fallos. Separar trabajos fallidos, detenidos y errores de documentos en la ventana observada. |
| CAL-08 · Índice vectorial | S11, S09, S43 | Elegir referencias por motor. Mantener dimensiones, intervalo, cobertura y criterio local de salud. |
| SEG-01-06 · Cifrado y claves | S39, S11, S05 | Contrastar cifrado de origen, índice e ingesta. Verificar aparte tipo de clave, estado, rotación y autorización. |
| SEG-02 · Transporte | S39, S72 | Reutilizar el control de transporte inseguro en S3. Exigir evidencia de protección en cada ruta, incluidas las privadas. |
| SEG-03 · Exposición | S39, S11, S72 | Sustituir parte de la lista de controles de bucket y colección. Resolver la combinación efectiva de políticas, red y principales. |
| SEG-04 · Identidades | S19 | Reutilizar las preguntas sobre confianza, acciones, recursos y condiciones. Contrastar con la función autorizada y las restricciones efectivas. |
| SEG-07 · Auditoría | S09, S41 | Separar clases de eventos, selectores y entrega. Comprobar actividad y destino para los recursos requeridos. |
| SEG-08 · Malware | S01 | Reutilizar la distinción entre detector y plan S3. Verificar estado y alcance por fuente sin atribuir escaneo individual. |
| CUM-01 · Sensibilidad | S01, S06, S15 | Separar clasificación declarada, hallazgos y cobertura de descubrimiento. Conservar el esquema de clasificación acordado. |
| CUM-02 · Residencia | S05, S41, S18 | Mantener guía propia para regiones permitidas, réplicas, copias, registros y rutas de procesamiento. La ubicación de la KB es insuficiente. |
| CUM-06 · Retención | S05, S39, S41 | Contrastar ciclo de vida, versiones y destinos. Conservar plazos exigidos, excepciones y tratamiento al eliminar la fuente. |

### Vacíos relevantes

- **Gobierno y calidad.** Las fichas de catálogo ayudan con formularios, glosarios y propiedad. No apareció una skill específica de Glue Data Quality en los resultados examinados. La completitud de un catálogo y la indexación de una KB tienen poblaciones diferentes.
- **Generative AI Lens.** En Q03, Q11 y Q12 se buscó el marco o la lente. S18 explica cómo incorporar lentes y documentar brechas. No se recuperó una skill autónoma de esa lente ni se evaluó su corpus de buenas prácticas.
- **Soberanía digital.** Q08, Q18 y Q25 no aportaron una ficha especializada. Residencia, control de acceso y control criptográfico permiten preguntas distintas. Ninguna combinación revisada determina por sí sola soberanía o conformidad legal.
- **Etiquetado.** Las etiquetas de objetos, las de recursos, los formularios de catálogo y los metadatos de recuperación tienen alcances distintos. No se deben propagar entre niveles sin una regla explícita.

## Método y herramientas descubiertas

Conexión directa mediante el SDK Python `mcp 2.3.0`, transporte Streamable HTTP y `ClientSession` al [servidor público AWS Knowledge](https://knowledge-mcp.global.api.aws). La inicialización devolvió `AWSKnowledgeMCP 1.0.0` y protocolo `2025-03-26`. La lista de herramientas terminó sin cursor adicional. El [anexo JSON](esquemas.json) conserva los esquemas de entrada anunciados. No se anunciaron esquemas de salida.

| Nombre exacto | Entrada obligatoria | Entradas opcionales | Uso |
|---|---|---|---|
| `aws___search_documentation` | `search_phrase` texto | `topics` lista de textos, `limit` entero | 25 búsquedas |
| `aws___retrieve_skill` | `skill_name` texto | `file` texto | 26 fichas sin file y 43 archivos de referencia |
| `aws___read_documentation` | Ninguna en el esquema exterior | `requests` lista de objetos con `url` obligatoria y enteros `max_length`, `start_index` opcionales | Solo descubrimiento |
| `aws___list_regions` | Ninguna | Ninguna | Solo descubrimiento |
| `aws___get_regional_availability` | `resource_type` texto | `regions` y `filters` listas, `region` y `next_token` textos | Solo descubrimiento |

Cada búsqueda usó `topics=["agent_skills"]` y `limit=10`. Se conservó el orden de respuesta, con un identificador estable dentro del informe por cada `skill_name` exacto, desde S00. Se retiraron repeticiones entre consultas, sin fusionar nombres diferentes por similitud. El límite por consulta y el orden de relevancia impiden equiparar la muestra al catálogo completo.

Se seleccionaron procedimientos vinculados a una guía, servicios adyacentes que podrían suministrar evidencia y resultados ambiguos que convenía descartar leyendo la ficha. Las referencias se eligieron por su relación con el procedimiento, sin recorrer todos los enlaces. El [registro](registro.json) permite repetir las consultas, localizar cada archivo y contrastar su huella SHA-256 sobre el texto UTF-8 de `skill_content`. Los identificadores S son locales y no representan un puntaje de AWS.

Solo se remitieron términos públicos, nombres publicados y rutas de referencia. No se enviaron datos del proyecto, configuraciones, evidencias ni identificadores de cuenta al MCP. No se ejecutaron instrucciones de las fichas, operaciones sobre cuentas, consultas de datos, ingestas ni inferencias en Bedrock.

## Inventario analizado

**Alta** indica un procedimiento directamente aplicable a una guía central. **Media** indica apoyo parcial, transversal o sujeto a una tecnología opcional. **Baja** indica una relación periférica o una coincidencia engañosa. La pertinencia mide utilidad documental, no autorización para ejecutar.

Cada entrada resume la ficha y distingue los requisitos del flujo original de las lecturas que podría necesitar una adaptación. Los permisos son orientativos, no una política IAM mínima validada. AWS Knowledge solo proporcionó texto. Las menciones a AWS MCP operativo, CLI, SDK, SQL u otros servidores describen herramientas externas. Las rutas bajo `references/` corresponden a archivos efectivamente recuperados.

### S10 · `amazon-bedrock` · Alta

**Mediciones** · VIS-04-M01 · CAL-02 · CAL-04 · CAL-07 · VIS-02-M02

Configuración y recuperación de conocimiento. Distingue KB administrada por AWS y por el cliente, selecciona fragmentación y almacén, sigue la ingesta y revisa filtros y fallos.

**Herramientas y permisos.** CLI bedrock-agent, lectura de KB, fuente y GetIngestionJob. El flujo completo crea recursos, inicia ingestas y prueba consultas.

**Reutilización y límites.** Adaptar la selección por modalidad y las causas de fallo. Un trabajo COMPLETE no acredita que cada documento esté indexado, actualizado ni acompañado de metadatos.

**Referencias** · `references/knowledge-bases-decision-guide.md` · `references/knowledge-bases-setup.md` · `references/knowledge-bases-retrieval.md` · `references/managed-knowledge-bases-setup.md`

### S39 · `securing-s3-buckets` · Alta

**Mediciones** · SEG-03 · SEG-02 · SEG-01-06 · SEG-07 · CUM-06

Auditoría de buckets. El flujo B contrasta bloqueo público, ACL, propiedad, política, transporte, cifrado, versiones y registro con una lista de riesgos.

**Herramientas y permisos.** CLI S3 y Access Analyzer. La referencia IAM incluye GetBucketPolicy, GetBucketPublicAccessBlock, GetEncryptionConfiguration, ListFindings y lecturas de CloudTrail y GuardDuty.

**Reutilización y límites.** Reutilizar la lista B como preguntas y separar los flujos de remediación. Verificar también cuenta, excepciones y objetos anteriores al cifrado por defecto.

**Referencias** · `references/audit-checklist.md` · `references/encryption.md` · `references/iam-permissions.md` · `references/workflows.md`

### S19 · `aws-iam` · Alta

**Mediciones** · SEG-04 · SEG-03

Revisión de roles y políticas. Separa confianza y permisos, relaciona llamadas con acciones y recursos, comprueba condiciones y advierte sobre PassRole y límites de permisos.

**Herramientas y permisos.** CLI, SDK o AWS MCP operativo. Lectura de roles, versiones de políticas y confianza. Para generar desde código o planes propone iam-policy-autopilot y la referencia de autorización.

**Reutilización y límites.** Adaptar el análisis de privilegios. Sin función esperada y políticas efectivas no se confirma exceso. Excluir generación y cambios de roles.

**Referencias** · `references/aws-iam-policy-generation.md` · `references/aws-iam-role-management.md` · `references/common-pitfalls.md`

### S01 · `aws-security` · Alta

**Mediciones** · CUM-01 · SEG-08

Revisión de postura de seguridad. Macie separa configuración, descubrimiento y hallazgos. GuardDuty distingue detectores, cobertura organizacional y planes para S3.

**Herramientas y permisos.** CLI de solo lectura. Macie GetFindingStatistics y ListFindings, GuardDuty ListDetectors y ListMalwareProtectionPlans. La vista organizacional depende de la cuenta autorizada.

**Reutilización y límites.** Adaptar ambas revisiones por separado. Un plan no prueba análisis de cada objeto. Cero hallazgos sin alcance conocido no acreditan ausencia de datos sensibles.

**Referencias** · `references/macie-findings.md` · `references/guardduty-configuration.md` · `references/macie-configuration.md`

### S09 · `aws-observability` · Alta

**Mediciones** · VIS-05-M02 · CAL-07 · CAL-08 · SEG-07

Diagnóstico de telemetría. Distingue CloudWatch clásico de Omni, identifica series, dimensiones, períodos, evaluación de alarmas, datos faltantes y tipos de evento.

**Herramientas y permisos.** CLI o API de CloudWatch, Logs y CloudTrail. Lectura de métricas y alarmas, consulta de logs si se usa y acceso al historial para eventos compatibles.

**Reutilización y límites.** Reutilizar la lista sobre datos ausentes. Adaptar dimensiones al servicio. El historial de administración no demuestra captura de eventos de datos ni entrega al destino.

**Referencias** · `references/cloudwatch/alarms.md` · `references/cloudwatch/cloudtrail.md` · `references/cloudwatch/metrics.md`

### S11 · `amazon-opensearch-service` · Alta

**Mediciones** · CAL-08 · SEG-03 · SEG-01-06 · VIS-04-M01

Operación de OpenSearch. Distingue dominios y colecciones Serverless, revisa políticas de red, datos y cifrado, y relaciona latencia, rechazos y estado con incidentes.

**Herramientas y permisos.** CLI de OpenSearch y OpenSearch Serverless, lectura de colección y políticas, CloudWatch. Para REST firmado propone awscurl o aws_opensearch con autorización de datos.

**Reutilización y límites.** Adaptar por backend. El anexo de monitoreo usa dominios. No trasladar JVM, shards ni umbrales a Serverless o S3 Vectors. Excluir aprovisionamiento.

**Referencias** · `references/observability.md` · `references/security.md` · `references/assessment-knowledge-retrieval.md` · `references/provisioning-reference.md` · `references/search-semantic-search-guide.md` · `references/provisioning-monitoring.md` · `references/provisioning-troubleshooting.md` · `references/provisioning-serverless-provision.md`

### S06 · `managing-data-catalog` · Media

**Mediciones** · RES-01-M01 · VIS-02-M01 · CUM-01

Gobierno de catálogo. Identifica la plataforma, distingue formulario disponible de valor informado, revisa propiedad, descripciones y términos de glosario.

**Herramientas y permisos.** CLI Glue GetTables o lectura de activos y formularios DataZone. Editar metadatos exige escritura y puede reemplazar registros.

**Reutilización y límites.** Adaptar la lógica de cobertura si existe vínculo con el activo. Un término de glosario o una etiqueta genérica no acredita responsable.

**Referencias** · `references/measuring-coverage.md` · `references/classifying-with-glossaries.md` · `references/metadata-forms.md`

### S15 · `querying-aws-s3` · Media

**Mediciones** · RES-01-M01 · VIS-02-M01 · VIS-02-M02 · CUM-01 · CUM-06

Inventario S3. Elige entre metadatos de objetos y métricas agregadas de Storage Lens, verifica exportación y consulta etiquetas, claves y propiedades mediante SQL.

**Herramientas y permisos.** Athena, Glue, S3 Tables, permisos de consulta y resultados, Lake Formation y KMS según configuración. Habilitar tablas requiere permisos adicionales.

**Reutilización y límites.** Adaptar solo con inventario existente y fecha de corte. Permite buscar pares por nombre, pero no valida el contenido del archivo de metadatos ni la herencia de etiquetas.

### S05 · `aws-storage` · Media

**Mediciones** · CAL-02 · CUM-02 · CUM-06 · SEG-01-06

Selección y diagnóstico de almacenamiento. Identifica tipo de bucket, región, protección, versiones, bloqueo, replicación y ciclo de vida antes de elegir la referencia del servicio.

**Herramientas y permisos.** Documentación para selección. Para contrastar configuración se necesitarían lecturas S3 de ubicación, replicación, versiones y ciclo de vida, o las correspondientes a S3 Vectors.

**Reutilización y límites.** Adaptar como mapa de preguntas. No reconstruye destinos de copias, rutas de modelos ni plazos de retención exigidos por la organización.

**Referencias** · `references/s3-general-purpose-knowledge.md` · `references/data-movement-and-protection-knowledge.md` · `references/s3-vectors-knowledge.md`

### S18 · `aws-well-architected-review` · Media

**Mediciones** · SEG-04 · SEG-07 · VIS-05-M02 · CUM-02

Revisión Well-Architected. Delimita carga, fija un inventario de prácticas, vincula evidencia y riesgo, y añade lentes aplicables al marco base.

**Herramientas y permisos.** Búsqueda y lectura documental, archivos de trabajo y, en modalidad de descubrimiento, permisos de inventario por servicio. La revisión documental puede prescindir de la cuenta.

**Reutilización y límites.** Reutilizar la distinción entre práctica, evidencia y brecha. La referencia de lentes es genérica. No aporta por sí sola una revisión de Generative AI Lens ni reglas de residencia.

**Referencias** · `references/lens-guidance.md` · `references/evaluation-procedure.md`

### S03 · `aws-investigation` · Media

**Mediciones** · CAL-07 · CAL-04 · VIS-05-M02

Investigación de incidentes. Delimita período, regiones y población, controla paginación, contrasta configuración desplegada con registros por servicio y separa causas de hipótesis.

**Herramientas y permisos.** Lectura de inventario, configuración y registros de los servicios implicados. La investigación de datos puede requerir consultas a la fuente.

**Reutilización y límites.** Reutilizar directamente las preguntas de cierre como control editorial. No incorporar acceso a datos ni deducir causas a partir de una muestra incompleta.

**Referencias** · `references/completeness-and-root-cause.md` · `references/data-investigation.md` · `references/multi-service-logs.md`

### S41 · `setting-up-cloudtrail-multi-region` · Media

**Mediciones** · SEG-07 · CUM-02 · CUM-06

Diseño de una traza multirregional. Distingue eventos de administración y de datos opcionales, destino S3, cifrado, integración con Logs y estado del registro.

**Herramientas y permisos.** CLI CloudTrail, S3, IAM y opcionalmente KMS y Logs. El original crea trazas y modifica selectores y políticas. Para revisión bastan las lecturas pertinentes de estado, destinos y selectores.

**Reutilización y límites.** Adaptar como contraste de cobertura y entrega. Multirregional no implica eventos de objetos activos. Verificar aparte los recursos vectoriales y la ubicación del destino.

**Referencias** · `references/cloudtrail-multi-region-setup.md`

### S43 · `storing-and-querying-vectors` · Media

**Mediciones** · VIS-02-M01 · VIS-04-M01 · CAL-08 · SEG-04

Almacenamiento en S3 Vectors. Caracteriza índice, dimensiones, similitud y metadatos filtrables, y distingue búsqueda de recuperación de atributos.

**Herramientas y permisos.** CLI s3vectors. El flujo de consulta usa QueryVectors y requiere también GetVectors para filtros o devolución de metadatos. La creación y carga requieren escritura.

**Reutilización y límites.** Adaptar únicamente para S3 Vectors. Una búsqueda de ejemplo no mide salud continuada ni completitud del corpus. Excluir generación de embeddings y consultas.

**Referencias** · `references/metadata-filtering.md`

### S08 · `exploring-data-catalog` · Media

**Mediciones** · VIS-02-M01 · CUM-01

Exploración de catálogos. Enumera catálogos, bases, tablas y columnas, resume descripciones y propone clasificaciones por esquema.

**Herramientas y permisos.** CLI Glue y S3 Tables, permisos de listado y lectura de metadatos, visibilidad condicionada por Lake Formation.

**Reutilización y límites.** Adaptar cuando haya tablas vinculadas. Los nombres de columnas son indicios. El puntaje de documentación no valida contenido ni archivos RAG.

**Referencias** · `references/discovery-checklist.md`

### S16 · `querying-aws-sagemaker-catalog` · Media

**Mediciones** · RES-01-M01 · VIS-02-M01 · CUM-01

Auditoría por dominio de SageMaker Catalog. Selecciona una instantánea diaria y agrupa activos, vacíos de documentación y propiedad por SQL.

**Herramientas y permisos.** Athena, exportación Iceberg en S3 Tables, catálogo Glue, lectura autorizada por Lake Formation o IAM y acceso a resultados. Activación aparte.

**Reutilización y límites.** Adaptar si ya existe exportación. Conciliar identificadores y fecha. La instantánea puede omitir cambios recientes y activos fuera del dominio.

### S44 · `troubleshooting-application-failures` · Media

**Mediciones** · CAL-07 · VIS-05-M02

Diagnóstico de aplicaciones. Descubre grupos de logs, acota la ventana, agrupa errores y contrasta tiempos de espera, reintentos y permisos con configuración.

**Herramientas y permisos.** CloudWatch Logs Insights, DescribeLogGroups, StartQuery y GetQueryResults, más lecturas del servicio asociado. Las consultas pueden generar costo.

**Reutilización y límites.** Adaptar para interpretar fallos ya observados. Los logs pueden contener datos sensibles. No calcula tasas por trabajo ni identifica todos los documentos fallidos.

**Referencias** · `references/application-failure-troubleshooting.md`

### S49 · `setting-up-cloudwatch-alarm-notifications` · Media

**Mediciones** · VIS-05-M02

Notificación de alarmas. Recorre acción de alarma, política de tema SNS, cifrado y confirmación de suscripciones para localizar interrupciones.

**Herramientas y permisos.** CLI CloudWatch y SNS, KMS según el tema. El original crea temas, suscripciones y acciones. Para revisar se requieren lecturas de alarmas, atributos y suscripciones.

**Reutilización y límites.** Adaptar si la ruta usa SNS. Una acción declarada no demuestra recepción, y los destinatarios no deben salir del entorno.

**Referencias** · `references/setup-cloudwatch-alarm-notifications.md`

### S72 · `configuring-vpc-endpoints-for-private-aws-service-access` · Media

**Mediciones** · SEG-03 · SEG-02

Acceso privado a servicios. Distingue endpoints gateway e interfaz, contrastando rutas, DNS, grupos de seguridad y política del endpoint.

**Herramientas y permisos.** CLI EC2/VPC, descripción de endpoints, rutas y grupos. El procedimiento original crea y modifica recursos de red.

**Reutilización y límites.** Adaptar para exposición de red. La presencia de PrivateLink no acredita TLS obligatorio ni excluye rutas públicas alternativas.

**Referencias** · `references/configure-vpc-endpoints-for-private-aws-service-access.md`

### S00 · `managing-data-asset-access` · Baja

**Mediciones** · SEG-03 · SEG-04

Acceso por suscripción de catálogo. Contrasta decisión, suscripción y concesión efectiva, incluida la revocación.

**Herramientas y permisos.** DataZone ListSubscriptions y ListSubscriptionGrants. Aprobar, compartir y revocar requieren escritura.

**Reutilización y límites.** Reservar para activos publicados en SageMaker Catalog. No resuelve acceso efectivo por IAM, bucket o colección.

**Referencias** · `references/auditing-and-revoking.md`

### S02 · `querying-aws-cloudwatch` · Baja

**Mediciones** · VIS-05-M02 · SEG-07

Análisis SQL de logs exportados. Verifica entrega de CloudWatch Logs en tablas Iceberg, permisos y consultas sobre ventanas de tiempo.

**Herramientas y permisos.** CloudWatch Logs, Athena, Glue y S3 Tables, acceso al resultado y KMS cuando corresponda. Configurar la entrega exige escritura.

**Reutilización y límites.** Descartar como guía general. Depende de una exportación específica y puede confundir falta de filas con falta de registro.

### S26 · `finding-data-lake-assets` · Baja

**Mediciones** · VIS-02-M01

Resolución de nombres en el lago. Extrae términos, busca por capas y comprueba confianza antes de devolver una referencia.

**Herramientas y permisos.** CLI de Glue, S3, S3 Tables o Redshift según origen, permisos de búsqueda y listado del catálogo o almacenamiento.

**Reutilización y límites.** Reservar para desambiguación. Un candidato por similitud no prueba el vínculo con la KB ni la completitud de atributos.

### S29 · `querying-aws-sagemaker-unified-studio-system-tables` · Baja

**Mediciones** · RES-01-M01 · SEG-04

Inventario de Unified Studio. Localiza espacio de nombres del dominio y consulta instantáneas de entidades y perfiles.

**Herramientas y permisos.** Athena y tablas de uso existentes, permisos Glue y Lake Formation o IAM sobre S3 Tables, acceso a resultados.

**Reutilización y límites.** Excluir del núcleo. Un perfil de usuario no establece propiedad de objetos o privilegios efectivos sobre datos.

### S46 · `setting-up-cloudwatch-observability` · Baja

**Mediciones** · VIS-05-M02

Instrumentación inicial de aplicaciones. Distingue espacios Omni y Application Signals, conecta telemetría y comprueba las primeras trazas.

**Herramientas y permisos.** Herramientas de CloudWatch y configuración del servicio, permisos para instrumentar y publicar telemetría según plataforma.

**Reutilización y límites.** Excluir el despliegue. La instrumentación de aplicaciones no equivale al registro de ingestas de KB.

### S42 · `troubleshooting-s3-files` · Baja

**Mediciones** · CAL-02 · CAL-07

Diagnóstico de S3 Files. Revisa montaje, conectividad, permisos, conflictos y sincronización del sistema de archivos.

**Herramientas y permisos.** CLI de S3 Files, inspección de red y acceso al cliente montado. La reparación puede requerir administración del sistema.

**Reutilización y límites.** Descartar para fuentes S3 convencionales. La sincronización del montaje es distinta de la ingesta del índice.

### S27 · `managing-glue-jobs` · Baja

**Mediciones** · CAL-07

Actualización automática de trabajos Glue. Evalúa compatibilidad, solicita aprobación y configura actualizaciones y avisos.

**Herramientas y permisos.** Servidor MCP spark-upgrade y herramienta generate_assessment, lectura de trabajos y autorización de cambios para activar la actualización.

**Reutilización y límites.** Descartar. La relación solo existiría ante un trabajo Glue previo. No evalúa reglas de calidad ni tasas de ingesta de Bedrock.

### S24 · `aws-ai-ml` · Baja

**Mediciones** · VIS-04-M01

Personalización de modelos SageMaker. Organiza descubrimiento de datos, transformación, entrenamiento, evaluación y despliegue.

**Herramientas y permisos.** Herramientas de proyectos y pipelines de SageMaker, acceso a datos y roles de ejecución. Entrenar o desplegar puede generar cargos.

**Reutilización y límites.** Descartar. Las transformaciones de entrenamiento no documentan la fragmentación de una fuente RAG.

## Consultas y resultados

Los diez identificadores de cada fila siguen el orden devuelto por AWS. El [registro JSON](registro.json) relaciona cada identificador con su nombre exacto y su frecuencia.

| ID | Texto literal | Resultados en orden |
|---|---|---|
| Q01 | `AWS data governance` | S00, S01, S02, S03, S04, S05, S06, S07, S08, S09 |
| Q02 | `Amazon Bedrock Knowledge Bases RAG ingestion retrieval` | S10, S11, S12, S13, S14, S15, S16, S00, S06, S17 |
| Q03 | `AWS Well-Architected Framework Generative AI Lens` | S18, S10, S09, S19, S20, S21, S22, S23, S24, S25 |
| Q04 | `data quality AWS Glue Data Quality` | S08, S26, S02, S27, S28, S06, S29, S30, S31, S32 |
| Q05 | `AWS IAM least privilege permissions` | S07, S33, S34, S19, S35, S36, S37, S01, S38, S25 |
| Q06 | `data security encryption S3 KMS` | S39, S40, S07, S41, S42, S15, S33, S01, S05, S43 |
| Q07 | `observability troubleshooting CloudWatch ingestion` | S03, S44, S45, S09, S46, S02, S47, S48, S49, S41 |
| Q08 | `digital sovereignty data residency` | S00, S29, S08, S50, S51, S52, S06, S13, S53, S21 |
| Q09 | `data classification tagging Amazon Macie` | S06, S24, S15, S16, S54, S29, S13, S00, S38, S55 |
| Q10 | `Amazon Bedrock Knowledge Bases` | S10, S13, S54, S43, S00, S06, S56, S14, S57, S04 |
| Q11 | `AWS Well-Architected` | S18, S58, S59, S05, S23, S60, S61, S25, S62, S63 |
| Q12 | `Generative AI Lens` | S20, S09, S64, S10, S24, S19, S15, S21, S65, S66 |
| Q13 | `data governance tagging Lake Formation` | S06, S16, S29, S26, S55, S15, S00, S32, S08, S67 |
| Q14 | `OpenSearch Serverless vector search troubleshooting` | S11, S21, S43, S68, S44, S69, S31, S70, S71, S48 |
| Q15 | `Amazon S3 security encryption access control` | S39, S34, S72, S35, S07, S42, S33, S73, S01, S05 |
| Q16 | `AWS CloudTrail logging auditing` | S41, S09, S39, S02, S03, S74, S44, S15, S46, S08 |
| Q17 | `AWS Backup retention lifecycle replication` | S53, S75, S76, S05, S40, S77, S60, S14, S36, S25 |
| Q18 | `digital sovereignty` | S69, S50, S00, S05, S78, S01, S79, S75, S80, S41 |
| Q19 | `data quality` | S16, S02, S79, S15, S08, S81, S06, S12, S30, S31 |
| Q20 | `IAM least privilege` | S33, S07, S34, S19, S35, S36, S01, S25, S82, S69 |
| Q21 | `data classification and tagging` | S06, S15, S24, S16, S08, S00, S38, S12, S67, S13 |
| Q22 | `AWS KMS key rotation encryption` | S07, S40, S39, S41, S01, S83, S76, S38, S20, S43 |
| Q23 | `GuardDuty Malware Protection for S3` | S39, S01, S73, S05, S42, S15, S78, S41, S08, S32 |
| Q24 | `resource tagging tag policies AWS Organizations` | S19, S15, S06, S00, S54, S35, S01, S61, S38, S41 |
| Q25 | `AWS European Sovereign Cloud` | S58, S84, S05, S59, S34, S72, S33, S69, S41, S04 |

## Resultados descartados en el cribado

Estos 59 nombres se clasificaron con pertinencia baja preliminar por la descripción de búsqueda. No se recuperaron sus instrucciones. Por ello no se les atribuyen permisos, procedimientos comprobados ni cobertura de mediciones. La exclusión se refiere a las 18 guías actuales.

### Otros motores, migración, SQL y procesamiento ajeno a la ingesta de KB

- S04 · `odb-aws`
- S12 · `amazon-neptune`
- S13 · `aws-database`
- S14 · `amazon-documentdb`
- S21 · `amazon-opensearch-memory`
- S28 · `connecting-to-data-source`
- S30 · `querying-data-lake`
- S31 · `troubleshoot-spark-job`
- S32 · `ingesting-into-data-lake`
- S36 · `redshift-guide`
- S40 · `exporting-rds-to-s3`
- S48 · `aws-cleanrooms`
- S55 · `creating-data-lake-table`
- S57 · `rds-db2`
- S64 · `migrating-to-amazon-redshift`
- S67 · `querying-aws-redshift`
- S76 · `dms-schema-conversion`
- S79 · `amazon-dynamodb`
- S81 · `querying-aws-athena`
- S83 · `amazon-keyspaces`

### Identidad, seguridad o red de componentes distintos de los evaluados

- S07 · `creating-secrets-using-best-practices`
- S34 · `setting-up-ec2-instance-profiles`
- S35 · `waf`
- S37 · `signing-in-to-aws`
- S58 · `creating-production-vpc-multi-az`
- S59 · `sitetositevpn`
- S61 · `aws-networking`
- S65 · `amazon-workspaces-agent-access`
- S73 · `shieldadvanced`
- S78 · `cloudfront`
- S80 · `writing-agentcore-policy`

### Resiliencia, recuperación y pruebas de fallos de infraestructura

- S50 · `resilience-hub-multi-account`
- S51 · `resilience-hub-getting-started`
- S52 · `resilience-program-design`
- S53 · `aws-resilience-lifecycle`
- S60 · `aws-fault-injection-service`
- S75 · `recovery-controller-setup`

### Costos, medición comercial y casos de clientes

- S17 · `aws-marketplace-metering`
- S54 · `finding-aws-customer-stories`
- S62 · `estimating-aws-workload-costs`
- S63 · `aws-billing-and-cost-management`

### Desarrollo, despliegue y diagnóstico de otros servicios

- S20 · `aws-transform`
- S22 · `creating-api-gateway-stage`
- S23 · `aws-cdk`
- S25 · `aws-amplify`
- S33 · `launching-ec2-instance-with-best-practices`
- S38 · `aws-messaging-and-streaming`
- S45 · `debugging-lambda-timeouts`
- S47 · `debugging-mwaa-workflow`
- S56 · `aws-cdk-blocks`
- S66 · `amazon-ec2-image-builder`
- S68 · `caching-for-llm-inference`
- S69 · `aws-serverless`
- S70 · `troubleshooting-efs`
- S71 · `troubleshooting-aws-device-farm-runs`
- S74 · `aws-cloudformation`
- S77 · `aws-lambda-durable-functions`
- S82 · `aws-lambda-managed-instances`
- S84 · `aws-compute`
