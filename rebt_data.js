/* ============================================================================
 * Base de datos normativa REBT (RD 842/2002) y Guías Técnicas + Supuestos CLM
 * Práctica docente · 1.º CFGS SEA (TPIE) · IES Justo Millán (Hellín, CLM)
 * Sin datos reales de personas ni empresas.
 * fffg17educa · CC BY-NC-SA 4.0
 * ========================================================================== */

window.REBT_DATA = (function () {
  const ITC_BT_04_LIMITS = {
    vivienda_unifamiliar: { label: "Vivienda unifamiliar", maxKw: 50, requiresProjectNote: "P > 50 kW requiere Proyecto (ITC-BT-04 ap. 3.1 grupo F)." },
    edificio_viviendas: { label: "Edificio de viviendas", maxKw: 100, requiresProjectNote: "P > 100 kW por CGP requiere Proyecto (ITC-BT-04 ap. 3.1 grupo E)." },
    industria: { label: "Establecimiento industrial / taller", maxKw: 20, requiresProjectNote: "P > 20 kW requiere Proyecto (ITC-BT-04 ap. 3.1 grupo A)." },
    local_comercial: { label: "Local comercial u oficina (no LPC)", maxKw: 100, requiresProjectNote: "Si no es LPC y ≤ 100 kW/CGP admite MTD; si es húmedo/mojado ≤ 10 kW." },
    local_humedo: { label: "Local húmedo, polvoriento o mojado", maxKw: 10, requiresProjectNote: "P > 10 kW requiere Proyecto (ITC-BT-04 ap. 3.1 grupos B1/C1)." },
    garaje_natural: { label: "Garaje con ventilación natural", maxPlazas: 5, maxKw: 100, requiresProjectNote: "Más de 5 plazas (o ventilación forzada) requiere Proyecto (grupos G/H)." },
    garaje_forzado: { label: "Garaje con ventilación forzada", maxPlazas: 0, maxKw: 0, requiresProjectNote: "Requiere Proyecto cualquiera que sea su ocupación (grupo G)." },
    lpc: { label: "Local de Pública Concurrencia (LPC)", maxKw: 0, requiresProjectNote: "Requiere Proyecto sin límite de potencia (ITC-BT-04 ap. 3.1 grupo I)." },
    atex: { label: "Local con riesgo de incendio o explosión (ATEX)", maxKw: 0, requiresProjectNote: "Requiere Proyecto sin límite de potencia (grupo L)." },
    alumbrado_ext: { label: "Alumbrado exterior", maxKw: 5, requiresProjectNote: "P > 5 kW requiere Proyecto (grupo K) + RD 1890/2008." }
  };

  // Escalones monofásicos 230 V (Guía-BT-10 Tabla C / Guía-BT-25 Tabla A)
  const ESCALONES_MONOFASICOS = [
    { iga: 25, potenciaW: 5750, grado: "Básica" },
    { iga: 32, potenciaW: 7360, grado: "Básica" },
    { iga: 40, potenciaW: 9200, grado: "Elevada" },
    { iga: 50, potenciaW: 11500, grado: "Elevada" },
    { iga: 63, potenciaW: 14490, grado: "Elevada" }
  ];

  // Escalones trifásicos 400 V orientativos para locales/pequeña industria en MTD (cos phi = 1 -> √3 * 400 * In)
  const ESCALONES_TRIFASICOS = [
    { iga: 16, potenciaW: 11085 },
    { iga: 20, potenciaW: 13856 },
    { iga: 25, potenciaW: 17321 },
    { iga: 32, potenciaW: 22170 },
    { iga: 40, potenciaW: 27713 },
    { iga: 50, potenciaW: 34641 },
    { iga: 63, potenciaW: 43648 }
  ];

  // Tabla 1 Guía-BT-25: Circuitos interiores en viviendas
  const CIRCUITOS_BT25 = {
    C1: { nombre: "C1 · Iluminación", pToma: 200, fs: 0.75, fu: 0.5, pia: 10, maxPtos: 30, minSecc: 1.5, minTubo: 16, lMaxB: 27 },
    C2: { nombre: "C2 · Tomas uso general", pToma: 3450, fs: 0.2, fu: 0.25, pia: 16, maxPtos: 20, minSecc: 2.5, minTubo: 20, lMaxB: 28 },
    C3: { nombre: "C3 · Cocina y horno", pToma: 5400, fs: 0.5, fu: 0.75, pia: 25, maxPtos: 2, minSecc: 6, minTubo: 25, lMaxB: 43 },
    C4: { nombre: "C4 · Lavadora, lavavajillas y termo", pToma: 3450, fs: 0.66, fu: 0.75, pia: 20, maxPtos: 3, minSecc: 4, minTubo: 20, lMaxB: 36 },
    C5: { nombre: "C5 · Baño y auxiliares de cocina", pToma: 3450, fs: 0.4, fu: 0.5, pia: 16, maxPtos: 6, minSecc: 2.5, minTubo: 20, lMaxB: 28 },
    C6: { nombre: "C6 · Adicional C1 (Alumbrado)", pToma: 200, fs: 0.75, fu: 0.5, pia: 10, maxPtos: 30, minSecc: 1.5, minTubo: 16, lMaxB: 27 },
    C7: { nombre: "C7 · Adicional C2 (Uso general)", pToma: 3450, fs: 0.2, fu: 0.25, pia: 16, maxPtos: 20, minSecc: 2.5, minTubo: 20, lMaxB: 28 },
    C8: { nombre: "C8 · Calefacción eléctrica", pToma: 5750, fs: 1.0, fu: 1.0, pia: 25, maxPtos: 99, minSecc: 6, minTubo: 25, lMaxB: 43 },
    C9: { nombre: "C9 · Aire acondicionado", pToma: 5750, fs: 1.0, fu: 1.0, pia: 25, maxPtos: 99, minSecc: 6, minTubo: 25, lMaxB: 43 },
    C10: { nombre: "C10 · Secadora independiente", pToma: 3450, fs: 1.0, fu: 0.75, pia: 16, maxPtos: 1, minSecc: 2.5, minTubo: 20, lMaxB: 28 },
    C11: { nombre: "C11 · Automatización / domótica", pToma: 2300, fs: 1.0, fu: 1.0, pia: 10, maxPtos: 99, minSecc: 1.5, minTubo: 16, lMaxB: 27 },
    C12: { nombre: "C12 · Adicional C3/C4/C5", pToma: 3450, fs: 0.5, fu: 0.75, pia: 16, maxPtos: 6, minSecc: 2.5, minTubo: 20, lMaxB: 28 }
  };

  // Subcircuitos recomendados al dividir C4 según Nota 8 de la Tabla 1 (Guía-BT-25)
  const C4_SPLIT_DEFS = [
    { codigo: "C4.1", nombre: "C4.1 · Lavadora", minSecc: 2.5, pia: 16, minTubo: 20, defaultW: 1800 },
    { codigo: "C4.2", nombre: "C4.2 · Lavavajillas", minSecc: 2.5, pia: 16, minTubo: 20, defaultW: 1500 },
    { codigo: "C4.3", nombre: "C4.3 · Termo eléctrico", minSecc: 2.5, pia: 16, minTubo: 20, defaultW: 1200 }
  ];

  // Intensidades máximas admisibles orientativas Cu a 40 °C aire (UNE 20460-5-523 / Guía-BT-19 Tabla 1)
  // Métodos habituales: "B" (tubo empotrado/superficie) PVC 70 °C (2 cond. / 3 cond.) y XLPE 90 °C
  const IADM_CU = {
    "1.5": { pvc2: 17.5, pvc3: 15.5, xlpe2: 23, xlpe3: 20 },
    "2.5": { pvc2: 24,   pvc3: 21,   xlpe2: 31, xlpe3: 28 },
    "4":   { pvc2: 32,   pvc3: 28,   xlpe2: 42, xlpe3: 37 },
    "6":   { pvc2: 41,   pvc3: 36,   xlpe2: 54, xlpe3: 48 },
    "10":  { pvc2: 57,   pvc3: 50,   xlpe2: 75, xlpe3: 66 },
    "16":  { pvc2: 76,   pvc3: 68,   xlpe2: 100, xlpe3: 88 },
    "25":  { pvc2: 101,  pvc3: 89,   xlpe2: 133, xlpe3: 117 },
    "35":  { pvc2: 125,  pvc3: 110,  xlpe2: 164, xlpe3: 144 },
    "50":  { pvc2: 151,  pvc3: 134,  xlpe2: 198, xlpe3: 175 }
  };

  // Factores de agrupamiento (Guía-BT-19 Tabla E, empotrados/embutidos Ref. 1)
  const FACTORES_AGRUPAMIENTO = {
    1: 1.00,
    2: 0.80,
    3: 0.70,
    4: 0.70,
    6: 0.55,
    9: 0.50
  };

  // Diámetros mínimos exteriores de tubos (Guía-BT-21):
  // Empotradas Tabla 5 (1..5 cond.), Superficiales Tabla 2 (1..5 cond.), Enterradas Tabla 9 (<=6, 7..10 cond.)
  const TUBO_EMPOTRADO_TAB5 = {
    "1.5": { 1: 12, 2: 12, 3: 16, 4: 16, 5: 20 },
    "2.5": { 1: 12, 2: 16, 3: 20, 4: 20, 5: 20 },
    "4":   { 1: 12, 2: 16, 3: 20, 4: 20, 5: 25 },
    "6":   { 1: 12, 2: 16, 3: 25, 4: 25, 5: 25 },
    "10":  { 1: 16, 2: 25, 3: 25, 4: 32, 5: 32 },
    "16":  { 1: 20, 2: 25, 3: 32, 4: 32, 5: 40 },
    "25":  { 1: 25, 2: 32, 3: 40, 4: 40, 5: 50 },
    "35":  { 1: 25, 2: 40, 3: 40, 4: 50, 5: 50 },
    "50":  { 1: 32, 2: 40, 3: 50, 4: 50, 5: 63 }
  };

  const TUBO_SUPERFICIAL_TAB2 = {
    "1.5": { 1: 12, 2: 12, 3: 16, 4: 16, 5: 16 },
    "2.5": { 1: 12, 2: 12, 3: 16, 4: 16, 5: 20 },
    "4":   { 1: 12, 2: 16, 3: 20, 4: 20, 5: 20 },
    "6":   { 1: 12, 2: 16, 3: 20, 4: 20, 5: 25 },
    "10":  { 1: 16, 2: 20, 3: 25, 4: 32, 5: 32 },
    "16":  { 1: 16, 2: 25, 3: 32, 4: 32, 5: 32 },
    "25":  { 1: 20, 2: 32, 3: 32, 4: 40, 5: 40 },
    "35":  { 1: 25, 2: 32, 3: 40, 4: 40, 5: 50 },
    "50":  { 1: 32, 2: 40, 3: 50, 4: 50, 5: 63 }
  };

  const TUBO_ENTERRADO_TAB9 = {
    "1.5": { 3: 25, 4: 25, 5: 25, 6: 25 },
    "2.5": { 3: 32, 4: 32, 5: 32, 6: 32 },
    "4":   { 3: 40, 4: 40, 5: 40, 6: 40 },
    "6":   { 3: 50, 4: 50, 5: 50, 6: 50 },
    "10":  { 3: 63, 4: 63, 5: 63, 6: 63 },
    "16":  { 3: 63, 4: 63, 5: 63, 6: 63 },
    "25":  { 3: 90, 4: 90, 5: 90, 6: 90 },
    "35":  { 3: 90, 4: 90, 5: 90, 6: 90 },
    "50":  { 3: 110, 4: 110, 5: 110, 6: 110 }
  };

  const METODOS_BT20 = [
    { id: "tubo_empotrado", label: "Bajo tubo empotrado", minV: "450/750 V", tubeTable: "tab5" },
    { id: "tubo_superficie", label: "Bajo tubo en superficie", minV: "450/750 V", tubeTable: "tab2" },
    { id: "tubo_enterrado", label: "Bajo tubo enterrado", minV: "0,6/1 kV", tubeTable: "tab9" },
    { id: "canal_ip4x", label: "Canal protectora (IP4X)", minV: "450/750 V", tubeTable: "none" },
    { id: "sobre_pared", label: "Directamente sobre pared", minV: "0,6/1 kV", tubeTable: "none" },
    { id: "bandeja", label: "En bandeja o soporte", minV: "0,6/1 kV", tubeTable: "none" },
    { id: "hueco_obra", label: "Hueco de construcción", minV: "0,6/1 kV", tubeTable: "none" }
  ];

  // Cajas de Protección y Medida (ref. i-DE NI 42.72.00 / ITC-BT-13)
  const CPM_TYPES = {
    "CPM1-D2-M": { label: "CPM1-D2-M · 1 usuario monofásico (≤ 63 A · 1 BUC NH-00)", fases: "Monofásica", maxIn: 63, maxKw: 15 },
    "CPM2-D4-M": { label: "CPM2-D4-M · 1 usuario trifásico (≤ 63 A · 3 BUC NH-00)", fases: "Trifásica", maxIn: 63, maxKw: 43.6 },
    "CPM-2": { label: "CPM-2 · 2 usuarios mismo emplazamiento (≤ 63 A/usuario)", fases: "Ambas", maxIn: 63, maxKw: 43.6 }
  };

  // Cajas Generales de Protección (ref. i-DE NI 76.50.01 / MT 2.80.12 Tabla 2)
  const CGP_TYPES = {
    "CGP-7-100/BUC": { label: "CGP-7-100/BUC · 100 A (≤ 62 kW · fachada/nicho)", inA: 100, maxKw: 62, acometida: "Ambas" },
    "CGP-7-160/BUC": { label: "CGP-7-160/BUC · 160 A (≤ 99 kW · fachada/nicho)", inA: 160, maxKw: 99, acometida: "Ambas" },
    "CGP-7-250/BUC": { label: "CGP-7-250/BUC · 250 A (≤ 155 kW · fachada/nicho)", inA: 250, maxKw: 155, acometida: "Ambas" },
    "CGP-9-250/BUC": { label: "CGP-9-250/BUC · 250 A (≤ 155 kW · subt. interior)", inA: 250, maxKw: 155, acometida: "Subterránea" },
    "CGP-10-250/BUC": { label: "CGP-10-250/BUC · 250 A (≤ 155 kW · subt. nicho fachada)", inA: 250, maxKw: 155, acometida: "Subterránea" },
    "CGP-7-400/BUC": { label: "CGP-7-400/BUC · 400 A (≤ 249 kW · cliente único T.I.)", inA: 400, maxKw: 249, acometida: "Ambas" }
  };

  const FUSIBLES_CPM_GG = [25, 32, 40, 50, 63, 80, 100];
  const FUSIBLES_CGP_GG = [63, 80, 100, 125, 160, 200, 250, 315];

  // Tabla 1 de MT 2.80.12 (pág. 17): LGA Cu RZ1 enterrado bajo tubo (cos phi = 0,9)
  const LGA_MT28012_TAB1 = [
    { maxKw: 39, sFase: 16, sN: 10, sPe: 10, lConc: 14, lParc: 28, tubo: 75, cgpIn: 100, maxFus: 63 },
    { maxKw: 50, sFase: 25, sN: 16, sPe: 16, lConc: 17, lParc: 33, tubo: 110, cgpIn: 100, maxFus: 80 },
    { maxKw: 78, sFase: 50, sN: 25, sPe: 25, lConc: 20, lParc: 41, tubo: 125, cgpIn: 160, maxFus: 125 },
    { maxKw: 125, sFase: 95, sN: 50, sPe: 50, lConc: 22, lParc: 44, tubo: 140, cgpIn: 250, maxFus: 200 },
    { maxKw: 156, sFase: 150, sN: 95, sPe: 95, lConc: 27, lParc: 53, tubo: 180, cgpIn: 250, maxFus: 250 },
    { maxKw: 196, sFase: 240, sN: 150, sPe: 150, lConc: 29, lParc: 57, tubo: 225, cgpIn: 400, maxFus: 315 }
  ];

  // Límites de caída de tensión (Guía-BT-Anexo 2 Tabla 6)
  const CDT_LIMITS = {
    lga_concentrados: 0.5,
    lga_parciales: 1.0,
    di_unico: 1.5,
    di_concentrados: 1.0,
    di_parciales: 0.5,
    int_vivienda: 3.0,
    int_alumbrado: 3.0,
    int_fuerza: 5.0
  };

  const GLOSSARY = [
    { term: "MTD", desc: "Memoria Técnica de Diseño. Documento técnico simplificado admitido cuando la instalación no supera los límites de la ITC-BT-04." },
    { term: "CIE", desc: "Certificado de Instalación Eléctrica (antiguo boletín). Documento oficial que certifica la ejecución y las medidas UNE 20-460." },
    { term: "CGP / CPM", desc: "Caja General de Protección (varios usuarios) / Caja de Protección y Medida (un único usuario, integra fusibles y contador)." },
    { term: "LGA", desc: "Línea General de Alimentación. Enlaza la CGP con la centralización de contadores (no existe en suministros de un único usuario)." },
    { term: "DI", desc: "Derivación Individual. Parte de la centralización o CPM hasta los dispositivos generales de mando y protección del usuario." },
    { term: "IGA", desc: "Interruptor General Automático. Protección general omnipolar contra sobrecargas y cortocircuitos (PdC ≥ 4 500 A). Fija la Potencia Prevista." },
    { term: "ICP", desc: "Interruptor de Control de Potencia (hasta 63 A; hoy integrado habitualmente en contador telegestionado según RD 1110/2007)." },
    { term: "PIA", desc: "Pequeño Interruptor Automático de corte omnipolar que protege cada circuito interior frente a sobrecargas y cortocircuitos." },
    { term: "ID (DDR)", desc: "Interruptor Diferencial Residual. Protege frente a contactos indirectos y complementariamente directos (≤ 30 mA en viviendas; máx. 5 circuitos/ID)." },
    { term: "PE / CPN", desc: "Conductor de Protección (verde-amarillo). Une masas metálicas y tomas de tierra para garantizar RA·Ia ≤ U en esquema TT." },
    { term: "CUPS", desc: "Código Universal del Punto de Suministro (20–22 caracteres). Campo obligatorio en el Bloque 02 del CIE de Castilla-La Mancha." },
    { term: "LPC / ATEX", desc: "Local de Pública Concurrencia (ITC-BT-28) / Atmósferas Explosivas (ITC-BT-29). Exigen siempre Proyecto técnico, nunca MTD." }
  ];

  const TOP_10_ERRORS = [
    "Tramitar por MTD una instalación que exige Proyecto según ITC-BT-04 (p. ej. local de pública concurrencia o garaje con ventilación forzada).",
    "Dejar vacíos Material, Tensión de aislamiento o Método ITC-BT-20 (en el PDF oficial de CLM los desplegables vienen vacíos).",
    "Confundir Potencia Prevista (capacidad del IGA / previsión BT-10) con Potencia Instalada (suma de receptores en CIE y pág. 2 MTD).",
    "Falta de coherencia numérica entre el CIE, la portada de la MTD, las tablas de Enlace/Circuitos y el Esquema Unifilar.",
    "Colocar más de 5 circuitos bajo un mismo interruptor diferencial, o elegir In(ID) < In(IGA).",
    "Usar interruptores automáticos unipolares en lugar de corte omnipolar (fase + neutro), o IGA con poder de corte < 4 500 A.",
    "No verificar la condición de contacto indirecto RA·Ia ≤ U (olvidando U = 24 V en locales húmedos, mojados o exteriores).",
    "Olvidar los factores de corrección por agrupamiento cuando varios circuitos van paralelos ≥ 2 m, o el factor 1,8 en alumbrado de descarga.",
    "Elegir cable 450/750 V directamente sobre pared, en bandeja o enterrado (la ITC-BT-20 exige 0,6/1 kV con cubierta).",
    "Entregar un croquis sin ubicar cuadro, acometida, toma de tierra o sin delimitar Volúmenes 0-1-2-3 en baños (ITC-BT-27)."
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateScenario(templateId) {
    const idNum = randInt(1000, 9999);
    const localidades = ["Hellín", "Tobarra", "Albacete", "Villarrobledo", "Almansa", "La Roda"];
    const calles = ["C/ de la Tecnología (Práctica)", "Avda. de la Industria (Simulación)", "C/ Taller Eléctrico (Práctica)", "Pza. del Aprendizaje (Simulación)"];
    const localidad = pick(localidades);
    const calle = pick(calles);
    const raBase = randInt(12, 38);
    const rAislCond = randInt(85, 240);
    const rAislTierra = randInt(70, 210);

    if (templateId === "viv_basica") {
      const sup = randInt(72, 118);
      const lDI = randInt(12, 26);
      const lC1 = randInt(14, 22);
      const lC2 = randInt(15, 23);
      const lC3 = randInt(10, 17);
      const lC4 = randInt(12, 19);
      const lC5 = randInt(11, 18);
      const usar32A = sup > 100 && Math.random() > 0.5;
      return {
        templateId,
        code: `CLM-VB-${idNum}`,
        title: "Vivienda en bloque · Electrificación Básica",
        summary: `Piso de ${sup} m² útiles en edificio con contadores totalmente concentrados (sin aire acondicionado, calefacción eléctrica ni secadora). Incluye un baño con bañera y cocina equipada. Longitud de Derivación Individual (DI): ${lDI} m.`,
        hasBathroom: true,
        hasEmergency: false,
        isGarage: false,
        isDischarge: false,
        expected: {
          admiteMTD: true,
          tipoGrupo: "edificio_viviendas",
          ocaInicial: false,
          instalacionTipo: "N",
          uso: "Vivienda",
          tension: 230,
          fases: "Monofásica",
          superficie: sup,
          aforo: 4,
          grado: "Básica",
          potenciaPrevista: usar32A ? 7360 : 5750,
          iga: usar32A ? 32 : 25,
          esquemaEnlace: "concentrados",
          maxCdtDI: 1.0,
          maxCdtInt: 3.0,
          uLimiteTT: 24, // incluye baño -> más restrictivo 24 V o 50 V (aceptamos ambos si se justifica, aunque en vivienda general 50 V y baño 24 V)
          raSimulada: raBase,
          rAislCond,
          rAislTierra,
          localidad,
          calle,
          diLength: lDI,
          circuitLengths: { C1: lC1, C2: lC2, C3: lC3, C4: lC4, C5: lC5 }
        },
        suggestedReceptors: [
          { circuito: "C1", desc: "Puntos de luz LED vivienda", ud: 14, pUnit: 15, descarga: false, regl: "No" },
          { circuito: "C2", desc: "Tomas uso general + frigorífico + TV", ud: 14, pUnit: 180, descarga: false, regl: "No" },
          { circuito: "C3", desc: "Placa vitrocerámica y horno", ud: 1, pUnit: 4050, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Lavadora (toma dedicada)", ud: 1, pUnit: 1600, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Lavavajillas (toma dedicada)", ud: 1, pUnit: 1400, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Termo eléctrico (toma dedicada)", ud: 1, pUnit: 1200, descarga: false, regl: "No" },
          { circuito: "C5", desc: "Tomas baño y auxiliares de cocina", ud: 5, pUnit: 350, descarga: false, regl: "No" }
        ]
      };
    }

    if (templateId === "viv_elevada") {
      const sup = randInt(135, 185);
      const lDI = randInt(8, 20);
      const tieneClima = true;
      const tieneSecadora = true;
      return {
        templateId,
        code: `CLM-VE-${idNum}`,
        title: "Vivienda unifamiliar · Electrificación Elevada",
        summary: `Vivienda unifamiliar de ${sup} m² útiles con previsión de aire acondicionado (C9), secadora independiente (C10) y dos cuartos de baño con plato de ducha (ITC-BT-27). Suministro con CPM único en fachada (no hay LGA). Longitud de DI: ${lDI} m.`,
        hasBathroom: true,
        hasEmergency: false,
        isGarage: false,
        isDischarge: false,
        expected: {
          admiteMTD: true,
          tipoGrupo: "vivienda_unifamiliar",
          ocaInicial: false,
          instalacionTipo: "N",
          uso: "Vivienda",
          tension: 230,
          fases: "Monofásica",
          superficie: sup,
          aforo: 5,
          grado: "Elevada",
          potenciaPrevista: 9200,
          iga: 40,
          esquemaEnlace: "unico",
          maxCdtDI: 1.5,
          maxCdtInt: 3.0,
          uLimiteTT: 24,
          raSimulada: raBase,
          rAislCond,
          rAislTierra,
          localidad,
          calle,
          diLength: lDI,
          circuitLengths: {
            C1: randInt(15, 22), C2: randInt(16, 24), C3: randInt(12, 18),
            C4: randInt(14, 21), C5: randInt(12, 19), C9: randInt(14, 22), C10: randInt(13, 18)
          }
        },
        suggestedReceptors: [
          { circuito: "C1", desc: "Alumbrado interior y exterior vivienda", ud: 20, pUnit: 18, descarga: false, regl: "No" },
          { circuito: "C2", desc: "Tomas de corriente uso general", ud: 18, pUnit: 150, descarga: false, regl: "No" },
          { circuito: "C3", desc: "Encimera inducción y horno", ud: 1, pUnit: 4050, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Lavadora (toma dedicada)", ud: 1, pUnit: 1800, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Lavavajillas (toma dedicada)", ud: 1, pUnit: 1500, descarga: false, regl: "No" },
          { circuito: "C4", desc: "Termo eléctrico (toma dedicada)", ud: 1, pUnit: 1200, descarga: false, regl: "No" },
          { circuito: "C5", desc: "Tomas baños y auxiliares cocina", ud: 6, pUnit: 400, descarga: false, regl: "No" },
          { circuito: "C9", desc: "Equipo climatización bomba de calor", ud: 1, pUnit: 3200, descarga: false, regl: "Sí (RITE)" },
          { circuito: "C10", desc: "Secadora independiente", ud: 1, pUnit: 2200, descarga: false, regl: "No" }
        ]
      };
    }

    if (templateId === "local_oficina") {
      const sup = randInt(48, 86);
      const lDI = randInt(10, 24);
      const potMinBT10 = sup * 100; // 100 W/m2
      const igaMatch = ESCALONES_MONOFASICOS.find(e => e.potenciaW >= potMinBT10) || ESCALONES_MONOFASICOS[3];
      return {
        templateId,
        code: `CLM-OF-${idNum}`,
        title: "Pequeña oficina / despacho profesional (no LPC)",
        summary: `Oficina en planta baja de ${sup} m² útiles (ocupación prevista < 10 personas, sin atención masiva ni carácter de Pública Concurrencia). Alumbrado con luminarias de descarga/panel y tomas informáticas. Acometida con CPM en fachada (suministro único). Longitud de DI: ${lDI} m.`,
        hasBathroom: false,
        hasEmergency: true,
        isGarage: false,
        isDischarge: true,
        expected: {
          admiteMTD: true,
          tipoGrupo: "local_comercial",
          ocaInicial: false,
          instalacionTipo: "N",
          uso: "Oficina",
          tension: 230,
          fases: "Monofásica",
          superficie: sup,
          aforo: Math.max(4, Math.floor(sup / 10)),
          grado: "Oficina / Local",
          potenciaPrevista: igaMatch.potenciaW,
          iga: igaMatch.iga,
          esquemaEnlace: "unico",
          maxCdtDI: 1.5,
          maxCdtInt: 3.0, // alumbrado 3%, fuerza 5%
          uLimiteTT: 50,
          raSimulada: raBase,
          rAislCond,
          rAislTierra,
          localidad,
          calle,
          diLength: lDI,
          circuitLengths: {
            "L1": randInt(14, 24),
            "L2": randInt(16, 26),
            "L3": randInt(12, 22)
          }
        },
        suggestedReceptors: [
          { circuito: "L1", desc: "Alumbrado oficina (equipos con descarga / balasto)", ud: 10, pUnit: 60, descarga: true, regl: "No" },
          { circuito: "L2", desc: "Puestos informáticos y tomas uso general", ud: 10, pUnit: 250, descarga: false, regl: "No" },
          { circuito: "L3", desc: "Split climatización oficina", ud: 1, pUnit: 2600, descarga: false, regl: "Sí (RITE)" }
        ]
      };
    }

    // garaje_nat
    const plazas = randInt(3, 5);
    const sup = plazas * randInt(24, 30);
    const lDI = randInt(10, 22);
    return {
      templateId: "garaje_nat",
      code: `CLM-GJ-${idNum}`,
      title: `Garaje privado con ventilación natural (${plazas} plazas)`,
      summary: `Garaje de uso privado con ventilación natural de ${plazas} plazas y ${sup} m² construidos (≤ 5 plazas: admite MTD según ITC-BT-04 grupo H). Se requiere previsión mínima ITC-BT-10 (10 W/m² y mín. 3 450 W), cables adecuados a altura y toma de uso general + puerta motorizada. DI desde CPM: ${lDI} m.`,
      hasBathroom: false,
      hasEmergency: true,
      isGarage: true,
      isDischarge: true,
      expected: {
        admiteMTD: true,
        tipoGrupo: "garaje_natural",
        ocaInicial: false,
        instalacionTipo: "N",
        uso: "Garaje",
        tension: 230,
        fases: "Monofásica",
        superficie: sup,
        aforo: plazas,
        plazas,
        grado: "Garaje vent. natural",
        potenciaPrevista: 5750,
        iga: 25,
        esquemaEnlace: "unico",
        maxCdtDI: 1.5,
        maxCdtInt: 3.0,
        uLimiteTT: 24,
        raSimulada: raBase,
        rAislCond,
        rAislTierra,
        localidad,
        calle,
        diLength: lDI,
        circuitLengths: {
          "G1": randInt(14, 24),
          "G2": randInt(16, 25),
          "G3": randInt(10, 18)
        }
      },
      suggestedReceptors: [
        { circuito: "G1", desc: "Alumbrado garaje + emergencia autónoma", ud: 6, pUnit: 36, descarga: true, regl: "No" },
        { circuito: "G2", desc: "Tomas de corriente servicio 16 A 2p+T (IP adecuada)", ud: 4, pUnit: 500, descarga: false, regl: "No" },
        { circuito: "G3", desc: "Motor puerta automática de garaje", ud: 1, pUnit: 900, descarga: false, regl: "Sí (Máquinas)" }
      ]
    };
  }

  return {
    ITC_BT_04_LIMITS,
    ESCALONES_MONOFASICOS,
    ESCALONES_TRIFASICOS,
    CIRCUITOS_BT25,
    C4_SPLIT_DEFS,
    IADM_CU,
    FACTORES_AGRUPAMIENTO,
    TUBO_EMPOTRADO_TAB5,
    TUBO_SUPERFICIAL_TAB2,
    TUBO_ENTERRADO_TAB9,
    METODOS_BT20,
    CPM_TYPES,
    CGP_TYPES,
    FUSIBLES_CPM_GG,
    FUSIBLES_CGP_GG,
    LGA_MT28012_TAB1,
    CDT_LIMITS,
    GLOSSARY,
    TOP_10_ERRORS,
    generateScenario
  };
})();
