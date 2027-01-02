# Progreso

## 2 de enero de 2027 · Motivos de omisión de descubrimiento por categoría

- Base: PR [#152](https://github.com/YahooAcoooount/detector_subsidios/pull/152) integrado en `main`; HEAD del PR `c566af8d92e41f5567835bad43d8f800daf451cb`, merge local `632db8264586f7b290eaa12bf8079fc0baa2dd9b`.
- Hallazgo: el descubridor mostraba motivos de omisión globales y resultados candidatos por categoría, pero no indicaba qué filtros explicaban las categorías con pocos o ningún candidato. Eso impedía distinguir entre cero coincidencias y coincidencias descartadas por privacidad, licencia o tipo de recurso.
- Cambio: se agrega el conteo por categoría y motivo a la salida local de Socrata y a las métricas serializadas del workflow de descubrimiento. Los contadores son resultados de búsqueda, no datasets únicos: un dataset repetido puede contarse varias veces y en más de una categoría. No cambian búsquedas, límites, deduplicación, criterios de privacidad/licencia, consultas de filas ni publicación.
- Validación: `npm ci --no-audit --no-fund --prefer-offline` instaló 440 paquetes sin cambiar el lockfile; pruebas focalizadas `tests/unit/opportunity-discovery.test.ts` y `tests/unit/gemini-opportunity-discovery.test.ts` **32/32**; `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` pasan. El build genera las 15 rutas previstas.
- Límites y bloqueos: no se llamó a Gemini ni al descubridor externo, no se leyó `.env` o secretos, no se consultó/modificó una base remota, no se aplicó ninguna migración ni se desplegó. La primera revisión humana continúa bloqueada hasta confirmar/aplicar `0019`–`0023` en el entorno autorizado.
- PR [#153](https://github.com/YahooAcoooount/detector_subsidios/pull/153) abierto por `Andr3sYah` hacia `main`; no combinarlo. Siguiente paso operativo: revisión del PR. Por separado, esperar la autorización y confirmación de las migraciones antes de registrar decisiones humanas.

## 2 de enero de 2027 · Operación documentada tras integrar la cola paginada

- Continuación desde `main`: el PR [#151](https://github.com/YahooAcoooount/detector_subsidios/pull/151) se integró en el merge `f93c2f5`; HEAD del PR `45119df01181a03982dedc3ee621c86d9f20a5d4`. La paginación y el enlace canónico a Actions ya están en `main`; este cambio no los duplica.
- Hallazgo documental: README indicaba que había un workflow de revisión, pero no explicaba los pasos exactos en Actions ni distinguía que la migración `0023` sigue pendiente en el entorno autorizado. La primera continuación segura es hacer explícito ese procedimiento sin intentar registrar decisiones contra una base no verificada.
- Cambio: README ahora identifica `Actions → Sincronización de fuentes → Run workflow`, la rama `main`, la entrada `opportunity_review`, la clave de candidato, los límites de nota y la evidencia institucional aceptada. PLAN marca #151 integrado, registra `0023` como prerrequisito bloqueado y deja la primera ejecución de revisión para después de la autorización.
- Límite/continuidad: no se leyó `.env` ni secretos, no se consultó ni modificó una base remota, no se ejecutó Gemini, no se aplicó ninguna migración y no se registró una decisión. Próximo paso operativo: en un entorno autorizado, confirmar y aplicar `0019`–`0023`; después verificar una revisión humana controlada. Mantener la publicación curada separada y nunca automática.
- Validación: `npm ci --no-audit --no-fund --prefer-offline` restauró 440 paquetes sin cambiar el lockfile; pruebas enfocadas de descubrimiento, auditoría de la cola y workflow **28/28**; `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` pasan. Build generó las 15 rutas previstas. No se ejecutó la suite completa porque el cambio es documental.
- PR [#152](https://github.com/YahooAcoooount/detector_subsidios/pull/152) abierto como `Andr3sYah` hacia `main`; HEAD validado `14ff9928f070ea012e4ce4734ad5c9079997dc5a`. No se combinará ni se ejecutará ninguna operación remota como parte de este cambio.

## 2 de enero de 2027 · Cola paginada de revisión de oportunidades

- Base exacta: `441bd6b575f0e4de8d3c9635df298f5dcb858adc` (`main`, merge del PR #150); rama de trabajo `andr3syah-candidate-review-flow`.
- Hallazgo: la vista de `/fuentes/revision` cargaba como máximo 100 candidatos sin indicar el total ni ofrecer páginas siguientes. El enlace al workflow de revisión utilizaba un alias de repositorio que GitHub redirige, en vez del destino canónico `YahooAcoooount/detector_subsidios`.
- Cambio: la consulta entrega páginas de 25 con conteo total, mantiene primero los candidatos que requieren revisión y conserva la selección prioritaria de los tres siguientes. La página expone páginas anterior/siguiente y el total; el enlace apunta al workflow en el repositorio canónico. Las decisiones siguen append-only, auditables y separadas del catálogo; no se añade una ruta pública de escritura ni una promoción automática.
- Validación: pruebas enfocadas de descubrimiento y auditoría **28/28**; E2E de la sección de revisión en desktop y móvil **2/2**; lint, typecheck, build y `git diff --check` pasan. Suite completa **181/183**: fallan dos aserciones preexistentes en `tests/unit/transferencias-page.test.tsx`, no relacionadas con este cambio.
- Límites de esta continuación: no se leyó `.env` ni secretos, no se consultó la base remota, no se ejecutó Gemini, no se aplicaron migraciones, no se visitaron formularios y no se desplegó. La cola real sigue sin medir; la migración `0023` continúa pendiente de aplicación en un entorno autorizado.
- PR [#151](https://github.com/YahooAcoooount/detector_subsidios/pull/151) abierto por `Andr3sYah` hacia `main`; base exacta `441bd6b575f0e4de8d3c9635df298f5dcb858adc`; commit de implementación `f73b98f99cd60d14ba538930f2e2934211c74252`.
- Siguiente paso: esperar revisión del PR; por separado, aplicar `0019`–`0023` y observar la cola solo en un entorno autorizado. No hacer merge ni ejecutar migraciones remotas como parte de esta continuación.

## 2 de enero de 2027 · Decisiones humanas auditables para la cola persistida

- Base exacta: `0db3153fd14e456f4bb4e13df5142706eee416fd` (`origin/main`, integración de PR #149). HEAD de implementación validado: `06cdab7a050bf7d984e814e9189ffc1fc7ec4e15`; rama `andr3syah-advance-persisted-discovery-review`.
- Hallazgo: la cola guardaba propuestas y mostraba citas, pero no persistía decisiones humanas. Un revisor no podía cerrar una pista, descartarla o pausarla; una actualización del extracto tampoco conservaba una señal explícita de que la revisión anterior había quedado obsoleta.
- Cambio: migración local `0023` agrega un historial append-only por candidato con decisión, nota, revisor autenticado por GitHub Actions, URL HTTPS institucional revisada, timestamp y SHA-256 del extracto. El workflow solo corre por `workflow_dispatch` en `main`; exige `.gov.co`, `.edu.co` o `.coop`, no se ejecuta en páginas públicas y no modifica `program_rounds`. `verified_for_follow_up` solo deja una pista para seguimiento curado, `not_an_opportunity` la descarta y `needs_more_evidence` la pausa. La página muestra la decisión, revisor, fecha y URL, no la nota libre. Si cambia el extracto almacenado, la revisión anterior se marca obsoleta y el candidato reaparece en la lista priorizada.
- Conteos de esta implementación: **0** altas o cambios al catálogo, **0** candidatos nuevos en la cola persistente y **0** decisiones humanas registradas; no se consultó la base remota ni se ejecutó Gemini, así que el tamaño actual de la cola sigue desconocido. El inventario curado sigue en 8 snapshots manuales (6 sin coincidencia catalogada, 2 CSC ya representados) y 3 pistas crudas; no se añadieron fichas.
- Validación: `node node_modules/vitest/vitest.mjs run tests/unit/gemini-opportunity-discovery.test.ts tests/unit/gemini-opportunity-discovery-db.test.ts tests/unit/source-sync-workflow.test.ts` — **28/28**; `npm run lint` — pasa; `npm run typecheck` — pasa; `npm run build` — pasa. `npm run test` — **181/183**: fallan dos aserciones ya documentadas de `tests/unit/transferencias-page.test.tsx` (texto de fecha ICR vencida y ficha Cooprudea ausente en esa página); las otras 181 pasan. `git diff --check` — pasa.
- No se ejecutó Gemini ni scraping, no se consultaron formularios, no se leyó `.env`, no se aplicó ninguna migración remota y no se desplegó. La migración `0023` debe aplicarse en un entorno autorizado antes de usar la revisión de candidatos; el workflow no migra la base.
- PR [#150](https://github.com/YahooAcoooount/detector_subsidios/pull/150) abierto y verificado: autor `Andr3sYah`, destino `main`, base exacta `0db3153fd14e456f4bb4e13df5142706eee416fd`, HEAD al abrir `961b61092e1d503ebc770436258303a7ebe5ecd9`. Siguiente paso: en un entorno autorizado, aplicar `0019`–`0023` y usar la decisión humana solo después de comprobar en la fuente oficial los requisitos, territorio, fechas y estado; cualquier alta al catálogo sigue siendo un cambio curado separado.

## 2 de enero de 2027 · Entrega durable de candidatos descubiertos

- Base exacta: `c61fa8f9d0c30c4aa73d3608b9f82617d2451537` (`origin/main`, merge del PR #148); rama de trabajo `andr3syah-improve-discovery-candidate-delivery`.
- Commit de implementación y tests validados: `805e702889b5ce3b70750e624309efd02d8c3d99`.
- PR [#149](https://github.com/YahooAcoooount/detector_subsidios/pull/149), creado por `Andr3sYah` desde su fork; destino `main`; merge verificado en `0db3153fd14e456f4bb4e13df5142706eee416fd`. HEAD completo al abrirlo: `77b7ddf2e1a97851afc54929c0cfdd3309e5e77b`.
- Hallazgo: `runGeminiOpportunityDiscovery` truncaba los candidatos deduplicados a tres antes de llamar `enqueue`, igual que el límite de análisis de Gemini. Los resultados restantes de cada lote nunca quedaban en la base ni en `/fuentes/revision`.
- Cambio: persistir el lote completo de candidatos únicos y conservar el máximo de tres análisis por ejecución. Un test offline confirma cinco entradas persistidas y solo dos analizadas cuando ese límite se configura en dos. Sin cambios en catálogo, esquema, cuota, fuentes activas o criterios de publicación.
- Conteos: la última lectura documentada encontró 17 datasets candidatos de metadatos (no 17 oportunidades). Esta continuación no volvió a consultar Socrata ni una base remota, así que no afirma cuántos están en la cola dinámica ni que esos 17 estén persistidos. El inventario curado mantiene 8 snapshots, 6 sin coincidencia catalogada, 2 CSC ya representados y 3 pistas crudas; altas/cambios públicos: 0.
- Validación: `npm ci --foreground-scripts --no-audit --no-fund --prefer-offline` — completó e instaló 440 paquetes sin cambiar el lockfile. `npm exec --no -- vitest run tests/unit/gemini-opportunity-discovery.test.ts tests/unit/gemini-opportunity-discovery-db.test.ts` — 24/24; `npm run lint` — pasa; `npm run typecheck` — pasa; `npm run build` — pasa y genera las 15 rutas; `git diff --check` — pasa. `npm run test` — 181/183: fallan solo dos pruebas previas y sin cambios en `tests/unit/transferencias-page.test.tsx` (aserción de fecha ICR vencida y ficha Cooprudea ausente en esa página); no están relacionadas con el flujo de descubrimiento.
- No se ejecutó Gemini, no se consultaron nuevas fuentes ni formularios, no se accedió a `.env` o secretos, no se leyó/escribió una base remota, no se aplicaron migraciones ni se desplegó. La fuente dinámica queda sujeta a migraciones `0019`–`0022` en un entorno autorizado.
- Siguiente paso original cumplido: el PR #149 quedó integrado en `main`. La próxima corrida protegida debe confirmar los conteos de persistencia antes de cualquier promoción; siguen pendientes revisión humana de evidencia y permisos/licencias de fuentes adicionales.

## 2 de enero de 2027 · Mejor señalización y filtro de privacidad para metadatos de oportunidades

- Base exacta: `48ba5d9ab6cb10e596913318fb830f3a22adb8c2` (`origin/main`, merge del PR #147 a las 15:32:05 UTC). La rama aislada `andr3syah-expand-colombia-aid-discovery` partió limpia de esa base; no había PR abiertos y la identidad CLI confirmada es `Andr3sYah`.
- Commit de implementación: `65ac66d4e548199c0a63533df367b3592d82a101`. El PR [#148](https://github.com/YahooAcoooount/detector_subsidios/pull/148) lo abrió `Andr3sYah` contra `main`; al abrirlo, el head era ese mismo commit. El PR se verificó abierto con autor, rama y destino correctos.
- Auditoría del flujo: el descubridor activo consulta 54 búsquedas de metadata acotadas (5 resultados por consulta, pausa de un segundo), habilita cuatro fuentes y no accede a filas de Socrata. La expresión anterior aplicaba igual a títulos/atribuciones y al esquema, por lo que un rótulo de población objetivo podía confundirse con un indicador de PII. Se separó el filtro: títulos/atribuciones aún excluyen señales de identificadores directos o registros de beneficiarios; nombres/descripciones de columnas conservan el filtro sensible amplio. Los feeds sin autorización siguen deshabilitados.
- Lectura de metadata posterior al cambio, 2-ene-2027: 54 búsquedas devolvieron 17 IDs deduplicados de datasets con licencia reconocida y sin señales de PII en el esquema; se omitieron 150 resultados acumulados (112 por señales de campos personales, 34 porque no eran datasets y 4 por licencia no reconocida). Hubo candidatos de metadata en siete categorías: general 2, educación 4, ayuda cooperativa 1, apoyo a hogares 3, emprendimiento 1, municipal/regional 1 y servicios esenciales 5. No aparecieron candidatos en vivienda, apoyo rural, discapacidad, personas mayores, víctimas ni juventud. Los 17 son pistas metadata, no oportunidades; varios describen históricos o materias ajenas y ninguno confirma ventana, requisitos ni elegibilidad.
- Resultado público y curado: **0** oportunidades nuevas o cambios al catálogo. La última observación pública documentada de `/beneficios` mostraba 15 ediciones; no se consultó nuevamente producción. El código curado sigue con **8** snapshots manuales, **6** sin coincidencia catalogada, **2** CSC ya representados y **3** pistas crudas separadas. No se consultó la base remota y el tamaño de la cola dinámica permanece desconocido.
- Validación: prueba focalizada `tests/unit/opportunity-discovery.test.ts` **10/10**; `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` pasan. `npm run test` completo terminó con **179/182**: las dos fallas conocidas de `transferencias-page.test.tsx` (texto ICR vencido y ficha de Cooprudea ausente en esa página) más un timeout de `catalog-seed.test.ts`; al ejecutar ese archivo por separado pasó **1/1**. La suite completa incluye y pasa las pruebas nuevas del filtro y de los motivos de omisión.
- No se ejecutó Gemini, no se consultaron filas/datasets, formularios ni base remota, no se aplicaron migraciones, no se leyó `.env`, no se desplegó ni se rotaron claves. La única lectura externa fue la API pública de catálogo Socrata documentada, limitada a metadata.
- Siguiente paso: validar manualmente si alguno de los 17 metadatasets merece convertirse en candidato de oportunidad; resolver las categorías sin señales y ampliar sitios oficiales solo cuando exista autorización/licencia documentada. No promover por título, metadatos o fechas.

## 2 de enero de 2027 · Colombia Mayor en revisión manual y auditoría de descubrimiento

- Base exacta: `f7dd90585bcee851adc4d11b67e0191e24e222fa` (`origin/main`, merge de PR #146). Rama aislada `sevencallturtle-ops-audit-discovery-next-tranche` partió limpia y sobre esa misma base. Implementación y pruebas focalizadas validadas en `d2a2ceb6da4cb00ac2f8b217670c468ab409d4aa`.
- La lectura puntual de la [página oficial de Colombia Mayor](https://prosperidadsocial.gov.co/colombia-mayor/) identificó un candidato nuevo de personas mayores: subsidio monetario, inscripción municipal y asignación priorizada según cupos. El `robots.txt` solo bloquea `/wp-admin/`; esto no se toma como permiso de automatización. La página no presenta fecha de actualización identificable. Montos y criterios quedan marcados para revalidación; la postulación es `unknown`, sin fechas ni URL de formulario. La ficha de orientación ya aparece en `/transferencias`; no se añade una edición ni se afirma inscripción abierta.
- Cambios curados: **0** nuevas fichas u oportunidades públicas; **8** snapshots manuales en el inventario de candidatos, **6** sin coincidencia conocida de catálogo y **2** CSC enlazados a ediciones ya catalogadas; **3** pistas crudas separadas. Estos conteos son del código curado, no de la cola dinámica de la base, que no se consultó.
- Auditoría del código: el workflow de Gemini programa el 1 y 15 de cada mes, serializa corridas y una compuerta rechaza nuevas ejecuciones antes de 14 días; ejecuta en Actions, no al cargar páginas. Consulta 54 términos de metadatos Socrata y tres páginas HTML habilitadas; Gemini clasifica hasta tres propuestas por ejecución. Citas exactas, URLs acotadas, ventanas/estado y duplicados se validan; las propuestas solo pasan a `needs_review`, y el resultado informa cero publicaciones. El seed curado, separado, es el flujo de publicación. De 15 fuentes registradas, cuatro están activas, nueve requieren autorización y dos son históricas.
- Observación de producción solo de lectura: `/transferencias` ya muestra Colombia Mayor como orientación sin estado de inscripción registrado. `/beneficios` responde con “convocatorias 1 a 15” y muestra observaciones manuales del 7-dic y verificaciones del 6-dic-2026 en fichas; esas fechas no prueban que los formularios sigan operando. No se usó el panel de revisión ni se consultó una base remota.
- Validación: prueba focalizada `official-page-discovery` **10/10**; `npm run lint`, `npm run typecheck` y `npm run build` pasan; `git diff --check` pasa. `npm run test` completo: **179/181**; las dos fallas conocidas, en un archivo sin cambios, son `transferencias-page.test.tsx > presenta la guía como orientación separada de las inscripciones con fechas` (espera texto ICR “hasta el 30 de diciembre de 2026, lo que ocurra primero”) y `transferencias-page.test.tsx > encuentra el crédito educativo Cooprudea por UdeA sin clasificarlo como subsidio`.
- No se ejecutó Gemini/Socrata, no se accedió a `.env` ni secretos para su lectura, no se consultó ni migró una base remota, no se desplegó y no se rotaron claves. `npm ci` restauró las dependencias bloqueadas; el lockfile no se modificó.
- PR [#147](https://github.com/YahooAcoooount/detector_subsidios/pull/147) abierto contra `main` por `sevencallturtle-ops`, desde el fork autorizado; su head inicial fue `2a5c72950c01dda204cc1fcd7c574cf09d861a5a`. El check de Vercel terminó con `Authorization required to deploy`; esto no afecta el build local exitoso ni se intentó autorizar o desplegar.
- Siguientes pasos: revisar manualmente montos, requisitos y cupos municipales de Colombia Mayor; pedir autorización antes de automatizar otras fuentes; ejecutar migraciones `0019`–`0022` y el lote programado únicamente en el entorno autorizado; revisar formularios y evidencia antes de promover cualquier candidato. El tamaño de la cola persistente y las nuevas oportunidades del lote siguen sin conocerse.

## 1 de enero de 2027 · Reconciliación pública de la beca CSC de doctorado

- Base exacta: `120b37a593bb736bf9b7c13442979db20262b638` (`origin/main`, merge de PR #145). La rama aislada `sevencallturtle-ops-verify-public-aid-catalog-growth` partió limpia de esa base; PR #145 figura integrado y no había PR abiertos al iniciar. Commit de implementación validado: `cf74119482e705e89eb2d959718d1c3a6ad496e9`. La identidad CLI confirmada es `sevencallturtle-ops`.
- La página oficial del ICETEX [CSC doctorado 2027](https://web.icetex.gov.co/es/-/doctorados-presenciales-china-2027) volvió a responder con contenido público legible sin sortear controles. Reporta «Abierta», apertura 18-nov-2026 y cierre 22-ene-2027 13:00 (Colombia), y exige postular ante CSC e ICETEX. Se actualizó el snapshot ya asociado a `icetex-beca-doctorado-china:2027-2028`, con una fixture breve para reproducción offline; permanece como estado reportado, sin enlace directo de formulario y sin alta duplicada.
- La consulta directa también confirmó «Abierta» en MEXT, Hungría y CSC maestría. No se verificaron formularios ni se visitaron portales de postulación. Los 30 cupos CSC siguen compartidos por maestría/doctorado. Renta Ciudadana solo documenta ciclos de pago de 2026; Renta Joven no publica una ventana 2027 y una sección de su página contiene texto de relleno; Ahorro para mi Casa publica cifras de 2026 sin ventana 2027. No se promueven esos candidatos ni las cinco fichas aún pendientes.
- En la página resumen de Fondo Emprender 168 aparece de nuevo el presupuesto inicial de $34.140.799.482; la edición mantiene el valor de $36.031.313.698 de la Adenda No. 1 previamente documentada. La discrepancia queda pendiente de cotejo; no se revirtió la adenda ni se cambió otra edición. El calendario ICETEX 2027-1 conserva la fecha de actualización del 4-dic-2026 y advierte que el formulario puede cerrar antes por recursos; no prueba que continúe disponible.
- Resultado curado: **0** nuevas oportunidades, **0** ediciones públicas modificadas en esta rama, **1** snapshot existente CSC reconciliado, **5 de 7** candidatos todavía en revisión, **2** snapshots CSC vinculados a fichas existentes y **3** pistas crudas separadas.
- Validación: `npm exec --no -- vitest run tests/unit/official-page-discovery.test.ts` — **10/10**; `npm run lint` — pasa; `npm run typecheck` — pasa; `npm run build` — pasa; `git diff --check` — pasa. `npm run test` completo — **179/181**, con dos fallas preexistentes en archivos sin cambios: `transferencias-page.test.tsx > presenta la guía como orientación separada de las inscripciones con fechas` (la aserción espera el texto de ICR «hasta el 30 de diciembre de 2026, lo que ocurra primero») y `transferencias-page.test.tsx > encuentra el crédito educativo Cooprudea por UdeA sin clasificarlo como subsidio` (la ficha no aparece en ese filtro). No se modificó esa página ni sus pruebas.
- Sin llamadas a Gemini/Socrata, formularios, consulta/escritura de base remota, migraciones de producción ni despliegue. No se activa automatización ICETEX/SENA. Próximo paso: validar manualmente los canales de postulación y conciliar la cifra del resumen SENA con la adenda antes de considerar más altas/cambios.
- PR [#146](https://github.com/YahooAcoooount/detector_subsidios/pull/146) abierto contra `main` por `sevencallturtle-ops`, desde el fork autorizado. El head al abrirlo fue `dd4e243246646237be10d08a42f919e0381f529e`; la implementación validada está en `cf74119482e705e89eb2d959718d1c3a6ad496e9`. Sin evaluación de agente ni cambios de catálogo adicionales.

## 1 de enero de 2027 · Verificación de candidatos y actualización de Fondo Emprender 168

- Base exacta: `6011cdfb74a7ced28e9b4fa72653e135d68592c6`, merge de PR #144 desde `main`. Rama aislada: `sevencallturtle-ops-verify-publish-aid-candidates`. El commit validado de código y pruebas al abrir PR fue `96bd061cf9a0d88078007ece0c45f331c3247c80`; el PR [#145](https://github.com/YahooAcoooount/detector_subsidios/pull/145) fue creado por `sevencallturtle-ops` y se integró en `main` el 2 de enero de 2027 a las 01:57:15 UTC, merge `120b37a593bb736bf9b7c13442979db20262b638`. Ese merge es la base exacta de la continuación actual.
- La [Adenda No. 1 oficial de la Convocatoria 168](https://www.fondoemprender.com/DocsConvocatoriasNacionales/2026/Diciembre/Adenda%20No%2001%20-%20Convocatoria%20No%20168%20-%20Volver%20a%20Crecer%201.pdf) confirma el cierre en plataforma para el **15 de febrero de 2027 a las 6:00 p. m.**, conserva las postulaciones formalizadas, aumenta el presupuesto a **$36.031.313.698 COP** y precisa qué eventos, territorios y certificaciones son elegibles. Se actualizó la edición existente `168-2026`, no se añadió una oportunidad. El estado abierto deriva del cronograma oficial; no se probó el formulario ni se confirmaron cupos.
- Resultado curado de esa entrega: **0 oportunidades nuevas**, **1 edición existente actualizada**, **5 de 7 candidatos pendientes de revisión**, **2 snapshots CSC vinculados a ediciones ya catalogadas** y **3 pistas crudas**. MEXT, Stipendium Hungaricum y China maestría reportaban «Abierta»; la primera lectura de doctorado devolvió un desafío JavaScript y quedó desconocido en ese snapshot. No se sortearon controles. Las dos becas MEXT/Hungría seguían en revisión por ausencia de fecha de publicación y enlace directo verificado; el esquema tampoco tiene tipo `scholarship`. Renta Ciudadana, Renta Joven y Cooprudea no demostraban una ventana actual; Ahorro para mi Casa ya existía como orientación y no mostraba una ventana 2027; Sapiencia 2027-1 figuraba cerrada.
- La vista `/fuentes/revision` separa candidatos ya representados del grupo pendiente para evitar duplicados y conserva su trazabilidad. El registro de enlaces oficiales suma 19 destinos e incluye la adenda.
- Validación: pruebas focalizadas (`official-page-discovery`, `program-rounds`, `catalog-seed`, `program-round-history-db`) **24/24**; `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` pasan.
- Sin Gemini, consulta/escritura de base remota, migraciones de producción ni despliegue. No se probaron formularios ICETEX ni se confirmó disponibilidad de cupos; no se promueven los cinco candidatos restantes.

## 1 de enero de 2027 · Candidatos universitarios y cooperativos con evidencia

- Base sincronizada: `83749e45e98f76e0803b2c335ccd276a98935db3` (`origin/main`, merge de PR #143). Rama aislada: `sevencallturtle-ops-aid-catalogue-expansion`. Commit de implementación y documentación verificado: `9a1ee061166ee49e358373fb3ca1146c8e4e1bc6`. El alcance es distinto de PR #143: aquí se estructuran y clasifican registros oficiales para revisión en vez de sumar términos o monitores.
- Lecturas manuales de páginas oficiales: Prosperidad Social (Renta Ciudadana, Renta Joven), Cooprudea (Crédito Educativo) e ICETEX (MEXT Japón 2027, Stipendium Hungaricum 2027/2028, CSC China maestría y doctorado 2027). El `robots.txt` de Prosperidad Social permite las rutas consultadas; el de Cooprudea publica `Crawl-delay: 10`, ya respetado por el lector programado. Se guardan extractos breves de evidencia como fixtures, no artículos completos.
- Conteo curado tras el cambio: **0** nuevas fichas en el catálogo público; **7** snapshots de candidatos manuales para revisión (2 evergreen de Prosperidad Social, 4 convocatorias ICETEX que la fuente reportaba abiertas al consultarse y 1 crédito educativo Cooprudea); **3** leads crudos aparte. Cuatro registros ICETEX existentes se mueven de pista cruda a candidato estructurado, no son cuatro descubrimientos nuevos. Cooprudea es una financiación reembolsable etiquetada `cooperative_credit`, no subsidio. Dos becas CSC comparten una bolsa publicada de 30 cupos, contabilizada como capacidad compartida. La cola dinámica de base de datos no se consultó y la vista puede ocultar snapshots cuya URL ya aparezca en esa cola. Los formularios ICETEX no se probaron y las becas no son ediciones públicas.
- El lote automático conserva la programación quincenal (mínimo 14 días) y la cuota/checkpoint existentes. ICETEX sigue fuera de la automatización por autorización de extracción/versionado pendiente; no se habilitó ninguna fuente nueva. No se llamó a Gemini, no se consultó Socrata en vivo, no hubo base remota, migración, despliegue ni lectura de `.env`.
- Validación: pruebas focalizadas (`official-page-discovery`, `gemini-opportunity-discovery`) **31/31**; `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` pasan. La primera prueba no pudo iniciar porque faltaba `zod`; `npm ci --no-audit --no-fund` restauró 440 paquetes sin cambios al lockfile. La suite unitaria completa y E2E no se ejecutaron.
- Bloqueos y siguientes pasos: no se consultó la cola dinámica de la base, formularios ICETEX ni nuevas fuentes de vivienda/municipio/emprendimiento; la autorización automatizada de ICETEX y varios portales sigue sin confirmar. Verificar enlaces, formularios, elegibilidad y capacidad compartida antes de cualquier promoción; habilitar otras fuentes solo con términos/licencias y robots admitidos. No hay migraciones ni despliegues remotos.
- Publicación: el primer intento no pudo crear el PR porque no estaba disponible el token esperado en ese entorno. Posteriormente, @sevencallturtle-ops publicó estos cambios en el PR [#144](https://github.com/YahooAcoooount/detector_subsidios/pull/144), integrado en `main` el 2 de enero de 2027 a las 00:53:45 UTC mediante el merge `6011cdfb74a7ced28e9b4fa72653e135d68592c6`. La continuación actual parte de ese merge en una rama nueva; no reutiliza la rama anterior.

## 1 de enero de 2027 · Búsqueda amplia de apoyo estudiantil y cooperativo

- Base exacta: `1c33e3cab06e57b2ac363bccc744d1a2aa1611ab` (`origin/main`). Rama aislada: `sevencallturtle-ops-continue-broad-aid-discovery`. Commit de código y pruebas: `398049483e82af0bac6ed4755f2e648e2372e672`.
- Se amplía la búsqueda Socrata programada de 46 a **54 términos** con pistas separadas para bienestar/permanencia universitaria y ayuda cooperativa no crediticia, además de búsquedas dirigidas a transferencias de hogares, mejoramiento de vivienda, emprendimiento y apoyo municipal. La búsqueda de crédito cooperativo queda separada de los auxilios. No se habilitan fuentes nuevas ni se relajan licencias, filtros de PII, límites o revisión humana.
- Resultado de catálogo y cola de esta entrega: **0** oportunidades nuevas en catálogo; **0** candidatos nuevos generados o persistidos, porque no se ejecutó descubrimiento en vivo. No se consultó la cola dinámica de la base de datos. El inventario curado existente en código sigue en **2** pistas evergreen y **7** pistas oficiales en revisión; estos totales no son altas de esta entrega.
- Validación: `npm exec --no -- vitest run tests/unit/opportunity-discovery.test.ts tests/unit/discovery-source-registry.test.ts` — **15/15**; `npm run lint` — pasa; `npm run typecheck` — pasa; `npm run build` — pasa; `git diff --check` — pasa. `npm ci --no-audit --no-fund` restauró 440 paquetes. La suite unitaria completa y E2E no se ejecutaron. El check Vercel del PR falla con `Authorization required to deploy`; esta sesión no desplegó.
- No se llamaron fuentes reales ni Gemini, ni se conectó a una base remota, aplicaron migraciones o hizo despliegue. Push directo al repositorio canónico recibió HTTP 403; el mismo commit fue publicado en el fork `sevencallturtle-ops/detector_subsidios` bajo la identidad autorizada. El PR [#143](https://github.com/YahooAcoooount/detector_subsidios/pull/143) está abierto contra `main`, con autor verificado `sevencallturtle-ops`; no se fusionó.
- Se revisó el worktree previo `crazyturtleseven-arch-broad-aid-discovery-pipeline`: estaba limpio y su commit está contenido en el `main` actual; no había cambios locales adicionales que recuperar.
- Siguientes pasos: revisar el PR y sus checks; aplicar las migraciones `0019`–`0022` solo en una base autorizada y observar una corrida programada; ampliar fuentes solo cuando los permisos/licencias de automatización estén documentados.

## 1 de enero de 2027 · Salud de fuentes y priorización de revisión

- Base final de la rama: `f7d23e00da3f3049b283d3b3992d9dc935230158` (`main`). La rama comenzó sobre `24f4ede4c8119dbe944f46586ea1b839cd29e366`; el PR #141 se integró remotamente a mitad del trabajo y se rebasó esta rama sobre el nuevo `main` sin que esta sesión lo fusionara. El commit de implementación probado y HEAD al abrir el PR #142 fue `c69d9673da5ba1905a2a8241c17a462409b46d45`; rama `crazyturtleseven-arch-automated-aid-candidate-pipeline`, fork `crazyturtleseven-arch/detector_subsidios`.
- El PR [#142](https://github.com/YahooAcoooount/detector_subsidios/pull/142) está abierto contra `main`. El check Vercel falla por autorización en este PR y en el PR #141; no se cambió de cuenta. El PR #141 se fusionó el 1 de enero a las 21:22 UTC (merge `f7d23e00...`) por una acción remota durante la tarea; no fue fusionado desde esta sesión.
- La salida del job informa por cada una de las 15 fuentes consultas, páginas, candidatos, errores, estado y próximo paso; diferencia 4 fuentes habilitadas, 9 con autorización pendiente y 2 APIs históricas. Socrata HTTP 401/403/429 detiene el job sin reintentos, marca bloqueo y no imprime cuerpos de respuesta. No se agregaron términos a las 46 consultas categorizadas existentes. `/fuentes/revision` prioriza hasta tres propuestas con evidencia completa y luego las más antiguas; sigue siendo revisión humana y no modifica estados ni catálogo. El crédito Cooprudea se mantiene como crédito reembolsable, no subsidio.
- Conteos de esta entrega: **0** altas nuevas de catálogo, **0** candidatos nuevos generados o persistidos (no se ejecutaron fuentes, Gemini ni base de datos). El total dinámico de la cola de base de datos no se midió. El contenido curado público que ya está en código conserva **2** candidatos evergreen de Prosperidad Social y **7** pistas oficiales para confirmar, incluidas las cuatro becas ICETEX; siguen sin promoverse.
- Validación tras rebasar sobre `main`: descubrimiento 47/47; `npm run lint`, `npm run typecheck` y `npm run build` pasan. La línea base `tests/unit/transferencias-page.test.tsx` sigue con 2 fallas de 4 pruebas (texto ICR vencido y orientación Cooprudea no presente en esa página); no se modificaron esa página ni sus pruebas.
- No hubo llamadas en vivo a fuentes o Gemini, conexión/consulta de base remota, migraciones remotas, despliegue ni publicación de oportunidades.

## 1 de enero de 2027 · Cobertura categorizada del descubrimiento

- Base exacta: `24f4ede4c8119dbe944f46586ea1b839cd29e366` (`origin/main`, incluye el merge del PR #140). Rama aislada de continuación: `crazyturtleseven-arch-broaden-aid-discovery`; el worktree estaba limpio al iniciar.
- Se amplía el catálogo Socrata de 33 a 46 consultas secuenciales de metadatos, manteniendo el tope de cinco resultados por consulta, pausa de un segundo, timeout y respuesta de 512 KiB. Las consultas ahora cubren explícitamente educación/formación, cooperativas, hogares/alimentación, vivienda, emprendimiento, agricultura, apoyos municipales/regionales, discapacidad, personas mayores, víctimas, juventud y servicios esenciales.
- El registro de categorías y la salida de descubrimiento informan consultas y datasets candidatos deduplicados por categoría. Un dataset coincidente con varios términos puede contarse en varias categorías, pero una sola vez en el total global. El informe Gemini separa estos conteos de metadatos de las clasificaciones por tipo de beneficio, resultados enviados a revisión humana y publicaciones (cero automáticas).
- No se habilitan fuentes nuevas ni se relajan las decisiones de reutilización; permanecen desactivados los feeds, páginas y APIs sin autorización/licencia comprobada. Se conserva filtro de licencia abierta reconocida, rechazo de PII, consulta solo de metadatos, deduplicación y tope de tres clasificaciones por ejecución quincenal. En una revisión manual de cuatro páginas oficiales ICETEX, se observaron como abiertas las becas MEXT Japón (cierra 21-ene), Stipendium Hungaricum pregrado (19-ene) y CSC China maestría/doctorado (22-ene) al 1 de enero de 2027. Se agregan como cuatro pistas fechadas en revisión humana, no como registros del descubridor Gemini ni oportunidades publicadas: falta verificar enlaces directos y operación de ambos canales de postulación, y China ofrece 30 cupos combinados sin distribución por nivel. 0 altas de catálogo; no se ejecutó Socrata, Gemini ni una base remota.
- Validación: pruebas enfocadas (`opportunity-discovery`, `gemini-opportunity-discovery`, `discovery-source-registry`, `official-page-discovery`): 39/39; lint, typecheck, build y `git diff --check` pasan. La suite completa: 171/173; fallan únicamente las dos aserciones ya conocidas en `tests/unit/transferencias-page.test.tsx` (texto de vencimiento ICR y texto/consulta de Crédito Educativo Cooprudea), archivo y página sin cambios en esta rama. `npm ci --no-audit --no-fund` restauró 440 dependencias.
- No se ejecutó descubrimiento Socrata/Gemini ni se consultó una base remota; no se aplicaron migraciones ni hubo despliegue. El commit con el código probado y HEAD al abrir el PR es `3e75c2952b33d5c8a4f3c71698e4187be63b2df8`; base `24f4ede4c8119dbe944f46586ea1b839cd29e366`. El PR [#141](https://github.com/YahooAcoooount/detector_subsidios/pull/141) quedó abierto contra `main`, creado por `@crazyturtleseven-arch`. Este registro posterior solo añade trazabilidad; no modifica el código probado. El siguiente paso operativo sigue siendo aplicar migraciones `0019`–`0022` solo en una base autorizada y observar una corrida real dentro de la cadencia; después, verificar formularios y revisar candidatos individualmente antes de cualquier alta de catálogo.

## 1 de enero de 2027 · Continuación del descubrimiento amplio

- El PR #139 está integrado en `main`; la base revisada de esta continuación es el merge `4aaf346`. La rama aislada `crazyturtleseven-arch-broad-aid-discovery-pipeline` parte de esa base.
- Se aísla cada lectura HTML oficial: un HTTP fallido, robots restrictivo, respuesta no compatible o texto vacío ahora produce un código por fuente y no cancela las demás páginas habilitadas. Los contadores distinguen fuentes consultadas de páginas extraídas. No se alteran permisos, fuentes activas, publicación ni estado de catálogo.
- Este incremento no ejecutó descubrimiento real: 0 altas de catálogo y 0 candidatos nuevos. No se llamó a Gemini, no se conectó a una base remota, no se aplicaron migraciones ni se desplegó.
- Validación: 32/32 pruebas enfocadas de descubrimiento pasaron; ESLint (`node node_modules/eslint/bin/eslint.js .`) y `git diff --check` pasaron. Tras quedar incompleto el restore de dependencias, la repetición del foco no arrancó por falta del binding nativo de Rolldown. La suite unitaria completa registró 169/171: fallaron únicamente dos aserciones existentes en `tests/unit/transferencias-page.test.tsx` (texto esperado de orientación ICR y Crédito Educativo Cooprudea); las mismas dos fallas ya se documentaron al integrar el PR #139. No se modificaron esa página ni sus pruebas.
- El typecheck y el build quedan pendientes: el restore de `npm ci` no completó y el árbol local de Next está incompleto (`next/types.d.ts` ausente); por eso no se toma el fallo de tipos generado en ese árbol como resultado del código. No se ejecutó el preflight de migraciones porque no se configuró conexión.
- El cambio está en el commit de código `bcf9192c5db1ff712c1ea020fbe7fcd26d81ce51`; el commit de trazabilidad inicial es `24e60b79c0c174f7759c40e688a0394315e672df`. El push directo a `YahooAcoooount/detector_subsidios` recibió HTTP 403, así que se publicó la misma rama en el fork `crazyturtleseven-arch/detector_subsidios`, sin cambiar de identidad. El PR [#140](https://github.com/YahooAcoooount/detector_subsidios/pull/140) está abierto contra `main`, autor verificado @crazyturtleseven-arch; no se ha fusionado.

## 17 de diciembre de 2026 · Vencimiento del texto ICR (local, sin commit)

- Nuevo `src/services/icr-window.ts`: pasado el 30 de diciembre de 2026 (hora de Colombia, corte `2026-12-31T00:00-05:00`), `/transferencias` deja de mostrar la frase de recepción vigente de la Circular 140 y dice que la fecha pasó y que se consulte al intermediario/FINAGRO por nuevas circulares. No confirma saldo, bolsas ni ventanas posteriores. El texto de la tarjeta usa el marcador `{ventana}` resuelto con `new Date()` al renderizar.
- Pruebas nuevas en `tests/unit/icr-window.test.ts`. **No ejecutadas con Vitest**: `node_modules` sigue ausente (`npm ci` debe correrlo el usuario; TLS no se tocó). Solo se verificó con Node la lógica del corte (`true`/`false` en los bordes). Lint, typecheck, build y E2E pendientes para otra sesión; las pruebas existentes de `transferencias-page` deberían seguir pasando antes de la fecha, por confirmar.
- Sin push, PR, despliegue ni commit: queda en el árbol de `main` para que el usuario lo confirme tras `npm ci && npm test && npm run lint && npm run typecheck && npm run build`.

## 16 de diciembre de 2026 · Señales de revisión del inventario rural

- El inventario local de ANT y FINAGRO muestra señales textuales separadas (posible apoyo, apertura, cierre, modificación) y combina enlaces repetidos. Solo priorizan la lectura humana: no confirman vigencia, apertura, cierre, elegibilidad ni disponibilidad, y no alteran catálogo ni base de datos.
- Pruebas unitarias nuevas para esas señales y los duplicados en `tests/unit/rural-support-inventory.test.ts`. **No ejecutadas**: `node_modules` no existe (Vitest, ESLint, Next y Playwright ausentes) y `npm ci --offline` fue denegado antes; no se reintentó. Pasaron solo `node --experimental-strip-types --check` sobre servicio, CLI y test, y `git diff --check`. Lint, typecheck, build y E2E siguen pendientes para otra sesión con dependencias.
- Estado: código, README y PLAN están en el commit local `e27cd81` de `main` (HEAD al iniciar esta entrada); esta entrada de PROGRESS queda sin commit. Sin push, PR, despliegue ni lecturas/escrituras remotas. No es producción verificada.
- Siguientes pasos: (1) con dependencias disponibles, ejecutar `npm run test`, `npm run lint`, `npm run typecheck`, `npm run build` y E2E; (2) revisar manualmente avisos/circulares rurales y registrar aperturas, cierres, modificaciones y duplicados con evidencia por edición; (3) confirmar el saldo ICR por vía oficial autorizada y revisar la orientación tras el 30 de diciembre; (4) verificar en producción autorizada las doce fichas ICETEX/Campo Milagro.

## 16 de diciembre de 2026 · Revisión del ICR con Circular Externa 140

- Los resultados de búsqueda del sitio oficial de FINAGRO muestran que la Circular Externa 140, notificada el 7 de diciembre, abrió la Bolsa 1 ICR Nacional. Aplica a operaciones registradas en AGROS o por archivo masivo y redescontadas en FINAGRO desde el 9 de diciembre. Las inscripciones se reciben en orden de llegada hasta agotar los recursos asignados o el 30 de diciembre de 2026, lo que ocurra primero; la circular da prioridad a la bolsa del Fenómeno de El Niño y permite trasladar recursos desde la bolsa nacional.
- El capítulo adjunto enumera siete destinos: bodegas (347400); tractores nuevos (447050); implementos/equipos agrícolas nuevos (447200); equipos pecuarios nuevos (447250); equipos para acuicultura y pesca nuevos (447350); infraestructura agrícola (347480); maquinaria/equipos (641050). Fuentes: [Circular 140](https://www.finagro.com.co/sites/default/files/2026-12/Circular%20Externa%20No.%20140%20de%202026.pdf) y [Título Tercero, Capítulo Segundo de ICR](https://www.finagro.com.co/sites/default/files/2026-12/Titulo%20Tercero%20Cap%202%20ICR_1.pdf).
- La ficha de [Ejecución ICR](https://www.finagro.com.co/estadisticas/ejecucion-icr) no mostró un saldo vigente en los resultados obtenidos. La lectura directa de las páginas oficiales fue denegada por el runtime; por tanto, el saldo disponible sigue sin confirmar. No se registra una edición abierta ni se afirma que haya recursos.
- La guía `/transferencias` ahora describe el alcance temporal y los destinos, enlaza circular/anexo y conserva la advertencia de disponibilidad no confirmada. La fecha es temporal y debe revisarse o retirarse después del 30 de diciembre. No se ejecutó seed, migración, sincronización ni escritura remota.
- Validación de esta continuación: `npm ci --offline` fue denegado por el runtime; no se modificaron TLS, registry ni permisos. `npm run build` no inició porque falta `next`; el E2E focalizado no inició porque falta `playwright`. Las pruebas unitarias anteriores fallaron al intentar acceder al registry con `SELF_SIGNED_CERT_IN_CHAIN`; typecheck no inició por `next` ausente. ESLint fue denegado en la entrega anterior y no se reintentó. No se certifican pruebas, tipos, lint, build ni E2E. Otra sesión con dependencias disponibles debe ejecutar la suite y corregir cualquier fallo antes de publicación.
- Estado local: base `bcff064a7c6a354fb5ddac07efbf6255ce6d22ef`, rama `main`; los cambios de esta continuación están sin commit. No hubo push, PR ni despliegue. Siguiente orden: (1) validar este código con pruebas, lint, tipos, build y E2E en un entorno autorizado con dependencias; (2) confirmar el saldo ICR por una vía oficial directa y revisar la vigencia tras el 30 de diciembre; (3) comprobar en el destino autorizado las doce fichas de ICETEX/Campo Milagro; (4) continuar la revisión del inventario rural. Ninguna ficha ni estado se considera verificado en producción.

## 16 de diciembre de 2026 · Acceso filtrable a los apoyos de la guía

- En `main` local se añadió desde `/beneficios` un enlace directo a la guía de apoyos. `/transferencias` permite buscar por nombre, entidad o población y filtrar por tema y territorio. Las fichas identifican Bogotá, Medellín, Cali o Barranquilla cuando el lugar aparece explícitamente en la guía; en los demás casos la cobertura queda sin especificar. Las tarjetas se etiquetan como orientación, con el estado de inscripción no registrado.
- La guía aclara que no representa inscripciones abiertas ni fechas de convocatoria; requisitos, focalización, cupos y disponibilidad se confirman con cada entidad. Las convocatorias con fechas verificadas siguen en el directorio y calendario. No se alteraron fichas, seeds, bases de datos, migraciones, fuentes ni servicios externos.
- Se añadieron pruebas unitarias para el rótulo, los filtros combinados, búsqueda y estado vacío, y una prueba E2E para navegar desde el directorio y filtrar por Transporte/Medellín. **Estas pruebas aún no se ejecutaron.**
- Validación intentada: `npx vitest run tests/unit/transferencias-page.test.tsx tests/unit/directory.test.tsx` no llegó a ejecutar Vitest porque no hay dependencias locales y npm falló al acceder al registro con `SELF_SIGNED_CERT_IN_CHAIN`. `npm run typecheck` no pudo iniciar: el ejecutable `next` no está instalado. ESLint fue bloqueado por el permiso del runtime. Build y E2E no se ejecutaron; no se deben considerar aprobados.
- Estado del trabajo: el incremento y su documentación quedan en un commit local de la copia compartida de `main`; el push queda a cargo del usuario. No hubo migraciones, lectura/escritura de base remota ni despliegue. El código está **pendiente de revisión y validación por otra sesión** con dependencias disponibles. Ejecutar unit tests, lint, typecheck, build y E2E; corregir cualquier hallazgo antes de publicar.
- Siguiente paso inmediato: otra sesión debe ejecutar y revisar las pruebas del incremento y corregir cualquier hallazgo. Después, la cola vigente sigue: (1) verificar en el destino autorizado las doce fichas del lote ICETEX/Campo Milagro y su publicación; (2) confirmar recursos y destinos admitidos para FINAGRO antes de presentar la edición como abierta; (3) revisar el inventario rural y documentar candidatos, duplicados, cierres y pendientes; (4) cerrar la validación del acceso filtrable a la guía. No declarar comprobación de producción hasta ejecutar el flujo autorizado y comprobar las fichas públicas.

## 13 de diciembre de 2026 · Ruta de acceso al Incentivo a la Capitalización Rural

- La guía de alimentación y apoyo rural añade el ICR. Explica que el incentivo se abona al crédito, que el productor consulta a su intermediario financiero y dónde seguir la disponibilidad de recursos. [FINAGRO](https://www.finagro.com.co/atencion-servicios-ciudadania/tramites-opa-consulta-informacion/incentivos/incentivo-capitalizacion-rural) · [Ejecución ICR](https://www.finagro.com.co/estadisticas/ejecucion-icr)
- La bolsa nacional de la Circular 140 permanece en revisión. La información consultada no confirmó recursos disponibles y la recepción puede acabar por agotamiento antes del 30 de diciembre. La orientación queda fuera del conteo de inscripciones abiertas. [Circular 140](https://www.finagro.com.co/sites/default/files/2026-12/Circular%20Externa%20No.%20140%20de%202026.pdf)
- Siguiente paso. Confirmar disponibilidad y destinos elegibles para registrar la edición. Sigue pendiente verificar en producción las doce fichas del lote curado. La guía es estática y no requiere credenciales ni migraciones.

## 13 de diciembre de 2026 · Lote de cursos cortos de ICETEX

- Se verificaron los cinco enlaces restantes del inventario inicial. Se incorporaron las becas de [formación técnica](https://web.icetex.gov.co/es/-/2026-beca-100-curso-presencial-singapur-digital-solutions-for-tvet-scp) y [mercados de carbono](https://web.icetex.gov.co/es/-/tdr-curso-corto-singapur) en Singapur, y las de [analítica de datos](https://web.icetex.gov.co/es/-/beca-del-100-curso-corto-presencial-data-analytics-using-power-bi-tableau-advance-excel-in-government-sector), [inglés](https://web.icetex.gov.co/es/-/beca-ingles-itec-india) y [liderazgo](https://web.icetex.gov.co/es/-/beca-liderazgo-itec-india) en India. Inglés y liderazgo conservan el cierre por fecha, sin hora informada.
- La revisión inicial de ICETEX queda cerrada con siete fichas nuevas y AIT Colombia 5 descartada por vencimiento. Siguen la verificación pública del lote y la revisión de los avisos rurales, con FINAGRO como prioridad. La carga en producción queda pendiente. No se requieren credenciales nuevas ni migraciones.

## 13 de diciembre de 2026 · Descuentos y formación internacional

- Se revisaron tres candidatos del inventario de ICETEX. Se incorporaron los [descuentos para maestrías en Salford](https://web.icetex.gov.co/es/-/descuentos-maestrias-university-salford), con cierre el 26 de febrero de 2027, y la [beca de gobierno digital en Singapur](https://web.icetex.gov.co/es/-/beca-scp-digital-government-transformation-singapur), con cierre el 8 de febrero de 2027. [AIT Colombia 5](https://web.icetex.gov.co/es/-/academia-industry-training-ait-colombia-5) cerró el 23 de noviembre y se descartó del lote.
- La consulta real devolvió 12 enlaces y reconoció seis fichas curadas, incluidas las dos nuevas. De los seis enlaces sin ficha, cinco siguen pendientes de revisión manual y uno corresponde a AIT Colombia 5, ya descartado. Para publicar, confirmar la base de destino y ejecutar la carga autorizada. [El chequeo del lote](docs/CATALOG_GROWTH.md#publicar-un-lote-curado) incluye las siete fichas esperadas. No se requieren claves, cambios de entorno ni migraciones nuevas.

## 13 de diciembre de 2026 · Continuidad y comprobación de publicación

- Base `07590fd`, con el PR #133 integrado. Las seis rutas de la comprobación general respondieron correctamente en Vercel. Las cinco fichas curadas de Campo Milagro y becas ICETEX de Nebrija, UOC y China devolvieron HTTP 404 en sus rutas directas. La API pública de GitHub reportó cero ejecuciones del [flujo de publicación](https://github.com/YahooAcoooount/detector_subsidios/actions/workflows/publish-catalog.yml). Falta comprobar la base de destino y ejecutar la carga.
- `app:check` acepta `--expect-round=programa/edicion` para verificar fichas concretas y su enlace oficial. El [procedimiento de publicación](docs/CATALOG_GROWTH.md#publicar-un-lote-curado) incluye el comando del lote.
- La [cola activa](PLAN.md#cola-activa) fija el orden y el criterio de cierre para retomar en otra sesión. La Circular 140 de FINAGRO confirma la apertura de la bolsa nacional del ICR y el posible cierre anticipado por agotamiento. La página de ejecución consultada no permitió confirmar saldo disponible, por lo que la ficha queda pendiente de revisión. [Circular 140](https://www.finagro.com.co/sites/default/files/2026-12/Circular%20Externa%20No.%20140%20de%202026.pdf) · [Ejecución ICR](https://www.finagro.com.co/estadisticas/ejecucion-icr)

## 13 de diciembre de 2026 · Inventario de apoyos rurales

- La consulta real revisó ocho avisos de la [ANT](https://www.ant.gov.co/prensa/noticias) y 30 circulares de [FINAGRO](https://www.finagro.com.co/transparencia-acceso-informacion-publica/normativa/circulares). Encontró Campo Milagro, que ya tiene ficha curada, y 20 enlaces de FINAGRO para revisar. Entre ellos hay avisos de apertura, modificaciones y cierres.
- **Inventario de apoyos rurales** publica el resumen bajo demanda en GitHub Actions. Cada entidad requiere una lectura de `robots.txt` y una del índice. No necesita claves, base de datos ni ejecución en Vercel.
- Siguiente paso. Contrastar la [Circular 140](https://www.finagro.com.co/sites/default/files/2026-12/Circular%20Externa%20No.%20140%20de%202026.pdf) con el [estado presupuestal de ICR](https://www.finagro.com.co/estadisticas/ejecucion-icr) y los destinos incluidos. La bolsa nacional puede cerrar por agotamiento antes del 30 de diciembre. Falta confirmar disponibilidad para presentar la ficha como abierta. Después revisar las demás circulares por edición e intermediario.

## 13 de diciembre de 2026 · Apoyos con nombres técnicos o territoriales

- Datos.gov.co añade tres consultas de metadatos para cofinanciación productiva, incentivo a la capitalización y alivio financiero agropecuario. El máximo pasa a diez solicitudes secuenciales de cinco resultados. Las siete consultas originales conservan la caché condicional. Las tres nuevas se ejecutan sin persistir validadores, por lo que el cambio funciona con el esquema actual.
- Se incorporó al catálogo curado [Campo Milagro Sucre](https://www.ant.gov.co/prensa/noticias/ant-abrio-convocatoria-para-organizaciones-campesinas-de-sucre), cofinanciación de hasta $750 millones por iniciativa para organizaciones campesinas elegibles. La recepción cierra el 30 de diciembre. Sucre queda disponible en el filtro territorial.
- La consulta real de Datos.gov.co devolvió dos datasets para revisar entre las diez búsquedas. Campo Milagro se halló buscando avisos oficiales con vocabulario de cofinanciación. Su ficha se verificó en la ANT.
- Siguiente paso. Cargar el lote desde **Publicar catálogo curado** tras integrar el PR y verificar la ficha filtrando por Sucre. Para ampliar el descubrimiento, inventariar los avisos y circulares de ANT y FINAGRO. Revisar cupos, canal y vigencia por edición. No se requieren claves ni variables nuevas.

## 13 de diciembre de 2026 · Inventario automático de becas ICETEX

- El piloto leyó [Becas vigentes de ICETEX](https://web.icetex.gov.co/becas/becas-para-estudios-en-el-exterior/becas-vigentes) y encontró 12 enlaces únicos. Cuatro coinciden con fichas del catálogo curado y ocho quedaron para revisión. Estos ocho aún no se contabilizan como convocatorias nuevas publicadas.
- La acción manual **Inventario de becas ICETEX** genera el resumen con una consulta a `robots.txt` y una al listado. Funciona sin llaves, sin consultas a Neon y sin usar recursos de Vercel.
- Siguiente paso. Revisar los ocho enlaces por cobertura, vigencia y duplicados por edición. Registrar cuáles se convierten en fichas públicas antes de fijar una frecuencia o ampliar el piloto a Fondo Emprender.

## 13 de diciembre de 2026 · Becas para maestrías virtuales

- Se revisó el listado de becas del ICETEX y se añadieron dos convocatorias al catálogo curado. [Nebrija](https://web.icetex.gov.co/es/-/becas-maestrias-virtuales-universidad-nebrija) ofrece 150 becas del 50 % hasta el 4 de febrero de 2027. La [UOC](https://web.icetex.gov.co/es/-/becas-45-maestrias-virtuales-universitat-oberta-catalunya) ofrece 50 ayudas de aproximadamente el 45 % hasta el 16 de diciembre de 2026. Ambas cierran a las 5:00 p. m. de Colombia.
- Las fichas incluyen cobertura y requisitos de admisión. La publicación queda pendiente de ejecutar la acción **Publicar catálogo curado** desde `main` después de integrar los cambios. No se requieren nuevas credenciales, variables ni migraciones.
- Siguiente paso. Automatizar el inventario de enlaces del listado de ICETEX y contrastarlo con las fichas existentes. Registrar enlaces nuevos, duplicados y ediciones con postulación verificable antes de incorporar Fondo Emprender.

## 13 de diciembre de 2026 · Publicación del catálogo curado

- Vercel seguía mostrando 15 ediciones enlazadas en la primera página y 8 con el filtro de inscripciones. Las dos becas de posgrado en China ya están preparadas en el seed.
- Se añade la acción manual **Publicar catálogo curado** para cargar fichas desde `main` con el `DATABASE_URL` existente. Esta entrega no ejecuta la carga de producción ni requiere variables nuevas.
- Siguiente paso. Tras integrar y ejecutar la carga, comprobar las dos becas en el catálogo. Luego implementar el piloto de descubrimiento con dos fuentes oficiales y registrar candidatos, duplicados y fichas que superen la revisión. El [plan de ampliación](docs/CATALOG_GROWTH.md) documenta ambos pasos.

## 13 de diciembre de 2026 · Ruta de acceso a Fondo Emprender

- Base `1f764b0`, con el PR #127 integrado. La guía de apoyos añade Emprendimiento y una ficha de capital semilla del SENA. Indica dónde buscar convocatorias y pedir orientación, y explica que la condonación depende de cumplir las condiciones del plan. [Fondo Emprender](https://www.sena.edu.co/empleabilidad/fondo-emprender) · [Acuerdo 3 de 2026](https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0003_2026.htm).
- El anuncio del SENA sobre Volver a Crecer confirma el cierre del 30 de diciembre y corresponde a la edición 168 ya existente. Las adendas consultadas de Córdoba (167), Tame (312) y Aipe (328) contienen cierres de postulación anteriores al 13 de diciembre. Las fechas posteriores de evaluación u observaciones no acreditan nuevas inscripciones.
- Siguiente paso: revisar los términos y adendas de la próxima edición nueva con plazo verificable. La ficha orientativa es estática y no requiere variables ni migraciones.

## 13 de diciembre de 2026 · Becas de posgrado en China

- Desde `9520a3b`, el seed incorpora dos ediciones nuevas del convenio China–Colombia, una de [maestrías](https://web.icetex.gov.co/es/-/maestrias-presenciales-china-2027) y otra de [doctorados](https://web.icetex.gov.co/es/-/doctorados-presenciales-china-2027). Ambas cierran el 22 de enero de 2027 a la 1:00 p. m. de Colombia. Las 30 becas se comparten entre ambos niveles. Las fichas describen la cobertura y la doble inscripción.
- Se identifican como becas en el título y se usa el filtro existente de Financiación. El seed sigue siendo idempotente. Para verlas en producción falta ejecutar la carga habitual en la base de destino después de integrar el cambio. No se requieren variables nuevas ni migraciones.
- Siguiente paso: revisar candidatas de Fondo Emprender con términos y fechas oficiales por edición, y verificar estas dos fichas en el directorio y el calendario después de la carga.

## 13 de diciembre de 2026 · Primer lote de vivienda de Bogotá

- Base `8d75b23`, con el PR #125 integrado. La guía de Vivienda añade Oferta Preferente, Reactiva tu Compra y Reduce tu Cuota con enlaces a las fichas oficiales de Hábitat Bogotá. Las fichas distinguen la compra en proyectos con unidades reservadas, el apoyo al cierre financiero y el descuento sobre la cuota mensual. Los montos y condiciones anuales se identifican con su vigencia.
- El lote se publica como orientación estática en `/transferencias`. Queda por verificar cupos y fechas por edición antes de incorporarlas al calendario. No se requieren variables, migraciones ni consultas adicionales a Neon.
- Siguiente paso: inventariar y deduplicar los candidatos de Fondo Emprender e ICETEX para completar el primer lote. Después, llevar los apoyos continuos verificados a la búsqueda principal.

## 13 de diciembre de 2026 · Plan de ampliación del catálogo

- Desde `eb1ae03`, el chequeo de Vercel observó 15 ediciones enlazadas en `/beneficios` y 8 con el filtro de inscripciones. El [plan de ampliación](docs/CATALOG_GROWTH.md) prioriza fuentes oficiales, fichas útiles y descubrimiento automatizado acotado.
- Siguiente paso: inventariar 12 candidatos en Hábitat Bogotá, Fondo Emprender e ICETEX, deduplicarlos y preparar el primer lote curado. Esta entrega es documental y no requiere variables nuevas.

## 13 de diciembre de 2026 · Generación de archivos del calendario

- Base `dbc1a27`, con el PR #123 integrado. El generador de archivos `.ics` mide primero la línea completa en bytes UTF-8 y solo la recorre carácter por carácter cuando supera 75 bytes. El calendario y las fichas usan el mismo generador. El cambio no requiere nuevos servicios, variables ni migraciones.
- Comparé el archivo generado antes y después para un cierre sin hora y otro con hora y texto multibyte largo. La salida fue idéntica. En una microprueba local de cinco tandas de 12.000 archivos, la mediana pasó de 3.418 a 1.391 ms. Es una medida del generador aislado, no de la página en Vercel.
- Siguiente paso: tras integrar, verificar la descarga en un mes con eventos y medir la ruta completa en Vercel si se quiere estimar el efecto en latencia.

## 12 de diciembre de 2026 · Chequeo de navegación del calendario

- Base `c730e5a`, con el PR #122 integrado. `app:check --calendar-months` sigue los enlaces de mes anterior y siguiente y comprueba que cada respuesta muestre el mes solicitado. El chequeo normal conserva las rutas habituales.
- Verifiqué en Vercel ocho rutas con dos muestras cada una. Noviembre de 2026 y enero de 2027 respondieron correctamente. Las medianas fueron 132,3 y 127,5 ms. Ambos meses devolvieron `MISS` en la caché HTTP, que es independiente de la caché de datos de Next.js.
- Siguiente paso: medir la frecuencia de navegación por mes y las lecturas de Neon antes de ampliar el alcance de la caché. Este chequeo verifica navegación y disponibilidad, no los aciertos de la caché de datos. No requiere variables nuevas ni migraciones.

## 12 de diciembre de 2026 · Caché de meses adyacentes del calendario

- Base `7bf566b`, con el PR #121 integrado. El calendario amplía la caché existente de 120 segundos al mes anterior y al siguiente. La clave incluye el día colombiano y el mes consultado. En una visita repetida con caché vigente, el mes adyacente evita una consulta a Neon.
- La caché se comparte al cambiar el tipo de evento. Las consultas con filtro de tema o territorio y los meses más lejanos siguen leyendo directamente de Neon. La prueba simula la serialización de la caché y comprueba el cambio de día colombiano, los límites de mes, la conservación de horas y las lecturas omitidas.
- Siguiente paso: comprobar en Vercel la navegación entre meses y medir la frecuencia de uso de los meses adyacentes antes de ampliar la caché. No se requieren cambios en `.env`, dependencias ni migraciones.

## 12 de diciembre de 2026 · Verificación del lote de ficha en producción

- Base `5c5af00`, con el PR #120 integrado y despliegue exitoso en Vercel. `app:check --samples=3 --require-history` verificó las seis rutas. La ficha ICETEX Ciencias de la Salud 2027-1 mostró su sección de historial y su enlace a la fuente oficial.
- La ficha registró 135,0 ms de mediana y un rango de 130,4 a 213,1 ms. Su HTML quedó en 32.861 B sin comprimir. La medición previa registrada para esa misma ficha fue de 170,7 ms de mediana. Las muestras se tomaron en momentos distintos y no permiten atribuir la diferencia al lote.
- En una prueba separada contra la conexión Neon local, el lote devolvió los seis resultados en una sola solicitud HTTP, contada con un envoltorio de `fetch`. Esta verificación cubre el caso con esquema completo y no mide tráfico de Vercel hacia Neon.
- Siguiente paso: cuando haya una ventana representativa, cruzar las invocaciones de fichas y directorio en Vercel con dos capturas compatibles de Neon. El cambio de esta entrega es documental y no requiere variables ni migraciones.

## 12 de diciembre de 2026 · Una solicitud para leer la ficha y su historial

- Base `11e29ef`, con el PR #119 integrado. La ficha incluye las observaciones oficiales en el lote de lectura. Con el esquema completo, las seis consultas usan una sola solicitud HTTP a Neon, frente a dos para una ficha existente. El volumen de sentencias para esa ficha se conserva.
- Si falta una relación, se reintenta el lote sin observaciones para conservar el historial en instalaciones anteriores a 0017. Si también faltan tablas de historial, se sirve la ficha base. Las nueve pruebas de la página pasaron, con cobertura de las dos degradaciones y del lote de seis lecturas.
- Siguiente paso: comparar tiempos de ficha en Vercel tras integrar el PR. En instalaciones con el esquema completo, verificar una solicitud de Neon por ficha. El cambio no requiere variables nuevas ni migraciones.

## 12 de diciembre de 2026 · Consultas para fichas inexistentes

- Base `604564a`, con el PR #118 integrado. En una ficha que devuelve 404 después del lote inicial, se omite la consulta de observaciones oficiales. La prueba verifica el 404 y la ausencia de esa llamada. Las fichas existentes siguen mostrando sus observaciones.
- Siguiente paso: evaluar si las observaciones de fichas existentes se pueden incluir en el lote inicial preservando el historial en instalaciones que aún no tienen la migración 0017. Queda pendiente la comparación de tráfico representativo entre Neon y Vercel. Este cambio no requiere variables ni migraciones.

## 12 de diciembre de 2026 · Origen de las capturas de Neon

- Base `073f987`, con el PR #117 integrado. La captura incorpora una huella de la conexión sin contraseña. El comparador rechaza orígenes distintos y mezclas de formatos. Dos capturas antiguas siguen siendo compatibles con un aviso de verificación manual.
- Validé una captura real en Neon y los casos de huella igual, distinta, formato mixto y dos capturas antiguas. No se requieren variables ni migraciones.
- Siguiente paso: usar dos capturas con huella coincidente durante tráfico normal y contrastar los deltas con las invocaciones en Vercel. La huella comprueba la conexión configurada. Los contadores siguen agregados por tabla.

## 12 de diciembre de 2026 · Prueba de punta a punta en Neon

- Base `9f40c20`, con el PR #116 integrado. Tomé dos capturas con `db:stats:rounds` y ejecuté entre ellas tres veces el conteo que usa `/beneficios`. La prueba usó la conexión Neon del entorno local y operaciones de solo lectura.
- `db:stats:compare` aceptó la ventana de 4,753 segundos. Registró cuatro escaneos secuenciales, un escaneo por índice, cero bloques leídos del heap y cinco aciertos del búfer del heap. Son incrementos de toda la tabla. Se observaron más escaneos que consultas de prueba, así que no sirven para atribuir lecturas a la ruta.
- Siguiente paso: si se necesita medir impacto por ruta, usar métricas de invocaciones de Vercel y una ventana representativa de Neon. Para atribución por consulta se necesita instrumentación de la aplicación o estadísticas por sentencia, que no están habilitadas en la base consultada. No se cambiaron variables, datos ni esquema.

## 12 de diciembre de 2026 · Comparación de capturas de Neon

- Base `d20a774`, con el PR #115 integrado. `db:stats:compare` calcula la duración y los deltas de dos capturas locales. Usa aritmética entera exacta y rechaza ventanas invertidas, reinicios detectables y contadores que disminuyen.
- Verifiqué el comando con capturas de prueba: coincidieron la duración y los deltas, incluido un contador superior al límite de precisión de JavaScript. También comprobé cinco casos rechazados: reinicio del servidor, reinicio de estadísticas, contador decreciente, fecha final repetida y contador con formato incorrecto.
- Siguiente paso: comparar dos capturas de la misma base durante tráfico normal y cruzar los deltas con Vercel. Esta prueba valida la herramienta y todavía no mide tráfico real. No requiere cambios de `.env`, dependencias ni migraciones.

## 12 de diciembre de 2026 · Captura reproducible de lecturas

- Base `bac75df`, con el PR #114 integrado. `npm run --silent db:stats:rounds` genera una captura JSON de los escaneos y bloques de `program_rounds` usando `DATABASE_URL` y una transacción de solo lectura. Conserva la precisión de los contadores y omite las credenciales de la salida.
- Probé el comando contra la conexión Neon local. Devolvió las marcas de tiempo y los cuatro contadores. En esa captura `stats_reset` fue nulo, por lo que para comparar ventanas también se debe verificar la hora de inicio del servidor y que los contadores sean crecientes.
- Siguiente paso: guardar dos capturas durante una ventana de tráfico normal y comparar los deltas con las métricas de Vercel. El comando requiere la variable existente y no necesita migraciones ni dependencias nuevas.

## 12 de diciembre de 2026 · Ventana de lecturas en Neon

- Base `eef8926`, con el PR #113 integrado. Una verificación de solo lectura confirmó que `pg_stat_statements` no está instalada en la base Neon configurada localmente.
- [DATABASE.md](docs/DATABASE.md#medir-lecturas-del-catálogo-en-neon) documenta una captura por tabla con los contadores nativos de escaneos y bloques. Ejecuté el SQL documentado en una transacción de solo lectura y validé que devolvió una fila con los siete campos esperados. La consulta no requiere migraciones, extensiones ni cambios de entorno.
- Siguiente paso: guardar dos capturas durante una ventana de tráfico normal y cruzar sus deltas con el tráfico de Vercel. Los contadores agregados no atribuyen consultas a `/beneficios`. Una medición por sentencia queda pendiente de la disponibilidad de `pg_stat_statements` y los permisos de lectura.

## 12 de diciembre de 2026 · Verificación del HTML en Vercel

- Base `e452dbd`, con el PR #112 integrado y estado de despliegue exitoso en GitHub. Las seis rutas pasaron el chequeo con tres muestras. El HTML sin comprimir de `/beneficios` pasó de 95.005 a 90.747 B en las mediciones registradas (4,5 % menos). Con `?estado=accepting` pasó de 65.284 a 63.020 B (3,5 % menos). La medición anterior no registró cuántas ediciones se mostraban, así que el diferencial no aísla el efecto del PR.
- El chequeo ahora informa las ediciones enlazadas únicas por muestra, sin solicitudes adicionales. Una segunda tanda confirmó 15 en el directorio y 8 con el filtro. Los tamaños fueron iguales en ambas tandas posteriores al PR. El cambio no requiere variables ni dependencias nuevas.
- Siguiente paso: usar 90.747 B con 15 ediciones y 63.020 B con 8 como referencias para comparaciones del mismo filtro y volumen. Sigue pendiente medir las consultas de Neon en una ventana representativa.

## 12 de diciembre de 2026 · Menos enlaces repetidos en el directorio

- Base `30e2f91`, con el PR #111 integrado. Cada tarjeta de `/beneficios` conserva un enlace a su ficha en el título, ahora subrayado, y mantiene el acceso independiente a la fuente oficial. Se elimina un enlace duplicado y una parada de teclado por tarjeta.
- La prueba de renderizado comprueba una sola aparición del destino de detalle y la presencia del enlace oficial. El cambio reduce el número de componentes de enlace de detalle de dos a uno por tarjeta. No requiere variables, migraciones ni consultas nuevas.
- Siguiente paso: repetir `app:check` sobre el mismo filtro y con un número comparable de tarjetas en Vercel para medir los bytes del HTML. Queda pendiente contrastar el tráfico del directorio con las lecturas de Neon.

## 12 de diciembre de 2026 · Medición del directorio en Vercel

- Base `3654937`, con el PR #110 integrado y estado de despliegue exitoso en GitHub. Dos tandas secuenciales de tres muestras verificaron las seis rutas en `https://detector-subsidios.vercel.app`. Una comprobación HEAD aparte devolvió la región `iad1` para `/beneficios`.
- `/beneficios` entregó 95.005 B de HTML sin comprimir y medianas de 241 y 161 ms. La variante `?estado=accepting` entregó 65.284 B y medianas de 156 y 142 ms. En la segunda tanda, el inicio y el asistente devolvieron `HIT` en las tres muestras. El directorio, su variante, el calendario y la ficha devolvieron `MISS` en las tres.
- `app:check --samples=3` registra `x-vercel-cache` por muestra cuando el origen devuelve esa cabecera. Es un indicador de caché HTTP. No se midieron lecturas de Neon ni aciertos de la caché de datos de Next.js. Esta instrumentación se ejecuta bajo demanda y no requiere variables nuevas.
- Siguiente paso: revisar los conteos acumulados de invocaciones y consultas en Vercel y Neon durante una ventana representativa. Usar esos datos para decidir si conviene reducir lecturas o el tamaño del directorio.

## 12 de diciembre de 2026 · Muestras HTTP repetibles

- Base `64a9192`, con el PR #109 integrado. `app:check` admite `--samples=1` a `--samples=5`. Las solicitudes son secuenciales y se validan todas. El resumen muestra mediana, primera muestra y rango del tiempo total. El chequeo normal conserva una solicitud por ruta.
- Validación contra `next start` local: seis rutas pasaron con tres muestras y en modo normal. `/beneficios` registró 1.553 ms en la primera solicitud y 201 ms de mediana. La variante filtrada registró 398 ms y 172 ms. También se verificó que `--samples=6` se rechaza. El orden de las solicitudes puede calentar la caché y las conexiones.
- Siguiente paso: ejecutar el mismo comando sobre la URL final de Vercel, anotar el commit y la región de prueba y contrastar con Neon. Aún no hay una medición de producción. No se requieren cambios de `.env` ni dependencias.

## 12 de diciembre de 2026 · Medición HTTP de rutas públicas

- Base `4be3d47`, con el PR #108 integrado. `npm run app:check -- http://localhost:3000 --timing` muestra el tiempo hasta recibir cabeceras, el tiempo hasta completar la lectura y el tamaño UTF-8 del HTML. Usa las mismas solicitudes y validaciones del chequeo normal, incluidas la página de beneficios y su variante filtrada. La medición corre fuera de la aplicación y no requiere variables ni dependencias nuevas.
- En una pasada contra `next start` local, las seis rutas verificadas respondieron correctamente. `/beneficios` registró 2.061 ms y 93.965 B de HTML. La variante `?estado=accepting` registró 308 ms y 64.545 B. Son páginas con resultados distintos y una sola muestra local.
- Siguiente paso: repetir la medición sobre el mismo despliegue en condiciones comparables y contrastar los tiempos HTTP con las métricas de Neon. Una pasada mide tiempos puntuales y tamaño de HTML, no percentiles ni frecuencia de consultas.

## 12 de diciembre de 2026 · Medición en Neon y lecturas paralelas del directorio

- Base `f3dda5d`, con el PR #107 integrado. En la base Neon configurada localmente, una transacción de solo lectura comparó ambos planes con `EXPLAIN (ANALYZE, BUFFERS)` y 15 ediciones publicadas. El plan pasó de tres hash joins a cero y de cuatro bloques compartidos accedidos a uno. Una ejecución por plan dio 1,075 ms y 0,069 ms dentro de PostgreSQL, respectivamente. La muestra no mide la latencia HTTP ni el ahorro mensual de Neon.
- `/beneficios` inicia el conteo global y la carga de la lista en paralelo con la misma fecha de referencia. Se conservan las claves y el TTL de la primera página, los filtros y el número de lecturas en una visita exitosa. La prueba del directorio mantiene pendiente el conteo para verificar que la lista filtrada ya comenzó.
- Siguiente paso: medir la latencia del directorio y la frecuencia de lecturas con tráfico representativo. Priorizar una caché de conteos solo si esas mediciones lo justifican y se pueden respetar las transiciones de estado. No se requieren variables nuevas, migraciones ni servicios adicionales.

## 12 de diciembre de 2026 · Consulta de conteos del directorio

- Desde `origin/main` (`2512047`, PR #106 integrado), el resumen de `/beneficios` agrega los cinco conteos en `program_rounds`. Se eliminaron las tres uniones con programas, entidades y fuentes porque las claves foráneas obligatorias garantizan esas relaciones. La consulta conserva el filtro de publicación y las reglas de estado por hora y fecha de Colombia.
- El cambio reduce de cuatro a una las tablas consultadas por el agregado. Se sigue haciendo una consulta de conteos por carga, incluidas las páginas filtradas. No requiere cambios de `.env`, migraciones ni servicios adicionales.
- Verificación local con las migraciones y 15 ediciones del seed en PGlite: `EXPLAIN` pasó de tres nodos de unión a cero. Los cinco conteos coincidieron en cuatro instantes, incluidos el segundo anterior a un cierre, el instante de cierre y la medianoche de Colombia. Esta comparación mide el plan local, no el consumo en Neon.
- Siguiente paso: medir el agregado en Neon con un plan de consulta de solo lectura y datos representativos. Si el costo por solicitud sigue siendo relevante, evaluar una caché compartida que respete la siguiente apertura, cierre o medianoche colombiana antes de agregar índices o infraestructura.

## 11 de diciembre de 2026 · Tiquete Estudiantil para buses en Medellín

- Desde `origin/main` (`e4b9a97`, PR #105 integrado), la sección Transporte incluye el Tiquete Estudiantil para buses de empresas participantes. El descuento del 50 % y los requisitos de edad, distancia y focalización corresponden a esta modalidad de transporte colectivo. El Perfil Estudiante Municipio conserva su ficha para el Sistema Metro. [Guía oficial de Medellín](https://www.medellin.gov.co/es/secretaria-de-educacion/estudiantes/transporte-escolar/).
- Seguimiento de Cali: la página distrital lista el manual operativo 2026, publicado el 9 de septiembre. La documentación de cobertura educativa para 2027 se refiere al proceso general de cobertura. En las fuentes revisadas sigue pendiente un manual específico del MIO para 2027 o un plazo de solicitud verificable. [Transporte Escolar de Cali](https://www.cali.gov.co/educacion/publicaciones/166488/transporte-escolar/) y [documentos de Cobertura Educativa](https://www.cali.gov.co/documentos/1193/1-subsecretaria-de-cobertura-educativa/).
- Siguiente paso: buscar el listado distrital de empresas y rutas participantes y un anuncio de cupos o fechas. Incorporar esos datos a la guía o al calendario cuando se confirme su vigencia. Este cambio reutiliza la página estática y no requiere variables, migraciones ni consultas a la base.

## 11 de diciembre de 2026 · Subsidio de Transporte Escolar MIO en Cali

- Desde `origin/main` (`3079071`, PR #104 integrado), Transporte en `/transferencias` incluye el subsidio escolar con tarjeta MIO para estudiantes de instituciones educativas oficiales de Cali que cumplen los criterios distritales. La ficha orienta a consultar con el colegio y enlaza al manual operativo desde la [página distrital de Transporte Escolar](https://www.cali.gov.co/educacion/publicaciones/166488/transporte-escolar/). El [registro del trámite](https://web1.cali.gov.co/loader.php?idTramite=251&lFuncion=tramite&lServicio=Tramites) identifica la tarjeta MIO y la asignación por año lectivo.
- Seguimiento de Medellín: el [micrositio de Sapiencia](https://sapiencia.gov.co/tarifa-preferencial-metro-2/) publica un ciclo histórico del 11 al 24 de septiembre de 2026, sin un nuevo plazo para 2027 en la fuente revisada.
- Siguiente paso: verificar el manual de Cali del próximo año lectivo y comprobar si publica criterios, cupos y un plazo para solicitudes. La ficha actual es estática y este incremento no requiere variables, migraciones ni consultas a la base de datos.

## 11 de diciembre de 2026 · Transporte estudiantil en Medellín

- Desde `origin/main` (`58b2347`, PR #103 integrado), Transporte en `/transferencias` incluye el Perfil Estudiante Municipio. La ficha identifica la tarifa diferencial del Sistema Metro, resume los requisitos generales y orienta a consultar la postulación con la institución educativa. [Guía de Transporte Escolar](https://www.medellin.gov.co/es/secretaria-de-educacion/estudiantes/transporte-escolar/).
- La convocatoria de abril de 2026 daba plazo hasta el 13 de abril para beneficiarios de Fondos Sapiencia y Matrícula Cero. Ese antecedente documenta una postulación con fecha y población específicas. La ficha nueva ofrece orientación general y no publica ese ciclo como vigente. [Anuncio distrital de abril](https://www.medellin.gov.co/es/sala-de-prensa/noticias/abierta-la-segunda-convocatoria-del-tiquete-metro-para-estudiantes-de-medellin-hay-50-000-cupos-disponibles/).
- La ficha reutiliza la página estática. Siguiente paso: verificar un anuncio de un nuevo ciclo, con población, fechas y canal oficial, antes de incorporarlo al calendario. Este incremento no requiere cambios de entorno ni de base de datos.

## 11 de diciembre de 2026 · Pasajes Gratis de TransMilenio

- Desde `origin/main` (`37499fe`, PR #102 integrado), `/transferencias` incorpora la categoría Transporte y una ficha de Pasajes Gratis de Bogotá. La guía explica a quién prioriza el Distrito, dónde consultar la asignación y cómo activar la recarga con TuLlave personalizada. [Consulta oficial de Ingreso Mínimo Garantizado](https://www.integracionsocial.gov.co/SitePages/Qu%C3%A9-es-la-estrategia-Ingreso-M%C3%ADnimo-Garantizado-%28IMG%29.aspx) y [guía de activación](https://www.integracionsocial.gov.co/index.php/noticias/173-noticias-ingreso-minimo-garantizado/7168-conozca-el-abc-de-pasajes-gratis-de-transmilenio).
- La ficha usa la página estática existente. La consulta personal se realiza en el portal del Distrito. El cambio no requiere variables, migraciones ni llamadas de servidor.
- Seguimiento del PR #102: el [Decreto 0158](https://barranquilla.gov.co/wp-content/uploads/2026/03/decreto-0158-del-26-de-marzo-de-2026.pdf#page=12) admite otra asignación del alivio en Barranquilla previa solicitud de la entidad financiera y sujeta a presupuesto. Las fuentes revisadas no fijan un plazo de solicitud para hogares en 2027.
- Siguiente paso: buscar apoyos oficiales de transporte en otras ciudades y verificar en cada caso si son asignaciones por focalización o requieren postulación, antes de incorporarlos a la guía o al calendario.

## 11 de diciembre de 2026 · Alivio a la Cuota en Barranquilla

- Punto de partida: `origin/main` (`1294331`), con el PR #101 integrado. En `/transferencias`, Vivienda incluye el alivio mensual para hogares que adquirieron vivienda con Mi Techo Propio no concurrente y financiaron la compra con una entidad registrada. [Guía oficial del alivio](https://barranquilla.gov.co/alivio-a-la-cuota-de-mi-techo-propio-que-es-y-como-funciona).
- Seguimiento del PR #101: la convocatoria 005 de 2025 corresponde al registro de proyectos por constructoras. El período de cobertura de una cuota asignada tampoco acredita un plazo de postulación para hogares. La nueva ficha es estática y orientativa. [Guía para constructores](https://barranquilla.gov.co/informacion-para-constructores-mi-techo-propio).
- Siguiente paso (F5.1): verificar si el Distrito publica condiciones de solicitud del alivio para 2027 y un plazo explícito para hogares antes de crear una edición en el calendario. Este incremento no requiere variables, migraciones ni consultas a la base.

## 11 de diciembre de 2026 · Mi Techo Propio en Barranquilla

- Base de trabajo: `origin/main` (`017d514`), que ya incluye la ficha de Cali del PR #100. La sección Vivienda de `/transferencias` incorpora Mi Techo Propio de Barranquilla como orientación permanente.
- Evidencia: el [Decreto 0158 de 2026](https://barranquilla.gov.co/wp-content/uploads/2026/03/decreto-0158-del-26-de-marzo-de-2026.pdf) respalda el límite de ingresos y la postulación mediante constructoras registradas. La [guía distrital](https://barranquilla.gov.co/planeacion/subsidios-de-vivienda) permite consultar proyectos y requisitos. La ficha deja la disponibilidad por confirmar con la constructora.
- La ficha se genera con la página estática y no requiere API keys, consultas a la base ni cambios de entorno.
- Verificación local: 151 pruebas unitarias aprobadas, compilación de producción con comprobación de tipos y presencia de la ficha y su enlace en el HTML generado.
- Siguiente paso: buscar una publicación distrital que identifique una edición para hogares con fechas y canal de postulación verificables. Con esa evidencia se puede evaluar su incorporación al directorio y al calendario (F5.1).

## Estado actual · 7 de diciembre de 2026

- F0.5 está COMPLETADO: `Andr3sPA/detector_subsidios` es público. Este incremento parte de `origin/main` en `a0048c99b471a81563eee972e82016cbb35f8b43`, que incluye la fusión del PR #78 y la vista de revisión técnica de fuentes.
- F2.2 está COMPLETADO dentro del alcance estricto de SUIT y MinVivienda S08; las fuentes S02-S07 no se incorporan. La observación de INDER está programada como historial de actividad separado, no como oferta del catálogo de beneficios.
- Sapiencia fue evaluada, pero no se halló permiso/licencia para extracción, almacenamiento/versionado y redistribución; no se habilita scraping ni sincronización.
- ICETEX 2027-1 se incorpora como seis fichas manuales con fechas y estados observados en páginas oficiales; no se ejecutan consultas automáticas ni se infiere cierre anticipado. La revisión de fuentes S05 queda limitada a este snapshot.
- F5.1 sigue EN PROGRESO: hay fichas manuales ICETEX 2027-1, Fondo Emprender 168-2026 y Prosperidad Social · entrega de telas 2025; la detección automática de nuevas ediciones y transiciones de estado sigue pendiente. F6.1 continúa PENDIENTE y no se materializan códigos DIVIPOLA sin licencia verificable.
- F7.2 está COMPLETADO: los destinos públicos registrados se verifican sin seguir redirecciones.
- Validación del incremento ICETEX: 97 pruebas unitarias, ESLint, TypeScript, build y verificación de fuentes (15/15) pasaron. E2E: 32/32; la aserción de Fondo Emprender usa el nombre accesible exacto para distinguir el enlace institucional de cuatro enlaces a convocatorias.

## Preflight local de migraciones · 7 de diciembre de 2026

- Desde `origin/main` (`79e6ff4`), `db:check:history` y `db:check:deploy` comprueban también columnas y permiso de lectura para las tablas de monitor, observaciones oficiales y auditoría de las migraciones 0016–0018. La verificación sigue siendo de solo lectura.
- La prueba PGlite aplica el esquema hasta 0018 y confirma tanto el resultado correcto como el código de error cuando falta `source_monitor_reviews`. No se conectó a Neon ni se ejecutaron migraciones o despliegues remotos.
- ESLint, TypeScript, build y E2E (36 pruebas en escritorio y móvil) pasaron. La suite unitaria completa tuvo 116 aprobadas y 3 fallidas en `source-sync-workflow.test.ts`: espera cuatro coincidencias en el workflow, que actualmente contiene cinco; ese archivo no forma parte del cambio. La prueba de historial PGlite pasó.
- F9.1 avanza a EN PROGRESO; siguen pendientes confirmar términos/cuotas y realizar verificaciones autorizadas de producción.

## 25 de noviembre de 2026 · Fase 0

- Punto de partida: rama main limpia, commit inicial `866d600`, un archivo versionado (`.gitattributes`), sin `.env`, manifiesto npm ni remoto configurado.
- Se probaron la API y los metadatos de SUIT, el HTML y robots.txt de Prosperidad Social y de Sapiencia. Ver [registro de evidencias](docs/DATA_SOURCES.md).
- Se diseñaron arquitectura, datos, reglas, entorno y operación. [PLAN.md](PLAN.md) contiene las tareas y sus criterios.
- Siguiente tarea de desarrollo: F1.1 después de aprobar F0.4. La configuración Neon corresponde a F1.2.
- Publicación F0.5 pendiente de una URL GitHub autorizada. La rama a publicar es `main`. Ver [cómo retomar](README.md).
- Validación de la entrega documental: sondas HTTP y comprobaciones Git/enlaces. Los scripts npm y E2E se introducen en F1.

## Verificación de variables locales

- Neon respondió a `SELECT 1` con `DATABASE_URL` y Datos.gov.co respondió a una consulta de SUIT sin token. Los valores se mantuvieron en el entorno local. Ver [resultados y variables condicionales](docs/ENVIRONMENT.md).
- Vercel Hobby sigue como opción inicial para uso personal y no comercial. El MVP público prescinde de Google OAuth. La alternativa gratuita es Cloudflare Workers, condicionada a validar compatibilidad y presupuesto de CPU. Queda pendiente confirmar el entorno antes de desplegar.

## 26 de noviembre de 2026 · Fase 1

- Se incorporó el esqueleto de Next.js con rutas públicas, estados vacíos, validación de entorno y scripts de pruebas. Se usa el lockfile de npm.
- Drizzle generó la primera migración, validada en Postgres aislado con las cuatro tablas esperadas. La migración queda aplicada en el entorno aislado. La conexión a Neon respondió a `SELECT 1` con el driver PostgreSQL, sin cambios en sus tablas.
- Ejecución local documentada en [README.md](README.md). Tras cerrar la validación de F1, sigue F2.1, con los candidatos y restricciones de [DATA_SOURCES.md](docs/DATA_SOURCES.md).
- La instalación limpia y las verificaciones pasaron desde el repositorio: `npm ci`, `npm run test` (3 pruebas), `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e` (4 pruebas en escritorio y móvil).
- Estado: F1 completada. Próxima tarea F2.1, registro y adaptadores de fuentes oficiales. Push F0.5 pendiente de la URL del remoto. El despliegue queda sujeto a confirmar el entorno de producción.

## Fase 2 · Primera fuente (estado al momento del incremento)

- En ese momento F2.1 estaba en progreso. El adaptador SUIT consultaba el detalle oficial 48fq-mxnm, paginaba y validaba registros de trámites. Su procedencia y licencia están en [DATA_SOURCES.md](docs/DATA_SOURCES.md).
- El alcance de ese incremento fue la lectura. Entonces seguían pendientes las fuentes nacionales de programas y el flujo de persistencia de F2.2.
- Pasaron las seis pruebas unitarias, ESLint, tipos, build y cuatro pruebas E2E. El adaptador funciona con consulta anónima y admite el token opcional ya documentado.

- La página Fuentes oficiales ofrece enlaces públicos de Renta Ciudadana, Renta Joven y Fondo Emprender. `npm run sources:verify` confirmó HTTP 200 en los tres destinos. Pasaron ocho pruebas unitarias, ESLint, tipos, build y seis pruebas E2E.
- En ese momento F2.1 continuaba. La siguiente tarea era verificar condiciones de reutilización y evidencias de apertura de fuentes nacionales antes de estructurar sus convocatorias. La persistencia de los programas quedaba en F2.2.

## Fase 2 · Piloto inicial de oferta deportiva

- Se agregó el adaptador del INDER de Medellín y se compartió el transporte Socrata con SUIT. La prueba en vivo devolvió cuatro ofertas válidas y una posición para continuar. Los campos conservan fechas de actividad, no fechas de inscripción.
- En ese momento F2.1 permanecía en progreso. El piloto territorial aportaba una fuente con licencia explícita mientras se buscaban fuentes nacionales con datos de inscripción y términos verificables.
- GitHub ya está configurado como origin. El intento de push y la lectura directa del remoto requirieron autenticación. Pendiente iniciar sesión con Git Credential Manager y comparar el SHA remoto con HEAD.
- Validación del piloto: 10 pruebas unitarias, ESLint, tipos y build pasaron. Una prueba E2E de escritorio agotó el tiempo de espera inicialmente. Al repetir la suite completa pasaron las 6 pruebas sin cambios.

## Fase 2 · Evidencia de Renta Joven

- Se registró un comunicado oficial como ciclo de pagos y se agregó una comprobación de fechas y tipo de evidencia. El piloto todavía no alimenta el directorio ni escribe en Neon.
- Próximo bloque: incorporar una convocatoria con condiciones de reutilización, apertura y cierre verificables y probar la persistencia en una base aislada.
- Validación del bloque: 13 pruebas unitarias, ESLint, tipos y build pasaron.

## Fase 2 · Persistencia aislada de una convocatoria

- Se verificaron apertura, cierre y edición de Fondos Sapiencia Pregrados 2027-1 en el anuncio institucional. La convocatoria está cerrada según la fuente.
- Piloto acotado de F2.2. Se generó la migración de program_rounds y se aplicó junto con la anterior en Postgres aislado. Dos escrituras conservaron un registro por entidad, programa, fuente y edición, el cierre al mediodía en Bogotá y la verificación más reciente.
- El piloto no se ejecutó en Neon ni alimenta el directorio. El siguiente bloque es definir la lectura pública de ediciones con fuente y estado verificables.
- Validación: 13 pruebas unitarias con un trabajador tras un timeout de inicio del pool, ESLint, tipos y build correctos. El push sigue pendiente de autenticación de GitHub.

## 27 de noviembre de 2026 · Lectura de ediciones

- Se agregó la consulta del directorio para recuperar hasta 25 ediciones publicadas con su programa, entidad, fuente y última verificación. El estado se calcula con el día en Bogotá y el instante de cierre. Si solo hay fecha de apertura, el primer día indica que el horario está por confirmar.
- Postgres aislado devolvió una edición de Sapiencia 2027-1, cerrada y con enlace oficial. La consulta anterior a la publicación devolvió cero filas.
- Siguiente paso: conectar esta lectura a la interfaz del directorio y probar estados vacíos y de error antes de usar la base remota.
- Este bloque no requirió variables nuevas. La revisión final de variables de producción sigue siendo un requisito previo al despliegue en Vercel.
- Validación: 15 pruebas unitarias, ESLint, tipos y build pasaron.

## Fase 2 · Interfaz del directorio

- La página de Beneficios consulta las ediciones a través del repositorio de lectura. Muestra estado, fechas en Colombia, entidad responsable y enlace HTTPS a la fuente. Distingue un catálogo vacío de una lectura fallida.
- Playwright arranca su servidor con la conexión vacía para que sus visitas sean reproducibles y no consulten Neon. Las pruebas unitarias cubren el resultado vacío, una edición cerrada y la falla.
- Este bloque no requiere variables nuevas. La migración y carga del piloto en un entorno Neon de prueba y la revisión final de variables para Vercel siguen pendientes.
- Validación: 18 pruebas unitarias, ESLint, tipos y build correctos. Las 6 pruebas de navegador pasaron con los archivos de prueba copiados fuera de OneDrive, apuntando al build del repositorio. El listado directo de OneDrive los marcó como enlaces y Playwright no los descubrió.

## Fase 2 · Validación transaccional en Neon

- Con la `DATABASE_URL` existente se validaron las dos migraciones con tablas temporales en Neon, la consulta vacía, dos cargas de Fondos Sapiencia y la lectura de una sola edición cerrada con su fuente. Se comprobó el cierre exacto y que la fecha de verificación mantuviera el valor más reciente.
- `ROLLBACK` eliminó las tablas temporales. `public.program_rounds` estaba ausente antes y después de la prueba. El catálogo permanente de Neon queda pendiente de aplicar las migraciones y cargar los datos admitidos.
- La validación no requirió nuevas variables. Sigue pendiente el repaso del conjunto definitivo de producción antes de desplegar en Vercel.

## Fase 2 · Primera edición en el catálogo Neon

- El esquema público estaba vacío de tablas del catálogo. Se aplicaron las dos migraciones aditivas mediante `npm run db:migrate` con la `DATABASE_URL` existente y se cargaron los datos factuales de Fondos Sapiencia Pregrados 2027-1.
- La lectura por Neon HTTP devolvió una sola edición cerrada, con cierre al mediodía en Colombia y su anuncio oficial. El servidor local de Next respondió HTTP 200 para `/beneficios` y mostró el registro con su fuente.
- Próximo bloque: guardar y mostrar el tipo de beneficio. Sapiencia describe esta edición como crédito condonable. Continúa pendiente ampliar la cobertura con fuentes admitidas y verificar las variables definitivas antes de desplegar en Vercel.

## Fase 2 · Clasificación del primer beneficio

- La migración 0002 agregó el tipo de beneficio como dato opcional de cada edición. Se aplicó en Neon después de validar el esquema y la carga en Postgres aislado.
- La edición 2027-1 de Fondos Sapiencia Pregrados conserva el estado cerrada y la clasificación crédito condonable respaldada por [Sapiencia](https://sapiencia.gov.co/832-nuevos-cupos-creditos-condonables-para-educacion-superior/).
- No se agregaron variables. El próximo bloque es ampliar la cobertura con una segunda convocatoria verificable. La revisión final de variables para Vercel sigue pendiente.
- Validación: 18 pruebas unitarias, ESLint, tipos, build y 6 pruebas de navegador desde la copia temporal. `/beneficios` respondió HTTP 200 con el estado y tipo leídos de Neon.

## Fase 2 · Segunda edición verificada

- Se añadió Fondos Sapiencia Pregrados 2026-1, crédito condonable con cierre el 20 de noviembre de 2025 al mediodía de Colombia. El cargador usa la edición solicitada y mantiene la llamada anterior con 2027-1 como valor predeterminado.
- Postgres aislado comprobó la coexistencia de ambas ediciones y el reintento sin duplicados. Neon devolvió dos ediciones cerradas y el directorio local respondió HTTP 200 con ambos enlaces.
- El esquema y las variables existentes bastaron. Continúa pendiente añadir convocatorias de otra entidad y revisar las variables definitivas antes de Vercel.
- Validación: 18 pruebas unitarias, ESLint, tipos y build correctos, además de la lectura real de ambas ediciones.

## Fase 2 · Primera convocatoria del SENA

- Se incorporó Fondo Emprender 309, El Peñol (Antioquia), con fechas y modalidad respaldadas por los términos oficiales. Neon devuelve tres ediciones, incluida la nueva como financiación cerrada el 11 de junio de 2026.
- La migración 0003 admite cierres de fecha sin hora y mantiene los instantes exactos de Sapiencia. El cargador reutiliza una escritura parametrizada. La prueba aislada verificó ambas precisiones y el reintento sin duplicados.
- No se necesitaron variables adicionales. La revisión de variables de Vercel continúa pendiente. El siguiente bloque del directorio es incorporar filtros de búsqueda y estado.
- Validación: 19 pruebas unitarias, ESLint, tipos y build correctos. El directorio local respondió HTTP 200 y mostró Fondo Emprender 309 con financiación, fecha de cierre y fuente.

## Directorio · Búsqueda y estado

- La página de Beneficios admite búsqueda por programa, entidad o edición y filtros por estado. La consulta aplica los filtros en PostgreSQL antes del límite de 25 ediciones. Los caracteres de comodín se buscan como texto literal.
- La validación contra Neon confirmó una coincidencia para Fondo Emprender cerrado y dos para Sapiencia. Un filtro sin coincidencias tiene su propio mensaje.
- El bloque reutiliza DATABASE_URL y no requiere migraciones. Quedan pendientes paginación y filtros de tipo o territorio. El usuario hará el despliegue de Vercel después de recibir la confirmación del conjunto definitivo de variables.
- Validación: 21 pruebas unitarias, ESLint, tipos, build y 8 pruebas de navegador. Playwright se ejecutó desde la copia temporal fuera de OneDrive. Tras ajustar el localizador y la espera de navegación, la suite pasó con un trabajador.

## Directorio · Tipo de beneficio y paginación

- Las ediciones se filtran por tipo de beneficio junto con la búsqueda y el estado. PostgreSQL filtra antes de paginar. El listado muestra hasta 25 ediciones y consulta una fila adicional para decidir si hay página siguiente.
- El directorio conserva los filtros al navegar entre páginas y vuelve a la primera página al aplicar una nueva búsqueda. Las páginas sin coincidencias ofrecen una ruta de regreso.
- Este bloque reutiliza DATABASE_URL y el esquema existente. Quedan por avanzar detalle de convocatoria y filtros territoriales. La confirmación definitiva del entorno antecede al despliegue que realizará el usuario.
- Validación: 22 pruebas unitarias, ESLint, tipos y build correctos. Playwright pasó sus 8 pruebas en copia temporal con un trabajador, tras ampliar la espera del servidor que agotó el plazo en el primer intento.

## Diseño del inicio, filtros y fichas

- La portada presenta un buscador directo y enlaces temáticos. El directorio añade filtros de tema y municipio para las ediciones con cobertura verificada.
- Las fichas consultan Neon por programa y edición y muestran entidad, modalidad, estado, cronograma y fuente. Los hechos suplementarios verificados se conservan en src/services/round-facts.ts. La cobertura actual es Medellín y El Peñol, Antioquia.
- La portada usa public/images/laderas-de-medellin.webp, generada con la herramienta integrada de ImageGen y optimizada para web. El sitio la identifica como ilustrativa.
- Prompt de la portada:

  > Natural editorial documentary-style photograph for the right half of a Colombian public benefits directory homepage. Wide landscape composition of a hillside Medellín neighborhood in the Aburrá Valley, Colombia: irregular red brick homes and muted painted facades climbing a lush green slope, layered Andean mountains, a single small Metrocable cabin high in the composition, warm early morning sunlight, cloudy sky, authentic and grounded daily-life atmosphere. Shot from a neighborhood overlook, 35 mm travel editorial, tactile film-like texture and natural colors, green and terracotta. Keep the hillside centered for responsive crops. Landscape 3:2. No text, no logos, no watermarks, no people close up.

- El bloque reutiliza el esquema de Neon y DATABASE_URL. La revisión definitiva de variables de producción sigue pendiente antes de que el usuario despliegue en Vercel.
- Validación: 22 pruebas unitarias, ESLint, tipos y build. Las 8 pruebas de Playwright pasaron en copia temporal. El recorrido adicional contra Neon pasó en escritorio y móvil después de corregir la URL de la ficha del SENA. Se inspeccionaron capturas de portada y del directorio a 390 px.

## Explorador territorial

- Territorios enlaza a los departamentos con cobertura comprobada y luego a los municipios. Antioquia muestra Medellín y El Peñol con sus temas y enlaces al directorio filtrado.
- El catálogo territorial, las etiquetas de los filtros y las fichas comparten la misma configuración. No se agregaron migraciones ni variables de entorno.
- Validación: 22 pruebas unitarias, ESLint, tipos, build y 10 pruebas de navegador en la copia temporal. Siguiente bloque: conectar el calendario a las fechas verificadas.

## Calendario de oportunidades

- El calendario consulta aperturas y cierres del mes en Neon, ordena por fecha local de Bogotá y enlaza cada evento a la ficha oficial del catálogo. Permite navegar a meses anteriores, siguientes y volver al mes actual.
- Los cierres con hora registrada muestran el instante en Colombia. Los eventos con fecha sola señalan que la hora está sin confirmar. La comprobación en Neon cubrió mayo, junio y noviembre de 2026.
- No hubo migraciones ni variables nuevas. Siguiente bloque: incorporar más fuentes y ediciones con evidencia verificable para ampliar la cobertura del directorio y el calendario.
- Validación: 24 pruebas unitarias, ESLint, tipos, build y 12 pruebas de navegador desde la copia temporal fuera de OneDrive.

## Catálogo · Primera edición con cobertura nacional

- Fondo Emprender 162 se registra por separado de la edición de El Peñol. La ficha conserva fechas, población objetivo, presupuesto anunciado y enlace oficial.
- El filtro Cobertura y el explorador ofrecen una opción nacional separada de Medellín y El Peñol. El catálogo y el calendario reutilizan las consultas existentes.
- Este bloque no requirió migraciones ni variables nuevas. La revisión de producción se hará antes de que el usuario despliegue en Vercel.
- En Neon se verificaron la carga repetida sin duplicados, los tres filtros de cobertura y la aparición del cierre nacional en abril. Siguiente bloque sugerido, ampliar el catálogo con una convocatoria vigente y su cronograma oficial.

## Catálogo · San Agustín, Huila

- Fondo Emprender 329 amplía el explorador a Huila y añade San Agustín al filtro de cobertura. Su ficha explica el capital semilla, la acreditación de domicilio, la Ruta Emprendedora y la fecha prevista del informe final.
- La convocatoria abrió el 13 y cerró el 20 de noviembre de 2026. Se comprobó en Neon que repetir la carga conserva una sola edición y que el filtro, la ficha y la consulta de noviembre la recuperan.
- Este bloque reutiliza el esquema y las variables existentes. El siguiente bloque puede incorporar Volver a Crecer con cobertura en varios departamentos y verificar que cada territorio encuentre la misma ficha.

## Catálogo · Volver a Crecer

- El explorador y el directorio permiten buscar por departamento. Cada filtro departamental recupera sus ediciones departamentales y municipales. Las convocatorias nacionales tienen un filtro propio.
- Fondo Emprender 168 usa una ficha para Caldas, Chocó, Quindío, Risaralda, Tolima y Valle del Cauca. Se registró su cierre del 30 de diciembre de 2026 a las 6:00 p. m., hora de Colombia.
- En Neon se verificaron los seis filtros, el cierre a la hora exacta, el evento único del calendario y la carga sin duplicados. Se reutilizaron el esquema y las variables existentes.
- Siguiente bloque: incorporar una convocatoria vigente de otra categoría para ampliar la variedad del directorio.

## Rendimiento · Vercel Hobby

- La portada sirve variantes WebP versionadas desde los archivos estáticos de Next.js. `srcSet` selecciona el ancho según el espacio de la imagen y la densidad de píxeles. Los enlaces principales a consultas dinámicas y los enlaces de resultados a fichas se cargan al navegar.
- La primera página del directorio sin filtros guarda el resultado de la consulta a Neon con revalidación de 120 segundos y una entrada por día de Colombia. Se recalcula el estado de cada edición con la hora de la petición. Las búsquedas, los filtros y la paginación restante mantienen sus consultas específicas.
- Las optimizaciones reutilizan la configuración existente. Para evaluar el consumo al desplegar, revisar transferencia, optimización de imágenes y uso de funciones en Vercel, junto con la actividad de cómputo en Neon.
- Medición local del build de producción en Chromium, de bytes de imagen antes a después. A 390 px, 48.417 → 31.296 en DPR 1 y 76.248 → 71.298 en DPR 2. A 1440 px, 64.347 → 42.530 en DPR 1 y 206.602 → 120.638 en DPR 2. Cada visita descargó una sola variante, con cabecera `immutable` y sin llamar a `/_next/image`.
- En una prueba local con Neon, cinco visitas seguidas a `/beneficios` hicieron una consulta. Dos búsquedas filtradas hicieron una consulta cada una.

## Catálogo · Formación gratuita en Bogotá

- Talento Capital Formación 10.1 incorpora a la Agencia Atenea, el filtro territorial de Bogotá D. C. y la modalidad Formación gratuita. La ficha resume cupos, duración, requisitos y pasos de inscripción.
- Se aplicó en Neon la migración aditiva `0004_free_training` y se cargó la edición mediante `saveAteneaTrainingRound`. Una segunda carga conservó una sola edición. Se verificaron el filtro combinado, las fechas, la fuente y el cierre de diciembre en el calendario.
- Se usa la conexión existente. Esta edición reutiliza el directorio, su caché y el calendario, sin sumar consultas por visita ni modificar las variables de entorno.

## Catálogo · Horas oficiales de apertura

- La migración aditiva `0005_opening_time` ya se aplicó en Neon. La fecha local sigue disponible para el calendario y la hora exacta se conserva cuando la entidad la publica. El estado se calcula en cada visita, incluso al reutilizar la primera página del directorio desde caché.
- Se volvió a cargar Atenea 10.1 con apertura el 23 de noviembre de 2026 a las 3:00 p. m. En Neon se comprobó el cambio de estado al segundo oficial en la ficha y los filtros. Las ediciones con fecha sola conservan su precisión original.
- El cambio reutiliza la consulta de cada página y las variables de entorno existentes.

## Directorio · Inscripciones abiertas por fecha de cierre

- La portada enlaza al filtro de inscripciones abiertas. El directorio prioriza el cierre más cercano, permite combinar el filtro con búsqueda, tema, cobertura y modalidad, y conserva los criterios al paginar.
- El filtro incluye los cierres del día cuando la entidad publicó solo la fecha y conserva el aviso de hora por confirmar. Las convocatorias pendientes de apertura o con plazo vencido quedan fuera. En Neon se comprobaron el orden, los filtros combinados y los cambios al segundo oficial.
- La portada sigue siendo estática, sin precargar la consulta del directorio. El filtro se ejecuta en la consulta existente y no requiere migraciones ni variables nuevas.

## Asistente · Primera versión de compatibilidad

- El asistente revisa tres requisitos básicos por edición para Talento Capital Formación 10.1 y Fondo Emprender 168. Permite omitir preguntas, explica cada respuesta y enlaza a la ficha con los plazos y las fuentes oficiales. La entidad decide la elegibilidad.
- La evaluación ocurre en el navegador sobre una página estática. Las respuestas viven en memoria y se descartan al cambiar de convocatoria o salir. La revisión no consume consultas a Neon y no requiere migraciones ni variables nuevas.

## Asistente · Acceso desde la ficha

- Las fichas con cuestionario disponible enlazan directamente a su convocatoria en el asistente mientras el plazo esté vigente o la apertura esté prevista. El asistente abre con la convocatoria seleccionada y permite volver a la ficha.
- Los enlaces se generan durante la compilación y el formulario sigue ejecutándose en el navegador. La selección directa no añade lecturas a Neon ni requiere cambios de entorno.

## Carga inicial del catálogo y preparación del piloto

- `npm run db:seed` carga las siete ediciones verificadas después de aplicar las migraciones. Completa ediciones faltantes y conserva las existentes. Las fechas de verificación se toman del registro de cada revisión en el repositorio.
- La prueba en tablas temporales de Neon cargó siete filas en un catálogo vacío, repitió la carga sin duplicados y conservó un cambio de prueba en un registro existente. La transacción de prueba se revirtió. En la base habitual, el comando reconoció las siete ediciones existentes.
- El procedimiento para preparar Neon y configurar el piloto público en Vercel está en `docs/DEPLOYMENT.md`.
- El build de producción local sirvió la portada, el directorio, una ficha, el asistente y el calendario con `DATABASE_URL` como única variable del proyecto. Esto confirma la configuración del piloto público actual para el despliegue que realizará el usuario.

## Catálogo · Subsidios de vivienda en Villavicencio

- La portada y la página de categorías enlazan al tema Vivienda. El directorio incorpora la modalidad Subsidio y permite buscar por Meta o Villavicencio.
- Mi Casa Segura 2026-2 registra el 15 de diciembre de 2026 como cierre general, con precisión de día según la Resolución 014. La ficha enlaza por separado la resolución y el portal oficial de postulación.
- La migración `0006_subsidy_type` agrega la modalidad al esquema. La carga inicial incluye ocho ediciones y reutiliza `DATABASE_URL`. La portada y la página de categorías siguen siendo estáticas.

## Directorio · Búsqueda sin tildes

- El buscador equipara las variantes con y sin tilde de nombres, entidades y ediciones, incluidas `ñ` y `ü`. Mantiene el texto original en pantalla y trata `%`, `_` y la barra invertida como caracteres literales.
- La normalización se aplica dentro de la consulta de búsqueda. Se mantiene la combinación de filtros, la paginación y el caché de la primera página sin filtros. El cambio no agrega dependencias, migraciones ni variables.

## Directorio · Búsqueda por palabras

- El buscador exige que aparezcan todos los términos, en cualquier orden, en el nombre del programa, la entidad o la edición. Por ejemplo, `Meta Segura` encuentra Mi Casa Segura de la Gobernación del Meta.
- Los términos se comparan sin distinguir tildes ni mayúsculas y los comodines se tratan como caracteres literales. La búsqueda conserva los filtros y se ejecuta en una sola consulta, sin cambios de esquema o entorno.

## Calendario · Filtros de tema y cobertura

- El calendario acepta los mismos temas y coberturas que el directorio. Puedes combinar ambos filtros y conservarlos al avanzar, retroceder o volver al mes actual. Limpiar los filtros mantiene el mes visible.
- El filtro usa la consulta existente del mes. Si la combinación no coincide con ninguna edición del catálogo, se muestra una lista vacía sin consultar Neon. No hay migraciones ni variables nuevas.

## Calendario · Aperturas y cierres

- El filtro Tipo de fecha permite ver aperturas, cierres o ambos. Se combina con tema y cobertura, se conserva al cambiar de mes y se limpia junto con los demás filtros.
- El calendario distingue ambos eventos incluso si ocurren el mismo día. El filtro reutiliza los resultados de la consulta mensual y no requiere cambios de base o de entorno.

## Navegación · Directorio y calendario

- Ambas páginas enlazan a la otra vista y trasladan el tema y la cobertura elegidos. El texto de búsqueda, el estado de inscripción, el mes y el tipo de fecha pertenecen a su vista respectiva.
- Los enlaces consultan el destino al pulsarlos. El cambio no agrega consultas durante la carga de cada página ni requiere variables nuevas.

## Calendario · Descargar fechas en iCalendar

- Cada apertura y cierre ofrece un archivo `.ics` con el nombre de la convocatoria y la fuente oficial. Las horas publicadas se conservan como instantes en UTC. Una fecha sin hora se exporta como evento de día completo con un aviso en la descripción.
- El archivo se genera a partir de los resultados de la consulta mensual y se incluye en el enlace de descarga. Descargarlo no llama a una ruta nueva ni consulta Neon. No se agregaron variables ni dependencias.

## Fichas · Descargar el plazo de cierre

- Las fichas de convocatorias con plazo pendiente permiten descargar el cierre en `.ics`. La ficha y el calendario exportan el mismo evento, con el mismo identificador y la precisión de fecha u hora publicada.
- La ficha genera el archivo con los datos que ya consulta. El enlace de descarga se oculta al vencer el plazo. Este cambio no agrega lecturas ni variables nuevas.

## Directorio · Filtrar por fechas

- Se añadieron los filtros Desde y Hasta para encontrar ediciones cuya apertura o cierre cae dentro del rango. Los cierres con hora se comparan por su fecha local en Bogotá; los cierres sin hora conservan su fecha publicada.
- El rango se valida, se conserva al paginar y usa la consulta filtrada en vez de la caché de la primera página. No requiere migraciones, variables ni credenciales.
- Validación local: 31 pruebas unitarias, ESLint, TypeScript, build de producción y 22 pruebas E2E en escritorio y móvil pasaron.

## Directorio · Orden de resultados

- Se puede ordenar por cierre más próximo, cierre más lejano o nombre A-Z. El orden predeterminado conserva el comportamiento anterior, incluido priorizar los plazos cercanos al filtrar inscripciones abiertas.
- La selección validada se aplica en PostgreSQL y se mantiene al paginar. No cambia el esquema ni requiere variables de entorno.
- Validación local: 33 pruebas unitarias, ESLint, TypeScript, build de producción y 24 pruebas E2E en escritorio y móvil pasaron.

## Directorio · Búsqueda por población

- La búsqueda acepta términos que aparecen en la descripción oficial de la población objetivo, además del nombre del programa, la entidad y la edición. Los términos pueden ir en cualquier orden y no distinguen mayúsculas ni tildes.
- Las coincidencias de población se limitan a ediciones con información verificada en las fichas y se combinan con los demás filtros antes de paginar. No hay migraciones ni variables nuevas.
- Validación local: 34 pruebas unitarias, ESLint, TypeScript, build de producción y 24 pruebas E2E en escritorio y móvil pasaron.

## Asistente · Mi Casa Segura 2026-2

- Se incorporó el cuestionario básico de vivienda usando únicamente las condiciones resumidas desde la Resolución 014 y la ficha oficial: condiciones del subsidio familiar del Meta y proyecto VIS habilitado en Villavicencio.
- El asistente permite omitir respuestas, diferencia resultados incompletos y no cumplidos, y mantiene respuestas en el navegador. La convocatoria conecta con su ficha oficial; la evaluación no sustituye la decisión de la entidad.
- La convocatoria se añadió al final de las opciones para conservar Talento Capital como selección predeterminada. No requiere migraciones ni variables.
- Validación local: 36 pruebas unitarias, ESLint, TypeScript, build de producción y 26 pruebas E2E en escritorio y móvil pasaron.

## Fase 2 · Segunda fuente nacional verificada

- Se seleccionó y admitió el dataset S08 de MinVivienda, «Subsidios De Vivienda Asignados» (`h2yr-zfb2`), como segunda fuente nacional además de SUIT.
- La selección cumple identidad oficial, estabilidad por API SODA, actualización mensual declarada, cobertura nacional y licencia CC BY-SA 4.0. La sonda anónima devolvió registros con programa, territorio, año, estado, hogares y valor asignado.
- Se agregó el adaptador `fetchMinviviendaHousingAssignments`; valida y normaliza las cuentas, conserva los códigos DIVIPOLA y rechaza filas incompletas sin datos personales. El adaptador no transforma asignaciones históricas en convocatorias vigentes ni inventa fechas de inscripción.
- F2.1 quedó cerrado con dos fuentes nacionales admitidas. En ese momento F2.2 continuaba con la integración de persistencia, checkpoints y evidencia, sin cambios en Neon en este bloque.
- Validación resuelta en esta worktree: el bloqueo de `npm ci` se resolvió instalando 439 paquetes con caché y omitiendo scripts; `npm rebuild esbuild` restauró el binario necesario. Pasaron 39 pruebas unitarias, ESLint y TypeScript. El build de producción compiló y generó las 13 páginas.
- `npm run sources:verify` confirmó HTTP 200 para Renta Ciudadana, Renta Joven y Fondo Emprender, pero rechazó la siguiente entrada existente, Talento Capital Formación 10.1, por estar fuera del allowlist de dominios oficiales del verificador. El bloqueo no pertenece al adaptador MinVivienda S08.

## Fase 2 · Reintentos acotados del transporte SODA

- El transporte compartido de SUIT, INDER y MinVivienda admite hasta tres intentos para cortes de red y respuestas HTTP 408, 429 o 5xx. Usa `Retry-After` cuando está disponible y espera exponencial acotada cuando no lo está.
- Los errores permanentes 4xx terminan en el primer intento. El bloque conserva el límite de 10 segundos por petición, no agrega variables ni modifica Neon.
- Las pruebas cubren recuperación después de HTTP 503, agotamiento de tres intentos y ausencia de reintento para HTTP 404.

## F4.1 · Requisitos estructurados y motor determinista

- Los cuestionarios usan requisitos identificados con texto oficial resumido y explicación propia por requisito. El motor separa cumplimiento positivo, incumplimiento, omisión y evidencia contradictoria sin depender de IA ni persistencia.
- El usuario puede marcar evidencia contradictoria en el navegador. Las respuestas quedan en memoria del componente, se borran al cambiar de convocatoria y no generan solicitudes ni consultas a Neon.
- El bloque no agregó tablas ni migraciones. Las pruebas unitarias cubren positivo, negativo, omitido y contradictorio; Playwright comprobó los estados positivos, negativos, omitidos y contradictorios en el flujo público.
- Validación local: 42 pruebas unitarias, ESLint, TypeScript, build de producción y 26 pruebas E2E en escritorio y móvil pasaron.

## F4.2 · Asistente público

- El cuestionario muestra una barra nativa de progreso con un anuncio accesible del número de respuestas. Cada pregunta ofrece explícitamente omitirla; la revisión explica los requisitos omitidos y distingue resultados incompletos de incumplidos.
- Se amplió la navegación principal para pantallas pequeñas y se corrigió el ancho intrínseco del selector de convocatoria, que causaba desplazamiento horizontal en móvil. Los enlaces de navegación tienen objetivos táctiles de al menos 44 px.
- Las respuestas y resultados siguen en memoria del navegador; no se añadieron cuentas, almacenamiento, solicitudes, trazas, variables, dependencias, migraciones ni consultas a Neon.
- Validación local: `npm ci`, 42 pruebas unitarias, ESLint, TypeScript, build de producción y 28 pruebas Playwright (escritorio y móvil) pasaron.

## F3.1 · Auditoría y cierre de campos desconocidos

- Se verificó que el directorio implementa búsqueda literal normalizada y por palabras, población, estado, modalidad, tema, territorio, rango de fechas, orden y paginación conservando los filtros. Las fichas usan enlace oficial, procedencia, cobertura, cronograma, estado y hechos suplementarios verificados.
- Se corrigió la brecha observable de procedencia incompleta: las fichas y tarjetas muestran explícitamente «No publicado» o «No publicada» cuando falta el tipo, la cobertura, la apertura, el cierre, la audiencia, los cupos, los recursos o el proceso en la evidencia revisada. No se inventan datos ni se agrega migración.
- Estado: F3.1 completado. En ese momento F2.2 continuaba; no se amplió alcance a F5/F6/F7.
- Validación local: `npm ci --ignore-scripts`, reconstrucción de esbuild, 43 pruebas unitarias, ESLint, TypeScript, build de producción y 28 pruebas Playwright en escritorio y móvil pasaron.

## F5.1 · Historial público auditable (incremento parcial)

- Se conserva un historial versionado de fechas de apertura, cierre y publicación, además del tipo de beneficio, asociado a la fuente oficial de cada edición. La ficha pública compara versiones consecutivas y enlaza su evidencia HTTPS.
- La migración inicializa el historial de ediciones existentes sin atribuirles una fecha de verificación que no estaba registrada. Las pruebas PostgreSQL ejecutan migraciones y escrituras en PGlite aislado; no se aplicaron migraciones en Neon.
- El incremento no cubre cambios en requisitos, montos, cobertura ni transiciones de estado. F5.1 sigue EN PROGRESO; no se presenta como criterio completado.
- Validación: 48 pruebas unitarias pasaron, incluida la prueba de migración/escrituras aisladas; ESLint y TypeScript pasaron. El build compila, pero su verificación de tipos falla en tres páginas preexistentes (`beneficios/page.tsx`, `calendario/page.tsx` y `municipios/page.tsx`) y el mismo error se reproduce en el baseline limpio. Playwright no completó porque la página agotó el tiempo mientras el servidor compilaba.

## F5.1 · Historial público de cobertura (incremento parcial)

- Se agregó `program_round_coverage_versions`, con snapshots por edición enlazados a la fuente oficial y fecha de verificación. El cargador registra una nueva versión cuando cambia la cobertura o la fuente, y omite reintentos idénticos.
- La migración `0008_round_coverage_history` inicializa el historial a partir de las coberturas ya publicadas. Su fecha de verificación queda nula porque no hay una fecha histórica registrada; la ficha muestra esta limitación y enlaza cada versión con la fuente.
- La ficha pública compara territorios añadidos y retirados. F5.1 sigue EN PROGRESO: faltan requisitos, montos, altas detectadas automáticamente y transiciones de estado respaldadas por evidencia.
- Validación local: 49 pruebas unitarias, migraciones y escrituras en PGlite aislado, ESLint, TypeScript, build de producción y 28 pruebas Playwright (escritorio y móvil) pasaron. No se consultó ni migró Neon.

## F5.1 · Historial textual de montos y financiación (incremento parcial)

- Se agregó `program_round_financing_versions`, con snapshots de texto oficial para cupos, presupuestos o recursos anunciados. El cargador conserva la fuente, la hora de verificación y omite reintentos idénticos; no convierte importes ni infiere valores.
- La migración `0009_round_financing_history` inicializa siete ediciones con textos ya publicados en el catálogo y deja `verified_at` nulo porque no existía una hora histórica registrada. Las ediciones sin evidencia textual no reciben una línea base ficticia.
- La ficha publica el historial separado de montos y financiación. F5.1 sigue EN PROGRESO: faltan requisitos, altas detectadas automáticamente y transiciones de estado respaldadas por evidencia.
- Validación de financiación pendiente por restauración incompleta: la instalación previa de dependencias quedó detenida, por lo que Vitest, lint, typecheck, build y Playwright no pudieron ejecutarse en esa sesión. Se verificó `git diff --check` y no se modificó Neon ni se consultaron secretos.

## F5.1 · Historial de requisitos oficiales (incremento parcial)

- Se añadió `program_round_requirement_versions` y la migración `0010_round_requirement_history`, con snapshots por edición, claves estables, fuente oficial y hora de verificación. La línea base conserva los requisitos ya usados por el asistente para tres ediciones, con `verified_at` nulo porque no existía ese registro histórico.
- Los requisitos estructurados se mantienen junto a los hechos de la edición y alimentan tanto el asistente como el historial, evitando duplicar versiones divergentes. Las escrituras futuras omiten snapshots idénticos y el detalle público informa requisitos añadidos, retirados y modificados con enlace de evidencia.
- La evidencia se vincula a las fuentes institucionales de la edición; no se añaden datos de terceros ni se generan requisitos mediante IA. F5.1 sigue EN PROGRESO: faltan altas automáticas y transiciones de estado respaldadas por evidencia.
- Validación local: 51 pruebas unitarias, migraciones y escrituras en PGlite aislado, ESLint, TypeScript, build de producción y 28 pruebas Playwright (escritorio y móvil) pasaron. No se consultó ni migró Neon y no se ejecutó ningún despliegue.

## F2.2 · Checkpoints reanudables (incremento parcial)

- Se añadieron `sync_jobs` y `sync_checkpoints` para registrar intentos por fuente, estados terminales, códigos de error no sensibles y offsets de páginas confirmadas. Un índice parcial impide dos intentos activos para la misma fuente.
- La escritura del checkpoint y el cierre del intento ocurren en una sola sentencia PostgreSQL. Reintentar una página confirmada no vuelve a avanzar el cursor; los offsets saltados y los intentos cerrados se notifican como errores. Una página cuyo checkpoint no se confirmó puede volver a procesarse con los upserts idempotentes existentes.
- En ese momento este bloque no conectaba aún los adaptadores con la persistencia del catálogo, no guardaba conteos por registro ni programaba trabajos. F2.2 permanecía EN PROGRESO; no se aplicaron migraciones a Neon ni se desplegó.
- Validación: la prueba PostgreSQL aislada del checkpoint y las 58 pruebas unitarias pasaron en PGlite/Vitest con un trabajador; el chequeo focal de TypeScript para el esquema, repositorio y prueba también pasó. La restauración offline de npm no terminó tras dos intentos acotados y dejó dependencias parciales: lint y el typegen global fallaron por archivos ausentes de Next.js, y no fue viable ejecutar build ni Playwright. No se consultaron secretos ni Neon.
- Nuevo incremento: `runSourceSyncPage` integra restauración del offset, lectura y persistencia de una página, y confirmación posterior del checkpoint mediante contratos inyectables. La escritura de registros y la confirmación no son una transacción conjunta; si la última falla, se repite la página, por lo que el persistidor debe hacer upsert idempotente por identidad estable de origen. Las pruebas focalizadas cubren orden de escritura, error de persistencia, reanudación e idempotencia.
- Validación de este incremento: `npm ci --no-audit --no-fund` terminó correctamente; 62 pruebas unitarias, ESLint, TypeScript, build y 28 pruebas Playwright (escritorio y móvil) pasaron. No se conectó a Neon ni se usaron secretos.
- En ese momento F2.2 seguía EN PROGRESO: el ejecutor procesaba una página por invocación y todavía no enlazaba adaptadores ni persistidores concretos, ni completaba deduplicación ni cobertura de todas las fuentes.

## F2.2 · Integración SODA de MinVivienda (incremento parcial)

- Se conectó `runSourceSyncPage` con el adaptador SODA verificado del conjunto S08 de MinVivienda y un persistidor idempotente keyed por la identidad Socrata de cada fila.
- La migración `0012_minvivienda_assignment_records` conserva la fuente, licencia, territorio, programa, estado publicado, hogares, valor y hora de verificación como evidencia histórica separada del catálogo de convocatorias. El proceso no infiere vigencia ni fechas de inscripción.
- `npm run sources:sync:minvivienda` procesa una sola página por invocación y reanuda desde el checkpoint dentro del mismo trabajo activo; un intento fallido se cierra y el reintento abre otro. Las filas rechazadas no avanzan el cursor. La prueba PGlite cubre replay sin duplicados, reanudación tras páginas confirmadas y fallo de persistencia sin mover el checkpoint.
- El trabajo sigue siendo parcial: no pagina automáticamente el dataset completo, no programa tareas ni ingiere otras fuentes. No se conectó a Neon ni se desplegó.
- Validación: las dos pruebas PGlite de MinVivienda pasaron; un chequeo TypeScript focal sobre esquema, repositorios, servicios, script y pruebas pasó. En la ejecución de Vitest completa pasaron 53 pruebas, pero dos suites que importan componentes de Next no cargaron porque la instalación dejó incompleto `node_modules/next` (`dist/client/resolve-href` ausente).
- `npm ci --no-audit --no-fund` no terminó tras una espera prolongada y se detuvo; no se repitió la instalación. ESLint, `next typegen` y build tampoco pudieron iniciar por módulos faltantes de Next (`next/dist/compiled/babel-packages` y `next/dist/server/require-hook`). Playwright quedó bloqueado porque su servidor depende del build. No se ejecutó migración remota ni despliegue.

## F2.2 · Paginación SODA acotada

- La ejecución MinVivienda ahora procesa como máximo tres páginas de hasta 100 filas en secuencia. Persiste y confirma cada página antes de solicitar otra; un límite alcanzado conserva el trabajo activo y el siguiente offset confirmado para reanudar.
- Una página corta o vacía completa el trabajo. Se conserva la validación que rechaza offsets que no avanzan; errores de fetch, validación o persistencia no confirman la página actual. Los upserts por identidad Socrata mantienen la repetición idempotente y las asignaciones siguen como evidencia histórica, separada del catálogo de convocatorias.
- Se añadieron pruebas PGlite para varias páginas y página final, límite con reanudación, replay idempotente, error de fetch y error de persistencia sin avance. También hay una prueba del runner para el offset que no avanza.
- La única instalación limpia intentada (`npm ci --no-audit --no-fund`) seguía ejecutándose sin completar tras más de ocho minutos; se detuvo y no se repitió. No quedaron disponibles los ejecutables locales de Vitest, ESLint, TypeScript ni Next, por lo que esas pruebas y verificaciones quedan pendientes. `git diff --check` pasó.
- En ese momento F2.2 permanecía EN PROGRESO: faltaban otras fuentes y automatización. No se modificó Neon ni se desplegó.

## F2.2 · Automatización acotada de sincronización (incremento parcial)

- `.github/workflows/source-sync.yml` programa SUIT semanalmente y MinVivienda mensualmente, conforme a las cadencias conservadoras del inventario. Cada job tiene timeout de 10 minutos, concurrencia por fuente y solo permiso `contents: read`; los dispatches manuales se limitan a `main`.
- MinVivienda mantiene el máximo de tres páginas de 100 filas por ejecución y SUIT una página de hasta 100. Ambos comandos existentes reanudan con checkpoints. El workflow solo recibe `DATABASE_URL` y el token opcional de Socrata en los pasos de sincronización; comprueba el secreto requerido sin imprimir su valor. README y docs indican cómo configurar Actions Secrets y que las migraciones 0012/0013 deben estar aplicadas previamente.
- Validación de este incremento: pruebas focales del workflow (3) y ESLint pasaron; el YAML se parseó con dos jobs y `git diff --check` pasó. La suite completa reportó 73/77 pruebas; las cuatro fallas están en las suites preexistentes `round-history` y `round-history-page`. `npm run typecheck` y `npm run build` compilaron la aplicación pero fallaron al verificar un tipo preexistente en `src/services/round-history.ts:72` (`verifiedAt: Date | null`).
- En ese momento no se ejecutaron sincronizaciones, migraciones de Neon ni despliegues. No se leyó ni modificó `.env` y no se consultaron secretos. Este incremento quedó cerrado posteriormente al completar y verificar el alcance de las dos fuentes admitidas.

## F2.2/F5.1 · Detección idempotente de cambios en registros de fuentes

- La migración aditiva `0014_source_record_history` añade snapshots con fuente, identificador estable, hora de verificación y campos públicos normalizados para nuevas filas y cambios confirmados en SUIT y MinVivienda. El registro del evento y el upsert actual ocurren en una sentencia; las relecturas idénticas y los reintentos tras un checkpoint fallido no duplican versiones.
- La detección es prospectiva: no fabrica líneas base para registros ya existentes, no registra eliminaciones inferidas y no convierte trámites SUIT ni asignaciones históricas en ediciones o vigencias de beneficios. No se guardan datos personales. La detección automática de nuevas ediciones de beneficios y su historial público continúan pendientes.
- Verificación focal: 11 pruebas PGlite/Vitest de sincronización y versionado pasaron; también pasó el caso que comprueba que las asignaciones históricas no crean ediciones. ESLint completo y `git diff --check` pasaron.
- La suite completa obtuvo 75/79 pruebas: cuatro fallas en `round-history` y `round-history-page`, suites preexistentes no relacionadas con este cambio. `npm run typecheck` y `npm run build` compilaron, pero fallaron en `src/services/round-history.ts:72` por el tipo preexistente `verifiedAt: Date | null`.
- No se conectó Neon, no se ejecutaron migraciones remotas ni despliegues, y no se modificó `.env` ni secretos.

## F2.2 · Cierre documental · 2 de diciembre de 2026

- F2.2 queda COMPLETADO dentro de las dos fuentes admitidas: SUIT como referencia administrativa y MinVivienda S08 como evidencia histórica. La implementación verifica datos trazables, reintentos acotados, persistencia antes del checkpoint, reanudación por offset y upserts/snapshots idempotentes para evitar duplicados.
- El alcance no incorpora las candidatas S02-S07; permanecen excluidas por revisión de términos/licencia. Esta decisión no añade nuevos beneficios, no cambia la vigencia de los trámites/asignaciones y no completa F5.1, cuya detección automática de nuevas ediciones y transiciones de estado sigue en progreso.

## F5.1 · Reparación y validación del historial de rondas · 2 de diciembre de 2026

- Se estrecha `verifiedAt` con un predicado antes de construir transiciones; las versiones base sin hora siguen excluidas. Se ajustan dos fixtures para que las horas de verificación coincidan con los estados esperados.
- PR #23 y PR #24 están fusionados en `main`. La restauración única y controlada `npm ci --no-audit --no-fund` se ejecutó desde la worktree verificada y terminó con código 0 tras instalar 440 paquetes.
- La primera suite completa encontró que el mock de `program-rounds` en `round-history-page.test.tsx` no exponía `getRoundStatus`, agregado por el cambio de transiciones de estado. El mock ahora conserva las exportaciones reales y sustituye solo `findProgramRound`.
- Validación final: las 79 pruebas unitarias, ESLint y TypeScript pasaron tras el ajuste. En la secuencia completa previa al ajuste del mock también pasaron el build de producción y las 28 pruebas Playwright (escritorio y móvil); el ajuste posterior solo cambió el mock de prueba.
- No se leyó ni modificó `.env`, no se usaron secretos, no se conectó ni migró Neon y no se desplegó.

## F5.1 · Evaluación de automatización Sapiencia S06 · 2 de diciembre de 2026

- Se verificaron páginas institucionales: HTML del listado de convocatorias (modificado el 19 de noviembre), RSS 2.0 (último build/ítem del 24 de noviembre), sitemap index y `robots.txt`. El anuncio de Fondos Pregrados 2027-1 publica apertura el 29 de octubre y cierre el 19 de noviembre de 2026 al mediodía; no se usó para inferir vigencia posterior ni se añadieron datos de terceros.
- El feed anuncia intervalo horario pero no demuestra cadencia real; robots solo contiene reglas vacías para tres agentes de Google. Las páginas revisadas no documentan licencia o permiso para extraer, guardar/versionar y redistribuir contenido. La existencia de RSS, sitemap o enlace REST de WordPress no se trata como autorización.
- Se mantiene S06 fuera de sincronización y de nuevas altas/cambios automáticos. Se documenta solicitar condiciones institucionales escritas antes de cualquier automatización; el piloto factual existente no se amplía ni se convierte en permiso.
- No se implementó scraping, adaptador ni persistencia de Sapiencia. No se ejecutó sync real, no se migró Neon, no se leyó ni modificó `.env` y no se desplegó.

## F5.1 · Conector acotado de Oferta Institucional INDER · 2 de diciembre de 2026

- Los metadatos oficiales de Datos.gov.co para `kvs2-zsr7` atribuyen el dataset al INDER Medellín y declaran `CC_40_BY_SA`; se verificó la licencia CC BY-SA 4.0, la API SODA y una fila con código `2026-08688`, intervalo de actividad explícito y estado `Activo`. `robots.txt` publica `Crawl-delay: 1` y no bloquea `/resource/`.
- Se agregó una página manual acotada (máximo 100 filas), persistencia idempotente por ID de oferta e historial de cambios en `inder_offer_records`/`inder_offer_versions`, ambas separadas de asignaciones MinVivienda, trámites SUIT y `program_rounds`. Se excluyen contactos de formadores/gestores.
- Estado y periodo se conservan como los publica INDER. No se infieren fechas de inscripción, cupos, ni estado abierto de convocatoria; no se programó ni ejecutó una sincronización real. No se migró una base remota, no se leyó ni modificó `.env`, no se usaron secretos ni se desplegó.
- `git diff --check` pasó. Las pruebas, ESLint y TypeScript quedan pendientes: el worktree no tenía los binarios locales al iniciar la validación y ya había otra instalación `npm ci` activa; se detuvo la restauración iniciada en esta sesión para no instalar en paralelo.

## F5.1 · Observación programada de actividad INDER · 2 de diciembre de 2026

- El workflow de fuentes agrega INDER a una ejecución mensual el día 15 a las 12:17 UTC (07:17 en Colombia), alineada de forma conservadora con la actualización mensual del dataset y separada de MinVivienda. El dispatch manual desde `main` también permite elegir una fuente individual o las tres.
- Cada ejecución mantiene el límite actual de una página de hasta 100 ofertas. El runner restaura el offset confirmado, persiste mediante upsert por ID estable y registra solo cambios; después confirma el checkpoint. Si falla la confirmación, el replay no duplica registros ni versiones idénticos. Oferta e historial siguen separados de `program_rounds`, SUIT y asignaciones MinVivienda.
- Alcance parcial: la observación periódica puede registrar nuevas filas y cambios en las ofertas publicadas por INDER. No interpreta ofertas como subsidios, no crea ediciones en el catálogo, y no aporta evidencia de captura automática de altas o transiciones de estado de ediciones de beneficios. F5.1 continúa EN PROGRESO.
- La ejecución procesa una página por mes y reanuda el offset confirmado; no se promete un barrido completo en una sola invocación. No se ejecutó una sincronización real, migración remota ni despliegue. No se leyó ni modificó `.env` ni se consultaron secretos. Las pruebas no se ejecutaron porque falta el binario local de Vitest y había otro proceso `npm test` activo; no se inició ni repitió una instalación. `git diff --check` pasó.

## F5.1 · Evaluación de fuentes para nuevas ediciones · 2 de diciembre de 2026

- Se evaluaron MinVivienda/Mi Casa Ya, Prosperidad Social, ICETEX, SENA y Antioquia, incluida la búsqueda de datasets abiertos oficiales. ICETEX `Becas Vigentes` devolvió 403; los conjuntos oficiales admisibles de ICETEX y CGEM describen beneficiarios ya otorgados, no ventanas de convocatoria. La ficha de Mi Casa Ya es de 2022; las resoluciones recientes de Renta Ciudadana corresponden a transferencias. El catálogo consultado no encontró conjuntos para SENA/Fondo Emprender y los términos revisados no otorgan permiso de extracción/versionado.
- Ninguna fuente evaluada reúne a la vez permiso de reutilización, ID estable de edición y fechas/estados oficiales de postulación. Se documenta D13: no agregar conector, scraping ni persistencia hasta obtener esos permisos y un feed/API de ediciones. Asignaciones, pagos y resultados de beneficiarios no se mezclan en `program_rounds`; F5.1 permanece EN PROGRESO.

## F7.2 · Auditoría y cobertura de enlaces públicos · 2 de diciembre de 2026

- Se encontraron 7 destinos enlazados en las páginas públicas de ediciones que no estaban en el registro verificado (documento de Mi Casa Segura, fuentes de Sapiencia y convocatorias Fondo Emprender). El registro ahora enumera los 12 destinos exactos expuestos por Fuentes, fichas e historial; la prueba comprueba que cada `sourceUrl` y `applicationUrl` de los pilotos permanezca registrado.
- El verificador conserva el allowlist de host exacto, timeout de 12 segundos y `redirect: "manual"`; solo acepta `text/html` salvo los dos PDF declarados como `application/pdf`. Limita el fallback GET al portal y documento del Meta después de HEAD 500, valida el tipo y cancela el cuerpo. La interfaz muestra hostname y aviso de destino no verificado; rechaza URLs sin HTTPS o con credenciales/puerto.
- `npm run sources:verify` confirmó HTTP 200 y tipo esperado para los 12 destinos. El PDF SENA responde como `application/pdf`; el PDF del Meta responde 500 a HEAD y 200 a GET dentro del fallback limitado. Ningún destino requirió seguir una redirección. Un cruce estático independiente encontró cero URLs `sourceUrl`/`applicationUrl` de los pilotos fuera del registro.
- `git diff --check` pasó. Vitest no se ejecutó porque falta `node_modules`; no había instalaciones npm activas y, según el alcance, no se inició ninguna. La prueba añadida cubre el registro completo, textos visibles, validación de URL, timeout, MIME, fallback y redirecciones.
- F7.2 queda COMPLETADO. Este cierre no autoriza automatizar extracción de contenidos de fuentes condicionadas por licencia.

## F6.1 · Validación territorial de pilotos · 2 de diciembre de 2026

- Se verificaron en las API oficiales DIVIPOLA del DANE los códigos de Antioquia (`05`), Medellín (`05001`) y El Peñol (`05541`, departamento `05`). El conjunto municipal describe corte al 30 de diciembre de 2024 y sus metadatos no exponen `licenseId`; las claves actuales del catálogo se comprobaron, pero no se incorporaron códigos al software.
- Se documentó la admisión de Fondos Sapiencia Pregrados como referencia municipal de Medellín, sin nueva ingesta por falta de autorización/licencia explícita, y Fondo Emprender 309 como evidencia solo municipal de El Peñol, no como cobertura departamental, también sin automatización por los términos de uso del SENA.
- Se preserva la separación de las ofertas deportivas INDER, los trámites SUIT y las asignaciones históricas de MinVivienda; ninguno se incorpora como convocatoria de beneficios.
- F6.1 sigue PENDIENTE: aunque se documentaron códigos y decisiones para los pilotos, F5.1 sigue EN PROGRESO y es dependencia obligatoria. Faltan completar la detección de nuevas ediciones y transiciones de estado con evidencia; además, antes de incorporar códigos o contenidos a la aplicación hacen falta licencia DIVIPOLA verificable y autorización de reutilización de las fuentes respectivas. No se hizo sincronización ni migración remota.
- Cambio documental únicamente; no se ejecutaron pruebas npm.

## F5.1 · Evaluación de descubrimiento RSS de Prosperidad Social · 2 de diciembre de 2026

- El RSS oficial de Prosperidad Social se leyó por HTTP sin token: HTTP 200, `application/rss+xml`, 10 elementos con `title`, `pubDate`, `link` y categorías. `robots.txt` responde 200 y no bloquea `/feed/` ni noticias (solo `/wp-admin/`). Los primeros elementos observados son avisos de consultas de Colombia Mayor, transferencias y alertas; no bastan para inferir aperturas. La página institucional de derechos de autor devolvió HTTP 403.
- Se reemplaza la decisión de no implementar por un piloto local bajo demanda: `npm run sources:discover:prosperidad` consulta una vez el feed exacto, valida hosts oficiales en cada elemento, limita tamaño/cantidad y presenta URL, fecha y señal prudente de revisión. No imprime título ni extractos, no persiste ni republica datos, no toca el catálogo o DB, no sigue redirecciones ni reintenta HTTP 403. Las pruebas usan fixture XML sintético local y verifican esos límites.
- El resultado del RSS sigue siendo solo un candidato editorial a revisión humana; ni una señal de pago/consulta ni una señal no clasificada cambia el estado de ninguna edición. F5.1 permanece EN PROGRESO. El 403 de ICETEX `9ghi-7xv6` sigue siendo `authentication_required`; no se intentó eludir el login.
- No hacen falta herramientas ni dependencias nuevas; Node/TypeScript del proyecto hacen la petición y parseo. Browser/Playwright no requieren API key, pero Playwright exige Chromium para E2E; no se usa el navegador en este piloto.
- Para automatizar lecturas periódicas, almacenar URL en cola o redistribuir contenido se requiere permiso escrito o licencia aplicable que delimite extracción, retención, frecuencia, campos y atribución. No se leyó ni modificó `.env`, no se consultaron ni guardaron filas de beneficiarios, no se hicieron migraciones remotas ni despliegues.
- Validación: comprobaciones focalizadas con Node 22 y fixture sintético pasaron (allowlist, datos mínimos, etiqueta cautelosa, una solicitud y HTTP 403 sin reintento); una lectura bajo demanda del feed produjo 10 enlaces oficiales y cero omitidos. `git diff --check` pasó. Vitest/ESLint/TypeScript no se ejecutaron porque `node_modules` no está presente; no se instalaron dependencias.

## F5.1 · Lectura agrupada de la ficha · 3 de diciembre de 2026

- La ficha carga la edición y sus cuatro historiales en un lote Neon HTTP. Las cinco consultas conservan filtros y orden, con una sola petición de red por ficha. Se conserva el 404 de ediciones inexistentes y el aviso cuando falla la lectura.
- El cambio usa la conexión y las dependencias existentes.
- Una prueba con el transporte Neon HTTP simulado comprobó una sola solicitud con cinco sentencias y la respuesta 404 para una edición inexistente.

## Calendario · Caché del mes actual

- El calendario público del mes actual comparte una lectura durante 120 segundos por día de Colombia. La vista de aperturas o cierres reutiliza esa lectura. Los filtros de tema o cobertura y los demás meses consultan la base directamente.
- Las horas se recuperan como fechas después de leer el caché para conservar la precisión del calendario y las descargas. El cambio usa DATABASE_URL y las dependencias existentes.
- El build local con transporte Neon simulado confirmó una petición para tres visitas al mes actual y una petición por visita al filtrar por tema o consultar otro mes.

## Calendario · Orden por hora oficial

- Dentro de cada día de Colombia, las aperturas y cierres con hora confirmada aparecen en orden cronológico. Los eventos sin hora quedan al final del día con su aviso habitual.
- El orden se calcula con los datos ya cargados. No requiere consultas adicionales, migraciones ni variables nuevas.

## Calendario · Agenda por día

- Cada día con fechas verificadas tiene un encabezado compartido. Las tarjetas muestran la hora de Colombia o el aviso de hora sin confirmar y conservan la descarga .ics.
- La agenda agrupa los resultados ya ordenados y pospone la navegación a las fichas hasta que se pulse el enlace. No añade consultas, código de cliente ni variables.

## Calendario · Acceso directo por día

- Si los filtros dejan más de un día con fechas, la agenda muestra accesos a esos días. Cada enlace identifica la fecha completa para lectores de pantalla.
- Los accesos usan anclas de HTML con los resultados ya cargados. Los saltos conservan el mes y los filtros de la URL sin consultar de nuevo el servidor.

## Directorio · Paginación centrada en los resultados

- Los enlaces de paginación conservan los filtros y llevan al inicio de los resultados. Así se puede cambiar de página sin volver a recorrer el formulario, especialmente en móvil.
- Se conserva la navegación sin precarga y la consulta de la página solicitada.

## Directorio · Llegada a los resultados al buscar

- Al enviar el formulario, el navegador lleva al inicio de los resultados. El formulario sigue enviando los filtros por GET y reinicia la paginación.
- El salto usa un fragmento de URL, sin añadir JavaScript ni consultas.

## Directorio · Filtros aplicados junto a los resultados

- Los resultados muestran los filtros vigentes, incluso cuando la búsqueda queda vacía. Cada enlace retira un filtro y vuelve a la primera página conservando los demás.
- Los enlaces se generan en el servidor con los filtros existentes y tienen la precarga desactivada.

## Directorio · Acceso a convocatorias abiertas o con cierre hoy

- Cuando no se ha seleccionado un estado, el directorio ofrece un enlace al filtro existente de convocatorias abiertas o con cierre hoy. Conserva la búsqueda y los demás filtros y vuelve a la primera página de resultados.
- El enlace tiene la precarga desactivada y reutiliza la consulta del directorio.

## Directorio · Etiqueta de vigencia y acceso desde el inicio

- El filtro se identifica como «Abiertas o con cierre hoy» en el selector, los filtros aplicados y el acceso de la portada. Así describe ambos estados incluso cuando la persona elige otro orden.
- El acceso de la portada lleva directamente a los resultados del directorio y conserva la precarga desactivada.

## Calendario · Comparación directa de cierres con hora

- La consulta convierte los límites del mes desde la hora de Colombia y los compara directamente con los cierres con hora oficial. PostgreSQL puede usar el rango sobre la columna sin calcular la fecha local para cada cierre.
- El inicio sigue incluido y el comienzo del mes siguiente sigue excluido. Las aperturas y los cierres sin hora conservan sus filtros por fecha.

## Directorio · Comparación de cierres en rangos de fechas

- El filtro de fechas compara los cierres con hora contra medianoches de Colombia. El límite superior usa la medianoche del día siguiente para incluir completo el día «Hasta».
- Se conservan las comparaciones por fecha para aperturas y cierres sin hora. La consulta deja de convertir cada cierre con hora a fecha local.

## Directorio · Rangos de fechas invertidos

- Si «Desde» es posterior a «Hasta», el directorio conserva los valores y explica cómo corregirlos. Los campos quedan asociados al mensaje para lectores de pantalla.
- La página omite la consulta a Neon hasta que se corrija o retire una de las fechas.

## Directorio · Volver a los filtros desde los resultados

- Las búsquedas filtradas vacías y los rangos invertidos ofrecen un acceso al formulario. El salto conserva la búsqueda y enfoca el formulario sin recargar la página.

## Ficha · Explorar convocatorias del mismo tema

- Las fichas con tema registrado enlazan a los resultados del directorio para ese tema. El enlace reutiliza los datos de la ficha y se carga al pulsarlo.

## Ficha · Lectura con historial temporalmente indisponible

- Si PostgreSQL indica que falta una tabla durante la lectura agrupada, la ficha intenta leer solo los datos de la edición y muestra un aviso sobre el historial.
- Con el esquema completo se conserva una sola petición a Neon. Las migraciones existentes de historial siguen siendo necesarias para mostrar las versiones.

## Operación · Comprobación del historial antes de desplegar

- `npm run db:check:history` comprueba las cuatro tablas de historial y su permiso de lectura en una solicitud a la base configurada para la aplicación. El resultado identifica cada tabla por su migración.

## Operación · Estado de las migraciones de Drizzle

- `npm run db:check:migrations` compara el diario del repositorio con las migraciones registradas en la conexión que usa `db:migrate`. Distingue las pendientes de las ausencias anteriores a la última marca registrada.

## Operación · Ensayo de actualización desde la migración 0006

- La prueba de PostgreSQL aislado usa el migrador de Drizzle para partir de `0006` con una convocatoria previa, aplicar las migraciones pendientes y repetir el comando. Comprueba el registro, la línea base del historial y la ausencia de duplicados.
- El ensayo detectó sentencias agrupadas en `0014` y `0015`. Se añadieron los separadores de Drizzle entre las sentencias existentes.

## Operación · Verificación local antes de desplegar

- `npm run db:check:deploy` revisa primero el registro de Drizzle y, si está al día, verifica la lectura del historial desde la conexión de la aplicación.
- Cuando las dos URL usan dominios de Neon, el comando detecta destinos distintos antes de consultar la base. Admite el host con pool y el directo del mismo endpoint.

## Operación · Columnas de historial antes de desplegar

- El diagnóstico contrasta las columnas de historial definidas en Drizzle contra el catálogo de PostgreSQL en la misma consulta que comprueba tablas y permisos.

## Operación · Esquema del catálogo público antes de desplegar

- La comprobación de despliegue incluye las cuatro tablas que usan el directorio, el calendario y las fichas. Comprueba sus columnas y permisos junto con los del historial, en la misma consulta.

## Operación · Comprobación de convocatorias publicadas

- Si el esquema del catálogo está listo, el diagnóstico busca como máximo una convocatoria con fecha de publicación hasta hoy en Colombia. Un catálogo vacío o con publicaciones solo futuras produce un diagnóstico distinto.
- La comprobación reutiliza la lectura pública que cruza cada convocatoria con su programa, entidad y fuente. Detecta casos en los que hay filas en la tabla de ediciones pero la conexión de la aplicación no obtiene ninguna al hacer esas uniones.

## Operación · Diagnóstico completo en una ejecución

- La comprobación de despliegue informa del registro de migraciones y de la lectura del catálogo e historial aunque queden migraciones pendientes. Un destino de Neon incompatible detiene la ejecución antes de consultar la base.

## Operación · Comprobación HTTP de rutas públicas

- `npm run app:check -- <origen>` comprueba cuatro rutas públicas tras arrancar o desplegar la aplicación. Usa solicitudes GET con tiempo límite y señala respuestas inesperadas o avisos de datos indisponibles.
- La comprobación abre además la primera ficha enlazada por el directorio, dentro del mismo origen. Detecta tanto el aviso de ficha indisponible como la ausencia de fichas para comprobar.
- El diagnóstico comprueba que la ficha muestre un enlace HTTPS a su fuente oficial. Solo lee el HTML de la aplicación.
- La opción `--require-history` exige que la ficha muestre la sección de historial. Sirve para verificar el despliegue una vez migrada la base.
- Se comprueba el filtro público de inscripciones. El diagnóstico admite una lista vacía si el filtro aparece aplicado y el directorio responde correctamente.

## Calendario · Filtros aplicados

- La agenda muestra los filtros activos y permite quitar cada uno conservando el mes y los demás filtros. Los enlaces tienen la precarga desactivada.

## F5.1 · Edición ICETEX de pregrado 2027-1 · 6 de diciembre de 2026

- Se añadieron seis registros separados por línea/plan, todos identificados como edición 2027-1. El calendario oficial actualizado el 4 de diciembre publica apertura el 3 de noviembre; cinco líneas del Plan Flexible cierran el 19 de febrero de 2027 y Formación en Medicina cierra el 20 de noviembre de 2026.
- La página del Plan Flexible mostraba convocatoria abierta y la del Plan Progresivo informaba que no estaba disponible en la revisión del 6 de diciembre. Las fichas enlazan ambas fuentes, muestran esa observación fechada y advierten que los formularios pueden cerrar antes por disponibilidad; no se infiere un cierre anticipado.
- La lectura fue manual y autorizada por el usuario; se conservan solo hechos estructurados, nombres de línea y citas. No se programó scraping, no se copiaron imágenes o descripciones extensas y no se migró Neon ni se desplegó. La validez del estado requiere una nueva revisión de la fuente antes de postular.
- La validación final pasó: 97 pruebas unitarias, ESLint, TypeScript, build y los 15 enlaces públicos (HTTP 200). E2E: 32/32 tras ajustar la aserción de Fondo Emprender para seleccionar el enlace institucional por su nombre exacto.

## Accesibilidad · Salto al contenido · 7 de diciembre de 2026

- Se confirmó con Playwright que el enlace global «Saltar al contenido» actualizaba el fragmento, pero no movía el foco al landmark principal. Se hizo enfocable programáticamente el elemento `<main>` con `tabIndex={-1}` y se añadió una prueba E2E de teclado.
- Validación: 97 pruebas unitarias, ESLint, TypeScript, build y 34 pruebas E2E desktop/móvil pasaron. No se ejecutaron migraciones, consultas a Neon ni despliegues.

## Fondo Emprender · Snapshot manual 168-2026 · 7 de diciembre de 2026

- Se verificó la ficha oficial de la Convocatoria Focalizada No. 168 «Volver a Crecer»: apertura 27 de octubre, cierre 30 de diciembre a las 6:00 p. m. de Colombia, recursos de $34.140.799.482 y cobertura en Caldas, Chocó, Quindío, Risaralda, Valle del Cauca y Tolima, condicionada a acreditar formalización y afectación por terremoto o incendios forestales.
- El ID estable `168-2026` identifica la ficha; su estado se muestra como «Abierta según fechas publicadas; verificar fuente» y aclara que no confirma operación del formulario ni descarta cierre anticipado. La ficha consultada no mostraba una adenda visible.
- Registro exclusivamente manual, autorizado para esta consulta. No se descargó el PDF, no se añadió migración ni se habilitó scraping/polling o automatización general de SENA. F5.1 continúa parcial.
- Validación: 98 pruebas unitarias, ESLint, TypeScript, build y 34 pruebas E2E desktop/móvil pasaron. No se ejecutaron migraciones, consultas a Neon ni despliegues.

## Prosperidad Social · Snapshot manual de entrega de telas · 7 de diciembre de 2026

- La lectura manual del RSS encontró diez publicaciones recientes sobre consultas, pagos y alertas, no una convocatoria de postulación. La API WordPress expone posts/pages sin un tipo estructurado para convocatorias.
- Se identificó una oportunidad histórica en especie: la convocatoria de entrega de telas, con la página CMS estable `wp-page-38990`; el anuncio oficial y el informe de cierre sustentan publicación el 7 de junio de 2025, plazo del 6 al 20 de junio y requisitos estructurados. Se agregó una ficha manual cerrada, sin formulario activo.
- La invitación FIP publicada el 13 de mayo de 2026 informa cierre el 19 de mayo, pero SECOP devuelve 403 y no permitió verificar términos/requisitos; no se integró. La página de Conocimiento enlaza lineamientos de derechos en SharePoint, no inspeccionados; la ruta de términos devuelve 404. Esto no establece licencia ni permiso general.
- No se descargaron documentos, PDFs, formularios o imágenes ni se almacenaron datos personales. No se automatizó la API/RSS, no se ejecutaron migraciones remotas, no se leyó ni modificó `.env` y no se desplegó. F5.1 sigue parcial.
- Validación: 99 pruebas unitarias, ESLint, TypeScript, build, 18/18 enlaces oficiales y 34 pruebas E2E desktop/móvil pasaron.

## F5.1 · Observaciones oficiales de estado por edición · 7 de diciembre de 2026

- Se contrastaron directamente las páginas de ICETEX Plan Flexible y Plan Progresivo y el informe de cierre de la convocatoria de telas; no se usó el RSS, una API de descubrimiento ni un listado general como evidencia del estado.
- Las fichas muestran separadamente una observación de la entidad, su fecha y enlace directo por edición: cinco líneas ICETEX Plan Flexible como abiertas al 7 de diciembre, Formación en Medicina como no disponible al 7 de diciembre, y telas como inscripción cerrada según el informe del 4 de julio de 2025 (con evaluación aún en curso).
- Esta evidencia manual no confirma la operación del formulario, no se propaga a otras ediciones y no crea eventos ni versiones automáticas. El directorio conserva su clasificación calculada desde las fechas publicadas; el versionado histórico de observaciones explícitas sigue pendiente.
- No se añadieron fuentes ni se consultaron listados generales, no se alteraron PRs fusionados, no se leyeron ni cambiaron `.env`, ni se ejecutaron migraciones remotas o despliegues.
- Validación: 100 pruebas unitarias, ESLint, TypeScript, build, 18/18 enlaces oficiales y 34 pruebas E2E desktop/móvil pasaron. No se ejecutaron migraciones, consultas a Neon ni despliegues.

## F5.1 · Monitor técnico de fuentes públicas · 7 de diciembre de 2026

- La búsqueda del catálogo Socrata oficial por convocatoria, postulación, fechas, subsidios, becas y oferta institucional no encontró un dataset de oportunidades personales con ediciones, ventanas de inscripción y licencia apropiada. Se excluyeron registros históricos de ganadores/beneficiarios, datos individuales, estadísticas de becas sin licencia y procesos de contratación.
- Como alternativa se añadió un monitor mensual de los metadatos de SUIT (`48fq-mxnm`), MinVivienda (`h2yr-zfb2`) e INDER (`kvs2-zsr7`), fuentes SODA ya admitidas y con licencia CC BY-SA 4.0. El API responde HTTP 200; no expone ETag ni Last-Modified en la consulta observada, así que el monitor usa SHA-256 de ID, licencia, timestamps técnicos y esquema.
- El monitor conserva una fila técnica por dataset (URL, HTTP, observedAt, validadores/hash y `needs_review`), programa tres GET secuenciales al mes con al menos un segundo entre solicitudes y no guarda cuerpos, descripciones, filas ni PII. Un cambio o una modificación de licencia solo publica `needs_review` para una persona; jamás crea una edición ni marca una convocatoria abierta. Errores HTTP/rate-limit quedan registrados sin reintentos.
- El workflow reutiliza GitHub Actions y `DATABASE_URL`; no agrega secretos, servicios de pago ni lecturas al catálogo de convocatorias. La migración 0016 no se aplicó remotamente; se requiere aplicarla a la base autorizada antes de habilitar el job. La revisión humana continúa visible en el resumen de Actions; aún no existe una cola en la UI.
- Validación: 111/111 pruebas unitarias, ESLint, TypeScript y build pasaron. No se ejecutaron migraciones remotas ni E2E (no hubo cambios de interfaz).

## F5.1 · Vista de revisión de fuentes técnicas · 7 de diciembre de 2026

- La búsqueda oficial ya documentada no reveló otra fuente de oportunidades apta para integrar. En su lugar, `/fuentes/revision` presenta señales `needs_review` de los tres datasets aprobados, con fecha, HTTP y enlace al registro oficial; el repositorio limita la consulta a esos IDs y destinos conocidos.
- La vista es pública y solo lectura: no presenta huellas ni validadores, no recoge anotaciones y no permite cerrar señales ni modificar el catálogo. La migración local 0016 sigue siendo necesaria para leer la cola; su ausencia se muestra explícitamente. Resolver señales de forma autorizada permanece pendiente de F8.2. No se ejecutaron migraciones remotas.
- Validación: `npm run test -- --maxWorkers=1` (114/114), ESLint, TypeScript y build pasaron; 34 pruebas E2E generales y 2 pruebas E2E de la nueva vista (desktop y móvil) pasaron. La ejecución unitaria paralela inicial excedió el timeout de un test de migración existente; la suite serial completó correctamente.

## F5.1 · Historial de observaciones oficiales de estado · 7 de diciembre de 2026

- El detalle de edición ahora conserva y muestra cada observación oficial manual registrada, de la más reciente a la más antigua, con su fecha, nota y enlace directo a evidencia. ICETEX muestra las consultas del 6 y 7 de diciembre por cada línea; la convocatoria de telas mantiene su observación de cierre del 4 de julio de 2025.
- Las observaciones repetidas no se etiquetan como transiciones ni reemplazan el estado calculado a partir del cronograma. No se añadieron fuentes, automatización, migraciones, claves ni consultas remotas.
- Validación: 114/114 pruebas unitarias, ESLint, TypeScript, build y 36 pruebas E2E desktop/móvil pasaron. La prueba de renderizado de ficha verifica el orden de las observaciones y la separación respecto al estado calculado.

## F5.1 · Observación reciente en el directorio · 7 de diciembre de 2026

- Las tarjetas del directorio ahora muestran la observación manual más reciente por edición, su fecha y un enlace directo a evidencia oficial. El texto la identifica como registro puntual, aclara que no confirma operación del formulario y mantiene separado el estado calculado desde las fechas.
- La vista reutiliza las observaciones ya verificadas del detalle; no añade fuentes, estados, persistencia, automatización ni migraciones. F5.1 sigue EN PROGRESO.
- Validación: 115/115 pruebas unitarias, ESLint, TypeScript, build de producción y 36 pruebas E2E desktop/móvil pasaron. No se consultaron ni modificaron bases de datos y no se desplegó.

## F5.1 · Persistencia del historial manual de estado · 7 de diciembre de 2026

- La migración local 0017 agrega `program_round_status_observations`, ligada a cada edición y con fecha observada, estado explícito, nota, evidencia oficial y fecha de registro. La carga valida cada edición y enlace; su clave estable hace que repetir `npm run db:seed` no duplique snapshots.
- La ficha combina el historial de la base con las citas del repositorio y conserva el fallback si aún falta 0017, sin deshabilitar los otros historiales. No se crean estados, transiciones ni sondeos automáticos; `/fuentes/revision` sigue siendo de solo lectura y las acciones administrativas requieren F8.2.
- Validación: 116/116 pruebas unitarias, ESLint, TypeScript, build de producción y 36 pruebas E2E desktop/móvil pasaron. La prueba PGlite parte de la migración 0006, aplica el esquema hasta 0017 y verifica la persistencia, orden e idempotencia. No se ejecutó `db:migrate` contra Neon, no se corrió `db:seed` en una base remota, no se leyó ni modificó `.env` y no se desplegó.

## F8.2 · Resolución restringida de señales técnicas · 7 de diciembre de 2026

- La página pública de revisión enlaza al workflow de GitHub Actions. Desde `workflow_dispatch` en `main`, una persona con permiso de escritura puede escoger uno de los tres datasets aprobados y registrar `no_catalog_change` o `follow_up_required`; la segunda deja la señal pendiente. La escritura pública no se habilita y ninguna decisión modifica `program_rounds`.
- La migración local 0018 guarda el actor de GitHub, la decisión, una nota breve y el identificador de ejecución. La operación actualiza la señal y añade auditoría en una sentencia idempotente; el resumen de Actions no publica la nota y el job se serializa con el monitor. Se reutiliza el secreto existente `DATABASE_URL`; no se añaden credenciales.
- El workflow requiere las migraciones 0016 y 0018 en la base autorizada. No se ejecutó el workflow ni se aplicaron migraciones remotas; el panel autenticado y el historial general de ejecuciones siguen pendientes de F8.2.
- Validación: 6 pruebas unitarias/de integración enfocadas pasaron, incluida la migración PGlite hasta 0018, cierre de señal, seguimiento pendiente, idempotencia, validaciones y ausencia de migración. ESLint, TypeScript y build de producción pasaron; la vista de revisión pasó E2E desktop y móvil. No se aplicaron migraciones remotas, no se ejecutó el workflow ni se usaron nuevos secretos.

## F9.1 · Respuestas HTTP de la ficha pública · 7 de diciembre de 2026

- La ficha de una edición inexistente conserva el 404 de `notFound()`. Un fallo de base de datos ya no se convierte en HTML de indisponibilidad con HTTP 200: el error se propaga para que Next.js responda con error de servidor.
- Validación: 121/121 pruebas unitarias, ESLint, TypeScript, build de producción y la prueba E2E del HTTP 500 con `DATABASE_URL` deliberadamente sin configurar (desktop y móvil). La prueba unitaria verifica también el 404 y que el fallback por falta de tablas de historial siga funcionando.
- No se ejecutó `db:check:deploy` porque usaría una conexión externa; no se leyó ni modificó `.env`, no se aplicaron migraciones remotas, no se ejecutó el workflow ni se desplegó. F9.1 sigue pendiente de que el usuario aplique las migraciones necesarias y confirme el preflight en la base autorizada.

## F5.1 · Visibilidad y reconciliación del catálogo · 7 de diciembre de 2026

- La portada ahora enlaza a ediciones abiertas, próximas aperturas, cierres más recientes y al directorio completo; aclara que el catálogo es parcial y no un censo nacional. El directorio mantiene paginación de 25 resultados y no tenía un límite de tres.
- Una simulación aislada con PGlite y las fichas del repositorio encontró 15 ediciones, 8 con estado `accepting` al 7 de diciembre de 2026. Esto no confirma qué datos tiene la base pública, que no se consultó.
- `npm run db:seed` sigue conservando por defecto las ediciones existentes. Se añadió `npm run db:seed -- --reconcile` para actualizar solo snapshots curados por el repositorio y versionar los cambios; se cubre el caso de fechas antiguas con PGlite.
- La revisión de fuentes no halló otra fuente apta para incorporar: las páginas de Minciencias revisadas no mostraban convocatorias individuales abiertas con términos/licencia verificables y «Generación» del FNA es un producto crediticio permanente, no una convocatoria por edición. Ver [revisión de fuentes](docs/DATA_SOURCES.md#revision-de-fuentes-adicionales-de-oportunidades--7-de-diciembre-de-2026).
- No se consultó ni modificó una base remota, no se ejecutó el seed en producción y no se desplegó. F5.1 sigue EN PROGRESO; el motivo exacto de que el sitio público muestre tres registros queda sin confirmar.

## F5.1 · Conteos por estado y descubrimiento de candidatos · 7 de diciembre de 2026

- Auditoría del flujo: `/beneficios` y `listProgramRounds` no tienen límite de tres; muestran hasta 25 resultados por página, y la página siguiente se ofrece si existe. El estado se deriva de fechas de apertura/cierre. `accepting` comprende `open` y `closing_day`; una fecha no demuestra que el formulario opere. La simulación aislada del seed curado tras reconciliación dio 15 ediciones: 8 `open`, 0 `closing_day`, 0 `scheduled` y 3 cerradas en los 30 días previos al corte. La base autorizada no estaba disponible en el worktree (`DATABASE_URL` ausente y sin `.env`/`.env.local`), por lo que no se confirma qué registros tiene la instancia que muestra tres.
- El directorio calcula conteos desde la base, ofrece accesos de un clic a abiertas según fechas, cierre hoy, próximas aperturas, cerradas en los últimos 30 días y el total; las cerradas se etiquetan explícitamente no disponibles para postular. Se conserva paginación de 25.
- Las búsquedas adicionales del catálogo Socrata encontraron datasets licenciados pero históricos o de adjudicación/asignación, no ediciones individuales con inscripción disponible. Se añadió `npm run sources:discover:opportunities`, de solo metadatos, cuatro consultas fijas, límite de cinco resultados por consulta, espera de un segundo, sin reintentos, sin persistencia ni lectura de filas. La página pública Fuentes explica los criterios de admisión.
- No se añadió una nueva oportunidad; no se elevaron estados de convocatorias cerradas ni se consultaron datos de beneficiarios. F5.1 sigue EN PROGRESO y la cobertura nacional sigue incompleta. No se modificó ninguna base remota ni se desplegó.

## F5.1 · Descubrimiento asistido de candidatos

- Se añadió un job programado de GitHub Actions limitado a metadatos de datasets Socrata permitidos. Un bloqueo atómico en la base impone al menos 14 días entre corridas de Gemini; la tarea no se ejecuta al cargar páginas. Se usan únicamente `DATABASE_URL` y una sola `GEMINI_API_KEY` como secretos que deberán configurarse explícitamente antes de habilitar el workflow.
- Los candidatos y propuestas estructuradas quedan separados del catálogo. La salida estricta se valida con Zod y evidencia textual exacta; faltantes o discrepancias se marcan para revisión. Cada elemento conserva checkpoint, deduplicación y errores de cuota/timeout. Ninguna propuesta se publica como verificada ni cambia automáticamente el estado de una edición.
- `/fuentes/revision` muestra las propuestas solo como cola de revisión. No se añadieron nuevas oportunidades al catálogo, no se consultó PII, no se aplicó migración a una base remota, no se configuraron secretos ni se desplegó.
- Pasaron 136/136 pruebas unitarias, ESLint, TypeScript, build de producción y 42/42 pruebas E2E desktop/móvil. Tras ajustar la validación del enum de licencia recuperado de la base, las 14 pruebas enfocadas y ESLint volvieron a pasar. Drizzle confirmó el esquema local sin cambios pendientes. No se hizo una llamada real a Gemini.

## F5.1 · Descubrimiento directo de beneficios oficiales · 10 de diciembre de 2026

- Se verificó `git fetch origin main`: `origin/main` y `HEAD` apuntan a `346eba46f480cf609f0da95a4f8d9698bbf6147a` (0 commits de divergencia); el worktree estaba limpio antes de este cambio.
- Se amplió el flujo Gemini quincenal con solo dos páginas HTML de Prosperidad Social fijadas por URL. El lector reconsulta `robots.txt`, sigue reglas aplicables, limita el cuerpo a 512 KiB, espera al menos un segundo, usa timeout de 10 segundos y rechaza redirecciones y tipos ajenos a HTML. El texto enviado se limita a 2.000 caracteres y excluye navegación, scripts, estilos y boilerplate. No se presume licencia: las páginas aportan citas factuales y URL, no se conserva su contenido completo.
- El esquema de propuesta ahora distingue `subsidy`, `direct_benefit`, `generic_service`, `news`, `award` y `unclear`, además de `evergreen_entitlement`, `time_limited_call`, `payment_cycle` e `informational`. `applicationStatus` permanece `unknown` sin afirmación textual explícita, incluso cuando hay fechas. La migración local `0021_official_page_discovery` amplía hosts/IDs permitidos y tamaño acotado de evidencia; no se aplicó a ninguna base remota.
- La consulta oficial de [Renta Ciudadana](https://prosperidadsocial.gov.co/sgpp/transferencias/renta-ciudadana/) describe transferencias, líneas en ejecución y elegibilidad por pobreza/vulnerabilidad; la Resolución 248679 del 10 de noviembre de 2026 corresponde a un ciclo de pago, no a una nueva postulación. La página de [Renta Joven](https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/) publica transferencia condicionada para educación y criterios de edad (14–28), matrícula y focalización, pero no una ventana actual de inscripción. Ambos quedan como candidatos evergreen en la cola visible, con estado desconocido.
- Se guardaron tres pistas adicionales con evidencias y fuentes oficiales: la ficha [Mi Casa Ya](https://ventanilla.minvivienda.gov.co/es/programa/mi-casa-ya) está modificada el 30 de agosto de 2022 y requiere confirmar vigencia; el calendario [ICETEX 2027-1](https://web.icetex.gov.co/calendario-de-pregrado) menciona sostenimiento para IES públicas y privadas, posible ampliación frente a la línea pública ya catalogada, pendiente de verificar como producto separado; el portal [Vivienda Meta](https://vivienda.meta.gov.co/) lista Mi Casa Segura 2026-2 con fecha fin 15 de diciembre, edición ya catalogada, sin confirmar operación del formulario. No se duplican estas ediciones.
- Conteo de esta entrega: **0** altas nuevas en catálogo curado, **2** candidatos nuevos en revisión humana (evergreen Renta Ciudadana y Renta Joven), **3** pistas para confirmación (Mi Casa Ya, alcance de IES privadas ICETEX y operación del formulario Meta). El catálogo actual requiere fechas y su enum no admite transferencias, así que los beneficios permanentes quedan en revisión y no se fabrican ediciones. Pasaron 23/23 pruebas dirigidas, ESLint en los archivos modificados y `tsc --noEmit` con los tipos globales de imágenes de Next; el test de base aplica las migraciones en PGlite local. No se ejecutó build de producción, no se invocó Gemini, no se consultó ni modificó base remota y no se desplegó.

## Cobertura pública · Guía de transferencias

- El directorio enlaza a una guía estática de Renta Ciudadana, Renta Joven, Colombia Mayor y Compensación del IVA. Cada entrada describe a quién se dirige y enlaza el canal oficial.
- Son cuatro referencias públicas de programas, sin crear ediciones ni inferir fechas de inscripción. La guía no consulta Neon ni Gemini.

## F5.1 · Crédito educativo Cooprudea en guía y descubrimiento · 1 de enero de 2027

- Sincronización segura: `git fetch origin main` confirmó `origin/main` y `HEAD` en `8aa7b11d8639831d94e9fc6d832e49da8f5b12f4`; la rama no tenía divergencia ni cambios locales antes de comenzar.
- La consulta de las páginas oficiales de [Crédito Educativo](https://cooprudea.coop/creditos/consumo-educativo/) y [asociación](https://cooprudea.coop/asociate/) confirmó financiación reembolsable solo para matrícula, con alternativas publicadas de hasta 50 SMMLV/60 meses y 400 SMMLV/72 meses. Estudiantes de posgrado o de último nivel de pregrado de una IES colombiana pueden solicitar asociación, pero deben cumplir los requisitos generales, aportar socialmente y recibir aprobación del Consejo (hasta 30 días desde entregar la solicitud completa); no todos los estudiantes de la UdeA califican automáticamente. El crédito también requiere aprobación y no es un subsidio. No hay fecha de convocatoria publicada; el estado se mantiene desconocido.
- Se añadió una ficha de orientación buscable por Cooprudea, estudiantes y UdeA en `/transferencias`, con enlaces separados a las condiciones del crédito y de asociación; se añadió la página oficial como candidata al descubrimiento quincenal. `robots.txt` permite la lectura y exige `Crawl-delay: 10`; el crawler respeta esa espera. No se presume licencia, no se almacena el artículo completo y la salida automática permanece en revisión humana.
- Se ampliaron las consultas acotadas de metadatos de Socrata de 10 a 14 con cuatro términos explícitos de financiación/ayuda educativa y subsidio de vivienda; se mantiene el máximo de cinco metadatos por término, la pausa de un segundo y los filtros de licencia y PII. Estas búsquedas producen pistas, no estados ni ediciones.
- Resultado verificable: **0** nuevas convocatorias abiertas o ediciones en el catálogo curado, **1** producto de crédito oficial visible como orientación (no subsidio), **1** fuente HTML añadida al descubridor y estado de postulación desconocido. No se creó una edición ficticia ni se consultó/modificó una base remota o configuración de producción.

## F5.1 · Ampliación de revisión de fuentes y publicación · 1 de enero de 2027

- Rama de trabajo: `sevencallturtle-ops-aid-catalogue-expansion`. Base verificada tras `git fetch origin main`: `origin/main` y `merge-base` en `83749e45e98f76e0803b2c335ccd276a98935db3`. Commit de implementación: `9a1ee061166ee49e358373fb3ca1146c8e4e1bc6`.
- PR abierto por `@sevencallturtle-ops`: [#144](https://github.com/YahooAcoooount/detector_subsidios/pull/144), con destino `YahooAcoooount/detector_subsidios:main`. La identidad se verificó con GitHub y se confirmó que no había un PR previo para esta rama. El PR se creó desde el head `738b481ec5cabb8990fc344169d1efcdf7e125f2`; no se ha fusionado.
- Conteos de la entrega: **0** nuevas fichas públicas, **7** candidatos con snapshots oficiales para revisión manual y **3** pistas crudas mantenidas por separado. Las etiquetas «Abierta» son lo publicado por las páginas ICETEX, no verificación de formularios o cupos; Cooprudea permanece tipificado como crédito reembolsable.
- Pasaron 31/31 pruebas unitarias enfocadas, `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check`. No se corrieron la suite unitaria completa ni E2E.
- No se ejecutó Gemini en vivo ni la corrida programada de Socrata, no se accedió a una base remota, no se aplicaron migraciones remotas y no hubo despliegue.
- Siguientes pasos: revisión humana de formularios, elegibilidad y cupos antes de promover cualquier candidato; mantener fuentes sin permiso verificable deshabilitadas; continuar F5.1 sin migraciones ni cambios en producción no autorizados.
