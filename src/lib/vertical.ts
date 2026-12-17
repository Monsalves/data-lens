export type Card = {title:string; body:string; example?:string};
export type Topic = {slug:string; title:string; lead:string; cards:Card[]; takeaway:string; sources:[string,string][]; figure?:string; figureAlt?:string};
const aws="https://docs.aws.amazon.com/";
const db="https://aws.amazon.com/products/databases/";
const wa=aws+"wellarchitected/latest/framework/welcome.html";
const sov=aws+"wellarchitected/latest/digital-sovereignty-lens/";
const kb=aws+"bedrock/latest/userguide/";
const git="https://github.com/Monsalves/data-lens/blob/main/";
const proto="https://github.com/Monsalves/data-lens-prototipo/blob/main/";
const c=(title:string,body:string,example?:string):Card=>({title,body,example});
const t=(slug:string,title:string,lead:string,cards:Card[],takeaway:string,sources:[string,string][],figure?:string,figureAlt?:string):Topic=>({slug,title,lead,cards,takeaway,sources,figure,figureAlt});
export const areas=[
{slug:"aprender",title:"Aprender",description:"Comprende cómo se almacenan, procesan y consumen los datos.",topics:[
t("fundamentos","Fundamentos de datos","Los datos son representaciones de hechos, eventos o entidades. Su valor depende de cómo se interpretan y utilizan para una decisión.",[
c("Estructura","Los datos estructurados siguen un esquema; los semiestructurados incluyen marcas o claves; los no estructurados requieren interpretación adicional.","Una venta en SQL, un evento JSON y un PDF de contrato."),
c("Función","Los datos operacionales sostienen procesos cotidianos; los analíticos permiten investigar tendencias; los metadatos describen otros datos.","Fecha de actualización, propietario y origen de una tabla."),
c("Ciclo de vida","Generar, adquirir, almacenar, transformar, consumir, conservar y eliminar. Cada etapa tiene responsables, controles y costos."),
c("Sensibilidad","Identificar datos personales, secretos y datos críticos antes de decidir acceso, localización y retención."),
c("Capa de datos","Conjunto de fuentes, almacenes, interfaces, procesos y controles que habilitan el consumo de información. No se reduce a una base de datos.")],"Antes de elegir una tecnología, identifica qué información existe, quién la usa y qué necesita garantizar.",[["AWS Data Analytics", "https://aws.amazon.com/big-data/"],["AWS Well-Architected",wa]]),
t("bases-de-datos","Bases de datos y almacenamiento","El modelo de datos y los patrones de acceso determinan qué motor conviene. Un motor es el software que administra los datos; un servicio administrado proporciona su operación en la nube.",[
c("Relacionales","Tablas relacionadas mediante claves y restricciones. Adecuadas cuando importa la integridad de las operaciones.","PostgreSQL, MySQL, MariaDB, Oracle, SQL Server; AWS RDS y Aurora (compatibilidad MySQL/PostgreSQL)."),
c("Documentales","Documentos con campos anidados y esquema flexible; conviene diseñar según consultas y actualizaciones.","MongoDB, Couchbase; Amazon DocumentDB compatible con determinadas API de MongoDB, no equivalente a MongoDB."),
c("Clave-valor","Acceso por clave, normalmente optimizado para operaciones simples. Consultas fuera del patrón previsto pueden requerir índices.","Redis, Valkey; DynamoDB (también documental), ElastiCache."),
c("Grafos","Nodos y relaciones permiten recorrer conexiones sin reconstruirlas mediante múltiples joins.","Neo4j, Amazon Neptune; fraude y relaciones entre entidades."),
c("Columnares","Agrupan valores por columna para leer y comprimir atributos selectivos en analítica. No confundir con familias de columnas de Cassandra.","ClickHouse, Amazon Redshift; Cassandra es un almacén de columnas anchas."),
c("Vectoriales","Buscan elementos por similitud en representaciones numéricas; evaluar recall, latencia, filtros y costos.","pgvector, OpenSearch, S3 Vectors, Qdrant."),
c("Series temporales","Optimización para registros asociados a tiempo, ventanas y retención.","InfluxDB, TimescaleDB; Amazon Timestream for InfluxDB."),
c("Objetos, archivos y bloques","Objetos mediante claves y metadatos; archivos mediante rutas; bloques como unidades para sistemas de archivos o motores.","S3, EFS, EBS.")],"No hay un mejor motor universal. Compara transacciones, consultas, volumen, consistencia, operación y costos.",[["AWS: bases de datos por propósito",db],["PostgreSQL: documentación","https://www.postgresql.org/docs/"],["Amazon S3",aws+"AmazonS3/latest/userguide/Welcome.html"]]),
t("sistemas-de-datos","Funcionamiento de los sistemas de datos","Los motores resuelven compromisos entre consistencia, velocidad, capacidad y disponibilidad. Comprender estos mecanismos ayuda a interpretar sus límites.",[
c("ACID y transacciones","Atomicidad: todo o nada; consistencia: conserva reglas; aislamiento: controla concurrencia; durabilidad: persiste cambios confirmados.","Transferencia bancaria: débito y crédito deben completarse juntos."),
c("Índices","Estructuras auxiliares reducen el trabajo de búsqueda; consumen espacio y pueden encarecer escrituras.","Un índice B-tree sobre fecha acelera determinadas búsquedas por rango."),
c("Replicación","Copias en otros nodos mejoran disponibilidad o lecturas; pueden presentar retraso. No reemplazan respaldos."),
c("Particionamiento y sharding","Dividir datos por rango o hash reduce la carga por partición. Sharding distribuye particiones entre nodos y complica operaciones cruzadas."),
c("Distribución y consistencia","En una partición de red, un sistema distribuido debe decidir entre responder sin garantizar consistencia fuerte o preservar esa garantía rechazando algunas operaciones."),
c("Escalabilidad","Vertical: más capacidad en una máquina. Horizontal: añadir nodos; requiere coordinación y distribución de carga."),
c("OLTP","Muchas transacciones breves y concurrentes. Prioriza integridad y latencia.","PostgreSQL, MySQL, Aurora."),
c("OLAP","Consultas complejas, agregaciones y análisis de grandes poblaciones.","Redshift, ClickHouse."),
c("HTAP","Combina cargas operacionales y analíticas, normalmente aislando recursos o usando representaciones especializadas.","TiDB: TiKV y TiFlash."),
c("Recuperación","RPO delimita pérdida tolerable; RTO delimita tiempo de recuperación. Los objetivos se prueban mediante restauraciones.")],"Una réplica no es un backup y una base distribuida no es automáticamente más rápida.",[["AWS: bases de datos",db],["TiDB: arquitectura","https://docs.pingcap.com/tidb/stable/tidb-architecture/"],["AWS Reliability Pillar",aws+"wellarchitected/latest/reliability-pillar/welcome.html"]],"vertical/figuras/replicacion.svg","Replicación primaria-réplicas: ejemplo conceptual"),
t("arquitecturas","Arquitecturas e ingeniería de datos","Una arquitectura conecta fuentes con consumidores, mediante procesos que preservan significado, trazabilidad y controles.",[
c("Flujo de datos","Fuente → ingesta → almacenamiento → transformación → consumo. Registrar qué datos atraviesan cada frontera."),
c("ETL / ELT","ETL transforma antes de cargar; ELT carga primero y transforma en el destino.","Glue o SQL sobre Redshift."),
c("Batch, streaming y CDC","Batch agrupa ejecuciones; streaming procesa eventos continuamente; CDC captura cambios de una fuente.","Glue, Kinesis, AWS DMS."),
c("Warehouse","Organiza datos para consulta analítica con estructuras y calidad gestionadas.","Redshift."),
c("Lake y lakehouse","El lake conserva múltiples formatos; el lakehouse añade capacidades de gestión transaccional y consulta sobre almacenamiento de objetos.","S3, Apache Iceberg, Athena."),
c("Mesh y fabric","Mesh distribuye responsabilidad por dominios; fabric busca integrar acceso y metadatos a través de sistemas. No son productos únicos."),
c("Catálogo y linaje","El catálogo permite encontrar activos y comprender su significado; el linaje registra origen y transformaciones.")],"Dibuja los flujos y sus dependencias antes de evaluar controles.",[["AWS: arquitectura de datos","https://aws.amazon.com/big-data/datalakes-and-analytics/"],["AWS Glue",aws+"glue/latest/dg/what-is-glue.html"],["Apache Iceberg","https://iceberg.apache.org/"]]),
t("aws","Ecosistema de datos en AWS","Agrupamos servicios por necesidad; la elección depende del patrón de acceso, responsabilidad operativa y restricciones del negocio.",[
c("Almacenamiento","S3 para objetos, EBS para bloques, EFS para archivos compartidos."),
c("Transacciones","RDS administra motores relacionales; Aurora ofrece variantes compatibles con MySQL y PostgreSQL."),
c("No relacional","DynamoDB para clave-valor/documentos; DocumentDB para documentos; Neptune para grafos."),
c("Búsqueda","OpenSearch y S3 Vectors según necesidad de búsqueda, filtros y operación; pgvector en motores PostgreSQL compatibles."),
c("Integración","Glue para integración y catálogo, DMS para migración/CDC, Kinesis para flujos."),
c("Analítica","Athena consulta datos en S3; Redshift es un warehouse; EMR ejecuta frameworks distribuidos."),
c("Gobernanza y protección","DataZone y Lake Formation ayudan a gobernar acceso y catálogo; IAM, KMS, Macie y CloudTrail cubren aspectos diferentes.")],"Un servicio administrado reduce tareas operativas, pero no elimina responsabilidades de configuración, datos y acceso.",[["AWS: bases de datos",db],["AWS Analytics","https://aws.amazon.com/big-data/"],["AWS: responsabilidad compartida","https://aws.amazon.com/compliance/shared-responsibility-model/"]]),
t("datos-ia","Los datos en soluciones de IA","Un sistema de IA puede ser técnicamente funcional y aun así entregar resultados poco útiles si la información no es confiable o está mal gobernada.",[
c("Dependencias","En RAG la fuente documental, el proceso de ingesta, el índice y la recuperación forman una cadena; un fallo en cualquiera afecta el resultado."),
c("Calidad y vigencia","Un documento actualizado en origen no implica que esté actualizado en el índice. Contrastar fechas y resultados de sincronización."),
c("Acceso","La autorización para consultar una aplicación no equivale a autorización para recuperar todos los documentos."),
c("Gobernanza","Responsables, clasificación, trazabilidad, retención y residencia siguen siendo necesarios cuando los datos alimentan IA.")],"La evaluación de la capa de datos complementa, pero no sustituye, la evaluación de calidad del modelo.",[["Bedrock Knowledge Bases",kb+"knowledge-base.html"],["Sincronización de fuentes",kb+"kb-data-source-sync-ingest.html"],["NIST AI RMF","https://www.nist.gov/itl/ai-risk-management-framework"]])
]},
{slug:"evaluar",title:"Evaluar",description:"Desarrolla criterio para identificar brechas, riesgos y evidencias.",topics:[
t("gobernanza","Gobernanza de datos","Gobernar datos significa definir quién decide, qué reglas deben respetarse y cómo se verifica su aplicación. Gestionar datos ejecuta esas decisiones.",[
c("Responsabilidad","Identifica propietarios, custodios y responsables de autorizaciones. Una etiqueta facilita descubrirlos, pero no prueba responsabilidad efectiva."),
c("Visibilidad","Inventario, metadatos y linaje permiten entender activos y sus dependencias."),
c("Calidad","Evalúa adecuación al uso: exactitud, completitud, actualidad, consistencia y validez según el contexto."),
c("Seguridad","Aplica mínimo privilegio, cifrado, segregación y auditoría; identifica exposición efectiva."),
c("Cumplimiento y privacidad","Vincula requisitos legales, contractuales y organizacionales a controles y evidencia. No equiparar configuración con certificación."),
c("Madurez","Revisa si los procesos son repetibles, tienen responsables, se miden y mejoran; evita asignar un nivel sin una rúbrica.")],"Una buena práctica se convierte en un control verificable cuando se define su alcance, evidencia y criterio.",[["AWS Well-Architected",wa],["AWS DataZone",aws+"datazone/latest/userguide/what-is-datazone.html"],["NIST AI RMF","https://www.nist.gov/itl/ai-risk-management-framework"]]),
t("soberania","Soberanía digital y soberanía de datos","La soberanía digital aborda la capacidad de controlar sistemas y datos conforme a obligaciones y objetivos propios. Residencia describe ubicación; jurisdicción determina las normas y autoridades aplicables.",[
c("Localización","Identificar regiones, copias, logs, respaldos y procesamiento; definir ubicaciones permitidas antes de evaluar."),
c("Control de acceso","Revisar identidades, operadores, permisos y claves. El cifrado no demuestra por sí mismo independencia operativa."),
c("Transparencia y auditoría","Controles trazables, registros accesibles, evaluación continua y evidencia de cambios."),
c("Portabilidad e interoperabilidad","Preferir formatos abiertos donde sea adecuado, documentar dependencias y probar exportación o migración."),
c("Continuidad","Definir recuperación y failover dentro de límites autorizados; verificar que las restricciones se mantengan tras una interrupción."),
c("Buenas prácticas de AWS","Aplicar controles exigibles y proporcionales; comprobarlos continuamente; diseñar portabilidad y recuperación; justificar arquitectura con evidencia y evaluar dependencias de software."),
c("Soberanía en IA","Rastrear origen, almacenamiento, índices, rutas de inferencia y destinos de registros. Una región de la KB no determina todas las rutas."),
c("Evaluación","Solicitar requisitos de jurisdicción, topología, configuración, políticas, registros y pruebas de recuperación. Una conclusión legal necesita revisión especializada.")],"La soberanía no se resume en un mapa: ubicación, acceso, autonomía y continuidad requieren evidencia distinta.",[["AWS Digital Sovereignty Lens",sov+"digital-sovereignty-lens.html"],["Principios de diseño de AWS",sov+"design-principles.html"],["AWS: evaluación con evidencia",sov+"dsperf01-bp01.html"]],"vertical/figuras/soberania.svg","Cinco ámbitos de diseño de soberanía digital"),
t("assessment","Assessment de la capa de datos","Para obtener una visión integral, primero identifica qué decisiones debe tomar el negocio y después reúne evidencia sobre las dimensiones relevantes.",[
c("Negocio","Identificar procesos críticos, consumidores y objetivos. Evidencia: mapa de procesos y requisitos.","¿Qué decisiones dependen de estos datos y qué impacto tendría su indisponibilidad?"),
c("Inventario y arquitectura","Conocer fuentes, motores, volúmenes, flujos y dependencias. Evidencia: inventario, diagramas y configuraciones.","¿Qué datos se almacenan, dónde y qué sistemas los consumen?"),
c("Responsabilidad y calidad","Conocer responsables y reglas de calidad. Evidencia: catálogo, controles, muestras autorizadas y métricas.","¿Quién resuelve incidentes de calidad y cómo detecta datos desactualizados?"),
c("Seguridad y privacidad","Identificar exposición, accesos y datos sensibles. Evidencia: políticas, claves y registros.","¿Quién puede leer, modificar o exportar información?"),
c("Soberanía y cumplimiento","Contrastar ubicaciones y flujos con las restricciones acordadas. Evidencia: requisitos y configuraciones de réplicas y procesamiento.","¿Se permiten transferencias internacionales y cómo se verifican?"),
c("Continuidad","Revisar RPO/RTO, backups, failover y pruebas de restauración.","¿Cuánto tiempo puede detenerse el servicio y cuándo se probó la recuperación?"),
c("Rendimiento","Identificar patrones de acceso, latencia, picos y límites. Evidencia: métricas y perfiles de carga.","¿Qué carga domina y dónde se observan cuellos de botella?"),
c("Costos","Relacionar consumo con valor: capacidad, almacenamiento, transferencia y consultas.","¿Qué componentes concentran el costo y qué capacidad está ociosa?"),
c("Interpretación","Acordar criterios, documentar alcance y fecha; distinguir hechos, inferencias y ausencia de evidencia. Priorizar por impacto y probabilidad.")],"No conviertas un checklist en una sentencia: cada conclusión debe vincularse con una necesidad y una evidencia.",[["Marco de trabajo original F0–F3",git+"metodologia/Marco_Trabajo_Datos_v1_4.md"],["AWS Well-Architected",wa]])
]},
{slug:"aplicar",title:"Aplicar",description:"Conoce el alcance, las mediciones y los resultados de Data Lens.",topics:[
t("data-lens","Data Lens: contexto y propuesta de valor","Data Lens permite levantar evidencia técnica de la capa de datos de soluciones RAG en AWS, interpretarla mediante mediciones y orientar acciones de mejora.",[
c("Problema","La configuración de fuentes, índices, permisos y registros está distribuida en servicios; revisarla manualmente requiere reunir e interpretar evidencia."),
c("Qué evalúa","Controles técnicos observables de responsabilidad, visibilidad, calidad, seguridad, cumplimiento y privacidad dentro del alcance implementado."),
c("Qué no evalúa","No certifica cumplimiento legal, calidad semántica del contenido, eficacia del modelo ni gobernanza organizacional completa."),
c("Funcionamiento","El usuario se autentica; el servicio consulta recursos con permisos de lectura autorizados y genera un diagnóstico. Las recomendaciones son opcionales."),
c("Valor consultivo","Consolida evidencia repetible y orienta la investigación humana. No sustituye entrevistas ni decisiones de negocio.")],"El diagnóstico es una fotografía técnica del alcance observado, no una garantía universal.",[["Prototipo", "https://github.com/Monsalves/data-lens-prototipo"],["Investigación de mediciones",git+"investigacion/aws-knowledge-skills/README.md"]],"vertical/figuras/despliegue-aws.svg","Despliegue AWS del prototipo: acceso autenticado y consulta de la cuenta evaluada"),
t("diagnostico","Fundamentos del diagnóstico","Las buenas prácticas se traducen en comprobaciones observables, agrupadas en cinco pilares. La evidencia recogida se interpreta dentro del alcance de cada medición.",[
c("Responsabilidad","Identificación de responsables mediante señales disponibles."),
c("Visibilidad","Metadatos, configuración y observabilidad de activos y procesos."),
c("Calidad","Frescura, cobertura, fiabilidad y salud operativa."),
c("Seguridad","Protección criptográfica, identidades, exposición, auditoría y malware."),
c("Cumplimiento y privacidad","Sensibilidad, residencia y retención."),
c("Estados","Medida, Parcial, No medida y No aplica expresan disponibilidad de evidencia y deben leerse con motivo, población y evidencia. No inferir ausencia de control de una consulta incompleta.")],"La buena práctica fundamenta el indicador; la evidencia y la regla determinan el resultado, no la opinión del modelo.",[["Catálogo E6",proto+"assessment/e6_catalog.py"],["Investigación de guías",git+"investigacion/aws-knowledge-skills/README.md"]],"estado-del-arte/figuras/derivacion-mediciones.svg","Diagrama existente de derivación de las mediciones"),
t("mediciones","Catálogo de mediciones","18 mediciones del catálogo E6 v1.1, agrupadas por pilar. Las fichas explican alcance, evidencia, indicadores y límites; la disponibilidad de evidencia no equivale a cumplimiento.",[],"Un resultado solo es interpretable dentro del recurso, periodo y criterio evaluados.",[["Catálogo E6 v1.1 (código)",proto+"assessment/e6_catalog.py"],["Guías de investigación por medición",git+"investigacion/aws-knowledge-skills/README.md"]]),
t("soberania-data-lens","Soberanía digital en Data Lens","El mapa de soberanía ayuda a visualizar ubicación y dependencias geográficas de activos identificados, como apoyo a la revisión de residencia.",[
c("Ubicación","Interpretar región y localización de los recursos detectados, sin asumir que todos los datos se procesan allí."),
c("Dependencias","Considerar relaciones entre fuente, base de conocimiento, índice y procesamiento; una relación no localizada es una incertidumbre."),
c("Contraste","Comparar la evidencia con jurisdicciones autorizadas cuando se conocen."),
c("Límites","No certifica acceso de operadores, portabilidad, jurisdicción legal ni continuidad. Revisar también réplicas y rutas no observadas.")],"Un mapa muestra evidencia geográfica disponible; no demuestra soberanía integral.",[["AWS Digital Sovereignty Lens",sov+"digital-sovereignty-lens.html"],["Catálogo E6",proto+"assessment/e6_catalog.py"]]),
t("recomendaciones","Recomendaciones y resultados","La evidencia técnica y las buenas prácticas permiten proponer acciones relacionadas con hallazgos específicos. Una recomendación no es una remediación ejecutada.",[
c("Leer resultados","Revisar estado, motivo, recurso y evidencia antes de concluir. Diferenciar evidencia no medida de un hallazgo desfavorable."),
c("Fundamentar","La recomendación debe explicar la brecha y vincularse con una buena práctica pertinente."),
c("Priorizar","Considerar impacto en negocio, exposición, urgencia y dependencias. La prioridad no reemplaza criterio del cliente."),
c("Uso de IA","El modelo interpreta evidencia y contexto documental para redactar propuestas. No redefine el resultado determinista ni garantiza exactitud."),
c("Revisar","Validar fuentes, factibilidad, alcance, costos y efectos antes de aplicar cambios.")],"No ejecutar cambios únicamente por una recomendación generada.",[["Guías de medición",git+"investigacion/aws-knowledge-skills/README.md"],["NIST AI RMF","https://www.nist.gov/itl/ai-risk-management-framework"]]),
t("caso","Caso práctico de aplicación","Ejemplo ficticio: un asistente de soporte consulta documentos de S3 mediante una Knowledge Base de Bedrock y un índice vectorial.",[
c("Contexto","Los manuales se actualizan semanalmente y solo los equipos autorizados deben consultarlos."),
c("Inventario","Identificar bucket, fuente, KB, índice y roles relacionados; registrar regiones y dependencia."),
c("Hallazgo ilustrativo","Se observan documentos modificados después de la última ingesta completa. No asumir que todos son recuperables ni que el dato fue indexado."),
c("Interpretación","Existe riesgo de recuperar contenido antiguo; revisar cobertura y trabajos de sincronización con evidencia."),
c("Acción posible","Acordar objetivo de vigencia, programar sincronización y alertas, y comprobar la incorporación efectiva de cambios."),
c("Cierre","Conservar evidencia antes/después y verificar resultados frente al objetivo. Este caso no corresponde a una ejecución real.")],"El valor está en convertir un hallazgo en una acción verificable.",[["Bedrock: sincronización",kb+"kb-data-source-sync-ingest.html"],["Caso metodológico histórico",git+"casos/S02_Caso_de_uso/Caso_S02_Recorrido_Metodologico.md"]])
]},
{slug:"investigar",title:"Investigar",description:"Compara soluciones y profundiza en tecnologías.",topics:[
t("herramientas","Herramientas de evaluación y gobernanza","Las herramientas tienen objetivos y unidades de evaluación diferentes. Compararlas exige preguntar qué problema resuelven, no solo si tienen un assessment.",[
c("AWS Transform","Descubrimiento, preparación, migración y modernización de infraestructura, aplicaciones y código. Complementa un diagnóstico de gobernanza, no tiene el mismo propósito."),
c("Well-Architected Tool","Revisión guiada de cargas frente a buenas prácticas y lentes; requiere contexto y respuestas a preguntas."),
c("Amazon DataZone","Catálogo, descubrimiento, publicación y gestión de acceso a activos dentro de dominios."),
c("OpenMetadata","Catálogo, linaje y metadatos con integraciones; puede aportar contexto al inventario."),
c("Data Lens","Diagnóstico técnico basado en evidencia de la capa de datos RAG, sin modificar recursos evaluados.")],"La selección depende de si se necesita migrar, catalogar, revisar arquitectura o diagnosticar controles de datos.",[["AWS Transform",aws+"transform/latest/userguide/what-is-service.html"],["Well-Architected Tool",aws+"wellarchitected/latest/userguide/tool.html"],["Amazon DataZone",aws+"datazone/latest/userguide/what-is-datazone.html"],["OpenMetadata","https://docs.open-metadata.org/"]]),
t("tecnologias","Estudios especializados de tecnologías","Profundiza en motores y sistemas mediante sus mecanismos internos y los compromisos que implican.",[
c("TiDB","SQL distribuido con separación de cómputo y almacenamiento; TiKV ofrece almacenamiento transaccional distribuido y TiFlash permite lecturas analíticas columnares."),
c("Motores vectoriales","Comparar filtros, recall, tiempos de búsqueda, actualización, costos y control de acceso."),
c("Almacenamiento distribuido","Analizar particiones, replicación, recuperación y fallos correlacionados."),
c("Integración y linaje","Evaluar conectores, cobertura, frescura, transformación y trazabilidad real.")],"Reutiliza los estudios existentes para profundizar; no elegir un motor solo por una lista de funciones.",[["TiDB: arquitectura","https://docs.pingcap.com/tidb/stable/tidb-architecture/"],["Estado del arte histórico","https://monsalves.github.io/data-lens/estado-del-arte/"]],"estado-del-arte/figuras/tidb-distribucion.svg","Distribución de datos en TiDB"),
t("biblioteca","Biblioteca de conocimiento","Fuentes de referencia para profundizar en conceptos, buenas prácticas y decisiones técnicas.",[
c("AWS Well-Architected","Buenas prácticas de diseño y operación, complementadas por lentes especializadas."),
c("Documentación de servicios","Fuente para configuración, requisitos, disponibilidad regional y límites."),
c("NIST AI RMF","Gestión de riesgos en sistemas de IA; complementa controles técnicos de datos."),
c("Glosario","RPO: pérdida tolerable; RTO: tiempo de recuperación; CDC: captura de cambios; linaje: origen y transformaciones; KB: base de conocimiento."),
c("Material histórico","Metodología, estado del arte y prototipos previos se conservan para consulta, separados del contenido principal.")],"Verifica la vigencia de las fuentes antes de recomendar un control.",[["AWS Well-Architected",wa],["Digital Sovereignty Lens",sov+"digital-sovereignty-lens.html"],["NIST AI RMF","https://www.nist.gov/itl/ai-risk-management-framework"],["Estado del arte","https://monsalves.github.io/data-lens/estado-del-arte/"]])
]}];
export const topics=areas.flatMap(area=>area.topics.map(topic=>({...topic,area:area.title,areaSlug:area.slug})));
