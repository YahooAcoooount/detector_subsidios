# Plan maestro · Detector de Subsidios Colombia

Propuesta para aprobación · 25 de noviembre de 2026

## Cola activa

Actualizada el 2 de enero de 2027. Los PR #139–#150 están integrados en `main`; el merge de #150 es `441bd6b575f0e4de8d3c9635df298f5dcb858adc`. Esta continuación parte de esa base exacta en la rama aislada `andr3syah-candidate-review-flow`. Revisa [PROGRESS.md](PROGRESS.md) para el alcance, la validación, los conteos y el siguiente paso.

| Orden | Estado | Tarea | Resultado verificable |
| --- | --- | --- | --- |
| 1 | Integrado · #144 | Convertir páginas universitarias/cooperativas y convocatorias observadas en candidatos de revisión trazables, sin publicarlos como fichas nuevas. | Siete snapshots, tres pistas crudas y cero altas públicas. PR [#144](https://github.com/YahooAcoooount/detector_subsidios/pull/144), rama `sevencallturtle-ops-aid-catalogue-expansion`, base `83749e45e98f76e0803b2c335ccd276a98935db3`, implementación `9a1ee061166ee49e358373fb3ca1146c8e4e1bc6`; merge `6011cdfb74a7ced28e9b4fa72653e135d68592c6`. |
| 2 | Integrado · #145 | Verificar candidatos y actualizar solo registros existentes con evidencia oficial posterior a #144. | Rama `sevencallturtle-ops-verify-publish-aid-candidates`, base `6011cdfb74a7ced28e9b4fa72653e135d68592c6`, commit de código validado `96bd061cf9a0d88078007ece0c45f331c3247c80`; merge `120b37a593bb736bf9b7c13442979db20262b638`. Dos China snapshots coinciden con el catálogo; cinco siguen en revisión. Cero oportunidades nuevas; Fondo Emprender 168 recibió actualización de plazo, presupuesto y requisitos conforme a su Adenda No. 1. PR [#145](https://github.com/YahooAcoooount/detector_subsidios/pull/145), autor `sevencallturtle-ops`, destino `main`. |
| 3 | Integrado · #146 | Reconciliar el snapshot CSC de doctorado con evidencia oficial pública y auditar los enlaces de candidatos/beneficios existentes sin duplicar fichas. | Rama `sevencallturtle-ops-verify-public-aid-catalog-growth`, base exacta `120b37a593bb736bf9b7c13442979db20262b638`, implementación validada `cf74119482e705e89eb2d959718d1c3a6ad496e9`; PR [#146](https://github.com/YahooAcoooount/detector_subsidios/pull/146), autor `sevencallturtle-ops`, destino `main`, integrado en `f7dd90585bcee851adc4d11b67e0191e24e222fa`. |
| 4 | Integrado · #147 | Ampliar la revisión manual a personas mayores con un candidato oficial de Colombia Mayor y hacer visible su categoría; auditar la cobertura automatizada y la salida pública sin ejecutar Gemini ni tocar una base remota. | PR [#147](https://github.com/YahooAcoooount/detector_subsidios/pull/147), autor `sevencallturtle-ops`, destino `main`, integrado en `48ba5d9ab6cb10e596913318fb830f3a22adb8c2`. Ocho snapshots curados, seis sin coincidencia de catálogo, dos CSC ya catalogados y cero altas públicas. |
| 5 | Integrado · #148 | Evitar que los rótulos de población objetivo en metadatos de dataset se confundan con PII, sin relajar el filtro de columnas sensibles; reportar motivos de omisión en el descubridor local. | PR [#148](https://github.com/YahooAcoooount/detector_subsidios/pull/148), autor `Andr3sYah`, destino `main`; base `48ba5d9ab6cb10e596913318fb830f3a22adb8c2`, implementación `65ac66d4e548199c0a63533df367b3592d82a101`; integrado en `c61fa8f9d0c30c4aa73d3608b9f82617d2451537`. |
| 6 | Pendiente · revisión humana | Verificar estado, montos y criterios vigentes de Colombia Mayor por municipio antes de cualquier promoción. | La página oficial describe inscripción municipal y priorización cuando hay cupos; no acredita ventana, formulario operativo, monto vigente ni disponibilidad local. |
| 7 | Pendiente · sujeto a permiso | Automatizar más fuentes de vivienda, municipalidades, emprendimiento, universidades y cooperativas. | Activar una fuente solo con términos de automatización/reutilización documentados y robots permitidos. Las fuentes con autorización pendiente y los datasets históricos siguen deshabilitados como oportunidades. |
| 8 | Pendiente en entorno autorizado | Aplicar migraciones `0019`–`0022` y verificar la primera ejecución programada. | No ejecutar hasta confirmar destino y secretos de Actions; la rama no aplica migraciones remotas. La cadencia ya es quincenal (mínimo 14 días); Gemini sigue fuera de las páginas públicas. |
| 9 | Pendiente · revisión humana | Verificar formularios, elegibilidad completa, condiciones y duplicados para candidatos existentes. | MEXT, Hungría y ambas becas CSC reportaron «Abierta» en las páginas ICETEX consultadas el 1 de enero de 2027; confirmar canales de postulación antes de promover. Las páginas de Prosperidad Social no demuestran una ventana vigente. |
| 10 | Pendiente | Convertir solo oportunidades confirmadas en fichas del catálogo. | Cada alta tiene edición o condición evergreen y elegibilidad confirmadas, citas y duplicados revisados; jamás publicar directamente desde Gemini o fechas inferidas. |
| 11 | Integrado · #149 | Persistir todos los candidatos únicos de cada corrida antes de aplicar el límite de clasificación, sin elevar la cuota ni publicar automáticamente. | PR [#149](https://github.com/YahooAcoooount/detector_subsidios/pull/149), autor `Andr3sYah`, destino `main`, integrado en `0db3153fd14e456f4bb4e13df5142706eee416fd`. |
| 12 | Integrado · #150 | Registrar decisiones humanas auditables para candidatos persistidos, con evidencia HTTPS institucional; reabrir la cola si cambia el extracto revisado y mantener toda decisión fuera del catálogo. | PR [#150](https://github.com/YahooAcoooount/detector_subsidios/pull/150), autor `Andr3sYah`, destino `main`; merge `441bd6b575f0e4de8d3c9635df298f5dcb858adc`. |
| 13 | En progreso | Hacer utilizable la cola humana de candidatos persistidos con paginación real y un enlace al workflow de revisión del repositorio canónico. | La lectura de revisión estaba limitada a los primeros 100 registros sin navegación; la página apuntaba al alias antiguo del repositorio. Validar conteos, paginación, URL y estados vacíos sin base remota. |

No se ejecutó el lote programado contra Socrata/Gemini ni se consultó una base remota. Se revisaron manualmente páginas oficiales públicas y se guardaron extractos acotados como fixtures; no se accedió a formularios, no se aplicaron migraciones ni hubo despliegue. Ver [PROGRESS.md](PROGRESS.md) para la evidencia, la validación y el destino de publicación.

## Objetivo y alcance

Centralizar oportunidades públicas colombianas verificables y ayudar a cada persona a identificar coincidencias con requisitos oficiales. Empezar con fuentes nacionales y ampliar a Medellín y Antioquia. La experiencia pública será anónima, accesible, responsive, en español de Colombia y ligera para conexiones lentas.

El catálogo distinguirá subsidios no reembolsables, transferencias, becas, créditos, créditos condonables, descuentos, formación gratuita, convocatorias competitivas, beneficios sujetos a selección y programas permanentes. Las categorías abarcan vivienda, educación y becas, empleo, emprendimiento, agricultura y desarrollo rural, alimentación, transferencias, adultos mayores, juventud, familias, discapacidad, víctimas, formación tecnológica, cultura, deporte, conectividad, servicios públicos, financiamiento y programas municipales.

## Diseño propuesto

Una aplicación Next.js App Router con TypeScript estricto, React, Tailwind y componentes shadcn/ui según se necesiten. PostgreSQL en Neon, Drizzle para esquema y migraciones, Zod para contratos y formularios. Recolección TypeScript en el mismo repositorio mediante fetch y Cheerio. Playwright se reserva para E2E y para fuentes que lo requieran y admitan. Para PDF textual se evaluará pdfjs-dist con fixtures; documentos escaneados pasan a revisión. Extracción determinista mediante selectores, diccionarios, patrones y validaciones. Ninguna dependencia de IA de pago.

La cadena será fuente registrada → adaptador → normalización y evidencia → reconciliación y versión → repositorio de lectura → directorio, ficha, calendario, territorio y asistente. La sincronización será incremental y reanudable. Los cambios ambiguos quedan en revisión. Ver [arquitectura](docs/ARCHITECTURE.md), [modelo de datos](docs/DATABASE.md) e [inventario de fuentes](docs/DATA_SOURCES.md).

Entorno previsto: DATABASE_URL para persistencia, DATABASE_URL_UNPOOLED si las migraciones lo requieren, SOCRATA_APP_TOKEN opcional, CRON_SECRET solo para un endpoint programado y variables AUTH_* cuando se active administración. Ver [configuración](docs/ENVIRONMENT.md).

## Fases, dependencias y aceptación

Estados permitidos: PENDIENTE, EN PROGRESO, EN VALIDACIÓN, COMPLETADO y BLOQUEADO. Cada fila tiene un criterio observable.

| ID | Trabajo | Depende de | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| F0.1 | Inspeccionar Git y presencia de archivos de entorno | — | COMPLETADO | Inventario y destino de publicación registrados en PROGRESS.md |
| F0.2 | Probar fuentes piloto, revisar reutilización y cuotas | F0.1 | COMPLETADO | Evidencia de acceso, límites y pendientes documentados |
| F0.3 | Elaborar plan, arquitectura, datos y traspaso | F0.2 | COMPLETADO | Documentos enlazados con criterios y dependencias |
| F0.4 | Aprobar plan maestro | F0.3 | COMPLETADO | Aprobación explícita del usuario |
| F0.5 | Publicar documentación | F0.3 | COMPLETADO | Documentación publicada en `Andr3sPA/detector_subsidios`; SHA de `main` verificado: `87ea7fe8b2ae461b52abd55d5510cff99ff79625` |
| F1.1 | Esqueleto Next.js, TS, Tailwind, lint, Vitest y Playwright | F0.4 | COMPLETADO | Lockfile, scripts, versiones compatibles y arranque reproducible |
| F1.2 | Configuración Neon/Drizzle y migración inicial | F1.1 | COMPLETADO | Migración en base de prueba y ejemplo de entorno sin secretos |
| F1.3 | Inicio, navegación y rutas públicas con estados vacíos | F1.1 | COMPLETADO | Esqueleto accesible en móvil, con rutas y E2E de navegación |
| F2.1 | Registro de fuentes, transporte y adaptadores nacionales | F1.2 | COMPLETADO | Dos fuentes nacionales admitidas: SUIT como referencia de trámites y MinVivienda S08 como evidencia histórica de subsidios, ambas con licencia y API verificadas |
| F2.2 | Ingesta, checkpoints, validación y evidencia | F2.1 | COMPLETADO | Datos reales trazables de SUIT y MinVivienda S08, reintentos acotados y repetición sin duplicados |
| F3.1 | Directorio y ficha | F2.2, F1.3 | COMPLETADO | Búsqueda, orden, paginación y filtros por nombre, entidad, categoría, tipo, población, territorio, estado y fechas. Fichas con procedencia y campos desconocidos visibles como «No publicado» |
| F4.1 | Requisitos estructurados y motor determinista | F3.1 | COMPLETADO | Casos positivos, negativos, omitidos y contradictorios con explicación por requisito |
| F4.2 | Asistente público | F4.1 | COMPLETADO | Progreso accesible, omisión de preguntas y resultados sin cuentas, almacenamiento ni trazas de respuestas; navegación móvil usable |
| F5.1 | Cambios, estados e historial público | F2.2, F3.1 | EN PROGRESO | Versiona cambios con evidencia. Un monitor mensual de metadatos para tres fuentes abiertas y licenciadas genera `needs_review` ante cambios técnicos, sin crear ediciones ni alterar estados. Las observaciones manuales oficiales por edición se guardan en un historial persistente e idempotente con fecha, nota y evidencia; el directorio muestra conteos por estado y separa aperturas, cierres recientes y todo el catálogo, advirtiendo que el estado por fechas no confirma operación de formularios. La migración 0017 y `npm run db:seed` son necesarios para poblar la base autorizada. Por defecto el seed conserva ediciones existentes; `npm run db:seed -- --reconcile` permite reconciliar explícitamente los snapshots curados y versionar los cambios. El descubridor Socrata local y acotado solo muestra metadatos licenciados como pistas de revisión y no ingiere ediciones. ICETEX 2027-1 y Prosperidad Social · entrega de telas 2025 continúan como snapshots manuales. La detección automática de nuevas ediciones y las transiciones automáticas siguen pendientes |
| F6.1 | Pilotos territoriales Medellín y Antioquia | F5.1 | PENDIENTE | Los códigos DIVIPOLA y las decisiones territoriales ya están documentados; el cierre depende de F5.1 y de una licencia verificable para materializar los códigos |
| F7.1 | Calendario, guías y páginas de territorio | F6.1, F3.1 | PENDIENTE | Fechas Colombia, vigencia confirmada diferenciada, pasos con evidencia y páginas solo donde haya datos |
| F7.2 | Verificación de enlaces oficiales y autorizados | F3.1 | COMPLETADO | Los 19 destinos públicos registrados se verifican; los enlaces no comprobados se advierten y no se siguen redirecciones |
| F8.1 | Programación, observabilidad y límites de gasto | F5.1 | PENDIENTE | Ejecución autónoma, aislamiento de errores, carga medida y recuperación por checkpoint |
| F8.2 | Administración y ejecución manual | F8.1 | EN PROGRESO | El workflow_dispatch restringido a usuarios con permiso de escritura permite cerrar señales `needs_review` sin cambios de catálogo o mantenerlas para seguimiento; registra decisión, nota y actor en historial y muestra el enlace desde la cola pública de solo lectura. Requiere las migraciones 0016 y 0018; no habilita escrituras públicas ni reemplaza la autenticación administrativa futura |
| F9.1 | Despliegue y verificación de producción | F7.1, F7.2, F8.2 | EN PROGRESO | El preflight local verifica el registro de Drizzle y las tablas/columnas/lectura de historiales `0007`–`0010` y de monitor, observaciones y auditoría `0016`–`0018`. Siguen pendientes la confirmación de cuotas/términos y la comprobación autorizada de aplicación y sincronización en producción |

F2.2 COMPLETADO dentro del alcance estricto de las dos fuentes admitidas: SUIT como referencia administrativa y MinVivienda S08 como histórico. Ambas tienen sincronización paginada reanudable, programación conservadora en GitHub Actions (SUIT semanal; MinVivienda mensual), límites por ejecución, reintentos acotados, checkpoints y persistencia idempotente con evidencia. Las candidatas S02-S07 quedan fuera de esta fase por revisión de términos/licencia; no significa integrar nuevos beneficios ni completar F5.1.

### Incremento F8.1 · descubrimiento asistido de metadatos y páginas oficiales

El workflow quincenal usa un registro explícito de fuentes institucionales, con Socrata, páginas oficiales, APIs públicas, RSS/Atom y sitemaps. Solo se habilitan endpoints cuya política de acceso está documentada; fuentes con autorización/licencia pendiente permanecen registradas y deshabilitadas. Ejecuta 54 búsquedas categorizadas y acotadas de metadatos, con pistas separadas para bienestar/permanencia universitaria y ayuda cooperativa, y lee tres páginas oficiales tras comprobar `robots.txt`, `Crawl-delay`, límites de tamaño y timeout; rechaza redirecciones, no lee filas de beneficiarios ni descarga formularios. Los feeds tienen parsers conservadores, pero no se activan sin permiso de automatización. Conserva URL, fecha de consulta, tipo de fuente, licencia/permiso y evidencia breve; no copia artículos. La base mantiene gate atómico de 14 días, exclusión concurrente, checkpoints y validadores HTTP. Gemini clasifica tipos amplios de apoyo y solo propone candidatos con JSON estricto/citas; no infiere apertura por fechas, no publica y no actualiza estados. La corrida informa consultas y candidatos deduplicados por categoría, además de páginas, candidatos, omisiones y cobertura de citas. Los conteos categóricos pueden solaparse y no son altas del catálogo. `GEMINI_API_KEY` se usa solo desde GitHub Actions; 400/401/403/429 detienen el lote sin rotación. No se configuran secretos ni se aplican migraciones remotas como parte del incremento.

### Alcance de los recorridos

- Inicio con búsqueda, acceso al asistente, categorías, novedades, cierres próximos y explorador.
- Ficha con entidad, descripción, valor, cobertura, población, requisitos, documentos, fechas, estado, pasos, costos oficiales, contacto institucional, fuente, última verificación e historial.
- Asistente con rangos de edad e ingresos, territorio, empleo, educación, Sisbén opcional, intereses de vivienda, educación, emprendimiento y agricultura, y preguntas adicionales justificadas. Nunca solicita cédula, documentos, credenciales ni datos bancarios.
- Calendario con aperturas, cierres próximos, permanentes y fechas aún pendientes. Guías enlazan al canal oficial de inscripción.
- Administración con estado por fuente, última ejecución, errores, conteos, cambios, verificación pendiente y disparo manual. El trabajo programado funciona sin intervención administrativa.

## Pruebas y salida por fase

Después de cada tarea de código, ejecutar las pruebas relacionadas, ESLint y tipos. Al cerrar cada fase de implementación ejecutar npm run test, npm run lint, npm run typecheck, npm run build y los E2E aplicables. Una falla de build impide avanzar. En fase 0 validar enlaces internos, formato Git y resultados de sondas; todavía no existe paquete npm.

Vitest cubrirá extracción, normalización, clasificación, duplicados, diferencias, zona horaria y vencimientos, reglas, requisitos incompletos, territorios, validación, sincronización y fallos. Integración en Postgres aislado cubrirá migraciones, transacciones, concurrencia y reintentos. Playwright cubrirá búsqueda y filtros, detalle, omisiones y resultados del asistente, calendario, móvil y autorización. Las fixtures viven solo en pruebas.

## Riesgos y alternativas

| Riesgo | Tratamiento |
| --- | --- |
| Licencia o automatización incierta | Habilitar por fuente tras revisar política y licencia. Usar enlaces y metadatos permitidos o una fuente equivalente |
| HTML cambiante o caído | Detectar cambios de estructura, conservar última versión e indicar antigüedad |
| Fechas y reglas ambiguas | Conservar evidencia, distinguir publicación de vigencia y enviar conflictos a revisión |
| Duplicación o carreras | Llaves estables, huellas normalizadas, transacciones y exclusión por fuente |
| Agotamiento gratuito | Medir consumo, cachear lecturas, limitar lotes y pausar antes de exceder el presupuesto |
| Vercel Hobby incompatible con uso comercial | Evaluar Cloudflare Workers con OpenNext y sus límites o mantener el piloto local hasta una decisión autorizada |
| Dependencia de servicio externo | Postgres local para desarrollo; script TS ejecutable manualmente como alternativa de operación |

Ver [despliegue y cuotas](docs/DEPLOYMENT.md), [decisiones](DECISIONS.md) y [bloqueos](docs/KNOWN_ISSUES.md).

F5.1 tiene incrementos parciales: historial público e inmutable de versiones verificadas para fechas de apertura, fechas de cierre, publicación o actualización oficial y tipo de beneficio ya guardados en `program_rounds`, además de snapshots de cobertura, texto oficial de cupos o financiación y requisitos estructurados asociados a la fuente oficial. Las líneas base sin hora histórica dejan la verificación nula. Se añade historial idempotente para altas y cambios observados en los registros integrados de SUIT y MinVivienda; esos registros son trámites y asignaciones históricas, no ediciones de subsidio. Las fichas manuales ICETEX 2027-1, Fondo Emprender 168-2026 y Prosperidad Social · entrega de telas 2025 conservan hechos estructurados y citas oficiales. El detalle publica las observaciones manuales de estado por edición en orden cronológico inverso, cada una con su fecha y enlace de evidencia; son observaciones registradas en los datos versionados del proyecto, no una captura automática ni sustituyen el estado calculado a partir del cronograma. El monitor mensual de metadatos SODA solo genera `needs_review` para revisión humana y no modifica el catálogo. F5.1 sigue EN PROGRESO: la detección automática de ediciones y el versionado de transiciones explícitas respaldadas por evidencia siguen pendientes.

La evaluación institucional de Sapiencia S06 del 2 de diciembre de 2026 no habilita automatización: no hay evidencia suficiente de permiso/licencia para extracción, versionado y redistribución, ni de una cadencia real. No se implementa un adaptador Sapiencia ni se incorpora una nueva edición por esta fuente. Ver [decisión y evidencia](docs/DATA_SOURCES.md#evaluacion-de-automatizacion-sapiencia-s06--2-de-diciembre-de-2026); el siguiente paso seguro es solicitar términos escritos a Sapiencia.

El RSS oficial de Prosperidad Social responde HTTP 200 y robots.txt no lo bloquea; su lectura no encontró ventanas de postulación. La API WordPress ofrece publicaciones y páginas, no un tipo estructurado de convocatorias. Se mantiene la utilidad local única bajo demanda (`npm run sources:discover:prosperidad`), que no persiste resultados ni actualiza ediciones/estados. La entrega de telas 2025 se registra como excepción manual histórica, con ID CMS y enlaces oficiales a apertura y cierre. La página de Conocimiento enlaza lineamientos de derechos en SharePoint, no revisados; la ruta de términos devuelve 404 y la licencia sigue sin comprobarse. El snapshot no habilita nuevas altas ni consultas periódicas. Ver [evidencia, matriz y límites](docs/DATA_SOURCES.md#matriz-de-candidatos-prosperidad-social).

La Oferta Institucional del INDER de Datos.gov.co se conecta en F5.1 únicamente como registro de actividad en una tabla e historial separados. Su licencia CC BY-SA 4.0 está atribuida en los metadatos; su estado y fechas son los del proveedor y no representan convocatorias, inscripción disponible ni altas automáticas en `program_rounds`. El conector manual trabaja una página acotada y no se ejecutó contra una base real.
