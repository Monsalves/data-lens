---
title: Estado del arte — Data Lens
description: Fundamentos de la capa de datos, cloud, AWS y gobernanza para inteligencia artificial.
version: "0.5.0"
date: "2026-12-09"
---

Esta guía técnica reúne conceptos y tecnologías de datos, desde los fundamentos hasta su aplicación en soluciones de inteligencia artificial (IA) sobre AWS. Su finalidad es ofrecer una consulta práctica y conectar la investigación con el propósito de Data Lens. No constituye un catálogo exhaustivo ni un manual de configuración. Los servicios descritos son referentes tecnológicos; su inclusión no implica que el prototipo los evalúe. El anexo A presenta una investigación complementaria independiente sobre TiDB.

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

Un **esquema** es la descripción de la estructura esperada de los datos. En un sistema relacional suele definir tablas, columnas, tipos y restricciones. En un sistema documental puede permitir que distintos documentos tengan distintos campos, sin que ello impida establecer validaciones. El formato JSON tampoco convierte automáticamente una aplicación en NoSQL: un DBMS relacional también puede almacenar y consultar JSON. La decisión depende de la forma en que se necesita consultar y modificar la información.

### 1.2. Modelos y motores de bases de datos

Una base de datos es una colección organizada de información que puede consultarse y actualizarse. El sistema gestor de bases de datos (DBMS) es el software que controla esas operaciones. Una aplicación de ventas, por ejemplo, solicita al DBMS registrar una compra, comprobar el stock y recuperar el historial del cliente, sin tener que buscar y modificar archivos de disco directamente.

Conviene distinguir tres conceptos. El **modelo de datos** define cómo se representa y relaciona la información; el **motor o DBMS** proporciona las operaciones para trabajar con ella; el **servicio o modalidad de despliegue** determina quién lo opera y cómo se consume. PostgreSQL es un DBMS relacional; Amazon RDS puede administrarlo en AWS; instalarlo en un servidor de la empresa es otra modalidad de operación del mismo software. El término motor se usa también, en un sentido más específico, para el componente que se encarga de la persistencia: InnoDB es un motor de almacenamiento de MySQL, no una base de datos independiente. [29–30]

| Componente lógico | Qué hace | Ejemplo en una tienda |
| --- | --- | --- |
| Interfaz de consulta | Recibe instrucciones de lectura o escritura, autentica al cliente y verifica permisos. | Solicitar todos los pedidos de un cliente. |
| Procesamiento de consultas | Interpreta la solicitud, selecciona una estrategia de acceso y obtiene los resultados. | Decidir si utilizar un índice o revisar una tabla. |
| Gestión de almacenamiento | Organiza los datos e índices en memoria y almacenamiento persistente. | Registrar los productos de un pedido. |
| Gestión de concurrencia y transacciones | Coordina operaciones simultáneas y, según el motor, confirma o revierte cambios. | Evitar que dos compras descuenten incorrectamente el mismo stock. |
| Recuperación y protección | Mantiene mecanismos para recuperar datos y restringir operaciones según capacidades y configuración. | Recuperarse de una caída y limitar quién puede consultar datos personales. |

Esta es una visión funcional simplificada: no todos los motores implementan las mismas interfaces, estructuras ni garantías. El DBMS no reemplaza las decisiones de diseño sobre qué datos guardar, cómo relacionarlos y quién debería acceder a ellos.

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

### 1.3. Cómo funcionan los principales modelos de bases de datos

Para comparar las alternativas se utiliza un mismo caso ilustrativo: una tienda digital que registra clientes, pedidos, productos y consultas de soporte. El ejemplo no representa una implementación real ni presupone que una aplicación necesite todos los motores.

#### Bases de datos relacionales

Representan la información en tablas. Cada fila representa un registro, cada columna describe una propiedad y una clave primaria identifica un registro. Una clave foránea puede relacionar una tabla con otra. SQL permite consultar y combinar información mediante operaciones como un JOIN. El motor decide cómo ejecutar estas consultas y administrar índices, transacciones y concurrencia.

**Tabla Clientes**

| ID cliente | Nombre | Ciudad |
| --- | --- | --- |
| C01 | Ana | Temuco |
| C02 | Diego | Villarrica |

**Tabla Pedidos**

| ID pedido | ID cliente | Total |
| --- | --- | --- |
| P101 | C01 | 35.000 CLP |
| P102 | C01 | 12.000 CLP |
| P103 | C02 | 20.000 CLP |

La relación entre ambas tablas permite conocer los pedidos de Ana sin repetir su nombre y ciudad en cada venta. La normalización busca evitar duplicaciones innecesarias y anomalías de actualización. Si Ana cambia de ciudad, se actualiza el registro del cliente en lugar de modificar todos sus pedidos. La desnormalización puede utilizarse deliberadamente para optimizar determinadas lecturas, a cambio de gestionar información redundante.

Los sistemas relacionales también pueden distribuirse horizontalmente mediante arquitecturas específicas. [29–30, 36]

#### Bases de datos documentales

Guardan documentos, frecuentemente con una estructura semejante a JSON. Un documento puede agrupar propiedades de un producto, variantes, dimensiones y otros atributos que no necesariamente existen en todos los productos. Las colecciones organizan esos documentos; el motor permite indexar y consultar campos internos.

Por ejemplo, un catálogo puede guardar un teléfono con memoria, pantalla y batería, y una chaqueta con talla, material y color. Un modelo documental evita tener que crear muchas columnas vacías o tablas auxiliares para cada categoría. Sin embargo, un documento no tiene por qué contener todo: si una entidad cambia de forma independiente o se comparte ampliamente, puede convenir mantener referencias.

MongoDB admite transacciones y referencias; el diseño debe ajustarse al patrón de uso. [31]

#### Clave-valor y bases en memoria

El acceso básico se realiza mediante una clave que identifica un valor. En la tienda, una clave de sesión puede recuperar el carrito del usuario. El motor evita recorrer todos los carritos si conoce la clave exacta. Algunos sistemas ofrecen estructuras adicionales, índices y operaciones atómicas; no todos almacenan datos del mismo modo.

Redis y Valkey mantienen principalmente datos en memoria para reducir el tiempo de acceso y admiten estructuras como listas, conjuntos o hashes. Redis puede conservar información mediante snapshots y registros de operaciones si se configura la persistencia. Memcached se orienta a caché y no es un almacén durable equivalente a un DBMS persistente. DynamoDB, en cambio, es un servicio persistente distribuido cuya clave de partición influye en la distribución de carga.

Una caché no debería convertirse accidentalmente en la única fuente de información crítica. [1, 32]

#### Columnas anchas y datos distribuidos

Apache Cassandra organiza tablas distribuidas mediante claves de partición y, cuando corresponde, columnas de ordenamiento dentro de la partición. El diseño parte de las consultas que se espera realizar: por ejemplo, recuperar los eventos de un dispositivo de una fecha determinada. Las mismas entidades pueden representarse en varias tablas para atender consultas distintas.

La consistencia depende de la configuración; las columnas anchas no son equivalentes al almacenamiento analítico columnar. [33]

#### Bases de datos de grafos

Representan entidades como nodos y relaciones explícitas entre ellos. En un modelo de propiedades, un nodo Cliente puede estar relacionado con una Cuenta y una Dirección. Un sistema antifraude podría explorar si varias cuentas comparten identificadores, direcciones u otros vínculos. En un grafo RDF, la información se expresa mediante triples sujeto, predicado y objeto; sus interfaces y semántica difieren de las de un grafo de propiedades.

Neo4j y Neptune ilustran alternativas con interfaces de grafos diferentes. [34]

#### Bases de series temporales

Organizan mediciones asociadas a un instante, normalmente con identificadores o atributos del origen. En una fábrica, cada sensor puede registrar temperatura, presión y estado cada minuto. Las consultas suelen calcular promedios por intervalo, detectar cambios o recuperar mediciones dentro de una ventana temporal.

Las capacidades de InfluxDB varían por generación del producto. [35]

#### Bases analíticas columnares

Un motor columnar agrupa físicamente los valores de una columna o bloques columnares, a diferencia de la organización orientada principalmente por filas de motores transaccionales tradicionales. Si un analista calcula la suma de las ventas, puede leer las columnas necesarias sin recorrer atributos de clientes que no intervienen en la consulta. Los valores similares también pueden comprimirse eficientemente.

| Ejemplo de organización por filas | Ejemplo de organización por columnas |
| --- | --- |
| P101, C01, 35.000; P102, C01, 12.000; P103, C02, 20.000 | Pedidos: P101, P102, P103; Clientes: C01, C01, C02; Totales: 35.000, 12.000, 20.000 |

ClickHouse es un DBMS SQL analítico; Redshift es un data warehouse administrado. [36]

#### Almacenamiento e índices vectoriales

Un embedding es una representación numérica generada por un modelo a partir de contenido. Si una persona pregunta cómo devolver un producto, el sistema puede buscar representaciones cercanas de documentos sobre devoluciones, aunque el texto no coincida literalmente con las palabras de la pregunta. El índice vectorial ayuda a recuperar candidatos según una medida de similitud o distancia.

La búsqueda exacta compara candidatos según la métrica especificada; los índices de vecinos aproximados (por ejemplo HNSW o IVFFlat cuando el motor los admite) pueden reducir el costo o latencia a cambio de compromisos en recuperación y recursos. La métrica y las dimensiones deben ser compatibles con el modelo de embeddings utilizado. Los filtros de metadatos pueden restringir la recuperación a un ámbito autorizado.

pgvector añade capacidades vectoriales a PostgreSQL; OpenSearch combina búsqueda textual y vectorial. [37–38]

#### SQL distribuido

Mantiene interfaces SQL y garantías transaccionales definidas mientras distribuye datos o procesamiento entre nodos. En una empresa con operaciones en varias ubicaciones, un sistema distribuido puede ayudar a repartir carga o tolerar fallos, según su arquitectura. Las operaciones que abarcan varias particiones requieren coordinación y los fallos de red pueden afectar tiempos de respuesta o disponibilidad.

TiDB y Aurora DSQL son ejemplos de arquitecturas distintas de SQL distribuido. [1, 24–26]

#### Ventajas y limitaciones por modelo

| Modelo | Ventajas | Limitaciones |
| --- | --- | --- |
| Relacional | Integridad referencial, transacciones y consultas flexibles. | Evolución del esquema y distribución de escrituras requieren diseño. [29–30, 36] |
| Documental | Objetos anidados, atributos heterogéneos y lecturas agrupadas. | Validación, duplicación, actualizaciones y referencias. [31] |
| Clave-valor y en memoria | Acceso eficiente por clave; sesiones, contadores y caché. | Consultas no previstas, memoria, expiración y durabilidad. [1, 32] |
| Columnas anchas | Distribución de datos y escrituras sostenidas por partición. | Sin joins generales; claves desbalanceadas y duplicación. [33] |
| Grafos | Recorridos y relaciones de varios saltos. | Modelado de relaciones y costo de recorridos; no siempre aporta a consultas simples. [34] |
| Series temporales | Agregaciones temporales y políticas de conservación. | Cardinalidad, volumen, retención y escrituras tardías. [35] |
| Analítico columnar | Agregaciones sobre muchas filas, lectura selectiva y compresión. | No optimizado necesariamente para actualizaciones puntuales frecuentes. [36] |
| Vectorial | Similitud semántica y recuperación para RAG. | Similitud no implica verdad ni autorización; actualización y evaluación del índice. [37–38] |
| SQL distribuido | SQL y transacciones con posibilidades de distribución horizontal. | Coordinación, latencia, operación y compatibilidad SQL. [1, 24–26] |

### 1.4. Comparación de motores y tecnologías concretas

El siguiente cuadro compara tecnologías representativas, no resultados de benchmarks. Las ventajas y precauciones son criterios cualitativos de diseño. La elección depende de versiones, licencia, disponibilidad, equipo, volumen y patrones de acceso.

#### Motores relacionales

| Motor | Cuándo considerarlo | Fortalezas | Limitaciones o precauciones |
| --- | --- | --- | --- |
| **PostgreSQL** | Sistemas transaccionales, consultas complejas, datos geográficos o vectores mediante extensiones. | SQL avanzado, extensibilidad, integridad, JSON y ecosistema abierto. | Extensiones y configuraciones requieren compatibilidad y operación; escrituras distribuidas necesitan una arquitectura específica. |
| **MySQL** | Aplicaciones web, comercio y sistemas con ecosistema MySQL establecido. | Amplia adopción, transacciones con InnoDB, disponibilidad de herramientas y servicios. | Verificar dialecto SQL, extensiones, replicación y migraciones entre versiones. No es idéntico a PostgreSQL. |
| **MariaDB** | Aplicaciones del ecosistema MySQL y necesidades de software abierto. | Familiaridad de interfaces y alternativas de motores de almacenamiento. | La compatibilidad con MySQL ha divergido; revisar funciones, versiones y migración. |
| **Microsoft SQL Server** | Aplicaciones empresariales integradas con tecnologías Microsoft y herramientas de reporting. | T-SQL, administración y ecosistema empresarial; funciones avanzadas según edición. | Licenciamiento, dependencia de características específicas y compatibilidad en migraciones. |
| **Oracle Database** | Sistemas empresariales existentes con requisitos y aplicaciones Oracle. | Amplias capacidades transaccionales, administración y opciones de alta disponibilidad según licencia. | Licenciamiento y especialización operativa; evaluar dependencia de funciones propietarias. |
| **IBM Db2** | Aplicaciones empresariales que utilizan plataformas y soluciones IBM. | SQL, gestión transaccional y ecosistema corporativo. | Compatibilidad por plataforma, licencias y experiencia especializada. |

PostgreSQL y MySQL comparten el modelo relacional, pero difieren en dialectos, extensiones, mecanismos internos, comportamiento y ecosistema. PostgreSQL utiliza control de concurrencia multiversión (MVCC); MySQL con InnoDB también dispone de transacciones, versiones y mecanismos propios de recuperación. No se debe elegir entre ambos solamente por popularidad ni atribuir una superioridad universal de rendimiento. [29–30, 39–42]

#### Motores y tecnologías especializadas

| Tecnología | Cuándo considerarla | Fortaleza | Precaución |
| --- | --- | --- | --- |
| **MongoDB** | Catálogos heterogéneos y documentos con objetos anidados. | Modelo documental e índices sobre campos. | Equilibrar datos embebidos, referencias y consistencia. |
| **Redis / Valkey** | Caché, sesiones y datos de baja latencia. | Operaciones sobre estructuras en memoria. | Capacidad de memoria, expiración y durabilidad según configuración. |
| **Apache Cassandra** | Eventos con acceso por partición y distribución de escrituras. | Escalabilidad distribuida y modelado dirigido por consultas. | Diseñar particiones y evitar asumir joins generales. |
| **Neo4j** | Fraude, recomendaciones y relaciones de varios saltos. | Modelo de grafo de propiedades y recorridos. | Costos de recorridos, modelo y operación del grafo. |
| **InfluxDB** | Telemetría y métricas por intervalo. | Modelo temporal y consultas especializadas. | Cardinalidad, retención y diferencias entre versiones. |
| **ClickHouse** | Analítica de eventos y agregaciones masivas. | Almacenamiento columnar y consultas analíticas. | No sustituye necesariamente un sistema OLTP. |
| **OpenSearch** | Búsqueda por texto, filtros y vectores. | Índices de búsqueda y recuperación híbrida. | Sincronización, capacidad y diseño de índices. |
| **pgvector** | Búsqueda vectorial junto con datos en PostgreSQL. | Reutilización del entorno relacional y filtros SQL. | Es una extensión, no un motor independiente; revisar indexación y escala. |
| **TiDB** | SQL distribuido y cargas HTAP que lo justifiquen. | Capas SQL, transaccional y analítica distribuidas. | Compatibilidad, operación y latencia de coordinación. |

[1, 24–26, 31–38, 43]

> **Criterio práctico:** si una sola tecnología satisface las necesidades de integridad, acceso, rendimiento y gobierno, partir con ella puede reducir la complejidad. Incorporar un segundo motor se justifica cuando hay una necesidad concreta que compensa los costos de sincronizar, proteger y operar datos en más sistemas.

### 1.5. Cargas de trabajo y almacenamiento

**OLTP** (procesamiento transaccional) se orienta a operaciones frecuentes sobre pocos registros, como registrar una venta. **OLAP** (procesamiento analítico) se orienta a consultas y agregaciones sobre conjuntos amplios, como calcular ventas por región. **HTAP** combina capacidades transaccionales y analíticas, aunque la arquitectura concreta determina los compromisos de rendimiento y consistencia.

Las propiedades **ACID** describen garantías de las transacciones. En una compra, registrar el pedido y descontar stock son cambios relacionados. La atomicidad busca que la transacción se complete como unidad o se revierta; la consistencia exige respetar las restricciones definidas; el aislamiento controla lo que perciben operaciones concurrentes; la durabilidad protege los cambios confirmados conforme a las garantías del sistema. El alcance concreto depende del motor, la operación y la configuración. La consistencia de lectura, la disponibilidad ante fallos y la tolerancia a particiones también deben considerarse al elegir sistemas distribuidos. No debe suponerse que SQL implica un único modelo de consistencia ni que NoSQL carece de transacciones.

El almacenamiento de objetos conserva archivos como objetos con identificadores y metadatos; el almacenamiento de bloques proporciona volúmenes a sistemas de cómputo; el almacenamiento de archivos ofrece directorios y archivos compartidos. Ninguno constituye por sí mismo un DBMS. Un índice facilita localizar información, pero requiere mantenimiento y puede aumentar costos de escritura o almacenamiento.

### 1.6. Índices, particiones, réplicas y respaldos

Estos términos aparecen frecuentemente al evaluar bases de datos y servicios cloud. No son equivalentes y cada uno resuelve un problema diferente.

| Mecanismo | Ejemplo | Beneficio | Compromiso |
| --- | --- | --- | --- |
| Índice | Buscar pedidos por ID de cliente. | Reduce trabajo de ciertas lecturas. | Almacenamiento y mantenimiento adicional en escrituras. |
| Particionamiento | Separar eventos por mes o dispositivo. | Facilita gestión y distribución según diseño. | Particiones desbalanceadas pueden concentrar carga. |
| Réplica | Mantener una copia de datos en otro nodo. | Lectura o disponibilidad según modalidad. | Retraso, coordinación y costo de recursos. |
| Respaldo | Copia recuperable de un estado previo. | Recuperación tras pérdida, borrado o incidente. | Debe protegerse, conservarse y comprobarse su restauración. |
| Caché | Conservar productos consultados frecuentemente. | Reduce carga del motor de origen. | Invalidación, caducidad y coherencia. |

Por ejemplo, replicar una base de datos no evita necesariamente que un borrado accidental se propague a sus réplicas. Un respaldo restaurable permite recuperar una versión anterior, según la política de conservación y los mecanismos disponibles. Un índice no es una copia de seguridad, y una caché puede contener datos desactualizados.

### 1.7. Ejemplo integrado: una tienda digital

Una tienda necesita registrar pedidos y controlar inventario; para ese núcleo puede utilizar una base relacional. Un catálogo con atributos que cambian por categoría podría utilizar documentos, si el motor relacional no cubre convenientemente sus consultas. Las sesiones de clientes pueden aprovechar una caché; el análisis histórico de ventas, un motor analítico; y un asistente de atención, recuperación sobre documentos y vectores.

El ejemplo muestra por qué se habla de persistencia políglota: utilizar más de una tecnología para necesidades distintas. No significa que toda aplicación deba adoptar una arquitectura multimotor. Cada incorporación introduce integraciones, duplicación potencial, políticas de acceso, costos y nuevas necesidades de supervisión.

Para decidir, conviene preguntarse qué operaciones son habituales, qué ocurre si fallan, qué datos deben permanecer consistentes, cuál es el volumen esperado, quién los administra y qué restricciones de seguridad y ubicación existen. Estas preguntas serán relevantes al evaluar servicios cloud en los capítulos siguientes.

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

### 2.3. Ejemplo: el mismo motor, tres formas de operar

Supongamos que una empresa necesita PostgreSQL para registrar ventas. En sus instalaciones debe mantener servidores, red, sistema operativo y DBMS. En EC2, AWS opera la infraestructura física, pero la empresa continúa instalando y administrando PostgreSQL. Con RDS para PostgreSQL, AWS administra tareas de infraestructura y del servicio, mientras el cliente diseña tablas, usuarios, permisos, consultas y políticas de respaldo, entre otras decisiones.

| Criterio | Infraestructura propia | Motor en EC2 | RDS PostgreSQL |
| --- | --- | --- | --- |
| Control del entorno | Amplio, incluido hardware. | Control del sistema operativo invitado y del motor. | Parámetros, versiones y extensiones admitidos por el servicio. |
| Operación | Equipo responsable de toda la plataforma. | Equipo mantiene SO y DBMS. | Parte de la operación se delega al proveedor. |
| Disponibilidad | Se debe diseñar infraestructura y conmutación. | Se debe configurar replicación y recuperación. | Opciones administradas Multi-AZ y réplicas, según modalidad. |
| Evidencia de gobierno | Herramientas y registros propios. | API de infraestructura y mecanismos dentro del SO/DBMS. | API de RDS para configuración del servicio y consultas del motor autorizadas. |

No son equivalentes desde la gobernanza: saber que una instancia EC2 está cifrada no basta para determinar la configuración de roles internos de PostgreSQL. RDS expone ciertas configuraciones mediante su API de administración, pero tampoco permite deducir toda la calidad, contenido o autorización efectiva de la información. [2–3, 44–45]

### 2.4. Disponibilidad y recuperación: qué cambia realmente

Un despliegue de alta disponibilidad utiliza redundancia y mecanismos de conmutación ante fallos. En RDS, una instancia Multi-AZ con standby puede proporcionar conmutación sin que esa réplica esté disponible para consultas de lectura; un clúster Multi-AZ tiene características diferentes. Una réplica de lectura se orienta a distribuir determinadas lecturas, con posibles retrasos según el mecanismo de replicación. Los backups permiten recuperar un estado anterior, pero deben validarse mediante pruebas de restauración. [44–45]

El costo también cambia: en infraestructura propia se consideran compra, mantenimiento y personal; en cloud se pagan los recursos y funciones consumidos conforme a cada modalidad. En un servicio administrado se reduce trabajo operacional, pero puede haber restricciones de acceso al sistema operativo o compatibilidad de extensiones y versiones. Las comparaciones deben incluir el costo de operación total, no solo el precio de la instancia.

### 2.5. Plano de administración y plano de datos

El plano de administración permite crear recursos y consultar configuraciones: por ejemplo, región, cifrado, políticas, etiquetas o configuración de backups. El plano de datos permite leer, escribir o consultar información almacenada: por ejemplo, obtener un pedido de PostgreSQL o leer un objeto de S3.

Esta distinción es clave para Data Lens. Un diagnóstico de solo lectura de configuraciones no requiere necesariamente extraer el contenido de una base de datos. Las mediciones sobre calidad semántica, exactitud de valores o permisos efectivos dentro de un motor pueden necesitar información adicional y autorizaciones diferentes. Limitar permisos y datos consultados reduce exposición; también delimita las conclusiones que pueden emitirse.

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

### 3.4. Cómo funcionan las principales alternativas administradas

El catálogo anterior sirve como referencia rápida. Las siguientes explicaciones permiten comprender qué hay detrás del nombre comercial y por qué dos servicios aparentemente similares no son necesariamente intercambiables.

#### RDS, Aurora y Aurora DSQL

Amazon RDS administra instancias de bases relacionales con motores soportados. El cliente se conecta utilizando las interfaces del motor elegido y configura aspectos permitidos como tamaño, red, parámetros, respaldos y accesos. Una aplicación que ya utiliza MySQL puede considerar RDS para MySQL sin cambiar necesariamente el modelo de datos; la migración aún exige validar versiones, extensiones y compatibilidad.

Aurora ofrece ediciones compatibles con MySQL o PostgreSQL sobre una arquitectura propia de cómputo y almacenamiento distribuido. La capacidad de separar instancias de cómputo del volumen de clúster permite modalidades particulares de lectura, almacenamiento y recuperación. Aurora DSQL, por su parte, es un servicio de SQL distribuido serverless compatible con un subconjunto de PostgreSQL; no debe interpretarse como una edición convencional de Aurora PostgreSQL. [1, 3, 44–46]

| Servicio | Por qué elegirlo | Qué revisar antes |
| --- | --- | --- |
| RDS con motor estándar | Reutilizar aplicaciones y conocimientos de un motor administrado. | Versiones, extensiones, licencias, modalidad de disponibilidad y restricciones operacionales. |
| Aurora | Cargas relacionales que se beneficien de su arquitectura administrada y opciones de escalado. | Compatibilidad, patrón de consultas, costos de I/O y capacidad de escritura. |
| Aurora DSQL | Aplicaciones que necesitan SQL distribuido y su modalidad serverless. | Compatibilidad de SQL, restricciones transaccionales, latencia y disponibilidad regional. |

#### DynamoDB, DocumentDB y ElastiCache

DynamoDB distribuye elementos según claves de partición; admite claves de ordenamiento e índices según diseño. Una aplicación que consulta pedidos por cliente puede diseñar su esquema alrededor de esa operación. DocumentDB almacena documentos y permite consultas mediante APIs compatibles con MongoDB; el motor es propio de AWS, por lo que una aplicación existente debe revisar las operaciones y versiones soportadas.

ElastiCache administra motores en memoria, apropiados para acelerar accesos frecuentes o manejar estados efímeros. No debe confundirse automáticamente con MemoryDB, que se orienta a cargas en memoria con durabilidad distribuida. El diseño debe determinar cuál es la fuente de verdad, cómo se expiran o actualizan copias y qué se hace ante una pérdida del contenido en memoria. [1, 32]

#### Neptune, Keyspaces y Timestream

Neptune facilita consultas sobre relaciones de un grafo, Keyspaces ofrece una interfaz compatible con Cassandra para patrones de acceso por partición y Timestream agrupa alternativas de gestión de datos temporales. En una misma organización pueden resolver necesidades diferentes: investigar relaciones de fraude, consultar eventos de dispositivos y analizar mediciones periódicas, respectivamente. No deberían seleccionarse solamente porque son NoSQL; se debe identificar el modelo y patrón de consulta que justifica cada servicio. [1, 33–35]

#### S3, Redshift, Athena y Glue

S3 conserva objetos, mientras que Redshift proporciona un entorno de consulta SQL analítica y Athena permite consultar datos, principalmente almacenados en S3, sin administrar un clúster de consulta convencional. Glue aporta procesos de integración y un catálogo de metadatos. Estas capacidades pueden combinarse: guardar ventas históricas en S3, registrar sus tablas en Glue Data Catalog y consultarlas mediante Athena.

Una tabla registrada en el catálogo describe datos que pueden permanecer en S3: catalogar no equivale a copiar ni almacenar todas las filas en el catálogo. Del mismo modo, una política de acceso a Athena no garantiza por sí sola acceso correcto a los objetos, al catálogo o a los resultados de consulta. Deben evaluarse los permisos de las capas involucradas. [4, 7]

#### OpenSearch, pgvector y S3 Vectors

Para búsqueda semántica, AWS dispone de alternativas que incluyen motores de búsqueda, bases operacionales con capacidades vectoriales y almacenamiento especializado de vectores. OpenSearch puede atender búsqueda textual y vectorial; Aurora PostgreSQL con pgvector incorpora operaciones de similitud en un entorno relacional; S3 Vectors ofrece almacenamiento y consulta de vectores como capacidad especializada de S3. El costo, latencia, actualización, filtros y compatibilidad con el caso de uso deben contrastarse. No todos los servicios o modalidades de búsqueda vectorial son automáticamente compatibles con cada modalidad de Bedrock Knowledge Bases. [37–38]

| Necesidad | Alternativa a considerar | Compromiso |
| --- | --- | --- |
| Búsqueda por palabras y similitud en un mismo índice | OpenSearch | Operar y actualizar índices; ajustar recursos y relevancia. |
| Consultar datos relacionales y vectores en el mismo entorno | PostgreSQL con pgvector, según servicio y versión | Carga adicional del motor, índices y compatibilidad de extensiones. |
| Conservar y recuperar colecciones de vectores con una interfaz especializada | S3 Vectors | Revisar características de consulta, latencia y restricciones de integración. |



### 3.5. Selección de tecnologías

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

### 4.3. Ejemplo de transformación de datos

Una tienda conserva transacciones en su base operacional. Si desea elaborar un informe de ventas mensual, puede extraer los pedidos, validar importes y estados, normalizar fechas y consolidar los registros en un destino analítico. En ETL, las transformaciones ocurren antes de cargar el destino; en ELT, los datos se cargan primero y se transforman en él. Un flujo de eventos puede procesar cada nueva venta con menor espera, pero necesita gestionar duplicaciones, retrasos y reintentos.

| Etapa | Ejemplo | Evidencia útil para gobierno |
| --- | --- | --- |
| Extracción | Leer pedidos confirmados del origen. | Fuente, permisos y fecha de extracción. |
| Validación | Detectar importes inválidos o registros incompletos. | Reglas, conteos y errores. |
| Transformación | Normalizar campos y calcular categorías. | Versión del proceso y relaciones de origen-destino. |
| Carga | Publicar datos en S3 o warehouse. | Estado de ejecución, destino y controles de acceso. |
| Consumo | Consultar ventas por región o alimentar una aplicación IA. | Usuario autorizado, vigencia y restricciones. |

Un resultado correcto en la consola de orquestación no demuestra que los datos sean exactos: es necesario contrastar registros, reglas, cobertura y propósito de uso. La frescura de los datos, su procedencia y su disponibilidad reaparecerán como preocupaciones específicas del diagnóstico de RAG.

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

## 9. Data Lens: diagnóstico, diseño y funcionamiento

Data Lens propone apoyar el diagnóstico técnico de la capa de datos de soluciones de IA existentes. El primer alcance se centra en soluciones RAG sobre AWS, no en un inventario universal de toda base de datos o arquitectura cloud.

### 9.1. Derivación de las mediciones

#### Del marco de referencia al catálogo técnico

Los marcos y las buenas prácticas orientan qué aspectos deberían considerarse, pero no siempre definen cómo medirlos. Data Lens transforma esas orientaciones en indicadores técnicos observables, dentro del alcance RAG en AWS y con permisos de solo lectura. La investigación identificó 20 áreas de interés en RAG y 10 aspectos de soberanía digital; a partir de ellos se formularon 33 controles conceptuales.

![Figura 5. Derivación y depuración de los indicadores técnicos](/data-lens/estado-del-arte/figuras/f02-embudo-indicadores-v1.0.svg)

*Figura 5. Derivación y depuración de los indicadores técnicos. Elaboración propia; reutilizada del diseño del proyecto de título.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f02-embudo-indicadores-v1.0.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f02-embudo-indicadores-v1.0.drawio).

Se definieron inicialmente 30 mediciones técnicas y 14 observaciones complementarias. De las 30 mediciones, siete se conservaron, 21 se agruparon en nueve conjuntos y dos se retiraron. De las observaciones, 11 se integraron en las mediciones, una dio origen al indicador de protección contra malware y dos se mantuvieron inicialmente como enriquecimientos opcionales. La incorporación de un indicador de salud operativa del índice vectorial permitió alcanzar los 18 grupos finales (7 + 9 + 1 + 1). La revisión posterior de permisos IAM retiró los dos enriquecimientos opcionales y redujo el alcance de algunas consultas, sin cambiar los 18 grupos ni los cinco ámbitos.

| Pilar | N.º | Medidas del catálogo de diseño |
| --- | --- | --- |
| Responsabilidad | 1 | Etiquetado asociado a identificación de responsables. |
| Visibilidad | 4 | Metadatos adicionales; metadatos documentales; preparación, chunking y embeddings; monitoreo de ingestión. |
| Calidad | 4 | Frescura; cobertura de indexación; fiabilidad de ingestiones; salud y compatibilidad del índice. |
| Seguridad | 6 | Cifrado en reposo y claves; transporte; exposición; permisos; auditoría; protección contra malware. |
| Cumplimiento y privacidad | 3 | Sensibilidad y clasificación; ubicación y soberanía; retención y eliminación. |

#### Cómo se convierte una buena práctica en una medición

La operacionalización consiste en definir qué se observa, dónde está la evidencia, cómo se obtiene y qué resultado puede calcularse. No todas las prácticas permiten definir un umbral universal de cumplimiento.

| Paso | Pregunta | Resultado de diseño |
| --- | --- | --- |
| 1. Fundamento | ¿Qué dice la literatura o la buena práctica? | Fuente y aspecto que se desea evaluar. |
| 2. Control conceptual | ¿Qué condición o riesgo interesa observar? | Aspecto de gobierno delimitado. |
| 3. Recursos y alcance | ¿En qué recursos de AWS puede observarse? | Unidad de análisis, servicios y aplicabilidad. |
| 4. Evidencia técnica | ¿Qué campos y operaciones autorizadas aportan información? | Evidencia, permisos de lectura y condiciones de disponibilidad. |
| 5. Indicador | ¿Cómo transformar la evidencia en un resultado reproducible? | Cálculo o caracterización, denominador, estados y límites de interpretación. |

Los vínculos con las fuentes pueden ser de tres tipos: **D (práctica directa)**, cuando existe una recomendación explícita; **O (operacionalización propia)**, cuando el proyecto define cómo medir un aspecto fundamentado; y **C (caracterización contextual)**, cuando se describe un atributo relevante sin imponer una condición universal. Pueden combinarse. La forma de medición no debe atribuirse a AWS o a la literatura cuando fue definida por Data Lens.

#### Ejemplo real del catálogo: CAL-02, frescura de los datos

Wang y Strong destacan la actualidad como una dimensión de calidad contextual; Müller y colaboradores identifican desafíos de calidad durante las etapas de RAG. La Generative AI Lens complementa el fundamento con prácticas de actualización de las fuentes. Data Lens operacionaliza esta necesidad comparando las fechas de modificación de los documentos de S3 con el fin estimado de la última ingesta completada en Bedrock. [11, 50–53]

![Figura 6. Ejemplo de operacionalización del indicador CAL-02: frescura de los datos](/data-lens/estado-del-arte/figuras/cal-02-operacionalizacion-v1.0.svg)

*Figura 6. Ejemplo de operacionalización del indicador CAL-02: frescura de los datos. Elaboración propia; reutilizada del diseño del proyecto de título.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/cal-02-operacionalizacion-v1.0.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/cal-02-operacionalizacion-v1.0.drawio).

| Elemento | Definición para CAL-02 |
| --- | --- |
| Buena práctica | Mantener actualizadas las fuentes de información utilizadas por RAG. |
| Unidad de análisis | Cada fuente de datos S3 asociada a una base de conocimiento de Bedrock. |
| Evidencia de ingesta | Amazon Bedrock, operación ListIngestionJobs: última ingesta COMPLETE y fecha updatedAt como estimación de finalización. |
| Evidencia documental | Amazon S3, operación ListObjectsV2: documentos elegibles y sus fechas LastModified. |
| Cálculo | Porcentaje de documentos elegibles modificados después de la última ingesta completada. |
| Condición de cálculo | Historial y fecha válidos, listado completo, fechas disponibles y al menos un documento elegible. |
| Interpretación | Señal de posibles necesidades de sincronización; no prueba de desactualización efectiva del índice vectorial. |
| Vínculo | O: operacionalización propia fundamentada en las fuentes. |

**Ejemplo ilustrativo:** si 20 de 100 documentos elegibles fueron modificados después de la última ingesta completa, el resultado es **20 / 100 × 100 = 20 %**. Este valor no es un umbral de incumplimiento de AWS ni un resultado de una cuenta real. La frecuencia de actualización requerida depende del caso de uso. El indicador también considera el tiempo desde la última ingesta y el número de documentos elegibles.

La medición no requiere leer el contenido de los documentos. Si el listado es incompleto, no se calcula el porcentaje; si no existen documentos elegibles, el porcentaje no aplica en vez de asignarle cero.

#### Disponibilidad de evidencia e interpretación

| Estado técnico | Significado |
| --- | --- |
| Medida | Se obtuvo toda la evidencia requerida para los indicadores aplicables. |
| Parcialmente medida | Se obtuvo parte de la evidencia, pero quedan elementos sin verificar. |
| No medida | No se obtuvo evidencia suficiente para medir ningún indicador aplicable, o no se pudo determinar aplicabilidad. |
| No aplica | Se comprobó que la medición no corresponde al recurso o configuración. |

Estos estados describen disponibilidad de evidencia, no cumplimiento. La interpretación de una buena práctica corresponde a una etapa posterior y debe considerar el contexto, las fuentes y las limitaciones. Así se conserva la trazabilidad entre investigación, evidencia, indicador y recomendación sin permitir que la IA modifique el diagnóstico original.

### 9.2. Diseño de la solución

El prototipo se organiza alrededor de dos responsabilidades diferentes: producir un diagnóstico técnico reproducible a partir de evidencias y, de forma opcional, generar recomendaciones mediante inteligencia artificial. El diagnóstico no depende del éxito de la inferencia. La arquitectura que se presenta a continuación corresponde al diseño objetivo consolidado el 9 de diciembre de 2026; no certifica que todos sus componentes estén integrados, desplegados o validados.

#### Selección tecnológica

| Capa | Tecnología | Función y motivo de selección |
| --- | --- | --- |
| Interfaz | React, TypeScript y Vite | Aplicación web modular para configurar diagnósticos, visualizar indicadores, relaciones e historial. |
| Backend | Python, FastAPI y Uvicorn | API con contratos de datos y validación; reutilización del núcleo de descubrimiento y evaluación en Python. |
| Persistencia | MongoDB | Conserva diagnósticos y evidencias de estructuras heterogéneas, resultados y recomendaciones vinculadas. |
| Acceso a AWS | Boto3 y Botocore | Consulta autorizada de configuraciones y metadatos de servicios AWS. |
| Inferencia | Amazon Bedrock | Acceso administrado a modelos de lenguaje para generación opcional de recomendaciones. |
| Recuperación documental | AWS Knowledge MCP Server | Consultas a documentación técnica oficial mediante un cliente integrado en el backend. |
| Alojamiento objetivo | Amazon EC2, Linux y Nginx | Despliegue acotado a las necesidades del prototipo, con acceso web mediante HTTPS. |

La selección de FastAPI, React, MongoDB, Bedrock y EC2 responde a una evaluación técnica de alternativas considerando requisitos, compatibilidad, operación, mantenimiento y restricciones del proyecto. No es un benchmark ni una afirmación de superioridad universal. MongoDB, por ejemplo, se eligió por su capacidad de persistir diagnósticos documentales heterogéneos; ello no significa que Data Lens evalúe motores MongoDB en su alcance actual.

### 9.3. Arquitectura de software

#### Contexto del sistema (C4, nivel 1)

El usuario es un consultor técnico que configura y consulta diagnósticos. Data Lens interactúa con la cuenta AWS evaluada para recuperar evidencia autorizada de solo lectura. Amazon Bedrock aporta inferencia opcional mediante una identidad diferenciada de la utilizada para diagnosticar. AWS Knowledge MCP Server es un sistema externo para recuperar documentación pública, no para acceder a la cuenta evaluada.

![Figura 7. Diagrama de contexto del prototipo (C4, nivel 1)](/data-lens/estado-del-arte/figuras/f04-c4-contexto-v1.1.svg)

*Figura 7. Diagrama de contexto del prototipo (C4, nivel 1). Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f04-c4-contexto-v1.1.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f04-c4-contexto-v1.1.drawio).

#### Contenedores (C4, nivel 2)

La arquitectura lógica contiene tres contenedores: frontend, backend y MongoDB. La interfaz consume la API; el backend coordina operaciones y persiste resultados. El cliente MCP forma parte del backend, no es un cuarto contenedor independiente.

![Figura 8. Diagrama de contenedores del prototipo (C4, nivel 2)](/data-lens/estado-del-arte/figuras/f05-c4-contenedores-v1.1.svg)

*Figura 8. Diagrama de contenedores del prototipo (C4, nivel 2). Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f05-c4-contenedores-v1.1.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f05-c4-contenedores-v1.1.drawio).

#### Componentes internos del backend (C4, nivel 3)

El backend separa las responsabilidades para que la recopilación de evidencia, cálculo de indicadores, persistencia y generación de recomendaciones puedan evolucionar sin confundirse entre sí.

| Componente | Responsabilidad |
| --- | --- |
| API REST | Validar solicitudes, contratos y acceso. |
| Orquestador | Coordinar el diagnóstico, identidad y selección de recursos. |
| Descubrimiento | Inventariar recursos e identificar relaciones explícitas y sugeridas. |
| Topología | Delimitar las dependencias del alcance seleccionado. |
| Motor de indicadores | Calcular las mediciones deterministas. |
| Evaluadores y lector AWS | Recuperar evidencia mediante operaciones autorizadas y minimizar los datos consultados. |
| Repositorio de escaneos | Persistir y recuperar diagnósticos, evidencias y resultados asociados. |
| Generador de reportes | Estructurar resultados para consulta y presentación. |
| Recomendador | Preparar evidencia saneada, orientar consultas documentales, coordinar inferencia y validar la salida. |

![Figura 9. Diagrama de componentes del backend (C4, nivel 3)](/data-lens/estado-del-arte/figuras/f06-c4-componentes-v1.1.svg)

*Figura 9. Diagrama de componentes del backend (C4, nivel 3). Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f06-c4-componentes-v1.1.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f06-c4-componentes-v1.1.drawio).

La separación entre componentes permite incorporar nuevas evaluaciones sin exigir que la IA sea responsable del cálculo de los indicadores. Los hechos observados y sus limitaciones permanecen diferenciados de las interpretaciones generadas posteriormente.

### 9.4. Arquitectura de despliegue objetivo en AWS

Se propone una instancia EC2 con Linux, frontend compilado, Nginx para el acceso HTTPS, backend y worker, y MongoDB. La cuenta evaluada es un límite de confianza distinto: la identidad de diagnóstico utiliza una política específica de solo lectura. El servicio de inferencia y el acceso documental tienen responsabilidades independientes.

![Figura 10. Arquitectura de despliegue objetivo del prototipo en AWS](/data-lens/estado-del-arte/figuras/f07-despliegue-aws-v1.1.svg)

*Figura 10. Arquitectura de despliegue objetivo del prototipo en AWS. Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f07-despliegue-aws-v1.1.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f07-despliegue-aws-v1.1.drawio).

El esquema privilegia la simplicidad de alojamiento del MVP. Una EC2 única introduce un punto de fallo y requiere proteger la persistencia, accesos, respaldos y operación; no representa una arquitectura de producción de alta disponibilidad. No debe interpretarse que todos los recursos dibujados están necesariamente presentes en cada solución RAG.

### 9.5. Funcionamiento del diagnóstico

El consultor registra una conexión autorizada, inicia el descubrimiento y selecciona las soluciones que desea evaluar. El sistema identifica recursos y relaciones; las asociaciones sugeridas deben poder revisarse antes de incorporarse al alcance. Una vez delimitada la topología, se recuperan evidencias de configuración y operación y se calculan las 18 mediciones.

![Figura 11. Flujo del diagnóstico técnico](/data-lens/estado-del-arte/figuras/f08-flujo-diagnostico-v1.0.svg)

*Figura 11. Flujo del diagnóstico técnico. Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f08-flujo-diagnostico-v1.0.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f08-flujo-diagnostico-v1.0.drawio).

| Etapa | Resultado esperado |
| --- | --- |
| Conexión y descubrimiento | Identidad autorizada e inventario de recursos y relaciones. |
| Selección y topología | Alcance explícito y dependencias delimitadas. |
| Evaluación | Indicadores, evidencias, procedencia y limitaciones. |
| Persistencia | Diagnóstico conservado y consultable antes de ejecutar IA. |
| Recomendaciones opcionales | Resultado generado y vinculado al diagnóstico, si se solicita. |
| Consulta | Reporte, indicadores, evidencias, recursos e historial. |

Un diagnóstico con evidencia insuficiente no equivale automáticamente a un recurso inseguro o incumplidor. Los resultados deben conservar el significado de sus estados de disponibilidad y aplicabilidad. Si la generación de recomendaciones falla, el diagnóstico persistido continúa disponible y la inferencia puede solicitarse o reintentarse posteriormente, sin alterar los resultados originales.

### 9.6. Diseño del mecanismo de recomendaciones

En lugar de depender exclusivamente de un corpus estático de respuestas, el diseño contempla una recuperación documental guiada por las mediciones. Las investigaciones anteriores se aprovechan para orientar qué temas, servicios y buenas prácticas consultar, no para reemplazar la evidencia real de cada diagnóstico. [47–49]

![Figura 12. Mecanismo de recomendaciones mediante recuperación documental guiada por mediciones](/data-lens/estado-del-arte/figuras/f09-diseno-recomendador-v1.0.svg)

*Figura 12. Mecanismo de recomendaciones mediante recuperación documental guiada por mediciones. Elaboración propia, reutilizada del diseño arquitectónico del proyecto de título; representación del diseño objetivo.* [Ampliar SVG](/data-lens/estado-del-arte/figuras/f09-diseno-recomendador-v1.0.svg) · [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/f09-diseno-recomendador-v1.0.drawio).

El backend selecciona y sanea la evidencia pertinente, añade guías de consulta y envía el contexto al modelo en Bedrock. El modelo puede solicitar búsquedas o lecturas documentales mediante herramientas. Es el cliente MCP del backend quien comprueba y ejecuta esas solicitudes y devuelve los resultados al modelo; Bedrock no establece una conexión directa con el servidor MCP.

| Actor o componente | Qué hace | Límite |
| --- | --- | --- |
| Motor de diagnóstico | Calcula indicadores y conserva evidencia. | No delega la medición al LLM. |
| Recomendador | Prepara contexto, guías y contrato de salida; valida y registra la respuesta. | No modifica los valores persistidos del diagnóstico. |
| Modelo en Bedrock | Interpreta evidencia y solicita consultas pertinentes. | No ejecuta directamente las herramientas MCP ni acciones en la cuenta. |
| Cliente MCP del backend | Verifica argumentos y ejecuta consultas documentales autorizadas. | No envía credenciales, identificadores de cliente ni evidencia sensible al servidor documental. |
| AWS Knowledge MCP Server | Recupera documentación pública de AWS. | No realiza el diagnóstico ni accede a recursos de la cuenta evaluada. |

Por ejemplo, si el diagnóstico identifica cifrado en reposo mediante una clave administrada por AWS, el mecanismo puede consultar prácticas de administración de claves y distinguirlas de los requisitos específicos del caso. No debe declarar un incumplimiento únicamente por no utilizar una clave administrada por el cliente. La recomendación debe referir la medición, su evidencia, el contexto de aplicación y las fuentes realmente recuperadas.

La validación estructural de una salida no demuestra su corrección semántica. Deben comprobarse la correspondencia entre evidencia y afirmaciones, pertinencia de la práctica, referencias, restricciones de acceso, manejo de errores, costo y latencia.

### 9.7. Alcance y estado del diseño

Los diagramas reproducen las versiones consolidadas del diseño del proyecto de título: F04–F07 v1.1 y F08–F09 v1.0. Son representaciones objetivo, no una certificación de la implementación final. La integración del mecanismo MCP, los recorridos de generación opcional y la validación técnica y semántica deben comprobarse con el código integrado y escenarios controlados. Esta edición no realiza una auditoría nueva de la implementación.

La guía conserva únicamente información arquitectónica general y material didáctico; excluye credenciales, datos de cuentas, clientes, evidencias de diagnósticos reales y antecedentes internos de revisión académica.

## Anexo A. TiDB

Investigación tecnológica complementaria e independiente, realizada por encargo. Su propósito es comprender el origen, los fundamentos, la arquitectura y las posibilidades de TiDB, así como las condiciones bajo las cuales resulta razonable adoptarlo.

### A.1. ¿De dónde nace TiDB y qué problema intenta resolver?

En 2015, PingCAP inició el desarrollo de TiDB ante las dificultades de escalar y operar bases de datos relacionales en aplicaciones de gran volumen. El objetivo era conservar el modelo relacional y la experiencia de trabajo con SQL, incorporando distribución de datos y capacidad de crecimiento horizontal. [54, 55]

Para entender esta necesidad, imaginemos un comercio electrónico que registra miles de pedidos. Al principio, una instancia de MySQL puede satisfacer sus necesidades. A medida que crece, aparecen distintas alternativas:

| Estrategia | Qué resuelve | Qué dificultad puede introducir |
| --- | --- | --- |
| Escalamiento vertical | Aumentar CPU, memoria y capacidad de un servidor. | Límite de capacidad y costo creciente. |
| Réplicas de lectura | Repartir consultas de lectura entre instancias. | Las escrituras pueden seguir dependiendo de un primario; puede existir retraso de replicación. |
| Sharding administrado por la aplicación | Dividir los datos entre bases o servidores. | Enrutamiento, consultas entre fragmentos, transacciones y redistribución más complejos. |
| SQL distribuido | Presentar una interfaz SQL sobre varios nodos coordinados. | Mayor complejidad interna y costo de comunicación entre nodos. |

Existe además una segunda dificultad: la misma empresa necesita registrar compras individuales y elaborar informes sobre todas las ventas. Si realiza ambos trabajos en la misma instancia, una consulta analítica intensiva puede competir con las transacciones. Una solución habitual es copiar datos hacia un almacén analítico mediante procesos de integración, lo que introduce componentes adicionales y posibles retrasos.

TiDB aborda ambos problemas con una arquitectura distribuida y, cuando se incorpora TiFlash, con almacenamiento especializado para transacciones y análisis. La publicación técnica de 2020, *TiDB: A Raft-based HTAP Database*, describe esta segunda etapa de su evolución. [55, 56]

### A.2. ¿Qué tipo de base de datos es?

TiDB es un sistema de gestión de bases de datos **relacional, SQL distribuido y de código abierto**. Utiliza el protocolo MySQL y admite numerosas características de su dialecto SQL, pero no es MySQL instalado en varios servidores ni un fork de InnoDB. [24, 26, 56]

| Concepto | Significado en TiDB |
| --- | --- |
| Modelo de datos | Relacional: tablas, filas, columnas, índices y relaciones. |
| Interfaz | SQL y protocolo MySQL, con diferencias de compatibilidad. |
| Motor transaccional | TiKV, almacenamiento distribuido de clave-valor que representa los datos relacionales. |
| Motor analítico | TiFlash, almacenamiento columnar distribuido para consultas analíticas. |
| Distribución | Los componentes cooperan a través de la red; la aplicación puede consultar una sola base lógica. |
| HTAP | Capacidad de ejecutar procesamiento transaccional y analítico sobre los datos operacionales mediante motores especializados. |

La distinción importante es entre el modelo visible para el usuario y la representación física interna: una tabla SQL no deja de ser relacional porque sus registros se codifiquen como claves y valores dentro de TiKV.

### A.3. Arquitectura: cómo se organizan sus componentes

La siguiente figura representa la arquitectura clásica de TiDB. Se utiliza como base conceptual; las ofertas administradas pueden incorporar componentes y mecanismos adicionales.

![Figura 13. Componentes principales de TiDB](/data-lens/estado-del-arte/figuras/arquitectura-tidb.svg)

*Figura 13. Componentes principales de TiDB. Elaboración propia; representación conceptual.* [Archivo editable draw.io](/data-lens/estado-del-arte/figuras/arquitectura-tidb.drawio).

| Componente | Qué hace | Por qué existe |
| --- | --- | --- |
| TiDB Server | Recibe SQL, construye planes de ejecución y combina los resultados. | Separa el procesamiento de consultas del almacenamiento persistente. |
| TiKV | Conserva registros e índices codificados como clave-valor, organizados en fragmentos replicados. | Permite distribuir escrituras y almacenamiento con consistencia. |
| Placement Driver (PD) | Mantiene información de la distribución de datos, coordina su ubicación y asigna marcas de tiempo transaccionales. | Permite localizar los datos y administrar el equilibrio y la replicación del clúster. |
| TiFlash | Mantiene réplicas columnares de tablas seleccionadas y procesa operaciones analíticas. | Reduce el trabajo de leer y agregar grandes volúmenes de datos desde el motor transaccional. |

**Separación de cómputo y almacenamiento.** En la arquitectura clásica, los servidores SQL no guardan de forma persistente los registros de usuario. Por ello se pueden agregar servidores TiDB si el cuello de botella está en el procesamiento de consultas, o nodos de almacenamiento si el problema está en capacidad y trabajo de almacenamiento. La mejora no es necesariamente proporcional: depende del patrón de acceso, la red y la distribución de la carga. [56–58]

#### ¿Cómo se ejecuta una consulta?

Supongamos que una aplicación solicita el pedido número 105:

1. La aplicación envía una consulta SQL a un servidor TiDB mediante un cliente compatible.
2. El servidor interpreta la instrucción y decide un plan de ejecución, por ejemplo utilizar el índice de la clave primaria.
3. A partir de la información de distribución, que puede estar en caché y se mantiene con ayuda de PD, localiza el fragmento correspondiente.
4. TiKV recupera el registro; el servidor SQL devuelve el resultado a la aplicación.

Una consulta compleja puede necesitar datos de múltiples fragmentos. El motor intenta ejecutar operaciones cerca de los datos cuando es posible y reunir resultados parciales, reduciendo transferencias innecesarias. [57]

### A.4. Distribución de datos, consistencia y tolerancia a fallos

TiKV organiza el espacio ordenado de claves en intervalos llamados **Regions**. Una Region es una unidad interna de almacenamiento y distribución; no equivale a una región geográfica de AWS ni necesariamente a una tabla completa. PD coordina la ubicación de estos fragmentos, que pueden dividirse, moverse y reequilibrarse a medida que crece el clúster. [58]

Cada Region se replica mediante Raft, un protocolo de consenso distribuido. En un ejemplo simplificado con tres réplicas votantes, una actúa como líder y las demás reciben los cambios. El acuerdo de una mayoría permite confirmar modificaciones; si el líder falla y sigue existiendo una mayoría disponible, puede elegirse otro. Sin mayoría, el grupo afectado no puede seguir confirmando escrituras normalmente.

| Mecanismo | Problema que aborda |
| --- | --- |
| Particionamiento en Regions | Evitar concentrar todos los datos en un solo nodo. |
| Replicación por Raft | Mantener un historial acordado entre réplicas de un fragmento. |
| Transacciones distribuidas | Coordinar cambios atómicos que pueden involucrar varios fragmentos. |
| MVCC (control de concurrencia multiversión) | Conservar versiones para que las lecturas puedan operar sobre vistas consistentes. |
| Marcas de tiempo | Ordenar versiones y coordinar vistas transaccionales. |

Raft y las transacciones distribuidas cumplen funciones distintas: Raft replica cada grupo, mientras que el protocolo transaccional coordina operaciones que pueden abarcar varios grupos. TiDB admite modos de transacción optimista y pesimista; la semántica de aislamiento y los conflictos deben revisarse para cada aplicación. [58, 59]

**Ejemplo de transferencia.** Descontar dinero de una cuenta y abonarlo en otra exige que ambas modificaciones se confirmen como una unidad, aunque los registros estén en nodos distintos. Esta propiedad evita que el diseño de la aplicación dependa de conocer la ubicación física de cada cuenta.

La alta disponibilidad no es equivalente a un respaldo: una eliminación accidental puede propagarse a las réplicas. Por ello siguen siendo necesarios respaldos, pruebas de restauración y una estrategia de recuperación ante desastres.

### A.5. HTAP: por qué existen dos motores de almacenamiento

OLTP (*Online Transaction Processing*) corresponde a operaciones transaccionales cortas y frecuentes, como insertar un pedido o actualizar inventario. OLAP (*Online Analytical Processing*) corresponde a consultas que suelen recorrer y agregar muchas filas para generar informes. HTAP (*Hybrid Transactional/Analytical Processing*) intenta atender ambas cargas dentro de un mismo sistema de datos. [55, 60]

| Aspecto | OLTP — TiKV | OLAP — TiFlash |
| --- | --- | --- |
| Ejemplo | Consultar el pedido 105. | Calcular ventas por categoría durante un año. |
| Patrón predominante | Acceso selectivo a registros e índices. | Escaneo de conjuntos amplios y agregaciones. |
| Organización | Orientada a filas desde la perspectiva relacional. | Orientada a columnas. |
| Beneficio | Acceso eficiente a los atributos de registros concretos. | Leer únicamente las columnas requeridas y ejecutar cálculos analíticos. |

Supongamos una tabla pedidos con identificador, cliente, fecha, estado y monto. Para recuperar un pedido completo interesa acceder al registro individual. Para calcular el total de ventas por fecha interesan principalmente fecha y monto; un motor columnar puede evitar leer otros atributos.

TiFlash no es una base independiente que la aplicación deba alimentar manualmente. En la arquitectura clásica recibe los cambios de TiKV mediante réplicas Raft de tipo *learner*. La replicación es asíncrona, pero el mecanismo de lectura consistente controla que la réplica pueda atender la versión solicitada. Esto no implica ausencia de retrasos: una consulta puede esperar a que la réplica alcance la versión necesaria. TiFlash debe configurarse para las tablas que lo requieran. [55, 60]

El optimizador SQL puede escoger un motor según el plan de ejecución. El objetivo es mantener una visión lógica común de los datos, reducir la necesidad de duplicar ciertos pipelines y evitar parte de la competencia por recursos entre transacciones y análisis. No elimina por definición los almacenes analíticos externos ni los procesos de integración de datos.

### A.6. Ejemplo integral: pedidos y análisis de ventas

El siguiente SQL es ilustrativo; no corresponde a una prueba ejecutada ni a un benchmark.

```sql
CREATE TABLE pedidos (
  id BIGINT PRIMARY KEY,
  fecha DATE NOT NULL,
  categoria VARCHAR(100),
  monto DECIMAL(12, 2) NOT NULL
);

INSERT INTO pedidos VALUES
  (105, '2026-12-09', 'Tecnologia', 35000.00);

-- Lectura transaccional
SELECT * FROM pedidos WHERE id = 105;

-- Habilitar una replica analitica donde exista TiFlash
ALTER TABLE pedidos SET TIFLASH REPLICA 1;

-- Consulta analitica
SELECT categoria, SUM(monto) AS ventas
FROM pedidos
GROUP BY categoria;

-- Inspeccionar el plan elegido por el optimizador
EXPLAIN SELECT categoria, SUM(monto)
FROM pedidos GROUP BY categoria;
```

La inserción y la consulta por identificador ilustran la operación transaccional. Una vez disponible la réplica analítica, la agregación podría ejecutarse mediante TiFlash si el optimizador lo considera conveniente. EXPLAIN permite comprobar el plan en lugar de asumir que toda consulta analítica utiliza automáticamente ese motor. [61]

### A.7. TiDB frente a otras alternativas

| Tecnología | Diferencia respecto de TiDB | Cuándo considerarla |
| --- | --- | --- |
| MySQL / InnoDB | Motor relacional tradicional; las réplicas o estrategias de fragmentación tienen modelos operativos distintos. | Aplicaciones con requisitos conocidos y capacidad suficiente en una arquitectura más simple. |
| Amazon Aurora MySQL | Servicio administrado compatible con MySQL que separa el cómputo del almacenamiento distribuido, con topología de escritura y lectura propia. | Aplicaciones centradas en AWS que buscan operación administrada y compatibilidad con MySQL. |
| CockroachDB | SQL distribuido con interfaz compatible con PostgreSQL y diseño transaccional propio. | Aplicaciones que requieren SQL distribuido y prefieren el ecosistema PostgreSQL. |
| Data warehouse (por ejemplo, Amazon Redshift) | Especializado en análisis de grandes volúmenes, habitualmente alimentado desde otras fuentes. | Analítica empresarial, múltiples orígenes e históricos extensos. |
| TiDB | Combina distribución transaccional y almacenamiento analítico dentro de la arquitectura clásica. | Cargas relacionales con crecimiento horizontal o necesidades mixtas justificadas. |

La comparación es arquitectónica, no un ranking de rendimiento. No se puede afirmar que TiDB sea más rápido o más barato en todos los escenarios. La decisión requiere medir la carga real, latencia, volumen, concurrencia, disponibilidad y costo total. [24–26, 44–46, 56, 62]

### A.8. Despliegue y relación con AWS

TiDB y TiDB Cloud no son lo mismo. El primero es el sistema de base de datos; el segundo es la oferta administrada de PingCAP.

| Modalidad | Qué significa |
| --- | --- |
| TiDB Self-Managed | La organización instala y opera los componentes en infraestructura propia o cloud, por ejemplo máquinas EC2. |
| TiDB Cloud | PingCAP ofrece modalidades administradas en proveedores cloud compatibles, con capacidades que dependen del producto contratado. |
| TiDB Cloud BYOC (Bring Your Own Cloud) | Separa el plano administrado por PingCAP del plano de datos desplegado en la cuenta cloud del cliente, según las condiciones de la oferta. |

Ejecutar TiDB sobre AWS no lo convierte en un motor de Amazon RDS ni en Amazon Aurora. Es necesario distinguir quién opera el clúster, dónde residen los datos, qué conectividad se requiere y quién mantiene respaldos, actualizaciones y controles de acceso. Las regiones, modalidades y funciones disponibles deben verificarse antes de contratar. La arquitectura clásica explicada aquí tampoco debe extrapolarse sin comprobación a cada producto TiDB Cloud ni a la arquitectura TiDB X. [25, 56, 63]

### A.9. Búsqueda vectorial e inteligencia artificial

TiDB también documenta capacidades de almacenamiento y búsqueda de vectores para modalidades compatibles. Un embedding representa numéricamente un texto, imagen u otro contenido; una consulta de similitud recupera elementos cercanos en ese espacio vectorial. La base puede almacenar el vector junto con identificadores y metadatos relacionales, permitiendo combinar filtros SQL con recuperación semántica. [64]

En una aplicación RAG, un modelo de embeddings transforma documentos y consultas en vectores; la aplicación recupera los fragmentos pertinentes de la base y se los entrega al modelo generativo como contexto. PingCAP publica un ejemplo que combina TiDB Vector Search con Amazon Bedrock. Esto es una integración a través de la aplicación, no evidencia de que TiDB sea un vector store nativo de Amazon Bedrock Knowledge Bases. [27, 64]

Las capacidades exactas de índices, dimensiones, distancias, versiones y planes requieren revisar la documentación correspondiente. El motor analítico TiFlash y la búsqueda vectorial son conceptos diferentes: el primero sirve a cargas analíticas columnares y la segunda busca similitud entre representaciones numéricas.

### A.10. Ventajas, limitaciones y criterios de adopción

| Ventajas potenciales | Limitaciones y condiciones |
| --- | --- |
| Crecimiento horizontal de capacidad SQL y almacenamiento. | Coordinación distribuida, latencia de red y posibles concentraciones de carga en claves específicas. |
| Compatibilidad con clientes y numerosas consultas MySQL. | No existe equivalencia completa: se deben probar características, procedimientos almacenados, semántica de transacciones y herramientas de migración. |
| Replicación y recuperación ante fallos de nodos. | Depende de disponer de una topología adecuada, réplicas suficientes y mecanismos operativos de recuperación. |
| Analítica sobre datos operacionales con TiFlash. | Almacenamiento adicional, retraso de replicación y consumo de recursos de las réplicas analíticas. |
| Posibilidad de reunir datos relacionales y vectores. | La funcionalidad concreta depende de la versión y modalidad; no sustituye automáticamente a soluciones vectoriales especializadas. |

TiDB merece evaluación cuando una aplicación relacional enfrenta restricciones reales de escala o necesita combinar transacciones y análisis con datos recientes. Para una aplicación pequeña, de carga estable y sin consultas analíticas exigentes, un sistema relacional convencional puede ser más sencillo y económico.

Antes de adoptarlo conviene probar el rendimiento de las consultas, medir latencias de escritura y lectura, comprobar compatibilidad SQL, simular fallos, verificar restauraciones y estimar el costo del clúster. Esta investigación explica los mecanismos y sus compromisos; no acredita resultados experimentales ni constituye una recomendación de compra.

### A.11. Síntesis para recordar

TiDB es una base de datos relacional distribuida que separa el procesamiento SQL de la persistencia. TiKV distribuye y replica los datos transaccionales; PD coordina su ubicación y las marcas de tiempo; TiFlash añade una representación columnar para analítica. El sistema busca que el crecimiento y las cargas mixtas no obliguen necesariamente a fragmentar manualmente la aplicación o mantener una base analítica completamente separada.

Para profundizar, se recomienda comenzar por la introducción oficial [56], continuar con la arquitectura y el almacenamiento [57, 58] y terminar con la publicación técnica de 2020 [55]. Las referencias [59–64] permiten explorar transacciones, HTAP, despliegue y búsqueda vectorial.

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

29. PostgreSQL. [Introducción al control de concurrencia multiversión](https://www.postgresql.org/docs/16/mvcc-intro.html).
30. Oracle MySQL. [Introduction to InnoDB, MySQL 8.4](https://dev.mysql.com/doc/refman/8.4/en/innodb-introduction.html).
31. MongoDB. [Best practices for data modeling](https://www.mongodb.com/docs/manual/data-modeling/best-practices/).
32. Redis. [Persistence](https://redis.io/docs/latest/management/persistence/).
33. Apache Cassandra. [Data modeling introduction](https://cassandra.apache.org/doc/stable/cassandra/developing/data-modeling/intro.html).
34. Neo4j. [What is a graph database?](https://neo4j.com/docs/getting-started/graph-database/).
35. InfluxData. [Documentación y conceptos de series temporales](https://docs.influxdata.com/).
36. ClickHouse. [Row vs column databases](https://clickhouse.com/resources/engineering/row-vs-column-database).
37. pgvector. [Documentación del proyecto](https://github.com/pgvector/pgvector).
38. AWS. [Choosing a vector database for your generative AI applications](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/vector-database-guide.html).
39. Microsoft. [SQL Database Engine](https://learn.microsoft.com/en-us/sql/database-engine/sql-database-engine).
40. MariaDB. [Documentation](https://mariadb.com/docs/).
41. Oracle. [Oracle Database documentation](https://docs.oracle.com/en/database/).
42. IBM. [Db2 documentation](https://www.ibm.com/docs/en/db2).
43. OpenSearch. [Documentation](https://docs.opensearch.org/).
44. AWS. [Scaling and high availability in Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/scaling-ha.html).
45. AWS. [Multi-AZ DB instance deployments](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html).
46. AWS. [Aurora availability and durability](https://docs.aws.amazon.com/rds/latest/auroraextendedcontent/aurora-features-availability.html).

47. AWS. [AWS Knowledge MCP Server generally available](https://aws.amazon.com/about-aws/whats-new/2025/10/aws-knowledge-mcp-server-generally-available/).
48. AWS Labs. [AWS Knowledge MCP Server](https://awslabs.github.io/mcp/servers/aws-knowledge-mcp-server).
49. AWS. [Client-side tool use in Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-client-side.html).

50. Wang, R. Y., y Strong, D. M. (1996). [Beyond accuracy: What data quality means to data consumers](https://doi.org/10.1080/07421222.1996.11518099). Journal of Management Information Systems, 12(4), 5–33.
51. Müller, L., Holstein, J., Bause, S., Satzger, G., y Kühl, N. (2025). [Data quality challenges in retrieval-augmented generation](https://aisel.aisnet.org/icis2025/da_bus/da_bus/9). ICIS 2025 Proceedings.
52. AWS. [ListIngestionJobs — Amazon Bedrock API Reference](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent_ListIngestionJobs.html).
53. AWS. [ListObjectsV2 — Amazon S3 API Reference](https://docs.aws.amazon.com/AmazonS3/latest/API/API_ListObjectsV2.html).

54. PingCAP. [Historia y origen de la compañía](https://www.pingcap.com/about-us/).
55. Huang et al. (2020). [TiDB: A Raft-based HTAP Database](https://www.vldb.org/pvldb/vol13/p3072-huang.pdf). Proceedings of the VLDB Endowment, 13(12), 3072–3084.
56. PingCAP. [What is TiDB Self-Managed](https://docs.pingcap.com/tidb/stable/overview/).
57. PingCAP. [TiDB Computing](https://docs.pingcap.com/tidb/stable/tidb-computing/).
58. PingCAP. [TiDB Storage](https://docs.pingcap.com/tidb/stable/tidb-storage/).
59. PingCAP. [Transactions](https://docs.pingcap.com/tidb/stable/transaction-overview/).
60. PingCAP. [TiFlash Overview](https://docs.pingcap.com/tidb/stable/tiflash-overview/).
61. PingCAP. [Quick Start with TiDB HTAP](https://docs.pingcap.com/tidb/stable/quick-start-with-htap/) y [Query Execution Plan Overview](https://docs.pingcap.com/tidb/stable/explain-overview/).
62. Cockroach Labs. [Architecture Overview](https://www.cockroachlabs.com/docs/stable/architecture/overview).
63. PingCAP. [What is TiDB Cloud](https://docs.pingcap.com/tidbcloud/tidb-cloud-intro/) y [TiDB Cloud Glossary](https://docs.pingcap.com/tidbcloud/tidb-cloud-glossary/).
64. PingCAP. [Vector Search Overview](https://docs.pingcap.com/tidbcloud/vector-search-overview/).

**Nota de alcance editorial:** edición de consulta ampliada, basada en una síntesis de la investigación de gobernanza, RAG, marcos, herramientas y trazabilidad previamente realizada, ampliada con fundamentos cloud y un catálogo tecnológico. Se preservan los antecedentes originales fuera de este documento.
