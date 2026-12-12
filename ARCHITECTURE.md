# Guía de Arquitectura y Mantenimiento (`app_mtd_tpie`)

> Autoría y licencia: **fffg17educa · CC BY-NC-SA 4.0** (ver [LICENSE](LICENSE) y [README.md](README.md)).

Este documento describe la arquitectura interna, las decisiones técnicas y los puntos de mantenimiento del **Asistente Interactivo MTD y CIE · Castilla-La Mancha (REBT)** para facilitar futuras ampliaciones docentes sin romper la compatibilidad *offline* ni la coherencia normativa.

---

## 1. Principios de diseño y ejecución *offline* (`file://`)

1. **Cero dependencias externas y cero servidor:** no utiliza gestores de paquetes, CDN, fuentes web externas, módulos ES (`<script type="module">`) ni llamadas `fetch()`. Toda la aplicación se ejecuta abriendo `index.html` directamente por protocolo `file://` en Chrome, Edge, Brave o Firefox.
2. **Carga secuencial por espacio global controlado:**
   El orden de las etiquetas `<script>` al final de `index.html` es estricto:
   1. `rebt_data.js` → define `window.REBT_DATA`
   2. `unifilar.js` → define `window.UNIFILAR_BUILDER`
   3. `app.js` → IIFE en `"use strict"` que consume `window.REBT_DATA` y `window.UNIFILAR_BUILDER`, arrancando en `DOMContentLoaded` (`init()`).
3. **Empaquetado en un único archivo HTML:**
   El proyecto incluye en `dist/Asistente_MTD_CIE_CLM_Alumnos.html` un HTML único autocontenido para distribuir al alumnado, generado sustituyendo `<link rel="stylesheet" href="./styles.css">` por `<style>...</style>`, incrustando `rebt_data.js`, `unifilar.js` y `app.js` en etiquetas `<script>...</script>` en ese mismo orden, sustituyendo `./icons/icon.svg` por un favicon `data:image/svg+xml` y eliminando enlaces externos al manifiesto/iconos PNG para que no existan rutas externas rotas en `file://`.
   - **Regla de seguridad HTML:** evitar escribir las subcadenas literales `</script` o `</style` dentro de cadenas o comentarios de los archivos JS/CSS para no cerrar prematuramente las etiquetas en la versión empaquetada.

---

## 2. Mapa de módulos y responsabilidades

### 2.1. `index.html` y `styles.css`
- **Separación docente vs. expediente técnico:** el pie unificado `.license-footer` (que agrupa `.footer-academic`, versión y `.footer-license`) es un elemento informativo externo al expediente técnico y no se mezcla con los campos exportables del CIE/MTD.
- **Impresión (`@media print` en `styles.css`):** oculta controles de navegación (`.no-print`, `.stepper-wrap`, `.app-header`, `.phase-footer`, `.modal-backdrop`, `.pwa-update-banner`, `.table-scroll-hint`) y mantiene visibles las tarjetas del informe final (`.report-block`) y el pie unificado `.license-footer`.
- **Selectores clave vinculados a `app.js`:**
  - Pantallas: `#mode-screen`, `#workspace-screen`
  - Navegación/estado: `#stepper`, `#progress-bar-fill`, `#score-pill`, `#save-badge`, `#btn-home`
  - Acciones globales: `#btn-open-chuleta`, `#btn-export-json`, `#input-import-json`, `#btn-start-guided`, `#btn-start-free`, `#btn-theme-toggle`
  - Modal de consulta rápida: `#chuleta-modal`, `#chuleta-tabs`, `#chuleta-body`

### 2.2. `rebt_data.js` (`window.REBT_DATA`)
Contiene las tablas normativas del REBT (RD 842/2002) y el generador de supuestos aleatorizados:
- **Encuadre y previsión de cargas:** `ITC_BT_04_LIMITS` (potencias máximas y `maxPlazas`), `ESCALONES_MONOFASICOS` (`25..63 A`), `ESCALONES_TRIFASICOS` (`16..63 A`).
- **Circuitos y canalizaciones:** `CIRCUITOS_BT25` (`C1..C12`), `C4_SPLIT_DEFS` (`C4.1`, `C4.2`, `C4.3`), `IADM_CU` (Guía-BT-19 Tabla 1), `FACTORES_AGRUPAMIENTO` (`1..9` circuitos, Tabla E), `TUBO_EMPOTRADO_TAB5`, `TUBO_SUPERFICIAL_TAB2`, `TUBO_ENTERRADO_TAB9`, `METODOS_BT20` y `CDT_LIMITS`.
- **Material didáctico:** `GLOSSARY` y `TOP_10_ERRORS`.
- **Generador anti-copia `generateScenario(templateId)`:** genera parámetros variables (superficie, longitudes de DI y de cada circuito, resistencia de tierra `RA`, medidas de aislamiento simuladas y escalón IGA) para `viv_basica`, `viv_elevada`, `local_oficina` y `garaje_nat`.

### 2.3. `unifilar.js` (`window.UNIFILAR_BUILDER`)
Motor único compartido entre el previsualizador SVG, la exportación raster PNG y la exportación CAD DXF:
- **Modelo geométrico único (`computeLayout(state)`):** calcula dimensiones del plano (`width = Math.max(960, totalCols * 176 + 134 + 64)`, `height = 640`), eje principal `cxMain`, cotas de embarrados/envolvente (`yDiffBus`, `yPiaBus`, `yPiaBot`, `yPeBus`, `cgmpBot`, `yCircInfo`, `yCircBox`), rango horizontal de cada diferencial y posición de columnas de circuitos. Mantener todo el posicionamiento en `computeLayout` garantiza que SVG y DXF coincidan exactamente.
- **Simbología IEC 60617:**
  - `drawPoleTicks` / `dxfPoleTicks`: marcas oblicuas de polos (`2P` o `4P`).
  - `drawBreakerIEC` / `dxfBreakerIEC`: fiel al símbolo `3. MCB with Qualifiers`: contacto fijo superior con aspa `×`, cuchilla móvil recta desde pivote inferior, y disparadores térmico (escalón) + magnético (flecha rellena) adosados directamente de forma perpendicular a la cuchilla (sin eje auxiliar ni arco).
  - `drawDiffIEC` / `dxfDiffIEC`: adaptación unifilar (`840.s_2`) con aspa `×` superior, cuchilla directa, toroide oval horizontal atravesado por la línea y bloque de disparo izquierdo con cruz `+`, trazo `I` y doble enlace discontinuo.
  - `drawSpdIEC` / `dxfSpdIEC`: descargador de sobretensiones (BT-23) en derivación bajo el IGA fiel a `sobretesiones.png`: bornes circulares `○`, cuchilla desconectadora oblicua con disparador térmico + magnético adosado, cuerpo vertical, salida a tierra `PE` y cartela `SPD (BT-23)`.
- **Exportación DXF (`renderDXF(state)` / `downloadDXF`):**
  - Versión **ASCII `AC1009` (AutoCAD R12)** con conversión de coordenadas `fy(y) = height - y` y saneado de caracteres (`toDxfAscii`, convirtiendo `Ø` a `%%c`).
  - Secciones emitidas en orden estándar: `HEADER` (`$ACADVER`, `$LTSCALE`, `$LIMMIN/$LIMMAX`, `$EXTMIN/$EXTMAX`), `TABLES` (`VPORT` `*ACTIVE` centrado, `LTYPE` `CONTINUOUS`, `DASHED` y `DASHED_SM`, `LAYER`, `STYLE` `STANDARD`), `BLOCKS` (sección vacía para compatibilidad estricta con AutoCAD), `ENTITIES` y `EOF`.
  - Capas diferenciadas por color ACI: `0` (`7`), `MARCO` (`7`), `LINEAS` (`150`), `PROTECCIONES` (`1`), `TIERRA_PE` (`92`) y `TEXTOS` (`7`), sin recuadros rojos alrededor de las etiquetas de protecciones.
- **Exportación PNG (`downloadPNG`):** serializa el SVG en un `<canvas>` escalado `2x` sobre fondo blanco `#ffffff` sin dependencias externas.

### 2.4. `app.js` (Estado, validación y recorrido en 7 fases)
- **Estado y persistencia:** el objeto `state` se guarda automáticamente en `localStorage` bajo la clave `mtd_clm_tpie_app_v1` (`saveState`, `loadSavedState`) y admite copia de seguridad portátil `.JSON` (`btn-export-json` / `input-import-json`). La preferencia visual de tema (claro por defecto u oscuro sutil opcional) se almacena de forma independiente en `mtd_clm_tpie_theme_v1` (`readSavedTheme`, `applyTheme`) sin interferir en el esquema `.json` ni en la vista impresa/unifilar.
- **Flujo progresivo:** cada fase (`renderPhase1`..`renderPhase7`) delega el resultado en `finalizeValidation(phase, errs, okMessages)`, que actualiza `state.validated[phase]`, desbloquea `state.maxUnlocked` y recalcula la puntuación (`computeScore`, hasta 700 pts con penalización de 10 pts por nivel de pista en `HINTS_BANK`, máx. 40 pts/fase).
- **Auditoría e informe:** `computeCrossAudit()` evalúa en tiempo real 6 bloques cruzados (`A..F`), y `buildDocxReportTexts()` genera los textos estructurados para copiar en `Plantilla_CIE_CLM_Taller.docx` y `Plantilla_MTD_CLM_Taller.docx`, con respaldo síncrono `fallbackCopyText()` mediante `<textarea>` + `document.execCommand("copy")` para entornos `file://` restrictivos.

---

## 3. Reglas e invariantes críticos de mantenimiento

Si modificas validaciones, fórmulas o pantallas, conserva siempre estos invariantes:

1. **Factor `1,8` en alumbrado de descarga (`isDescargaActive` / `isDescarga`):**
   - La potencia almacenada en `state.circuits[i].potenciaW` es siempre la **potencia nominal** (p. ej. `600 W` en `L1` o `216 W` en `G1`).
   - El factor `1,8` se aplica una sola vez al calcular `P_cálc`, `Ib`, `ΔU (%)`, etiquetas del unifilar e informe final cuando `descarga === true` (o `"true"` tras JSON heredados), nunca sobre circuitos convencionales como `C2`, `C4` o `C5`.
   - `syncDescargaFromReceptors()` propaga inmediatamente cambios de descarga desde la tabla de receptores (Fase 3) hacia Fase 5.
2. **División de `C4` en `C4.1 / C4.2 / C4.3` (`toggleC4Split`):**
   - Mantiene sincronizado `state.c4Split` y valida los subcircuitos con `DATA.C4_SPLIT_DEFS` (Nota 8 Tabla 1 BT-25: mínimo `2,5 mm²`, `PIA ≤ 16 A`, tubo `≥ Ø 20 mm`), además de contabilizarlos individualmente dentro del límite de 5 circuitos por diferencial en Fase 6.
3. **Calibres comerciales normalizados de diferenciales (`normalizeDiffInA`):**
   - Los selectores de Fase 6 admiten `[25, 40, 63, 80] A`. Cualquier inicialización, incremento de IGA en Fase 2 o restauración desde `localStorage`/`.JSON` debe normalizar `inA` al escalón comercial `>= IGA` (p. ej. `IGA 32 A → ID 40 A`, `IGA 50 A → ID 63 A`).
   - Al eliminar un diferencial intermedio (`data-del-diff`), los circuitos asignados a él pasan a `0`, los superiores decrementan en `1` y se renumeran los identificadores `ID1..IDn`.
4. **Sincronización bidireccional de `RA` (Fase 6 ↔ Fase 7 ↔ Unifilar):**
   - Los cambios en `#q-ra` (Fase 6) actualizan `state.ensayos.ra`, y los cambios o validación de `#en-ra` (Fase 7) actualizan `state.cuadro.ra`. En `unifilar.js`, `renderSVG` y `renderDXF` leen `(state.ensayos && state.ensayos.ra) || state.cuadro.ra || "?"`.
   - Al actualizar campos en Fase 7 (`change`), solo se refrescan `.audit-grid` y los bloques `#rep-*` (sin reconstruir los `<input>`) para no perder el foco al tabular.
5. **Bloqueo de Fase 7 ante incoherencias previas:**
   - La validación final de Fase 7 exige que las fases `1..6` estén validadas y que los apartados `A..E` de `computeCrossAudit()` estén en estado `"ok"`.
6. **Criterios de caída de tensión e intensidad (`calcCdtPct`):**
   - `getGamma(material, aislamiento)` usa conductividad a temperatura de servicio según Anexo 2 (`48`/`45,5` Cu y `30`/`28` Al).
   - Fase 5 acepta también contraste frente a `K = 56`/`35` con tolerancia `Math.max(0.15, round2(minRefCdt * 0.15))`, y acota `Ib` en `[ibTheo * 0.95 - 0.05 ; ibTheo * 1.25 + 0,05]`.
   - En Modo Libre (Fase 1), `garaje_natural` valida frente a `lim.maxPlazas` (`5` plazas), no frente a `maxKw`.

---

## 4. Cómo añadir un nuevo supuesto práctico o circuito

1. **Definir la plantilla en `rebt_data.js`:** añade un bloque en `generateScenario(templateId)` con `expected`, `circuitLengths` y `suggestedReceptors`.
2. **Añadir la carga inicial de circuitos en `app.js`:** incorpora el `templateId` en `buildInitialCircuitsForScenario(sc)` con potencias coherentes (`Ib ≤ PIA ≤ Iadm`) y, si necesita más de 5 circuitos, inicializa los diferenciales necesarios en `startGuidedScenario(tplId)`.
3. **Añadir selector y reglas específicas (si aplica):** agrega el botón `.scenario-btn[data-tpl="..."]` en `index.html` y, si requiere comprobaciones particulares propias en Fase 2 o Fase 3, añádelas en `renderPhase2` / `renderPhase3`.
4. **Regenerar y verificar:** tras editar cualquier archivo de `app_mtd_tpie/`, regenera la versión autocontenida en `dist/Asistente_MTD_CIE_CLM_Alumnos.html` y comprueba ambos archivos abiertos por `file://` (0 errores de consola, esquema SVG/PNG/DXF correcto, pie de licencia visible en pantalla e impresión y flujo completo de Fases 1 a 7).

---

## 5. Empaquetado, esquema de estado y flujo de versiones

### 5.1. Regeneración de `dist/Asistente_MTD_CIE_CLM_Alumnos.html`
- Cada modificación en `index.html`, `styles.css`, `rebt_data.js`, `unifilar.js` o `app.js` exige regenerar `dist/Asistente_MTD_CIE_CLM_Alumnos.html` incrustando el CSS en `<style>` y los JS en `<script>` en el orden estricto (`rebt_data.js`, `unifilar.js`, `app.js`) para evitar que el paquete autocontenido quede desfasado.
- Tras regenerar, verificar que no existen cadenas `</script` o `</style` residuales dentro del código inyectado y comprobar su apertura directa por `file://` sin errores de consola.

### 5.2. Estructura de `state`, versionado y compatibilidad retroactiva
- **Identificador de versión y esquema:** `APP_VERSION` (`v0.1.0-alpha.5`) y `STATE_SCHEMA_VERSION` (`2`) quedan visibles en cabecera (`#app-version-pill`), pie/impresión (`#footer-version`), informe final (`7.3` + `buildDocxReportTexts()`) y archivos `.json` exportados (`appVersion`, `createdWithVersion`, `importedFromVersion`, `schemaVersion`, `exportedAt`).
- **PWA con rutas relativas (`./`):** `manifest.webmanifest`, `sw.js` e `icons/` permiten instalar la app desde GitHub Pages (u otro servidor HTTPS en subruta) con `start_url: "./"` y `scope: "./"`. El Service Worker (`sw.js`) usa `CACHE_VERSION` sincronizada con `APP_VERSION`, estrategia *Network-First* para HTML/JS/CSS/manifiesto y notificación discreta `#pwa-update-banner` para aplicar nuevas versiones sin perder `localStorage`.
- **Invariante de persistencia (`localStorage`):** mantener siempre `STORAGE_KEY = "mtd_clm_tpie_app_v1"` para conservar el progreso guardado del alumnado al actualizar de una versión `alpha` a otra.
- **Migración al reanudar o importar `.json` (`migrateState()`):** tanto al pulsar *Continuar práctica guardada* como al importar un archivo `.json` (`#input-import-json`), `migrateState(raw)` fusiona los campos nuevos desde `createEmptyState()` conservando íntegramente todas las fases validadas, receptores, circuitos y valores heredados (sin bloquear archivos sin `appVersion` o de versiones previas), y aplica `ensureDifferentialIntegrity()` y `normalizeEnlaceDefaults()`.

### 5.3. Mapa rápido de las 7 fases y auditoría cruzada (`A..F`)
- **Fase 1:** Encuadre reglamentario (ITC-BT-04) y previsión de cargas (ITC-BT-10).
- **Fase 2:** Esquema general, acometida, CGP, LGA, centralización, DI e IGA.
- **Fase 3:** Receptores, factores de potencia/arranque y alumbrado de descarga (`×1,8`).
- **Fase 4:** Circuitos interiores (ITC-BT-25), división `C4.1/C4.2/C4.3` y protecciones PIA.
- **Fase 5:** Cálculo eléctrico de líneas (`Ib`, `Iz` con agrupamiento, `ΔU %`, sección y tubo).
- **Fase 6:** Cuadro general de mando y protección (CGMP), diferenciales (`≤ 5` circuitos/ID) y puesta a tierra (`RA`).
- **Fase 7:** Verificaciones y ensayos reglamentarios (ITC-BT-19), auditoría cruzada (`A..F`) y exportación de textos para CIE/MTD.
- `computeCrossAudit()` contrasta coherencia entre previsión de potencia (`A`), intensidad general e IGA (`B`), carga y caída de tensión de circuitos (`C`), distribución por diferenciales (`D`), puesta a tierra y aislamiento (`E`) y completitud de expediente (`F`).

### 5.4. Versionado semántico y publicación de *releases* (`gh`)
- Seguir versionado semántico (`vMAJOR.MINOR.PATCH` con sufijos `-alpha.N` o `-beta.N` durante el desarrollo y contraste).
- Cada cambio publicado debe incrementar `v0.1.0-alpha.x` de forma coherente en `app.js` (`APP_VERSION`), `sw.js` (`CACHE_VERSION`), `index.html` (`#app-version-pill` y `#footer-version`) y `README.md`, regenerar `dist/Asistente_MTD_CIE_CLM_Alumnos.html` y crear/actualizar el tag y *pre-release* en GitHub.
- Al cerrar un hito o revisión diferenciada, crear una etiqueta y *pre-release* nuevo en `main` con `gh release create <tag> dist/Asistente_MTD_CIE_CLM_Alumnos.html --prerelease --title "<título>" --notes "<notas>"`.
- Usar `gh release upload <tag> dist/Asistente_MTD_CIE_CLM_Alumnos.html --clobber` únicamente para sustituir el paquete adjunto dentro de una misma etiqueta en revisión sin crear un corte de versión nuevo.

### 5.5. Despliegue web en Cloudflare Workers y Firebase Hosting (`mtd-jccm`)
- **Principio de separación web vs. *offline*:** tanto Cloudflare Workers Static Assets (`wrangler.jsonc` + `.assetsignore`) como Firebase Hosting (`firebase.json` + `.firebaserc`) publican únicamente los cinco archivos de la aplicación web en la raíz (`index.html`, `styles.css`, `rebt_data.js`, `unifilar.js`, `app.js`), excluyendo expresamente `dist/Asistente_MTD_CIE_CLM_Alumnos.html`, la documentación (`.md`, `LICENSE`), los archivos de configuración y `.github/`.
- **Cloudflare Workers (`mtd-jccm`):** `wrangler.jsonc` declara `"name": "mtd-jccm"`, fecha de compatibilidad actual, observabilidad/trazas activadas y `assets.directory = "."` con `not_found_handling = "single-page-application"`. Al vincular el repositorio con *Workers Builds*, el Worker en el panel de Cloudflare debe llamarse exactamente `mtd-jccm` para coincidir con `wrangler.jsonc` al ejecutar `npx wrangler deploy`.
- **Firebase Hosting (`mtd-jccm`):** `.firebaserc` fija el proyecto por defecto `mtd-jccm` y `firebase.json` establece `public: "."`, reescritura SPA hacia `/index.html` y `Cache-Control: public, max-age=0, must-revalidate` en `html|js|css` para evitar desfases de caché en archivos sin *hash*. La automatización reside en `.github/workflows/firebase-hosting-merge.yml` (canal `live` en `main`) y `.github/workflows/firebase-hosting-pull-request.yml` (canales de vista previa en PR), requiriendo el secreto `FIREBASE_SERVICE_ACCOUNT_MTD_JCCM` en GitHub.

