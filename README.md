# Asistente Interactivo MTD y CIE · Castilla-La Mancha (REBT)

> **Aviso de versión preliminar (`v0.1.0-alpha.6`):** Este proyecto se encuentra en una fase temprana de desarrollo y **aún no ha sido contrastado exhaustivamente** en todos los supuestos y casos prácticos. Puede contener imprecisiones o ajustes pendientes; utilízalo como apoyo didáctico verificando siempre los cálculos y criterios frente a la normativa vigente (REBT, ITC-BT y guías técnicas) y las indicaciones del profesorado.

Recurso educativo abierto y aplicación web interactiva *offline* para guiar paso a paso la elaboración, verificación normativa y exportación de la **Memoria Técnica de Diseño (MTD)** y del **Certificado de Instalación Eléctrica (CIE)** en Castilla-La Mancha conforme al Reglamento Electrotécnico para Baja Tensión (**REBT, RD 842/2002**) y sus Instrucciones Técnicas Complementarias (**ITC-BT**).

Diseñado para el módulo profesional **Técnicas y Procesos en Instalaciones Eléctricas (TPIE)** del Ciclo Formativo de Grado Superior en **Sistemas Electrotécnicos y Automatizados** (IES Justo Millán, Hellín).

---

## Características principales

- **Recorrido guiado en 7 fases progresivas:**
  1. Encuadre reglamentario y tramitación (`ITC-BT-04` / `ITC-BT-05`).
  2. Datos administrativos del expediente CLM y previsión de cargas (`ITC-BT-10`).
  3. Relación nominal de receptores y prescripciones particulares (`ITC-BT-27` baños/duchas, `ITC-BT-28` emergencia y `ITC-BT-29` garajes ≤ 5 plazas).
  4. Instalaciones de enlace y Derivación Individual (`ITC-BT-12` a `16`, `ITC-BT-20` y `Anexo 2`).
  5. Cálculo térmico, caída de tensión y dimensionado de tubos en circuitos interiores (`ITC-BT-19`, `ITC-BT-21` y `ITC-BT-25`).
  6. Cuadro General de Mando y Protección (`ITC-BT-17`), coordinación diferencial y protección en esquema TT (`ITC-BT-24`).
  7. Registro de ensayos reales en taller (`UNE 20-460`), auditoría cruzada automática y exportación de bloques documentales.
- **Dos modalidades de trabajo:**
  - *Supuestos guiados anti-copia:* generación dinámica de casos únicos con código identificador y parámetros aleatorios.
  - *Caso libre de taller:* introducción abierta de datos para montajes reales sobre panel o maqueta.
- **Generación dinámica de Esquema Unifilar (IEC 60617):** trazado vectorial interactivo exportable en formatos **`.png`**, **`.svg`** y **`.dxf`** (compatible con AutoCAD y LibreCAD).
- **Funcionamiento 100 % local (*offline*):** sin dependencias externas ni envío de datos a servidores; permite guardar y restaurar el progreso en formato **`.json`**.

---

## Estructura del proyecto

- `index.html`: interfaz principal de la aplicación y recorrido por fases.
- `styles.css`: estilos visuales y maquetación adaptada a pantalla e impresión.
- `rebt_data.js`: tablas reglamentarias del REBT, Guías Técnicas, glosario y generador de supuestos.
- `unifilar.js`: motor gráfico vectorial (SVG) y exportador CAD (DXF AC1009 / PNG) bajo norma IEC 60617.
- `app.js`: lógica de validación normativa, cálculo de parámetros eléctricos, pistas escalonadas, auditoría final y registro de Service Worker.
- `manifest.webmanifest`, `sw.js` e `icons/`: configuración PWA con rutas relativas (`./`) para instalación desde GitHub Pages / HTTPS y actualización limpia entre versiones.
- `dist/Asistente_MTD_CIE_CLM_Alumnos.html`: versión autocontenida en un único archivo HTML (CSS, JS e icono SVG incrustados) lista para entregar al alumnado.
- `ARCHITECTURE.md`: guía técnica de arquitectura, invariantes de cálculo REBT y mantenimiento del proyecto.
- `wrangler.jsonc` y `.assetsignore`: configuración de despliegue de la versión multiarchivo en Cloudflare Workers (`mtd-jccm`), excluyendo `dist/` y la documentación.
- `firebase.json`, `.firebaserc` y `.github/workflows/`: configuración de despliegue en Firebase Hosting (`mtd-jccm`) y automatización mediante GitHub Actions.
- `.gitignore`: exclusión de cachés locales, logs de CLI y archivos temporales sin ignorar `dist/`.
- `LICENSE`: texto completo de la licencia abierta **CC BY-NC-SA 4.0**.

---

## Uso rápido

1. Descarga o clona este repositorio en tu equipo (o entrega directamente al alumnado el archivo único `dist/Asistente_MTD_CIE_CLM_Alumnos.html`).
2. Abre `index.html` (versión modular) o `dist/Asistente_MTD_CIE_CLM_Alumnos.html` (versión autocontenida) directamente con doble clic en cualquier navegador moderno (Chrome, Edge o Firefox), sin necesidad de servidor ni conexión a internet.
3. Completa las 7 fases, exporta el esquema unifilar y copia los bloques validados para trasladarlos a las plantillas documentales de la MTD y el CIE.

*(Nota: Este recurso tiene finalidad exclusivamente docente. En las prácticas deben emplearse siempre datos identificativos ficticios para titulares, NIF, CUPS y empresas instaladoras).*

---

## Despliegue web (`mtd-jccm`)

Los despliegues en la nube (GitHub Pages, Cloudflare Workers y Firebase Hosting) sirven exclusivamente la versión multiarchivo de la raíz (`index.html`, `styles.css`, `rebt_data.js`, `unifilar.js`, `app.js`, `manifest.webmanifest`, `sw.js` e `icons/`), manteniendo intacto y fuera de publicación el paquete autocontenido `dist/Asistente_MTD_CIE_CLM_Alumnos.html` para su uso *offline* por el alumnado:

- **Cloudflare Workers (`mtd-jccm`):** configurado mediante `wrangler.jsonc` y `.assetsignore` para publicar archivos estáticos desde la raíz mediante **Workers Builds** conectado a este repositorio en GitHub (`npx wrangler deploy`).
- **Firebase Hosting (`mtd-jccm`):** configurado mediante `firebase.json` y `.firebaserc`, y automatizado desde GitHub Actions en `.github/workflows/firebase-hosting-merge.yml` (canal `live` en `main`) y `.github/workflows/firebase-hosting-pull-request.yml` (vistas previas en PRs) usando el secreto `FIREBASE_SERVICE_ACCOUNT_MTD_JCCM`.

---

## Autoría y licencia

Publicado por **fffg17educa** bajo licencia **Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0)**.

- **Reconocimiento (BY):** debes citar adecuadamente la autoría (`fffg17educa`), enlazar a la licencia e indicar si se han realizado modificaciones.
- **No comercial (NC):** no se permite el uso de este material ni de sus derivados con fines comerciales.
- **Compartir igual (SA):** si remezclas, adaptas o construyes sobre este material, debes distribuir tu contribución bajo la misma licencia **CC BY-NC-SA 4.0**.

Consulta el texto legal completo en: [https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es)