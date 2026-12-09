---
title: Estado del arte — Data Lens
description: Fundamentos de la capa de datos, cloud, AWS y gobernanza para inteligencia artificial.
version: "0.2"
date: "2026-12-09"
---

Esta guía técnica reúne conceptos y tecnologías de datos, desde los fundamentos hasta su aplicación en soluciones de inteligencia artificial (IA) sobre AWS. Su finalidad es ofrecer una consulta práctica y conectar la investigación con el propósito de Data Lens. No constituye un catálogo exhaustivo ni un manual de configuración. Los servicios descritos son referentes tecnológicos; su inclusión no implica que el prototipo los evalúe.

## 1. Fundamentos de la capa de datos

La capa de datos comprende los recursos que almacenan, procesan, transportan, describen y ponen información a disposición de una aplicación. Para entender una arquitectura conviene distinguir el modelo de datos, el motor que lo implementa y el servicio que lo opera.



![Figura 1. Distinción entre modelo, motor y servicio o despliegue](/data-lens/estado-del-arte/figuras/modelo-motor-servicio.svg)

*Figura 1. Distinción entre modelo, motor y servicio o despliegue. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/modelo-motor-servicio.drawio).

### 1.1. Tipos de datos

| Tipo | Características | Ejemplos |
| --- | --- | --- |
| Estructurados | Esquema definido, habitualmente tabular. | Pedidos, clientes, transacciones. |
| Semiestructurados | Estructura flexible y reconocible mediante claves o marcas. | JSON, XML, eventos. |
| No estructurados | Contenido que no se ajusta naturalmente a filas y columnas. | PDF, audio, imágenes, texto libre. |
| Vectoriales | Representaciones numéricas de características o significado. | Embeddings de texto o imágenes. |

Los datos vectoriales son representaciones derivadas: no sustituyen necesariamente al documento original ni a sus metadatos.

### 1.2. Modelos y motores de bases de datos

Una base de datos organiza información para consultarla y modificarla. Un sistema gestor de bases de datos (DBMS) implementa esas operaciones, administra concurrencia, persistencia, permisos e índices según sus capacidades. Un motor es la tecnología que ejecuta estas funciones; un servicio cloud puede operar un motor existente o ofrecer uno propio con interfaces compatibles.

| Modelo | Motores o tecnologías representativas | Uso típico |
| --- | --- | --- |
| Relacional | PostgreSQL, MySQL, MariaDB, SQL Server, Oracle Database, Db2 | Transacciones y relaciones entre entidades. |
| Documental | MongoDB, Couchbase | Documentos de estructura variable. |
| Clave-valor | Valkey, Redis, DynamoDB | Acceso por identificador, sesiones, caché. |
| Columnas anchas | Apache Cassandra | Escrituras distribuidas y acceso por clave de partición. |
| Grafos | Neo4j, motores de grafos RDF | Relaciones complejas, fraude y conocimiento conectado. |
| Series temporales | InfluxDB | Telemetría, métricas y eventos temporales. |
| Analítico columnar | ClickHouse, motores de data warehouse | Agregaciones sobre grandes volúmenes. |
| Vectorial | pgvector, OpenSearch, motores vectoriales especializados | Búsqueda por similitud y recuperación semántica. |
| SQL distribuido | TiDB, CockroachDB | Transacciones SQL sobre múltiples nodos. |

Estas categorías no son excluyentes: PostgreSQL, por ejemplo, puede almacenar JSON y vectores mediante capacidades o extensiones adicionales. Una base de datos vectorial tampoco necesita ser un motor exclusivamente vectorial. La selección debe partir de las necesidades de acceso, consistencia, latencia, volumen y operación, no únicamente del nombre comercial. [1]

### 1.3. Cargas de trabajo y almacenamiento

**OLTP** (procesamiento transaccional) se orienta a operaciones frecuentes sobre pocos registros, como registrar una venta. **OLAP** (procesamiento analítico) se orienta a consultas y agregaciones sobre conjuntos amplios, como calcular ventas por región. **HTAP** combina capacidades transaccionales y analíticas, aunque la arquitectura concreta determina los compromisos de rendimiento y consistencia.

La consistencia, atomicidad, aislamiento y durabilidad (ACID) describen garantías de las transacciones; el alcance concreto depende del motor, la operación y la configuración. La consistencia de lectura, la disponibilidad ante fallos y la tolerancia a particiones también deben considerarse al elegir sistemas distribuidos. No debe suponerse que SQL implica un único modelo de consistencia ni que NoSQL carece de transacciones.

El almacenamiento de objetos conserva archivos como objetos con identificadores y metadatos; el almacenamiento de bloques proporciona volúmenes a sistemas de cómputo; el almacenamiento de archivos ofrece directorios y archivos compartidos. Ninguno constituye por sí mismo un DBMS. Un índice facilita localizar información, pero requiere mantenimiento y puede aumentar costos de escritura o almacenamiento.

## 2. Gestión de datos en la nube

La nube no cambia necesariamente el modelo de datos: cambia principalmente la forma de aprovisionar, operar y escalar la infraestructura. PostgreSQL puede ejecutarse en un servidor local, una máquina virtual o un servicio administrado; las responsabilidades son diferentes en cada caso. [2–3]

### 2.1. Modalidades de despliegue

| Modalidad | Ejemplo | Responsabilidad del cliente |
| --- | --- | --- |
| On-premises | PostgreSQL en infraestructura propia | Hardware, red, sistema operativo, motor, datos, accesos y operación. |
| IaaS autoadministrado | PostgreSQL en Amazon EC2 | Sistema operativo invitado, motor, parches, configuración, respaldos y datos. |
| DBaaS administrado | Amazon RDS | Datos, accesos, parámetros y decisiones de disponibilidad, respaldo y seguridad; el proveedor opera infraestructura y tareas del motor según el servicio. |
| Serverless | DynamoDB bajo demanda, Aurora Serverless | Definir acceso, diseño y políticas; capacidad y operación se abstraen en distinta medida según el servicio. |

Serverless no significa que no existan servidores ni que desaparezcan costos o límites. La responsabilidad compartida depende del servicio concreto: delegar mantenimiento no equivale a delegar la clasificación, protección o uso legítimo de los datos. [2]



![Figura 2. Distribución simplificada de responsabilidades operacionales](/data-lens/estado-del-arte/figuras/responsabilidad-cloud.svg)

*Figura 2. Distribución simplificada de responsabilidades operacionales. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/responsabilidad-cloud.drawio).

### 2.2. Disponibilidad, escalabilidad y costos

Escalar verticalmente consiste en aumentar capacidad de un nodo; escalar horizontalmente, en distribuir la carga entre nodos o particiones. Las réplicas pueden mejorar disponibilidad y lectura, pero replicación, respaldo y recuperación ante desastres resuelven problemas diferentes. El RPO define la pérdida de datos tolerable; el RTO, el tiempo objetivo de recuperación.

Una región AWS es un ámbito geográfico de operación; las zonas de disponibilidad permiten distribuir recursos dentro de una región. La replicación entre regiones, las copias de seguridad y el procesamiento externo pueden modificar la ubicación efectiva de la información.

El costo depende de variables como capacidad, consultas, almacenamiento, transferencias, réplicas y respaldos. Los servicios administrados reducen ciertas tareas operativas, pero no garantizan automáticamente menor costo ni eliminan el riesgo de dependencia del proveedor. [1–3]

## 3. Ecosistema de datos en AWS

Catálogo representativo, organizado por función. La columna tecnología identifica el motor, modelo o interfaz relevante. La compatibilidad con un protocolo no equivale a utilizar el mismo motor ni a soportar todas sus características. Las modalidades y versiones pueden variar por región y producto. [1, 3–5]

### 3.1. Bases de datos operacionales y recuperación

| Servicio | Tecnología o modelo | Uso y aspecto de gobernanza |
| --- | --- | --- |
| ![Icono AWS RDS](/data-lens/estado-del-arte/icons/rds.svg) **[Amazon RDS](https://aws.amazon.com/rds/)** | PostgreSQL, MySQL, MariaDB, Oracle, SQL Server y Db2 administrados. | Aplicaciones relacionales; respaldos, cifrado, conectividad y accesos. |
| ![Icono AWS Aurora](/data-lens/estado-del-arte/icons/aurora.svg) **[Amazon Aurora](https://aws.amazon.com/rds/aurora/)** | Motor de AWS compatible con MySQL o PostgreSQL, con almacenamiento distribuido. | OLTP relacional; configuración, claves y disponibilidad. Aurora PostgreSQL puede utilizar pgvector. |
| ![Icono AWS Aurora DSQL](/data-lens/estado-del-arte/icons/aurora-dsql.svg) **[Amazon Aurora DSQL](https://aws.amazon.com/aurora/dsql/)** | SQL distribuido serverless compatible con características de PostgreSQL. | Transacciones distribuidas; consistencia, región y compatibilidad SQL. |
| ![Icono AWS DynamoDB](/data-lens/estado-del-arte/icons/dynamodb.svg) **[Amazon DynamoDB](https://aws.amazon.com/dynamodb/)** | Motor propietario, clave-valor y documental. | Acceso por clave a escala; particiones, permisos, respaldos y replicación. |
| ![Icono AWS DocumentDB](/data-lens/estado-del-arte/icons/documentdb.svg) **[Amazon DocumentDB](https://aws.amazon.com/documentdb/)** | Motor de documentos compatible con APIs de MongoDB; no es MongoDB autoadministrado. | Datos JSON-like; compatibilidad, control de acceso y cifrado. |
| ![Icono AWS ElastiCache](/data-lens/estado-del-arte/icons/elasticache.svg) **[Amazon ElastiCache](https://aws.amazon.com/elasticache/)** | Valkey, Redis OSS y Memcached según modalidad. | Caché en memoria; expiración, red y cifrado según motor. |
| ![Icono AWS MemoryDB](/data-lens/estado-del-arte/icons/memorydb.svg) **[Amazon MemoryDB](https://aws.amazon.com/memorydb/)** | Motor en memoria compatible con Valkey/Redis OSS según versión, con persistencia distribuida. | Aplicaciones de baja latencia; durabilidad y accesos. |
| ![Icono AWS Neptune](/data-lens/estado-del-arte/icons/neptune.svg) **[Amazon Neptune](https://aws.amazon.com/neptune/)** | Grafos de propiedades y RDF; interfaces Gremlin, openCypher y SPARQL según modelo. | Relaciones y grafos de conocimiento; permisos y respaldo. |
| ![Icono AWS Keyspaces](/data-lens/estado-del-arte/icons/keyspaces.svg) **[Amazon Keyspaces](https://aws.amazon.com/keyspaces/)** | Servicio de columnas anchas compatible con Apache Cassandra y CQL. | Cargas distribuidas; claves de partición, acceso y replicación. |
| ![Icono AWS Timestream](/data-lens/estado-del-arte/icons/timestream.svg) **[Amazon Timestream](https://aws.amazon.com/timestream/)** | Familia de series temporales; modalidad administrada de InfluxDB y servicio LiveAnalytics con disponibilidad condicionada. | Telemetría; políticas de retención y permisos. Verificar disponibilidad para nuevas cuentas. |
| ![Icono AWS OpenSearch](/data-lens/estado-del-arte/icons/opensearch.svg) **[Amazon OpenSearch Service](https://aws.amazon.com/opensearch-service/)** | OpenSearch, motor de búsqueda e índices; modalidades administradas y Serverless. | Búsqueda textual y vectorial; redes, políticas, dimensiones e índice. |

### 3.2. Almacenamiento y analítica

| Servicio | Tecnología o modelo | Uso y aspecto de gobernanza |
| --- | --- | --- |
| ![Icono AWS S3](/data-lens/estado-del-arte/icons/s3.svg) **[Amazon S3](https://aws.amazon.com/s3/)** | Objetos y buckets; no es un DBMS. | Data lakes, documentos y fuentes RAG; acceso público, cifrado, ciclo de vida. |
| ![Icono AWS EBS](/data-lens/estado-del-arte/icons/ebs.svg) **[Amazon EBS](https://aws.amazon.com/ebs/)** | Volúmenes de bloques para instancias. | Discos de motores autoadministrados; cifrado y snapshots. |
| ![Icono AWS EFS](/data-lens/estado-del-arte/icons/efs.svg) **[Amazon EFS](https://aws.amazon.com/efs/)** | Sistema de archivos NFS administrado. | Archivos compartidos; permisos, red y ciclo de vida. |
| ![Icono AWS Redshift](/data-lens/estado-del-arte/icons/redshift.svg) **[Amazon Redshift](https://aws.amazon.com/redshift/)** | Data warehouse SQL columnar de procesamiento paralelo. | Analítica; accesos, cifrado, cargas y catálogos. |
| ![Icono AWS Athena](/data-lens/estado-del-arte/icons/athena.svg) **[Amazon Athena](https://aws.amazon.com/athena/)** | Consultas SQL serverless sobre datos, principalmente en S3. | Exploración analítica; permisos sobre fuentes y resultados. |
| ![Icono AWS Glue](/data-lens/estado-del-arte/icons/glue.svg) **[AWS Glue](https://aws.amazon.com/glue/)** | Integración de datos, ETL y Data Catalog; procesamiento Spark en ciertos trabajos. | Transformación, calidad, inventario y metadatos. |
| ![Icono AWS EMR](/data-lens/estado-del-arte/icons/emr.svg) **[Amazon EMR](https://aws.amazon.com/emr/)** | Procesamiento distribuido con Spark, Hadoop y otros frameworks. | Grandes volúmenes; configuración y acceso a fuentes. |
| ![Icono AWS Lake Formation](/data-lens/estado-del-arte/icons/lake-formation.svg) **[AWS Lake Formation](https://aws.amazon.com/lake-formation/)** | Administración de permisos de data lake y catálogo. | Gobierno centralizado y acceso granular en integraciones compatibles. |
| ![Icono AWS SageMaker](/data-lens/estado-del-arte/icons/sagemaker.svg) **[Amazon SageMaker](https://aws.amazon.com/sagemaker/)** | Plataforma de datos, analítica e IA; SageMaker Catalog facilita descubrimiento y gobierno. | Catálogo, proyectos y acceso gobernado según integración. |
| ![Icono AWS Bedrock](/data-lens/estado-del-arte/icons/bedrock.svg) **[Amazon Bedrock](https://aws.amazon.com/bedrock/)** | Servicio de IA generativa con modelos, Knowledge Bases y capacidades de agentes. | Ingestión, recuperación, modelos, identidad y trazabilidad. |

### 3.3. Servicios transversales de gobierno y operación

| Servicio | Función |
| --- | --- |
| ![Icono AWS IAM](/data-lens/estado-del-arte/icons/iam.svg) **[AWS IAM](https://aws.amazon.com/iam/)** | Identidades, roles, políticas y permisos. |
| ![Icono AWS KMS](/data-lens/estado-del-arte/icons/kms.svg) **[AWS KMS](https://aws.amazon.com/kms/)** | Administración de claves criptográficas y permisos sobre ellas. |
| ![Icono AWS CloudTrail](/data-lens/estado-del-arte/icons/cloudtrail.svg) **[AWS CloudTrail](https://aws.amazon.com/cloudtrail/)** | Registro de actividad API según eventos y configuración. |
| ![Icono AWS CloudWatch](/data-lens/estado-del-arte/icons/cloudwatch.svg) **[Amazon CloudWatch](https://aws.amazon.com/cloudwatch/)** | Métricas, registros y alarmas. |
| ![Icono AWS Config](/data-lens/estado-del-arte/icons/config.svg) **[AWS Config](https://aws.amazon.com/config/)** | Historial y evaluación de configuraciones de recursos compatibles. |
| ![Icono AWS Macie](/data-lens/estado-del-arte/icons/macie.svg) **[Amazon Macie](https://aws.amazon.com/macie/)** | Descubrimiento de información sensible en S3 y hallazgos relacionados. |
| ![Icono AWS GuardDuty](/data-lens/estado-del-arte/icons/guardduty.svg) **[Amazon GuardDuty](https://aws.amazon.com/guardduty/)** | Detección de amenazas y capacidades de protección contra malware según modalidad. |
| ![Icono AWS Security Hub](/data-lens/estado-del-arte/icons/security-hub.svg) **[AWS Security Hub](https://aws.amazon.com/security-hub/)** | Consolidación y gestión de señales y hallazgos de seguridad. |

Estos servicios no sustituyen una política de gobierno. Proporcionan mecanismos cuya configuración y cobertura deben contrastarse con el objetivo y el alcance de la evaluación. [2, 6]

### 3.4. Selección de tecnologías

No existe un servicio universal. Una aplicación transaccional con relaciones e integridad referencial puede preferir un motor relacional; una aplicación con acceso predecible por clave puede aprovechar DynamoDB; un corpus documental puede mantenerse en S3 y combinarse con un índice OpenSearch, un motor vectorial o PostgreSQL con pgvector. Para analítica, conviene distinguir la capa de almacenamiento de los motores de consulta y transformación.

En una arquitectura híbrida, los datos pueden permanecer en infraestructura propia o en otros proveedores y conectarse mediante mecanismos autorizados. La observabilidad y la gobernanza deben considerar esos límites; las API de AWS no revelan por sí solas la configuración interna de un motor externo.

## 4. Arquitecturas e ingeniería de datos

Una arquitectura de datos describe dónde se origina la información, cómo se transforma, dónde persiste y cómo llega a sus consumidores. Un mismo caso de uso puede combinar varios motores y servicios.

### 4.1. Flujos de datos

- **ETL:** extracción, transformación y carga; se transforma antes de cargar al destino.
- **ELT:** extracción, carga y transformación; el destino ejecuta transformaciones.
- **Batch:** procesamiento de conjuntos a intervalos definidos.
- **Streaming:** procesamiento continuo de eventos; la latencia y las garantías de entrega dependen de la arquitectura.

Los pipelines requieren controles de calidad, gestión de errores, registros y mecanismos de reejecución. Un trabajo exitoso no garantiza por sí solo que todas las entradas hayan sido procesadas correctamente.

### 4.2. Patrones de almacenamiento y consumo

| Patrón | Propósito | Ejemplo AWS |
| --- | --- | --- |
| Data lake | Conservar datos heterogéneos en formatos abiertos o archivos para usos posteriores. | S3, Glue Data Catalog, Lake Formation. |
| Data warehouse | Analítica sobre datos modelados y optimizados para consultas. | Redshift. |
| Lakehouse | Combinar almacenamiento de lake con capacidades de tablas, transacciones y gestión analítica. | S3, formatos como Apache Iceberg y motores compatibles. |
| Catálogo de datos | Describir activos, estructura, propietarios y contexto. | Glue Data Catalog, SageMaker Catalog. |
| Data mesh | Enfoque organizacional orientado a dominios, datos como producto y gobernanza federada. | No es un servicio único. |

Ejemplo simplificado: una aplicación registra operaciones en una base relacional; un pipeline deposita datos en S3, registra tablas en un catálogo y permite consultar resultados con un motor analítico. Si otro sistema usa esos datos, debe conocer su significado, procedencia, vigencia y restricciones de uso. [4, 7]



![Figura 3. Flujo de datos de una arquitectura analítica](/data-lens/estado-del-arte/figuras/pipeline-datos.svg)

*Figura 3. Flujo de datos de una arquitectura analítica. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/pipeline-datos.drawio).

## 5. Datos para inteligencia artificial

La calidad y disponibilidad de los datos influyen tanto en el entrenamiento de modelos como en su utilización. En IA generativa, además de los datos con que se entrenó un modelo, pueden existir fuentes externas, documentos, conversaciones y resultados de herramientas.

### 5.1. RAG y recuperación

Retrieval-Augmented Generation (RAG) combina recuperación de información externa con generación. Una implementación habitual sobre documentos sigue dos recorridos: [8–10]

En la ingestión se preparan y representan los documentos para su indexación. Durante la consulta se recuperan fragmentos relevantes, que aportan contexto al modelo de lenguaje para elaborar una respuesta.

![Figura 4. Flujos de ingestión y consulta en RAG](/data-lens/estado-del-arte/figuras/flujo-rag.svg)

*Figura 4. Flujos de ingestión y consulta en RAG. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/flujo-rag.drawio).



Los embeddings representan características semánticas en vectores. La fragmentación determina las unidades de recuperación; el índice y las métricas de similitud influyen en qué contenido se encuentra. No todos los sistemas RAG utilizan exclusivamente vectores: también pueden utilizar búsquedas léxicas, híbridas, grafos o consultas estructuradas.

### 5.2. Knowledge Bases y agentes

Amazon Bedrock Knowledge Bases facilita la conexión de fuentes y mecanismos de recuperación. Según la modalidad, el cliente configura el origen, la preparación, el modelo de embeddings y el almacenamiento vectorial. Un agente añade la posibilidad de seleccionar herramientas o realizar acciones; esto introduce riesgos de permisos, exposición de datos y trazabilidad adicionales. [9–11]

Un problema frecuente es que la fuente original cambia, pero el índice permanece desactualizado. Otros riesgos son documentos sin contexto, fragmentos mal preparados, accesos excesivos, datos sensibles y fallos silenciosos de ingestión. Un diagnóstico técnico debe observar estas condiciones sin confundirlas con una evaluación de la exactitud semántica de la respuesta del modelo.

## 6. Gobernanza de datos e IA

La gobernanza establece derechos de decisión, responsabilidades, políticas y mecanismos para gestionar los datos durante su ciclo de vida. La gobernanza de IA amplía la atención a riesgos y controles de los sistemas que utilizan modelos, incluyendo sus datos, comportamiento, personas y procesos. Ambas se relacionan, pero no son equivalentes. [7, 11–12]

### 6.1. Pilares del diagnóstico

| Pilar | Pregunta orientadora | Ejemplo observable |
| --- | --- | --- |
| Responsabilidad | ¿Existe información para identificar responsables? | Etiquetas y metadatos de activos. |
| Visibilidad | ¿Se conoce qué datos existen y cómo se procesan? | Fuentes, descripción, configuración de ingestión y registros. |
| Calidad | ¿Los datos necesarios están disponibles y actualizados? | Frescura, cobertura del índice y resultados de sincronización. |
| Seguridad | ¿Se aplican controles de protección y acceso? | Cifrado, políticas, roles, exposición y auditoría. |
| Cumplimiento y privacidad | ¿Se pueden identificar restricciones y condiciones de tratamiento? | Sensibilidad, ubicación, retención y eliminación. |

Esta agrupación es una decisión de diseño de Data Lens, no una clasificación oficial universal de AWS ni de NIST.

### 6.2. Calidad, linaje y soberanía

La calidad depende del contexto de uso: exactitud, completitud, consistencia y oportunidad son dimensiones relacionadas pero diferentes. La cobertura de indexación no acredita exactitud semántica. El linaje describe el origen y las transformaciones de un activo; una relación técnica entre recursos no demuestra necesariamente un linaje completo. Los metadatos permiten contextualizar datos y controlar algunos usos.

Residencia indica dónde se almacenan o procesan los datos. Soberanía incorpora además jurisdicción, control y restricciones de acceso o procesamiento. La región declarada de un recurso es evidencia parcial: no determina por sí sola cumplimiento legal, ubicación de todas las copias o transferencias. [11–13]

## 7. Marcos de referencia y buenas prácticas

Los referentes aportan niveles distintos de orientación; no deben utilizarse como si todos fueran instrumentos de medición equivalentes.

| Referente | Propósito | Aporte al diagnóstico |
| --- | --- | --- |
| AWS Data-Driven Everything (D2E) | Acelerar iniciativas basadas en datos y resultados de negocio. | Contextualizar estrategia y adopción, no auditar recursos RAG directamente. |
| AWS Cloud Adoption Framework (CAF) | Desarrollar capacidades organizacionales para adoptar cloud. | Perspectivas de gobierno, plataforma, seguridad y operación. |
| AWS Well-Architected Framework | Orientar decisiones de arquitectura y revisión de workloads. | Prácticas técnicas de seguridad, confiabilidad, operación y otras dimensiones. |
| Generative AI Lens | Especializar la orientación arquitectónica para IA generativa. | Arquitectura de datos, recuperación, protección y operación. |
| Responsible AI Lens | Abordar riesgos y prácticas de IA responsable. | Privacidad, calidad, transparencia y controles de riesgo. |
| Digital Sovereignty Lens | Orientar decisiones de soberanía y control de datos. | Ubicación, control de acceso y tratamiento según restricciones. |
| Agentic AI Lens | Especializar prácticas para sistemas con agentes. | Herramientas, permisos, supervisión y operación. |
| NIST AI RMF 1.0 | Marco de gestión de riesgos de IA, independiente de proveedor. | Funciones Govern, Map, Measure y Manage; contextualización del riesgo y evidencia. |

La relación práctica es: seleccionar una buena práctica pertinente, identificar un atributo observable, determinar una evidencia autorizada y declarar las limitaciones. Una recomendación del marco no se convierte automáticamente en una regla binaria de cumplimiento. [11–17]

## 8. Soluciones tecnológicas existentes

Las herramientas de mercado no resuelven todas el mismo problema. La siguiente comparación es documental, no un benchmark de rendimiento ni una prueba de interoperabilidad.

| Solución | Función principal | Relación con Data Lens |
| --- | --- | --- |
| OpenMetadata | Catálogo, metadatos, linaje y calidad mediante conectores. | Referente de visibilidad y gobierno continuo. |
| Amazon DataZone / SageMaker Catalog | Descubrimiento, publicación y acceso gobernado a activos. | Referente de gobierno integrado en AWS. |
| FlowAMP (AWS Samples) | Ejemplo de descubrimiento y gobierno de agentes IA. | Referente de inventario y evaluación automatizada; muestra, no servicio administrado. |
| AWS Well-Architected Tool y optimization | Revisiones de arquitectura y capacidades de análisis y recomendaciones. | Referentes de diagnóstico basado en buenas prácticas y evidencias. |
| Experiencia de Smarsh | Automatización de revisiones de un workload agéntico con el Agentic AI Lens. | Caso publicado de aplicación de IA a evaluaciones; no producto de catálogo. |

AWS Resource Explorer, Config, Security Hub y CloudWatch aportan inventario, configuración, hallazgos y observabilidad. DataHub y OpenLineage son referencias complementarias de metadatos y linaje. La diferenciación propuesta de Data Lens es su foco acotado en la capa de datos de soluciones IA existentes y la trazabilidad entre evidencia técnica, medición y recomendación. Esto no acredita superioridad sobre otras herramientas. [18–23]

## 9. Data Lens: de la investigación al diagnóstico

Data Lens propone apoyar el diagnóstico técnico de la capa de datos de soluciones de IA existentes. El primer alcance se centra en soluciones RAG sobre AWS, no en un inventario universal de toda base de datos o arquitectura cloud.

### 9.1. Derivación de las mediciones

![Figura 5. Relación entre riesgos, buenas prácticas, indicadores y diagnóstico](/data-lens/estado-del-arte/figuras/derivacion-mediciones.svg)

*Figura 5. Relación entre riesgos, buenas prácticas, indicadores y diagnóstico. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/derivacion-mediciones.drawio).



El proceso parte de los riesgos y necesidades descritos en la investigación, utiliza los marcos como referencia y selecciona indicadores que puedan vincularse a evidencia disponible por servicios. El catálogo de diseño contiene 18 mediciones agrupadas en cinco pilares; dos observaciones adicionales pueden enriquecer el contexto y no deben contarse como mediciones nuevas.

| Pilar | N.º | Medidas del catálogo de diseño |
| --- | --- | --- |
| Responsabilidad | 1 | Etiquetado asociado a identificación de responsables. |
| Visibilidad | 4 | Metadatos adicionales; metadatos documentales; preparación, chunking y embeddings; monitoreo de ingestión. |
| Calidad | 4 | Frescura; cobertura de indexación; fiabilidad de ingestiones; salud y compatibilidad del índice. |
| Seguridad | 6 | Cifrado en reposo y claves; transporte; exposición; permisos; auditoría; protección contra malware. |
| Cumplimiento y privacidad | 3 | Sensibilidad y clasificación; ubicación y soberanía; retención y eliminación. |

Las métricas son una operacionalización propia de buenas prácticas. Por ejemplo, identificar ausencia de metadatos adicionales caracteriza la evidencia disponible; no demuestra necesariamente que el recurso carezca de propietario. La clasificación debe distinguir evidencia insuficiente, aplicabilidad y ausencia de control.

### 9.2. Flujo objetivo

1. Identificar recursos asociados a una solución RAG mediante consultas autorizadas.
2. Recuperar configuraciones y evidencias con permisos de solo lectura, evitando contenido innecesario.
3. Normalizar y medir atributos según el catálogo, conservando procedencia y limitaciones.
4. Mostrar resultados y relaciones técnicas de los activos.
5. Proponer recomendaciones fundamentadas al cruzar evidencia con prácticas pertinentes.

La arquitectura objetivo contempla el uso de IA para redactar recomendaciones sustentadas en evidencia y fuentes técnicas. No supone que un modelo pueda verificar automáticamente toda política de una organización. La recuperación documental y la calidad de las recomendaciones requieren validación. Esta guía distingue el diseño de las capacidades comprobadas; no presenta resultados de pruebas ni información de cuentas, clientes o credenciales.

## Anexo A. Investigación complementaria: TiDB

TiDB es una base SQL distribuida de código abierto desarrollada por PingCAP. Es compatible con el protocolo MySQL y con parte de sus características, pero tiene una arquitectura propia. Admite cargas transaccionales y analíticas (HTAP). [24–27]

### Arquitectura y comparación

![Figura 6. Componentes principales de TiDB](/data-lens/estado-del-arte/figuras/arquitectura-tidb.svg)

*Figura 6. Componentes principales de TiDB. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/arquitectura-tidb.drawio).



| Componente | Función |
| --- | --- |
| TiDB Server | Capa SQL sin estado: interpreta, optimiza y ejecuta consultas. |
| TiKV | Almacén distribuido transaccional de clave-valor, organizado por filas desde la perspectiva SQL. |
| TiFlash | Réplicas columnares para cargas analíticas. |
| Placement Driver (PD) | Coordinación, distribución de regiones y gestión del clúster. |

| Alternativa | Diferencia relevante |
| --- | --- |
| MySQL convencional | TiDB distribuye procesamiento y almacenamiento; la compatibilidad SQL no es total. |
| Aurora MySQL | Aurora usa tecnología administrada de AWS; TiDB tiene capas SQL y almacenamiento distribuidas propias. |
| Data warehouse separado | TiDB puede combinar consultas transaccionales y analíticas mediante TiKV y TiFlash, con compromisos operacionales que deben evaluarse. |

TiDB puede instalarse en infraestructura propia o consumirse mediante TiDB Cloud; existen opciones sobre AWS, sujetas a modalidad y región. Sus capacidades vectoriales permiten almacenar embeddings y recuperar por similitud en modalidades compatibles. PingCAP documenta una integración de RAG con Amazon Bedrock mediante una aplicación; ello no acredita soporte nativo de TiDB como vector store de Bedrock Knowledge Bases. [25–27]

**Interés para Data Lens:** estudiar qué metadatos, permisos, políticas de cifrado, regiones, respaldos y señales de operación ofrece TiDB; distinguir recursos de AWS de recursos administrados por PingCAP. La integración exigiría conectores, credenciales de lectura y pruebas específicas. No forma parte del alcance confirmado del MVP.

## Referencias

Fuentes de consulta técnica y conceptual. Enlaces consultados o recuperados de la investigación documental previa; el alcance y la disponibilidad de servicios cloud pueden variar. Fecha de corte de esta edición: 9 de diciembre de 2026.

1. AWS. [Choosing an AWS database service](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/databases-on-aws-how-to-choose.html).
2. AWS. [Shared responsibility](https://docs.aws.amazon.com/wellarchitected/latest/framework/shared-responsibility.html).
3. AWS. [What is Amazon RDS?](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html).
4. AWS. [Choosing an AWS analytics service](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/analytics-on-aws-how-to-choose.html).
5. AWS. [Database services overview](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/database.html).
6. AWS. [Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html).
7. AWS. [Data strategy framework](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-aws-data/data-strategy-framework.html).
8. Lewis et al. (2020). [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401).
9. AWS. [Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html).
10. AWS. [Turning data into a knowledge base](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-data.html).
11. AWS. [Generative AI Lens: Data architecture](https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/data-architecture.html).
12. NIST (2023). [AI Risk Management Framework 1.0](https://doi.org/10.6028/NIST.AI.100-1).
13. AWS. [Well-Architected documentation and lenses](https://docs.aws.amazon.com/wellarchitected/).
14. AWS. [Data strategy and Data-Driven Everything](https://aws.amazon.com/data/datastrategy/).
15. AWS. [Cloud Adoption Framework](https://aws.amazon.com/cloud-adoption-framework/).
16. AWS. [Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/).
17. AWS. [Generative AI Lens](https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/).
18. OpenMetadata. [Documentation](https://docs.open-metadata.org/).
19. AWS. [Amazon SageMaker and Amazon DataZone](https://docs.aws.amazon.com/datazone/latest/userguide/sagemaker-datazone.html).
20. AWS Samples. [FlowAMP AI agent governance](https://github.com/aws-samples/sample-flowamp-ai-agent-governance).
21. AWS. [Well-Architected Tool](https://docs.aws.amazon.com/wellarchitected/latest/userguide/tool.html).
22. AWS. [Well-Architected optimization](https://docs.aws.amazon.com/wellarchitected/latest/userguide/optimization.html).
23. AWS Architecture Blog. [Automating agentic AI Well-Architected reviews with the AWS Agentic AI Lens (Smarsh)](https://aws.amazon.com/blogs/architecture/automating-agentic-ai-well-architected-reviews-with-the-aws-agentic-ai-lens/).
24. PingCAP. [TiDB architecture FAQs](https://docs.pingcap.com/tidb/stable/tidb-faq/).
25. PingCAP. [TiDB Cloud architecture](https://docs.pingcap.com/tidbcloud/architecture-concepts/).
26. PingCAP. [MySQL compatibility](https://docs.pingcap.com/tidb/stable/mysql-compatibility/).
27. PingCAP. [Integrate TiDB Vector Search with Amazon Bedrock](https://docs.pingcap.com/ai/vector-search-integrate-with-amazon-bedrock/).
28. AWS. [Architecture icons](https://aws.amazon.com/architecture/icons/). Fuente de los iconos del catálogo.

**Nota de alcance editorial:** primera edición de consulta, basada en una síntesis de la investigación de gobernanza, RAG, marcos, herramientas y trazabilidad previamente realizada, ampliada con fundamentos cloud y un catálogo tecnológico. Se preservan los antecedentes originales fuera de este documento.
