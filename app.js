/* ============================================================================
 * Asistente Interactivo MTD y CIE Castilla-La Mancha (7 Fases Progresivas)
 * Práctica docente · 1.º CFGS SEA (TPIE) · IES Justo Millán (Hellín, CLM)
 * ffgeduca · CC BY-NC-SA 4.0
 * ========================================================================== */

(function () {
  "use strict";

  const APP_VERSION = "v0.1.0-alpha.8";
  const STATE_SCHEMA_VERSION = 2;
  const STORAGE_KEY = "mtd_clm_tpie_app_v1";
  const THEME_STORAGE_KEY = "mtd_clm_tpie_theme_v1";
  const DATA = window.REBT_DATA;
  const UNIFILAR = window.UNIFILAR_BUILDER;

  const VALID_LGA_SECTIONS = [10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
  const VALID_TUBE_DIAMETERS = [12, 16, 20, 25, 32, 40, 50, 63, 75, 90, 110, 125, 160];
  const MODULO_TIPOS = [
    "CPM Monofásico",
    "CPM Trifásico",
    "Centralización total de contadores",
    "Centralizaciones parciales de contadores"
  ];
  const MODULO_SITUACIONES = [
    "En Fachada",
    "Cuarto / Armario de contadores (planta baja)",
    "Armarios de contadores por planta"
  ];
  const REGL_PROPIO_OPTIONS = ["No", "Sí (RITE)", "Sí (Máquinas)", "Sí (Otro reglamento)"];

  const PHASE_NAMES = [
    "1. Encuadre (BT-04)",
    "2. Datos y Cargas (BT-10)",
    "3. Receptores y Croquis",
    "4. Enlace y DI (BT-20)",
    "5. Circuitos y Tubos",
    "6. Cuadro, TT y Unifilar",
    "7. Ensayos y Exportación"
  ];

  let selectedTemplate = "viv_basica";
  let state = createEmptyState();

  function createEmptyState() {
    return {
      appVersion: APP_VERSION,
      createdWithVersion: APP_VERSION,
      importedFromVersion: null,
      schemaVersion: STATE_SCHEMA_VERSION,
      mode: null, // "guided" | "free"
      scenario: null,
      currentPhase: 1,
      maxUnlocked: 1,
      validated: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false },
      hintsUsed: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      activeHintLevel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      validationAttempts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      failedAttempts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      validatedAt: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null },
      studentMeta: { alumno: "", grupo: "1.º SEA" },
      exportsLog: { unifilarPng: false, unifilarDxf: false, jsonExported: false },
      feedback: {},
      lastSaved: null,
      phase1: {
        tramitacion: "",
        tipoGrupo: "",
        ocaInicial: "",
        q1: "",
        q2: ""
      },
      admin: {
        titular: "",
        nif: "",
        direccion: "",
        cp: "02400",
        localidad: "Hellín",
        provincia: "Albacete",
        refCatastral: "",
        utmX: "",
        utmY: "",
        cups: "",
        distribuidora: "Distribuidora Eléctrica (Práctica)",
        empresaInst: "Empresa Instaladora Práctica TPIE",
        regEmpresa: "02-BT-0000",
        instalador: "Alumno/a Práctica Taller",
        nifInstalador: "00000000X",
        instalacionTipo: "N",
        uso: "",
        tension: 230,
        fases: "Monofásica",
        superficie: "",
        aforo: "",
        grado: "",
        potenciaPrevista: "",
        iga: "",
        rd1890: "NO",
        plazas: ""
      },
      receptors: [],
      particular: {
        hasBathroom: false,
        bathVol0IP: "",
        bathVol1IP: "",
        bathVol2IP: "",
        bathVol3IP: "",
        bathEquipot: false,
        bathNoMecanismos: false,
        hasEmergency: false,
        emergLux: "",
        emergAutonomia: "",
        emergCableAS: false,
        isGarage: false,
        garageVentOk: false
      },
      enlace: {
        acometidaPunto: "RBT",
        acometidaTipo: "Subterránea",
        acometidaSeccion: "16",
        acometidaMaterial: "Cu",
        cgpTipo: "",
        cgpInBase: "63",
        cgpInCartucho: "40",
        tieneLGA: "NO",
        lgaSeccion: "16",
        lgaMaterial: "Cu",
        lgaAislamiento: "0,6/1 kV",
        lgaLongitud: "0",
        lgaCdt: "0",
        esquemaEnlace: "unico",
        diPotenciaKw: "",
        diTension: "230",
        diIntensidad: "",
        diSeccion: "",
        diMaterial: "",
        diAislamiento: "",
        diMetodo: "",
        diLongitud: "",
        diCdt: "",
        diTubo: "",
        fusibleA: "",
        moduloTipo: "CPM Monofásico",
        moduloSituacion: "En Fachada"
      },
      circuits: [],
      c4Split: false,
      cuadro: {
        alturaM: "1.70",
        ipEnvolvente: "30",
        ikEnvolvente: "07",
        icpIntegrado: true,
        pdcKa: "6",
        spd: false,
        electrodosNum: "2",
        electrodosTipo: "Picas",
        lineaEnlacePe: "16",
        lineaPrincipalPe: "16",
        uLimiteTT: "24",
        ra: "",
        diferenciales: [
          { id: "ID1", inA: "40", sensMa: "30", tipo: "A" }
        ]
      },
      ensayos: {
        fecha: new Date().toISOString().slice(0, 10),
        continuidadPE: "SI",
        rAislCond: "",
        rAislTierra: "",
        ra: "",
        tiempoIdn: "",
        tiempo5Idn: "",
        botonTest: "SI"
      }
    };
  }

  // -------------------- UTILIDADES DE CÁLCULO Y FORMATO --------------------
  function num(v, def = 0) {
    if (v === null || v === undefined || v === "") return def;
    const n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : def;
  }

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  function normalizeDiffInA(igaVal) {
    const target = num(igaVal, 25);
    const match = [25, 40, 63, 80].find(a => a >= target);
    return String(match || 80);
  }

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function calcTotalPotenciaInstalada() {
    return state.receptors.reduce((acc, r) => {
      const p = num(r.ud, 0) * num(r.pUnit, 0);
      return acc + p;
    }, 0);
  }

  function getMinSeccionPE(sFase) {
    const s = num(sFase, 0);
    if (s <= 16) return s;
    if (s <= 35) return 16;
    return s / 2;
  }

  function countEffectiveCircuitsForDiff(diffIdx) {
    const assigned = (state.circuits || []).filter(c => Number(c.diffIdx || 0) === diffIdx);
    let effective = 0;
    let hasC4Split = false;
    assigned.forEach(c => {
      if (/^C4\.[123]$/i.test(String(c.codigo || "").trim())) {
        if (!hasC4Split) {
          effective += 1;
          hasC4Split = true;
        }
      } else {
        effective += 1;
      }
    });
    return { effective, physical: assigned.length, hasC4Split };
  }

  function getMinTierraSeccion() {
    const diSec = num(state.enlace && state.enlace.diSeccion, 0);
    return Math.max(16, diSec > 0 ? getMinSeccionPE(diSec) : 0);
  }

  function getMaxCgpFuseForLga(lgaSecMm2) {
    const s = num(lgaSecMm2, 0);
    if (s < 10) return 0;
    if (s < 25) return 63;
    if (s < 35) return 80;
    if (s < 50) return 100;
    if (s < 70) return 125;
    if (s < 95) return 160;
    if (s < 150) return 200;
    if (s < 240) return 250;
    return 315;
  }

  function getDefaultModuloForEnlace(esquema, fases) {
    if (esquema === "unico") {
      return {
        moduloTipo: fases === "Trifásica" ? "CPM Trifásico" : "CPM Monofásico",
        moduloSituacion: "En Fachada"
      };
    }
    if (esquema === "parciales") {
      return {
        moduloTipo: "Centralizaciones parciales de contadores",
        moduloSituacion: "Armarios de contadores por planta"
      };
    }
    return {
      moduloTipo: "Centralización total de contadores",
      moduloSituacion: "Cuarto / Armario de contadores (planta baja)"
    };
  }

  function normalizeEnlaceDefaults() {
    if (!state.enlace) return;
    const isUnico = state.enlace.esquemaEnlace === "unico";
    const is3F = state.admin && state.admin.fases === "Trifásica";
    if (!isUnico && state.enlace.moduloTipo === "CPM Monofásico" && state.enlace.moduloSituacion === "En Fachada") {
      if (state.validated && state.validated[4]) {
        const defMod = getDefaultModuloForEnlace(state.enlace.esquemaEnlace, state.admin && state.admin.fases);
        state.enlace.moduloTipo = defMod.moduloTipo;
        state.enlace.moduloSituacion = defMod.moduloSituacion;
      } else {
        state.enlace.moduloTipo = "";
        state.enlace.moduloSituacion = "";
      }
    }
    const cur = String(state.enlace.cgpTipo || "").trim();
    if (!cur) return;
    const curUp = cur.toUpperCase();

    if (isUnico) {
      if (DATA.CPM_TYPES && DATA.CPM_TYPES[cur]) return;
      if (curUp === "CPM-1" || curUp === "CPM1") {
        state.enlace.cgpTipo = is3F ? "CPM2-D4-M" : "CPM1-D2-M";
      } else if (curUp === "CPM2") {
        state.enlace.cgpTipo = "CPM2-D4-M";
      }
      // Valores heredados desconocidos se conservan intactos para no perder datos del alumno
      return;
    }

    if (DATA.CGP_TYPES && DATA.CGP_TYPES[cur]) return;
    const legacyCgpMap = {
      "CGP-7": "CGP-7-100/BUC",
      "CGP-7-100": "CGP-7-100/BUC",
      "CGP-7-160": "CGP-7-160/BUC",
      "CGP-7-250": "CGP-7-250/BUC",
      "CGP-7-400": "CGP-7-400/BUC",
      "CGP-9": "CGP-9-250/BUC",
      "CGP-9-250": "CGP-9-250/BUC",
      "CGP-10": "CGP-10-250/BUC",
      "CGP-10-250": "CGP-10-250/BUC"
    };
    if (legacyCgpMap[curUp]) {
      state.enlace.cgpTipo = legacyCgpMap[curUp];
    }
    // Valores heredados desconocidos se conservan intactos para no perder datos del alumno
  }

  function migrateState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== "object") return base;

    const sourceVer = String(raw.appVersion || raw.version || "v0.1.0-alpha (previa)").trim();
    const inferredMode = raw.mode || (raw.scenario && raw.scenario.templateId === "free" ? "free" : (raw.scenario ? "guided" : null));

    const merged = Object.assign({}, base, raw, {
      mode: inferredMode,
      appVersion: APP_VERSION,
      createdWithVersion: raw.createdWithVersion || sourceVer,
      importedFromVersion: raw.importedFromVersion || (sourceVer !== APP_VERSION ? sourceVer : null),
      schemaVersion: STATE_SCHEMA_VERSION,
      validated: Object.assign({}, base.validated, raw.validated || {}),
      hintsUsed: Object.assign({}, base.hintsUsed, raw.hintsUsed || {}),
      activeHintLevel: Object.assign({}, base.activeHintLevel, raw.activeHintLevel || {}),
      validationAttempts: Object.assign({}, base.validationAttempts, raw.validationAttempts || {}),
      failedAttempts: Object.assign({}, base.failedAttempts, raw.failedAttempts || {}),
      validatedAt: Object.assign({}, base.validatedAt, raw.validatedAt || {}),
      studentMeta: Object.assign({}, base.studentMeta, raw.studentMeta || {}),
      exportsLog: Object.assign({}, base.exportsLog, raw.exportsLog || {}),
      feedback: Object.assign({}, base.feedback, raw.feedback || {}),
      phase1: Object.assign({}, base.phase1, raw.phase1 || {}),
      admin: Object.assign({}, base.admin, raw.admin || {}),
      particular: Object.assign({}, base.particular, raw.particular || {}),
      enlace: Object.assign({}, base.enlace, raw.enlace || {}),
      cuadro: Object.assign({}, base.cuadro, raw.cuadro || {}),
      ensayos: Object.assign({}, base.ensayos, raw.ensayos || {})
    });

    merged.receptors = Array.isArray(raw.receptors)
      ? raw.receptors.map(r => Object.assign({}, r))
      : base.receptors;
    merged.circuits = Array.isArray(raw.circuits)
      ? raw.circuits.map(c => Object.assign({}, c, { descarga: isDescargaActive(c) }))
      : base.circuits;
    merged.cuadro.diferenciales = (raw.cuadro && Array.isArray(raw.cuadro.diferenciales) && raw.cuadro.diferenciales.length > 0)
      ? raw.cuadro.diferenciales.map(d => Object.assign({}, d))
      : base.cuadro.diferenciales;

    return merged;
  }

  function invalidatePhase(phase) {
    const hadState = Boolean(state.validated[phase] || state.feedback[phase]);
    if (hadState) {
      state.validated[phase] = false;
      delete state.feedback[phase];
    }
    if (phase < 7 && (state.validated[7] || state.feedback[7])) {
      state.validated[7] = false;
      delete state.feedback[7];
    }
    return hadState;
  }

  function invalidateDownstreamPhases(fromPhase) {
    let anyChanged = false;
    for (let p = fromPhase + 1; p <= 7; p++) {
      if (state.validated[p] || state.feedback[p]) {
        state.validated[p] = false;
        delete state.feedback[p];
        anyChanged = true;
      }
    }
    return anyChanged;
  }

  function getIadm(seccion, material, aislamiento, fases) {
    const row = DATA.IADM_CU[String(seccion)];
    if (!row) return 0;
    const isXlpe = String(aislamiento || "").includes("0,6/1");
    const is3F = fases === "Trifásica";
    let base = isXlpe ? (is3F ? row.xlpe3 : row.xlpe2) : (is3F ? row.pvc3 : row.pvc2);
    if (material === "Al") base = base * 0.78;
    return round2(base);
  }

  function getMinTube(seccion, nCond, metodoId) {
    const s = String(seccion);
    const met = DATA.METODOS_BT20.find(m => m.id === metodoId);
    if (!met || met.tubeTable === "none") return 0;
    const n = Math.min(Math.max(1, num(nCond, 3)), 6);
    if (met.tubeTable === "tab5") {
      const row = DATA.TUBO_EMPOTRADO_TAB5[s];
      return row ? (row[Math.min(n, 5)] || 0) : 0;
    }
    if (met.tubeTable === "tab2") {
      const row = DATA.TUBO_SUPERFICIAL_TAB2[s];
      return row ? (row[Math.min(n, 5)] || 0) : 0;
    }
    if (met.tubeTable === "tab9") {
      const row = DATA.TUBO_ENTERRADO_TAB9[s];
      return row ? (row[Math.max(3, Math.min(n, 6))] || 0) : 0;
    }
    return 0;
  }

  function isDescargaActive(obj) {
    return Boolean(obj && (obj.descarga === true || obj.descarga === "true"));
  }

  function getGamma(material, aislamiento) {
    const isXlpe = String(aislamiento || "").includes("0,6/1");
    return material === "Al" ? (isXlpe ? 28 : 30) : (isXlpe ? 45.5 : 48);
  }

  function calcCdtPct(potW, lenM, seccionMm2, tensionV, material, aislamiento, fases, gammaOverride) {
    const S = num(seccionMm2, 0);
    const V = num(tensionV, 230);
    const L = num(lenM, 0);
    const P = num(potW, 0);
    if (S <= 0 || V <= 0) return 999;
    // Conductividad según temperatura de aislamiento (Anexo 2: 70°C Cu=48 / Al=30; 90°C Cu=45.5 / Al=28)
    const gamma = gammaOverride || getGamma(material, aislamiento);
    const factor = fases === "Trifásica" ? 1 : 2;
    const dV = (factor * P * L) / (gamma * S * V);
    return round2((dV / V) * 100);
  }

  // -------------------- PERSISTENCIA Y PUNTUACIÓN --------------------
  function saveState() {
    try {
      state.appVersion = APP_VERSION;
      state.schemaVersion = STATE_SCHEMA_VERSION;
      state.lastSaved = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const badge = document.getElementById("save-badge");
      if (badge) badge.textContent = `Guardado local: ${state.lastSaved}`;
    } catch (e) {
      // ignore quota errors
    }
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function computeScore() {
    let total = 0;
    for (let p = 1; p <= 7; p++) {
      if (state.validated[p]) {
        const penalty = Math.min(40, (state.hintsUsed[p] || 0) * 10);
        total += 100 - penalty;
      }
    }
    return total;
  }

  function updateHeaderUI() {
    const sp = document.getElementById("score-pill");
    if (sp) sp.textContent = `Puntuación: ${computeScore()} / 700 pts`;
    const btnHome = document.getElementById("btn-home");
    if (btnHome) btnHome.style.display = state.mode ? "inline-flex" : "none";
  }

  // -------------------- INICIALIZACIÓN DE SUPUESTOS --------------------
  function startGuidedScenario(tplId) {
    const sc = DATA.generateScenario(tplId);
    state = createEmptyState();
    state.mode = "guided";
    state.scenario = sc;

    // Pre-rellenar únicamente los datos de partida del enunciado (los valores técnicos a calcular quedan vacíos para el alumno)
    state.admin.titular = "Titular Práctica Taller (Ficticio)";
    state.admin.nif = "00000000T";
    state.admin.direccion = sc.expected.calle;
    state.admin.localidad = sc.expected.localidad;
    state.admin.provincia = "Albacete";
    state.admin.refCatastral = `020000000000${sc.code.slice(-4)}AB`;
    state.admin.utmX = "614250";
    state.admin.utmY = "4262180";
    state.admin.cups = `ES002100000000${sc.code.slice(-4)}AA`;
    state.admin.instalacionTipo = sc.expected.instalacionTipo;
    state.admin.uso = "";
    state.admin.tension = "";
    state.admin.superficie = sc.expected.superficie;

    state.receptors = sc.suggestedReceptors.map(r => Object.assign({}, r));
    state.particular.hasBathroom = sc.hasBathroom;
    state.particular.hasEmergency = sc.hasEmergency;
    state.particular.isGarage = sc.isGarage;

    state.enlace.esquemaEnlace = sc.expected.esquemaEnlace;
    state.enlace.tieneLGA = sc.expected.esquemaEnlace === "unico" ? "NO" : "SI";
    state.enlace.diLongitud = String(sc.expected.diLength);
    state.enlace.diTension = String(sc.expected.tension);
    state.enlace.moduloTipo = "";
    state.enlace.moduloSituacion = "";

    // Pre-cargar filas base de circuitos con las longitudes aleatorias del supuesto
    state.c4Split = false;
    state.circuits = buildInitialCircuitsForScenario(sc);
    if (tplId === "viv_elevada") {
      state.cuadro.diferenciales = [
        { id: "ID1", inA: normalizeDiffInA(sc.expected.iga), sensMa: "30", tipo: "A" },
        { id: "ID2", inA: normalizeDiffInA(sc.expected.iga), sensMa: "30", tipo: "A" }
      ];
    } else {
      state.cuadro.diferenciales = [
        { id: "ID1", inA: normalizeDiffInA(sc.expected.iga), sensMa: "30", tipo: "A" }
      ];
    }
    state.cuadro.ra = String(sc.expected.raSimulada);
    state.ensayos.ra = String(sc.expected.raSimulada);
    state.ensayos.rAislCond = "";
    state.ensayos.rAislTierra = "";

    saveState();
    enterWorkspace();
  }

  function ensureDifferentialIntegrity() {
    if (!state.cuadro || !Array.isArray(state.cuadro.diferenciales) || state.cuadro.diferenciales.length === 0) {
      state.cuadro = state.cuadro || {};
      state.cuadro.diferenciales = [{ id: "ID1", inA: normalizeDiffInA(state.admin.iga || 40), sensMa: "30", tipo: "A" }];
    }
    const validCalibers = [25, 40, 63, 80];
    state.cuadro.diferenciales.forEach((d, idx) => {
      if (!d.id) d.id = `ID${idx + 1}`;
      if (!validCalibers.includes(num(d.inA, 0))) {
        d.inA = normalizeDiffInA(d.inA || state.admin.iga || 40);
      }
    });
    const maxNeededIdx = state.circuits.reduce((mx, c) => Math.max(mx, Number(c.diffIdx || 0)), 0);
    while (state.cuadro.diferenciales.length <= maxNeededIdx) {
      const nextN = state.cuadro.diferenciales.length + 1;
      state.cuadro.diferenciales.push({
        id: `ID${nextN}`,
        inA: normalizeDiffInA(state.admin.iga || 40),
        sensMa: "30",
        tipo: "A"
      });
    }
  }

  function buildInitialCircuitsForScenario(sc) {
    const lens = sc.expected.circuitLengths || {};
    if (sc.templateId === "viv_basica") {
      const potMap = { C1: 1050, C2: 2415, C3: 4050, C4: 4200, C5: 3450 };
      return ["C1", "C2", "C3", "C4", "C5"].map((code) => {
        const ref = DATA.CIRCUITOS_BT25[code];
        return {
          codigo: code, nombre: ref.nombre, potenciaW: potMap[code],
          tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1",
          seccion: "", seccionN: "", seccionPE: "", material: "Cu",
          aislamiento: "450/750 V", metodo: "tubo_empotrado",
          longitud: String(lens[code] || 15), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: false
        };
      });
    }
    if (sc.templateId === "viv_elevada") {
      // C5 limitado a 3 450 W (Ib = 15,00 A <= PIA 16 A) para coherencia estricta con Tabla 1 BT-25
      const potMap = { C1: 1500, C2: 3105, C3: 4050, C4: 4500, C5: 3450, C9: 3200, C10: 2200 };
      return ["C1", "C2", "C3", "C4", "C5", "C9", "C10"].map((code, i) => {
        const ref = DATA.CIRCUITOS_BT25[code];
        return {
          codigo: code, nombre: ref.nombre, potenciaW: potMap[code],
          tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1",
          seccion: "", seccionN: "", seccionPE: "", material: "Cu",
          aislamiento: "450/750 V", metodo: "tubo_empotrado",
          longitud: String(lens[code] || 16), cdtPct: "", pia: "", tubo: "", diffIdx: i >= 5 ? 1 : 0, descarga: false
        };
      });
    }
    if (sc.templateId === "local_oficina") {
      return [
        { codigo: "L1", nombre: "L1 · Alumbrado oficina", potenciaW: 600, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "450/750 V", metodo: "tubo_empotrado", longitud: String(lens.L1 || 18), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: true },
        { codigo: "L2", nombre: "L2 · Puestos informáticos y tomas", potenciaW: 2500, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "450/750 V", metodo: "tubo_empotrado", longitud: String(lens.L2 || 20), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: false },
        { codigo: "L3", nombre: "L3 · Climatización oficina", potenciaW: 2600, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "450/750 V", metodo: "tubo_superficie", longitud: String(lens.L3 || 16), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: false }
      ];
    }
    // garaje_nat
    return [
      { codigo: "G1", nombre: "G1 · Alumbrado garaje + emergencia", potenciaW: 216, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "0,6/1 kV", metodo: "tubo_superficie", longitud: String(lens.G1 || 18), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: true },
      { codigo: "G2", nombre: "G2 · Tomas de corriente servicio", potenciaW: 2000, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "0,6/1 kV", metodo: "tubo_superficie", longitud: String(lens.G2 || 20), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: false },
      { codigo: "G3", nombre: "G3 · Motor puerta automática", potenciaW: 900, tension: 230, fases: "Monofásica", intensidad: "", fAgrup: "1", seccion: "", seccionN: "", seccionPE: "", material: "Cu", aislamiento: "0,6/1 kV", metodo: "tubo_superficie", longitud: String(lens.G3 || 14), cdtPct: "", pia: "", tubo: "", diffIdx: 0, descarga: false }
    ];
  }

  function startFreeCase() {
    state = createEmptyState();
    state.mode = "free";
    state.scenario = {
      templateId: "free",
      code: "TALLER-LIBRE",
      title: "Caso libre / Mi práctica de taller",
      summary: "Introduce los datos reales de tu montaje o maqueta de taller. Usa nombres y NIF ficticios en el titular/empresa."
    };
    state.admin.titular = "Titular Práctica Taller (Ficticio)";
    state.admin.nif = "00000000T";
    state.admin.direccion = "Taller Eléctrico · Panel de Prácticas";
    state.admin.refCatastral = "0200000000000001AB";
    state.admin.cups = "ES0021000000000001AA";
    state.admin.uso = "Vivienda";
    state.admin.superficie = "60";
    state.admin.aforo = "2";
    state.admin.grado = "Básica";
    state.admin.potenciaPrevista = "5750";
    state.admin.iga = "25";

    state.receptors = [
      { circuito: "C1", desc: "Alumbrado panel taller", ud: 2, pUnit: 40, descarga: false, regl: "No" },
      { circuito: "C2", desc: "Tomas de corriente uso general", ud: 2, pUnit: 1500, descarga: false, regl: "No" }
    ];
    state.circuits = [
      { codigo: "C1", nombre: "C1 · Iluminación", potenciaW: 80, tension: 230, fases: "Monofásica", intensidad: "0.35", fAgrup: "1", seccion: "1.5", seccionN: "1.5", seccionPE: "1.5", material: "Cu", aislamiento: "450/750 V", metodo: "tubo_superficie", longitud: "6", cdtPct: "0.04", pia: "10", tubo: "16", diffIdx: 0, descarga: false },
      { codigo: "C2", nombre: "C2 · Tomas uso general", potenciaW: 3000, tension: 230, fases: "Monofásica", intensidad: "13.04", fAgrup: "1", seccion: "2.5", seccionN: "2.5", seccionPE: "2.5", material: "Cu", aislamiento: "450/750 V", metodo: "tubo_superficie", longitud: "6", cdtPct: "0.65", pia: "16", tubo: "20", diffIdx: 0, descarga: false }
    ];
    saveState();
    enterWorkspace();
  }

  function enterWorkspace() {
    document.getElementById("mode-screen").style.display = "none";
    document.getElementById("workspace-screen").style.display = "block";
    renderAll();
  }

  function showModeScreen() {
    state.mode = null;
    document.getElementById("mode-screen").style.display = "block";
    document.getElementById("workspace-screen").style.display = "none";
    renderResumeButton();
    updateHeaderUI();
  }

  function renderResumeButton() {
    const cont = document.getElementById("resume-container");
    const saved = loadSavedState();
    if (saved && saved.mode) {
      const savedVer = saved.appVersion || saved.version || "v0.1.0-alpha (previa)";
      cont.innerHTML = `<button type="button" class="btn btn-sm btn-primary" id="btn-resume-saved">Continuar práctica guardada (${esc(saved.scenario ? saved.scenario.code : "Taller")} · Fase ${saved.currentPhase} · ${esc(savedVer)})</button>`;
      const contEl = document.getElementById("btn-resume-saved");
      contEl.addEventListener("click", function () {
        state = migrateState(saved);
        ensureDifferentialIntegrity();
        normalizeEnlaceDefaults();
        saveState();
        enterWorkspace();
      });
    } else {
      cont.replaceChildren();
    }
  }

  // -------------------- RENDER STEPPER Y BANNER --------------------
  function renderStepper() {
    const doneCount = Object.values(state.validated).filter(Boolean).length;
    const pct = Math.round((doneCount / 7) * 100);
    document.getElementById("progress-bar-fill").style.width = `${pct}%`;

    const el = document.getElementById("stepper");
    el.innerHTML = PHASE_NAMES.map((name, idx) => {
      const p = idx + 1;
      const isDone = !!state.validated[p];
      const isActive = state.currentPhase === p;
      const isLocked = p > state.maxUnlocked;
      const cls = ["step-item", isActive ? "active" : "", isDone ? "done" : "", isLocked ? "locked" : ""].join(" ");
      return `<button type="button" class="${cls}" data-phase="${p}" ${isActive ? 'aria-current="step"' : ""} ${isLocked ? "disabled" : ""}>
        <span class="num">${isDone ? "✓" : p}</span>
        <span class="lbl">${esc(name)}</span>
      </button>`;
    }).join("");

    el.querySelectorAll(".step-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.phase);
        if (target <= state.maxUnlocked) {
          state.currentPhase = target;
          saveState();
          renderAll();
        }
      });
    });
  }

  function renderScenarioBanner() {
    const b = document.getElementById("scenario-banner");
    const sc = state.scenario || {};
    const sm = state.studentMeta || (state.studentMeta = { alumno: "", grupo: "1.º SEA" });
    b.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <span class="code-chip">${esc(sc.code || "TALLER")}</span>
          <strong>${esc(sc.title || "Práctica de taller")}</strong>
        </div>
        ${state.mode === "guided" ? `<button type="button" class="btn btn-sm" id="btn-reroll">Nuevo supuesto similar</button>` : ""}
      </div>
      <div style="margin-top:4px;color:var(--text-secondary);">${esc(sc.summary || "")}</div>
      <div class="student-delivery-bar no-print">
        <div class="student-delivery-fields">
          <label for="student-name-input">Alumno/a (solo para nombrar el .JSON de entrega):
            <input type="text" id="student-name-input" value="${esc(sm.alumno)}" placeholder="Tu Nombre y Apellidos" style="min-width:190px;">
          </label>
          <label for="student-group-input">Grupo:
            <input type="text" id="student-group-input" value="${esc(sm.grupo || "1.º SEA")}" placeholder="1.º SEA" style="width:95px;">
          </label>
        </div>
        <span class="student-delivery-note">No modifica el titular ficticio del CIE/MTD</span>
      </div>
    `;
    const reroll = document.getElementById("btn-reroll");
    if (reroll) {
      reroll.addEventListener("click", () => {
        if (confirm("Se generará un nuevo supuesto con valores distintos y se reiniciará el progreso actual. ¿Continuar?")) {
          startGuidedScenario(sc.templateId);
        }
      });
    }
    const nameInp = document.getElementById("student-name-input");
    const groupInp = document.getElementById("student-group-input");
    if (nameInp) {
      nameInp.addEventListener("input", () => {
        state.studentMeta.alumno = nameInp.value;
        saveState();
      });
    }
    if (groupInp) {
      groupInp.addEventListener("input", () => {
        state.studentMeta.grupo = groupInp.value;
        saveState();
      });
    }
  }

  // -------------------- SISTEMA DE PISTAS ESCALONADAS (3 NIVELES) --------------------
  const HINTS_BANK = {
    1: [
      "Nivel 1 (Norma/Tabla): Consulta el Apartado 3.1 de la ITC-BT-04 (límites de potencia/plazas entre Proyecto y MTD) y el Apartado 4.1 de la ITC-BT-05 (Inspección Inicial por OCA).",
      "Nivel 2 (Relación): Vivienda unifamiliar ≤ 50 kW, edificio viviendas ≤ 100 kW/CGP, industria ≤ 20 kW, local húmedo/mojado ≤ 10 kW, garaje vent. natural ≤ 5 plazas. Ninguno de esos casos exige OCA inicial (solo LPC, ATEX, industrias > 100 kW, mojados > 25 kW, alumbrado > 5 kW o piscinas > 10 kW).",
      "Nivel 3 (Ejemplo resuelto): Una tienda seca de 70 m² (no LPC) con 8 kW previstos está por debajo de 100 kW y no pertenece a los grupos I, L o M → Se tramita por MTD y NO requiere inspección inicial por OCA."
    ],
    2: [
      "Nivel 1 (Norma/Tabla): Abre la Chuleta REBT → pestaña «BT-10 y Límites ΔU» (Tabla C de escalones monofásicos y mínimos en W/m²).",
      "Nivel 2 (Fórmula/Relación): Vivienda Básica = 5 750 W (25 A) o 7 360 W (32 A). Vivienda Elevada (si >160 m², A/A, calefacción o secadora) ≥ 9 200 W (40 A). Local/Oficina: mín. 100 W/m² y ≥ 3 450 W. Garaje natural: mín. 10 W/m² y ≥ 3 450 W. La Potencia Prevista la fija el IGA; la Instalada es la suma de receptores.",
      "Nivel 3 (Ejemplo resuelto): Una oficina de 52 m² requiere mínimo 52 × 100 = 5 200 W. El escalón monofásico inmediatamente superior en Tabla C es 5 750 W (IGA 25 A) o 7 360 W (IGA 32 A). Aforo orientativo: ~5 personas."
    ],
    3: [
      "Nivel 1 (Norma/Tabla): Consulta la pág. 2 de Plantilla_MTD_CLM_Taller.docx y, si hay baño o garaje, la Guía-BT-27 (Tabla 1 de volúmenes e IP) o Guía-BT-28/29.",
      "Nivel 2 (Relación): Potencia total instalada = Σ(Ud × P_unitaria). En baños (ITC-BT-27): Vol. 0 = IPX7, Vol. 1 = IPX4 (IPX5 hidromasaje), Vol. 2 = IPX4, Vol. 3 = IPX1, prohibidas tomas/interruptores en Vol. 0–2 y obligatoria conexión equipotencial suplementaria.",
      "Nivel 3 (Ejemplo resuelto): Si un baño tiene bañera y ducha, sus masas metálicas y tuberías de agua/calefacción se unen al conductor PE mediante conexión equipotencial suplementaria, y la toma del secador se coloca fuera de Vol. 0, 1 y 2 (≥ 0,60 m del borde)."
    ],
    4: [
      "Nivel 1 (Norma/Tabla): Consulta Guía-BT-20 (tensiones asignadas), Guía-BT-Anexo 2 Tabla 6 (límites ΔU en LGA/DI) e i-DE MT 2.80.12 (CPM NI 42.72.00 / CGP NI 76.50.01 y fusibles gG).",
      "Nivel 2 (Fórmulas y Fusibles): I = P / (V·cos φ) (monof.) o P / (√3·V·cos φ) (trif.). ΔU(%) = [2·P·L / (γ·S·V)]·(100/V). En suministro único (CPM) el fusible gG debe cumplir Ib/IGA ≤ In ≤ Iadm(DI) (rec. ≤ 0,91·Iz); en CGP con LGA el mínimo es 63 A según Tabla 1 MT 2.80.12.",
      "Nivel 3 (Ejemplo resuelto): DI monofásica de 5 750 W (25 A), L = 22 m, contadores concentrados (ΔU ≤ 1 %): S = 10 mm² Cu (Iadm = 50 A, ΔU = 0,99 %, tubo Ø 32 mm), CGP-7-100/BUC con fusible gG de 63 A y LGA ≥ 16 mm² Cu."
    ],
    5: [
      "Nivel 1 (Norma/Tabla): Abre la Chuleta REBT → pestañas «BT-25 Viviendas» (Tablas 1 y B) y «BT-21 Tubos y BT-19» (Tablas 2, 5, 9 y Tabla E).",
      "Nivel 2 (Relación): Verifica siempre 4 condiciones por circuito: (1) Ib ≤ Iadm · f_agrup; (2) calibre PIA ≤ Iadm_corr (y Ib ≤ PIA); (3) ΔU ≤ 3 % (vivienda/alumbrado) o 5 % (fuerza); (4) Ø tubo ≥ Tabla 5 (empotr.) o Tabla 2 (superf.) y sección PE = sección fase (si S ≤ 16 mm²). En descarga aplica factor 1,8. Si divides C4 en C4.1/C4.2/C4.3 (Nota 8), cada uno lleva 2,5 mm², tubo Ø 20 mm y PIA 16 A.",
      "Nivel 3 (Ejemplo resuelto): Circuito C3 (4 050 W, 230 V, L = 15 m, empotrado): Ib = 4050/230 = 17,61 A ≤ 36 A (6 mm² PVC); PIA = 25 A; ΔU = (2·4050·15)/(48·6·230)·(100/230) = 0,80 % ≤ 3 %; tubo Ø 25 mm (3 cond. de 6 mm²)."
    ],
    6: [
      "Nivel 1 (Norma/Tabla): Consulta Guía-BT-17 (alturas y envolventes CGMP, PdC IGA), ITC-BT-18/BT-19 Tabla 2 + i-DE MT 2.80.12 ap. 2.7 (tierras ≥ 16 mm² Cu y RA rec. ≤ 37 Ω) y Guía-BT-24 (RA·Ia ≤ U).",
      "Nivel 2 (Relación): Altura cuadro: 1,4–2 m en viviendas (≥ 1 m locales); IP30/IK07; PdC ≥ 4,5 kA; In(ID) ≥ In(IGA); IΔn ≤ 30 mA y máx. 5 circuitos/ID (Nota 8 BT-25: C4.1+C4.2+C4.3 bajo un mismo ID cuentan como 1 circuito). Línea enlace/principal tierra ≥ 16 mm² Cu (y ≥ PE DI). En TT: RA·IΔn ≤ 50 V (secos) o ≤ 24 V (baños/garajes/húmedos).",
      "Nivel 3 (Ejemplo resuelto): Con C1..C5 (con C4 desdoblado en C4.1/C4.2/C4.3) + C9 y C10 (9 PIAs, 7 circuitos equivalentes) e IGA 40 A: bastan 2 ID de ≥ 40 A y 30 mA (p. ej. 5 circ. equiv. en ID1 y 2 en ID2). Línea enlace/principal 16 mm² Cu; con RA = 28 Ω: 28 × 0,03 = 0,84 V ≤ 24 V."
    ],
    7: [
      "Nivel 1 (Norma/Tabla): Consulta Guía-BT-19 ap. 2.9 (aislamiento), Guía-BT-24 ap. 4.1.2 (tiempos de disparo diferencial) y la Checklist de Revisión Técnica.",
      "Nivel 2 (Criterios): Ensayo a 500 Vcc: R_aislamiento entre conductores ≥ 0,5 MΩ y con tierra ≥ 0,5 MΩ; disparo diferencial ≤ 300 ms a 1·IΔn y ≤ 40 ms a 5·IΔn; RA · IΔn ≤ U. Toda la MTD y el CIE deben tener exactamente los mismos valores.",
      "Nivel 3 (Ejemplo resuelto): Si el megóhmetro da 125 MΩ entre fases-neutro y 98 MΩ respecto a tierra, el telurómetro da RA = 24 Ω y el diferencial de 30 mA dispara en 22 ms a IΔn y 11 ms a 5·IΔn → Todos los ensayos cumplen UNE 20-460 y pasan al Bloque 04 del CIE."
    ]
  };

  function getMaxUnlockedHintLevel(phase) {
    const failed = (state.failedAttempts && state.failedAttempts[phase]) || 0;
    const used = (state.hintsUsed && state.hintsUsed[phase]) || 0;
    if (used >= 3 || failed >= 2) return 3;
    if (used >= 2 || failed >= 1) return 2;
    return 1;
  }

  function renderHintSection(phase) {
    const lvl = state.activeHintLevel[phase] || 0;
    const used = state.hintsUsed[phase] || 0;
    const maxAllowed = getMaxUnlockedHintLevel(phase);
    const failed = (state.failedAttempts && state.failedAttempts[phase]) || 0;
    const bank = HINTS_BANK[phase] || [];
    let body = "";
    if (lvl > 0) {
      body = `<div class="hint-panel">
        <div class="hint-tabs">
          ${[1, 2, 3].map(n => `<button type="button" class="btn btn-sm ${lvl === n ? "btn-hint" : ""}" data-hint-show="${n}" ${n > used ? "disabled" : ""}>Pista nivel ${n}</button>`).join("")}
        </div>
        <div>${esc(bank[lvl - 1] || "")}</div>
      </div>`;
    }
    const nextLvl = used < 3 ? used + 1 : 3;
    const lockedMsg = used >= 1 && nextLvl > maxAllowed
      ? `Intenta validar la fase antes de desbloquear el Nivel ${nextLvl} (${nextLvl === 2 ? "1 intento" : "2 intentos"}: llevas ${failed}).`
      : "";
    return `
      <div style="margin-top:10px;">
        <button type="button" class="btn btn-hint btn-sm" id="btn-ask-hint">
          ${used < 3 ? `Pedir Pista (Nivel ${nextLvl} de 3)` : "Ver Pistas (3/3)"}
        </button>
        <span style="font-size:0.75rem;color:var(--muted);margin-left:8px;">Pistas usadas en esta fase: ${used}/3</span>
        ${lockedMsg ? `<span id="hint-lock-msg" style="font-size:0.75rem;color:var(--warn-text);margin-left:8px;">${esc(lockedMsg)}</span>` : `<span id="hint-lock-msg" style="font-size:0.75rem;color:var(--warn-text);margin-left:8px;"></span>`}
        ${body}
      </div>
    `;
  }

  function bindHintEvents(phase) {
    const btn = document.getElementById("btn-ask-hint");
    if (btn) {
      btn.addEventListener("click", () => {
        const used = state.hintsUsed[phase] || 0;
        const maxAllowed = getMaxUnlockedHintLevel(phase);
        const next = used < 3 ? used + 1 : 3;
        if (used < 3 && next > maxAllowed) {
          const msgEl = document.getElementById("hint-lock-msg");
          if (msgEl) {
            msgEl.textContent = `Primero intenta validar la Fase ${phase} (${next === 2 ? "1 intento fallido" : "2 intentos fallidos"} para desbloquear el Nivel ${next}).`;
          }
          return;
        }
        state.activeHintLevel[phase] = next;
        if (next > used) {
          state.hintsUsed[phase] = next;
        }
        saveState();
        updateHeaderUI();
        renderPhase();
      });
    }
    document.querySelectorAll("[data-hint-show]").forEach(b => {
      b.addEventListener("click", () => {
        const n = Number(b.dataset.hintShow);
        if (n <= (state.hintsUsed[phase] || 0)) {
          state.activeHintLevel[phase] = n;
          renderPhase();
        }
      });
    });
  }

  function renderFeedbackBox(phase) {
    const fb = state.feedback[phase];
    if (!fb) return "";
    const cls = fb.status === "ok" ? "alert-ok" : fb.status === "warn" ? "alert-warn" : "alert-err";
    const title = fb.status === "ok" ? "✓ Fase validada correctamente" : fb.status === "warn" ? "⚠ Revisa las advertencias antes de continuar" : "✕ Errores reglamentarios detectados";
    const roleAttr = fb.status === "err" ? "alert" : "status";
    return `<div class="alert ${cls}" id="phase-feedback-${phase}" role="${roleAttr}" aria-live="polite">
      <strong>${title}</strong>
      <ul>${fb.messages.map(m => `<li>${esc(m)}</li>`).join("")}</ul>
    </div>`;
  }

  function renderPhaseFooter(phase) {
    const canNext = !!state.validated[phase] && phase < 7;
    return `
      <div class="phase-footer">
        <div>
          ${phase > 1 ? `<button type="button" class="btn" id="btn-prev-phase">← Fase anterior</button>` : ""}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btn-validate-phase">
            ${phase === 7 ? "Ejecutar auditoría final y validar" : "Validar Fase " + phase}
          </button>
          ${phase < 7 ? `<button type="button" class="btn btn-success" id="btn-next-phase" ${canNext ? "" : "disabled"}>Siguiente fase →</button>` : ""}
        </div>
      </div>
    `;
  }

  // -------------------- RENDER DE CADA FASE --------------------
  function renderAll() {
    updateHeaderUI();
    renderStepper();
    renderScenarioBanner();
    renderPhase();
  }

  function renderPhase() {
    const cont = document.getElementById("phase-content");
    const p = state.currentPhase;
    if (p === 1) renderPhase1(cont);
    else if (p === 2) renderPhase2(cont);
    else if (p === 3) renderPhase3(cont);
    else if (p === 4) renderPhase4(cont);
    else if (p === 5) renderPhase5(cont);
    else if (p === 6) renderPhase6(cont);
    else if (p === 7) renderPhase7(cont);
  }

  // --- FASE 1 ---
  function renderPhase1(cont) {
    const p1 = state.phase1;
    const isFree = state.mode === "free";
    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 1 · Encuadre reglamentario (ITC-BT-04 / ITC-BT-05)</span>
          <span style="font-size:0.78rem;color:var(--muted);">Equivale al Bloque 05 del CIE</span>
        </div>
        <p style="font-size:0.87rem;color:var(--text-secondary);">
          Antes de empezar a calcular, comprueba si la instalación puede tramitarse mediante <strong>Memoria Técnica de Diseño (MTD)</strong>
          o si exige <strong>Proyecto Técnico</strong> e <strong>Inspección Inicial por OCA</strong>.
        </p>

        <div class="form-grid">
          <div class="field">
            <label for="p1-grupo">Grupo de instalación (ITC-BT-04 ap. 3.1):</label>
            <select id="p1-grupo">
              <option value="">-- Seleccionar grupo --</option>
              ${Object.entries(DATA.ITC_BT_04_LIMITS).map(([k, v]) => `<option value="${k}" ${p1.tipoGrupo === k ? "selected" : ""}>${esc(v.label)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="p1-tram">Documentación técnica exigida:</label>
            <select id="p1-tram">
              <option value="">-- Seleccionar --</option>
              <option value="MTD" ${p1.tramitacion === "MTD" ? "selected" : ""}>Memoria Técnica de Diseño (MTD)</option>
              <option value="PROYECTO" ${p1.tramitacion === "PROYECTO" ? "selected" : ""}>Proyecto Técnico + Dirección de Obra</option>
            </select>
          </div>
          <div class="field">
            <label for="p1-oca">¿Requiere Inspección Inicial por OCA (ITC-BT-05)?</label>
            <select id="p1-oca">
              <option value="">-- Seleccionar --</option>
              <option value="no" ${p1.ocaInicial === "no" ? "selected" : ""}>No requiere OCA inicial</option>
              <option value="si" ${p1.ocaInicial === "si" ? "selected" : ""}>Sí requiere OCA inicial</option>
            </select>
          </div>
          ${isFree ? `
          <div class="field">
            <label for="p1-free-kw">Potencia estimada (kW) / Nº plazas (si garaje):</label>
            <input type="number" inputmode="decimal" step="0.1" id="p1-free-kw" value="${esc(state.admin.potenciaPrevista ? num(state.admin.potenciaPrevista)/1000 : 5.75)}" placeholder="Ej. 5.75">
          </div>` : ""}
        </div>

        <div class="card" style="background:var(--surface-sub);padding:12px 14px;margin-top:8px;">
          <strong style="color:var(--navy);font-size:0.86rem;">Mini-verificación de límites ITC-BT-04 / ITC-BT-05</strong>
          <div class="form-grid" style="margin-top:8px;">
            <div class="field">
              <label for="p1-q1">1) ¿Hasta qué potencia máxima admite MTD una vivienda unifamiliar?</label>
              <select id="p1-q1">
                <option value="">-- Responder --</option>
                <option value="20" ${p1.q1 === "20" ? "selected" : ""}>Hasta 20 kW</option>
                <option value="50" ${p1.q1 === "50" ? "selected" : ""}>Hasta 50 kW (P ≤ 50 kW)</option>
                <option value="100" ${p1.q1 === "100" ? "selected" : ""}>Hasta 100 kW</option>
              </select>
            </div>
            <div class="field">
              <label for="p1-q2">2) ¿Puede tramitarse con MTD un Local de Pública Concurrencia (p. ej. un bar) de 4 kW?</label>
              <select id="p1-q2">
                <option value="">-- Responder --</option>
                <option value="si" ${p1.q2 === "si" ? "selected" : ""}>Sí, porque es menor de 10 kW</option>
                <option value="no" ${p1.q2 === "no" ? "selected" : ""}>No, los LPC requieren siempre Proyecto y OCA sin límite de potencia</option>
              </select>
            </div>
          </div>
        </div>

        ${renderHintSection(1)}
        ${renderFeedbackBox(1)}
        ${renderPhaseFooter(1)}
      </div>
    `;

    bindHintEvents(1);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      p1.tipoGrupo = document.getElementById("p1-grupo").value;
      p1.tramitacion = document.getElementById("p1-tram").value;
      p1.ocaInicial = document.getElementById("p1-oca").value;
      p1.q1 = document.getElementById("p1-q1").value;
      p1.q2 = document.getElementById("p1-q2").value;

      const errs = [];
      if (!p1.tipoGrupo || !p1.tramitacion || !p1.ocaInicial) {
        errs.push("Completa el grupo de instalación, el tipo de tramitación y si exige OCA inicial.");
      }
      if (!isFree && state.scenario) {
        const exp = state.scenario.expected;
        if (p1.tipoGrupo && p1.tipoGrupo !== exp.tipoGrupo) {
          errs.push(`El grupo seleccionado no corresponde al supuesto actual (${DATA.ITC_BT_04_LIMITS[exp.tipoGrupo].label}).`);
        }
        if (p1.tramitacion && p1.tramitacion !== "MTD") {
          errs.push("Este supuesto no supera los límites del apartado 3.1 de la ITC-BT-04, por lo que se tramita con MTD.");
        }
        if (p1.ocaInicial && p1.ocaInicial !== "no") {
          errs.push("Según la ITC-BT-05 (ap. 4.1), este tipo de instalación no precisa inspección inicial por OCA.");
        }
      } else if (isFree && p1.tipoGrupo) {
        const lim = DATA.ITC_BT_04_LIMITS[p1.tipoGrupo];
        const freeVal = num(document.getElementById("p1-free-kw")?.value, 0);
        const exceeds = p1.tipoGrupo === "garaje_natural"
          ? (freeVal > lim.maxPlazas)
          : (lim.maxKw === 0 || freeVal > lim.maxKw);
        if (p1.tramitacion === "MTD" && lim && exceeds) {
          errs.push(`Incompatibilidad ITC-BT-04: ${lim.requiresProjectNote}`);
        }
      }
      if (p1.q1 !== "50") errs.push("Pregunta 1 incorrecta: según ITC-BT-04 ap. 3.1 (grupo F), las viviendas unifamiliares requieren Proyecto cuando P > 50 kW (MTD si P ≤ 50 kW).");
      if (p1.q2 !== "no") errs.push("Pregunta 2 incorrecta: los Locales de Pública Concurrencia (grupo I) exigen siempre Proyecto técnico e inspección inicial por OCA, sin límite de potencia.");

      finalizeValidation(1, errs, [
        "Encuadre reglamentario verificado conforme a ITC-BT-04 e ITC-BT-05: instalación admisible mediante MTD de Castilla-La Mancha."
      ]);
    });
    bindFooterNav(1);
  }

  // --- FASE 2 ---
  function renderPhase2(cont) {
    const a = state.admin;
    const isViv = state.mode === "guided" && (state.scenario.templateId === "viv_basica" || state.scenario.templateId === "viv_elevada");
    const isLoc = state.mode === "guided" && state.scenario.templateId === "local_oficina";
    const isGar = state.mode === "guided" && state.scenario.templateId === "garaje_nat";

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 2 · Datos del expediente CLM y Previsión de Cargas (ITC-BT-10)</span>
          <span style="font-size:0.78rem;color:var(--muted);">Bloques 01–03 CIE y Portada MTD (pág. 1)</span>
        </div>

        <div class="alert alert-info">
          <strong>Recuerda la diferencia clave en Castilla-La Mancha:</strong> la <strong>Potencia Prevista</strong> (portada MTD) es la capacidad máxima fijada por el calibre del <strong>IGA</strong> según ITC-BT-10; la <strong>Potencia Instalada</strong> (Bloque 03 CIE) es la suma real de los receptores que calcularás en la Fase 3.
        </div>

        <h4 style="margin:10px 0 6px;color:var(--navy);">2.1. Datos administrativos y de emplazamiento (CIE / MTD)</h4>
        <div class="form-grid">
          <div class="field">
            <label for="a-titular">Titular ficticio (uso académico):</label>
            <input type="text" id="a-titular" value="${esc(a.titular)}">
            <span class="hint-sub">Usa siempre datos ficticios aquí; tu nombre real va arriba en el recuadro de entrega del alumno.</span>
          </div>
          <div class="field">
            <label for="a-nif">NIF / NIE ficticio:</label>
            <input type="text" id="a-nif" value="${esc(a.nif)}">
          </div>
          <div class="field">
            <label for="a-dir">Dirección de la instalación:</label>
            <input type="text" id="a-dir" value="${esc(a.direccion)}">
          </div>
          <div class="field">
            <label for="a-loc">Localidad / Provincia (CLM):</label>
            <div style="display:flex;gap:6px;">
              <input type="text" id="a-loc" value="${esc(a.localidad)}" placeholder="Localidad">
              <select id="a-prov" aria-label="Provincia (CLM)">
                ${["Albacete", "Ciudad Real", "Cuenca", "Guadalajara", "Toledo"].map(pr => `<option value="${pr}" ${a.provincia === pr ? "selected" : ""}>${pr}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="a-cat">Referencia Catastral (obligatoria CIE CLM):</label>
            <input type="text" id="a-cat" value="${esc(a.refCatastral)}">
          </div>
          <div class="field">
            <label for="a-cups">CUPS (CIE CLM):</label>
            <input type="text" id="a-cups" value="${esc(a.cups)}">
          </div>
          <div class="field">
            <label for="a-inst">Tipo de actuación (Nota 1 MTD):</label>
            <select id="a-inst">
              <option value="N" ${a.instalacionTipo === "N" ? "selected" : ""}>N (Nueva)</option>
              <option value="A" ${a.instalacionTipo === "A" ? "selected" : ""}>A (Ampliación)</option>
              <option value="R" ${a.instalacionTipo === "R" ? "selected" : ""}>R (Reforma)</option>
            </select>
          </div>
          <div class="field">
            <label for="a-uso">Uso al que se destina (Nota 2 MTD):</label>
            <select id="a-uso">
              <option value="">-- Elegir uso --</option>
              ${["Vivienda", "Oficina", "Comercio", "Garaje", "Industrial", "Agraria"].map(u => `<option value="${u}" ${a.uso === u ? "selected" : ""}>${u}</option>`).join("")}
            </select>
          </div>
        </div>

        <h4 style="margin:14px 0 6px;color:var(--navy);">2.2. Previsión de cargas (ITC-BT-10) y escalón de IGA</h4>
        <div class="form-grid">
          <div class="field">
            <label for="a-sup">Superficie útil (m²):</label>
            <input type="number" inputmode="decimal" id="a-sup" value="${esc(a.superficie)}" placeholder="Ej. 85">
          </div>
          <div class="field">
            <label for="a-aforo">Aforo previsto (personas):</label>
            <input type="number" inputmode="decimal" id="a-aforo" value="${esc(a.aforo)}" placeholder="Ej. 4">
            <span class="hint-sub">Portada MTD CLM (ayuda a descartar LPC en locales)</span>
          </div>
          <div class="field">
            <label for="a-tens">Tensión y sistema:</label>
            <select id="a-tens">
              <option value="">-- Elegir --</option>
              <option value="230" ${String(a.tension) === "230" ? "selected" : ""}>230 V (Monofásica)</option>
              <option value="400" ${String(a.tension) === "400" ? "selected" : ""}>400 / 230 V (Trifásica)</option>
            </select>
          </div>
          <div class="field">
            <label for="a-grado">Grado de electrificación / Tipo BT-10:</label>
            <select id="a-grado">
              <option value="">-- Elegir --</option>
              <option value="Básica" ${a.grado === "Básica" ? "selected" : ""}>Vivienda · Electrificación Básica (mín. 5 750 W)</option>
              <option value="Elevada" ${a.grado === "Elevada" ? "selected" : ""}>Vivienda · Electrificación Elevada (mín. 9 200 W)</option>
              <option value="Oficina / Local" ${a.grado === "Oficina / Local" ? "selected" : ""}>Oficina / Local comercial (mín. 100 W/m² y ≥ 3 450 W)</option>
              <option value="Garaje vent. natural" ${a.grado === "Garaje vent. natural" ? "selected" : ""}>Garaje vent. natural ≤ 5 plazas (10 W/m² y ≥ 3 450 W)</option>
              <option value="Industrial / Taller" ${a.grado === "Industrial / Taller" ? "selected" : ""}>Industrial / Taller (mín. 125 W/m² y ≥ 10 350 W)</option>
            </select>
          </div>
          <div class="field">
            <label for="a-pot">Potencia Prevista en MTD (W) — escalón IGA:</label>
            <input type="number" inputmode="decimal" id="a-pot" value="${esc(a.potenciaPrevista)}" placeholder="Ej. 5750, 7360, 9200...">
          </div>
          <div class="field">
            <label for="a-iga">Calibre del I.G.A. (A):</label>
            <select id="a-iga">
              <option value="">-- Elegir calibre --</option>
              ${[16, 20, 25, 32, 40, 50, 63].map(c => `<option value="${c}" ${String(a.iga) === String(c) ? "selected" : ""}>${c} A</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="calc-drawer">
          <strong>Asistente de cálculo rápido ITC-BT-10:</strong>
          ${isViv ? `Tu vivienda tiene <strong>${a.superficie} m²</strong>. Comprueba las condiciones de Elevada (S > 160 m², A/A, calefacción eléctrica, secadora, domótica o exceso de puntos).` : ""}
          ${isLoc ? `Tu oficina tiene <strong>${a.superficie} m²</strong>. Calcula el mínimo teórico (<code>${a.superficie} × 100 W/m²</code>, con mínimo 3 450 W) y selecciona el escalón de IGA inmediatamente superior.` : ""}
          ${isGar ? `Tu garaje tiene <strong>${a.superficie} m²</strong>. Calcula <code>${a.superficie} × 10 W/m²</code> y compáralo con el mínimo reglamentario de <strong>3 450 W</strong>; luego escoge el escalón normalizado de IGA (mín. 25 A → 5 750 W).` : ""}
          ${state.mode === "free" ? `Comprueba en la Chuleta REBT el mínimo en W/m² aplicable a tu caso libre y haz coincidir Potencia Prevista con el calibre del IGA.` : ""}
        </div>

        ${renderHintSection(2)}
        ${renderFeedbackBox(2)}
        ${renderPhaseFooter(2)}
      </div>
    `;

    let keyElectricalChanged = false;
    let downstreamInvalidated = false;

    ["a-tens", "a-pot", "a-iga"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        const nextTens = document.getElementById("a-tens").value;
        const nextFases = String(nextTens) === "400" ? "Trifásica" : "Monofásica";
        const nextPot = document.getElementById("a-pot").value;
        const nextIga = document.getElementById("a-iga").value;
        const changed = (
          String(nextTens) !== String(a.tension) ||
          nextFases !== a.fases ||
          String(nextPot) !== String(a.potenciaPrevista) ||
          String(nextIga) !== String(a.iga)
        );
        if (!changed) return;
        a.tension = nextTens;
        a.fases = nextFases;
        a.potenciaPrevista = nextPot;
        a.iga = nextIga;
        keyElectricalChanged = true;
        invalidatePhase(2);
        if (invalidateDownstreamPhases(2)) downstreamInvalidated = true;
        saveState();
        updateHeaderUI();
        renderStepper();
        const fbEl = document.getElementById("phase-feedback-2");
        if (fbEl) fbEl.remove();
        const nextBtn = document.getElementById("btn-next-phase");
        if (nextBtn) nextBtn.disabled = true;
      });
    });

    bindHintEvents(2);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      const prevTens = a.tension;
      const prevFases = a.fases;
      const prevPot = a.potenciaPrevista;
      const prevIga = a.iga;

      a.titular = document.getElementById("a-titular").value.trim();
      a.nif = document.getElementById("a-nif").value.trim();
      a.direccion = document.getElementById("a-dir").value.trim();
      a.localidad = document.getElementById("a-loc").value.trim();
      a.provincia = document.getElementById("a-prov").value;
      a.refCatastral = document.getElementById("a-cat").value.trim();
      a.cups = document.getElementById("a-cups").value.trim();
      a.instalacionTipo = document.getElementById("a-inst").value;
      a.uso = document.getElementById("a-uso").value;
      a.superficie = document.getElementById("a-sup").value;
      a.aforo = document.getElementById("a-aforo").value;
      a.tension = document.getElementById("a-tens").value;
      a.fases = String(a.tension) === "400" ? "Trifásica" : "Monofásica";
      a.grado = document.getElementById("a-grado").value;
      a.potenciaPrevista = document.getElementById("a-pot").value;
      a.iga = document.getElementById("a-iga").value;

      if (
        String(a.tension) !== String(prevTens) ||
        a.fases !== prevFases ||
        String(a.potenciaPrevista) !== String(prevPot) ||
        String(a.iga) !== String(prevIga)
      ) {
        keyElectricalChanged = true;
      }
      if (keyElectricalChanged && invalidateDownstreamPhases(2)) {
        downstreamInvalidated = true;
      }

      const errs = [];
      if (!a.titular || !a.nif || !a.direccion || !a.refCatastral || !a.cups) {
        errs.push("Faltan campos administrativos obligatorios del CIE CLM (Titular, NIF, Dirección, Referencia Catastral o CUPS ficticio).");
      }
      if (!a.uso || !a.tension || !a.grado || !a.potenciaPrevista || !a.iga || num(a.superficie) <= 0 || num(a.aforo) <= 0) {
        errs.push("Completa Uso, Tensión, Superficie, Aforo, Grado BT-10, Potencia Prevista y calibre de IGA.");
      }

      const potW = num(a.potenciaPrevista, 0);
      const igaA = num(a.iga, 0);
      const sup = num(a.superficie, 0);

      if (a.fases === "Monofásica") {
        const match = DATA.ESCALONES_MONOFASICOS.find(e => e.iga === igaA);
        if (!match) {
          errs.push("En suministros monofásicos de 230 V, los calibres normalizados de IGA según Tabla C de BT-10 son 25, 32, 40, 50 o 63 A.");
        } else if (Math.abs(potW - match.potenciaW) > 50) {
          errs.push(`Incoherencia entre Potencia Prevista (${potW} W) e IGA (${igaA} A): a 230 V, ${igaA} A corresponden a ${230 * igaA} W (${match.potenciaW} W).`);
        }
        if (a.grado === "Básica" && (potW < 5750 || potW >= 9200)) {
          errs.push("La Electrificación Básica en vivienda comprende únicamente 5 750 W (25 A) o 7 360 W (32 A).");
        }
        if (a.grado === "Elevada" && potW < 9200) {
          errs.push("La Electrificación Elevada exige una potencia prevista mínima de 9 200 W (IGA ≥ 40 A).");
        }
      } else if (a.fases === "Trifásica") {
        const expectedW = Math.round(Math.sqrt(3) * 400 * igaA);
        if (potW < expectedW * 0.85 || potW > expectedW * 1.15) {
          errs.push(`En trifásica 400 V, un IGA de ${igaA} A equivale aproximadamente a ${expectedW} W (√3 · 400 · ${igaA}). Ajusta la Potencia Prevista o el IGA.`);
        }
      }

      if (a.grado === "Oficina / Local") {
        const minL = Math.max(3450, sup * 100);
        if (potW < minL) errs.push(`Según BT-10 ap. 3.3/4.1, una oficina/local de ${sup} m² requiere mínimo ${minL} W (100 W/m², mín. 3 450 W).`);
      }
      if (a.grado === "Garaje vent. natural") {
        const minG = Math.max(3450, sup * 10);
        if (potW < minG) errs.push(`Según BT-10 ap. 3.4, el garaje requiere mínimo ${minG} W (10 W/m² y mín. 3 450 W).`);
      }

      if (state.mode === "guided" && state.scenario) {
        const exp = state.scenario.expected;
        if (a.instalacionTipo !== exp.instalacionTipo) {
          errs.push(`El supuesto corresponde a instalación tipo «${exp.instalacionTipo}» (Nueva) y has seleccionado «${a.instalacionTipo || "—"}».`);
        }
        if (exp.superficie && Math.abs(sup - num(exp.superficie, 0)) > 0.5) {
          errs.push(`La superficie útil introducida (${sup} m²) no coincide con la del enunciado (${exp.superficie} m²).`);
        }
        if (a.uso && a.uso !== exp.uso) errs.push(`El uso seleccionado («${a.uso}») no coincide con el del supuesto («${exp.uso}»).`);
        if (num(a.tension) !== exp.tension) errs.push(`La tensión del supuesto es ${exp.tension} V.`);
        if (state.scenario.templateId === "viv_basica" && a.grado !== "Básica") {
          errs.push("Este piso no cumple ninguna condición de Electrificación Elevada: su grado es Electrificación Básica.");
        }
        if (state.scenario.templateId === "viv_elevada" && a.grado !== "Elevada") {
          errs.push("Esta vivienda prevé aire acondicionado y secadora independiente: según BT-10/BT-25 su grado es Electrificación Elevada.");
        }
      }

      // Sincronizar datos base hacia Fase 4 y 6
      state.enlace.diTension = String(a.tension || 230);
      state.enlace.diPotenciaKw = String(round2(potW / 1000));
      state.cuadro.diferenciales.forEach(d => {
        if (num(d.inA) < igaA || ![25, 40, 63, 80].includes(num(d.inA))) {
          d.inA = normalizeDiffInA(Math.max(num(d.inA, 0), igaA));
        }
      });

      const p2OkMsgs = [
        `Expediente y previsión de cargas validados: ${a.uso}, ${a.tension} V, Potencia Prevista = ${potW} W (IGA ${igaA} A).`
      ];
      if (errs.length === 0 && downstreamInvalidated) {
        p2OkMsgs.push("Al cambiar tensión, fases, IGA o potencia prevista, las fases posteriores quedan pendientes de revalidar (conservando todos los datos que ya hayas introducido).");
      }
      finalizeValidation(2, errs, p2OkMsgs);
    });
    bindFooterNav(2);
  }

  // --- FASE 3 ---
  function renderPhase3(cont) {
    const pTotal = calcTotalPotenciaInstalada();
    const pPrev = num(state.admin.potenciaPrevista, 0);
    const part = state.particular;

    const rowsHtml = state.receptors.map((r, i) => {
      const sub = num(r.ud, 0) * num(r.pUnit, 0);
      const reglVal = String(r.regl || "No").trim() || "No";
      const hasLegacyRegl = !REGL_PROPIO_OPTIONS.includes(reglVal);
      return `<tr>
        <td><input type="text" data-rec="${i}" data-k="circuito" value="${esc(r.circuito)}" style="width:65px;text-align:center;"></td>
        <td><input type="text" data-rec="${i}" data-k="desc" value="${esc(r.desc)}" style="min-width:160px;"></td>
        <td><input type="number" inputmode="decimal" min="1" data-rec="${i}" data-k="ud" value="${esc(r.ud)}" style="width:60px;text-align:center;"></td>
        <td><input type="number" inputmode="decimal" min="1" data-rec="${i}" data-k="pUnit" value="${esc(r.pUnit)}" style="width:85px;text-align:right;"></td>
        <td style="text-align:right;font-weight:700;">${sub} W</td>
        <td style="text-align:center;"><input type="checkbox" data-rec="${i}" data-k="descarga" ${r.descarga ? "checked" : ""} title="Aplicar factor 1,8 en cálculo de intensidad"></td>
        <td>
          <select data-rec="${i}" data-k="regl" style="min-width:115px;">
            ${hasLegacyRegl ? `<option value="${esc(reglVal)}" selected>${esc(reglVal)} (revisar)</option>` : ""}
            ${REGL_PROPIO_OPTIONS.map(opt => `<option value="${esc(opt)}" ${reglVal === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
          </select>
        </td>
        <td style="text-align:center;"><button type="button" class="btn btn-sm" data-del-rec="${i}">✕</button></td>
      </tr>`;
    }).join("");

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 3 · Relación Nominal de Receptores y Prescripciones Particulares</span>
          <span style="font-size:0.78rem;color:var(--muted);">Pág. 2 de Plantilla MTD CLM · ITC-BT-27 / 28 / 29</span>
        </div>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-top:0;">
          Revisa o completa los receptores de la instalación. La suma determina la <strong>Potencia Total Instalada (W)</strong> que figurará en el Bloque 03 del CIE.
          <em>(Nota legal MTD CLM: el sellado del CIE no autoriza la puesta en marcha de receptores sujetos a reglamentos propios, como RITE o máquinas).</em>
        </p>

        <div class="table-scroll-hint">Desliza la tabla horizontalmente ↔</div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de relación nominal de receptores">
          <table class="data-table table-medium">
            <thead>
              <tr>
                <th>Circ.</th>
                <th>Receptor / Descripción</th>
                <th>Ud.</th>
                <th>P. unit. (W)</th>
                <th>Pot. total</th>
                <th>Descarga (×1,8)</th>
                <th>Regl. propio</th>
                <th>Quitar</th>
              </tr>
            </thead>
            <tbody id="rec-tbody">${rowsHtml}</tbody>
            <tfoot>
              <tr class="row-total">
                <td colspan="4" style="text-align:right;">POTENCIA TOTAL INSTALADA DE RECEPTORES:</td>
                <td style="text-align:right;color:${pTotal > 0 ? "var(--navy)" : "var(--err-text)"};">${pTotal} W</td>
                <td colspan="3" style="font-size:0.76rem;color:var(--text-secondary);">Pot. Prevista IGA: ${pPrev} W</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <button type="button" class="btn btn-sm" id="btn-add-rec">+ Añadir receptor</button>

        <div style="margin-top:14px;">
          <strong style="color:var(--navy);font-size:0.88rem;">Prescripciones particulares aplicables al supuesto:</strong>
          <div style="display:flex;gap:14px;flex-wrap:wrap;margin:6px 0;">
            <label style="font-size:0.82rem;"><input type="checkbox" id="chk-bath" ${part.hasBathroom ? "checked" : ""}> Incluye baño o ducha (ITC-BT-27)</label>
            <label style="font-size:0.82rem;"><input type="checkbox" id="chk-emerg" ${part.hasEmergency ? "checked" : ""}> Requiere alumbrado de emergencia (ITC-BT-28)</label>
            <label style="font-size:0.82rem;"><input type="checkbox" id="chk-gar" ${part.isGarage ? "checked" : ""}> Es garaje con ventilación natural ≤ 5 plazas (ITC-BT-29)</label>
          </div>
        </div>

        ${part.hasBathroom ? `
        <div class="card" style="background:var(--surface-sub);margin-top:8px;padding:12px;">
          <strong style="color:var(--navy);font-size:0.86rem;">Verificación interactiva · Locales con bañera o ducha (ITC-BT-27)</strong>
          <div class="bath-grid">
            <div class="vol-box">
              <h4>Volumen 0 (Interior bañera/ducha)</h4>
              <label for="b-ip0" style="font-size:0.75rem;">Grado IP mínimo:</label>
              <select id="b-ip0">
                <option value="">-- Elegir --</option>
                <option value="IPX1" ${part.bathVol0IP === "IPX1" ? "selected" : ""}>IPX1</option>
                <option value="IPX4" ${part.bathVol0IP === "IPX4" ? "selected" : ""}>IPX4</option>
                <option value="IPX7" ${part.bathVol0IP === "IPX7" ? "selected" : ""}>IPX7</option>
              </select>
            </div>
            <div class="vol-box">
              <h4>Volumen 1 (Sobre bañera hasta 2,25 m)</h4>
              <label for="b-ip1" style="font-size:0.75rem;">Grado IP mínimo:</label>
              <select id="b-ip1">
                <option value="">-- Elegir --</option>
                <option value="IPX1" ${part.bathVol1IP === "IPX1" ? "selected" : ""}>IPX1</option>
                <option value="IPX4" ${part.bathVol1IP === "IPX4" ? "selected" : ""}>IPX4 (o IPX5 hidromasaje)</option>
                <option value="IPX7" ${part.bathVol1IP === "IPX7" ? "selected" : ""}>IPX7</option>
              </select>
            </div>
            <div class="vol-box">
              <h4>Volumen 2 (+0,60 m desde Vol. 1)</h4>
              <label for="b-ip2" style="font-size:0.75rem;">Grado IP mínimo:</label>
              <select id="b-ip2">
                <option value="">-- Elegir --</option>
                <option value="IPX1" ${part.bathVol2IP === "IPX1" ? "selected" : ""}>IPX1</option>
                <option value="IPX4" ${part.bathVol2IP === "IPX4" ? "selected" : ""}>IPX4 (o IPX1 fuente afeit.)</option>
                <option value="IPX7" ${part.bathVol2IP === "IPX7" ? "selected" : ""}>IPX7</option>
              </select>
            </div>
            <div class="vol-box">
              <h4>Volumen 3 (+2,40 m desde Vol. 2)</h4>
              <label for="b-ip3" style="font-size:0.75rem;">Grado IP mínimo:</label>
              <select id="b-ip3">
                <option value="">-- Elegir --</option>
                <option value="IPX1" ${part.bathVol3IP === "IPX1" ? "selected" : ""}>IPX1 (tomas con ID ≤ 30 mA)</option>
                <option value="IPX4" ${part.bathVol3IP === "IPX4" ? "selected" : ""}>IPX4</option>
                <option value="IPX7" ${part.bathVol3IP === "IPX7" ? "selected" : ""}>IPX7</option>
              </select>
            </div>
          </div>
          <div style="margin-top:8px;display:flex;gap:16px;flex-wrap:wrap;">
            <label style="font-size:0.80rem;"><input type="checkbox" id="b-equipot" ${part.bathEquipot ? "checked" : ""}> Se ejecuta conexión equipotencial local suplementaria (masas + tuberías metálicas)</label>
            <label style="font-size:0.80rem;"><input type="checkbox" id="b-nomec" ${part.bathNoMecanismos ? "checked" : ""}> Sin interruptores ni tomas 230 V en Volúmenes 0, 1 y 2</label>
          </div>
        </div>` : ""}

        ${part.hasEmergency ? `
        <div class="card" style="background:var(--surface-sub);margin-top:8px;padding:12px;">
          <strong style="color:var(--navy);font-size:0.86rem;">Verificación alumbrado de emergencia / seguridad (ITC-BT-28)</strong>
          <div class="form-grid" style="margin-top:6px;">
            <div class="field">
              <label for="e-lux">Iluminancia mínima evacuación (lux):</label>
              <input type="number" inputmode="decimal" step="0.1" id="e-lux" value="${esc(part.emergLux)}" placeholder="Mín. 1 lux">
            </div>
            <div class="field">
              <label for="e-auto">Autonomía mínima de servicio (horas):</label>
              <input type="number" inputmode="decimal" step="0.5" id="e-auto" value="${esc(part.emergAutonomia)}" placeholder="Mín. 1 h">
            </div>
          </div>
          <label style="font-size:0.80rem;"><input type="checkbox" id="e-as" ${part.emergCableAS ? "checked" : ""}> Alimentación con bloques autónomos o cables de alta seguridad (AS) si procede</label>
        </div>` : ""}

        ${part.isGarage ? `
        <div class="card" style="background:var(--surface-sub);margin-top:8px;padding:12px;">
          <strong style="color:var(--navy);font-size:0.86rem;">Verificación garaje ≤ 5 plazas (ITC-BT-29 Anexo III)</strong>
          <label style="font-size:0.81rem;display:block;margin-top:6px;">
            <input type="checkbox" id="g-vent" ${part.garageVentOk ? "checked" : ""}> Se justifica ventilación natural suficiente (desclasificación Anexo III) y canalización protegida conforme a altura (cables mín. 0,6/1 kV Cca-s1b,d1,a1 o bajo tubo).
          </label>
        </div>` : ""}

        ${renderHintSection(3)}
        ${renderFeedbackBox(3)}
        ${renderPhaseFooter(3)}
      </div>
    `;

    function syncDescargaFromReceptors() {
      const recByCirc = new Map();
      state.receptors.forEach(r => {
        const code = String(r.circuito || "").trim();
        if (!code) return;
        if (!recByCirc.has(code)) recByCirc.set(code, false);
        if (isDescargaActive(r)) recByCirc.set(code, true);
      });
      state.circuits.forEach(c => {
        if (recByCirc.has(c.codigo)) {
          c.descarga = recByCirc.get(c.codigo);
        } else {
          c.descarga = isDescargaActive(c);
        }
      });
    }

    // Bind table inputs
    cont.querySelectorAll("[data-rec]").forEach(inp => {
      inp.addEventListener("change", () => {
        const idx = Number(inp.dataset.rec);
        const k = inp.dataset.k;
        state.receptors[idx][k] = inp.type === "checkbox" ? inp.checked : inp.value;
        if (k === "descarga" || k === "circuito") syncDescargaFromReceptors();
        saveState();
        renderPhase();
      });
    });
    cont.querySelectorAll("[data-del-rec]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.receptors.splice(Number(btn.dataset.delRec), 1);
        syncDescargaFromReceptors();
        saveState();
        renderPhase();
      });
    });
    document.getElementById("btn-add-rec").addEventListener("click", () => {
      state.receptors.push({ circuito: "C2", desc: "Nuevo receptor", ud: 1, pUnit: 500, descarga: false, regl: "No" });
      saveState();
      renderPhase();
    });

    ["chk-bath", "chk-emerg", "chk-gar"].forEach((id, idx) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", () => {
          if (idx === 0) part.hasBathroom = el.checked;
          if (idx === 1) part.hasEmergency = el.checked;
          if (idx === 2) part.isGarage = el.checked;
          saveState();
          renderPhase();
        });
      }
    });

    bindHintEvents(3);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      if (part.hasBathroom) {
        part.bathVol0IP = document.getElementById("b-ip0")?.value || "";
        part.bathVol1IP = document.getElementById("b-ip1")?.value || "";
        part.bathVol2IP = document.getElementById("b-ip2")?.value || "";
        part.bathVol3IP = document.getElementById("b-ip3")?.value || "";
        part.bathEquipot = !!document.getElementById("b-equipot")?.checked;
        part.bathNoMecanismos = !!document.getElementById("b-nomec")?.checked;
      }
      if (part.hasEmergency) {
        part.emergLux = document.getElementById("e-lux")?.value || "";
        part.emergAutonomia = document.getElementById("e-auto")?.value || "";
        part.emergCableAS = !!document.getElementById("e-as")?.checked;
      }
      if (part.isGarage) {
        part.garageVentOk = !!document.getElementById("g-vent")?.checked;
      }

      const errs = [];
      const pInst = calcTotalPotenciaInstalada();
      if (state.receptors.length === 0 || pInst <= 0) {
        errs.push("Debe existir al menos un receptor con potencia mayor que 0 W.");
      }
      const hasNumericRegl = state.receptors.some(r => /^\d+$/.test(String(r.regl || "").trim()));
      if (hasNumericRegl) {
        errs.push("En la columna «Regl. propio» se indica si el receptor está sujeto a otro reglamento (No, Sí (RITE), Máquinas…), no el número máximo de puntos de la Tabla 1 de ITC-BT-25.");
      }
      const hasOversizedHousingReceptors = state.admin.uso === "Vivienda" && (
        state.receptors.some(r => num(r.ud, 0) >= 4 && num(r.pUnit, 0) >= 2000) ||
        (pPrev > 0 && pInst > pPrev * 5)
      );
      if (hasOversizedHousingReceptors) {
        errs.push(`Potencia instalada desproporcionada para vivienda (${pInst} W). Comprueba si estás poniendo la potencia por toma de cálculo de la Tabla 1 de ITC-BT-25 (ej. 3 450 W en cada enchufe o 200 W por LED) en lugar de la potencia real estimada de cada receptor del Bloque 03 del CIE.`);
      }
      const badDescargaRow = state.receptors.find(r => {
        if (!isDescargaActive(r)) return false;
        const cCode = String(r.circuito || "").trim().toUpperCase();
        const desc = String(r.desc || "");
        return /\bled\b/i.test(desc) || cCode === "C2" || cCode === "C5" || /tomas?\s+(de\s+corriente|uso\s+general|baño)/i.test(desc);
      });
      if (badDescargaRow) {
        errs.push(`Has marcado «Descarga (×1,8)» en «${badDescargaRow.desc || badDescargaRow.circuito}». El factor 1,8 (ITC-BT-44) solo aplica a lámparas de descarga (fluorescencia, halogenuros…), nunca a alumbrado LED ni a tomas de corriente.`);
      }
      if (part.hasBathroom) {
        if (part.bathVol0IP !== "IPX7") errs.push("ITC-BT-27: el Volumen 0 requiere grado mínimo IPX7.");
        if (part.bathVol1IP !== "IPX4") errs.push("ITC-BT-27: el Volumen 1 requiere mínimo IPX4 (o IPX5 en hidromasaje).");
        if (part.bathVol2IP !== "IPX4") errs.push("ITC-BT-27: el Volumen 2 requiere mínimo IPX4.");
        if (part.bathVol3IP !== "IPX1") errs.push("ITC-BT-27: el Volumen 3 requiere grado mínimo IPX1.");
        if (!part.bathEquipot) errs.push("ITC-BT-27: debes marcar y prever la conexión equipotencial local suplementaria.");
        if (!part.bathNoMecanismos) errs.push("ITC-BT-27: debes garantizar la ausencia de tomas/interruptores 230 V en Volúmenes 0, 1 y 2.");
      }
      if (part.hasEmergency) {
        if (num(part.emergLux) < 1) errs.push("ITC-BT-28: la iluminancia mínima en vías de evacuación debe ser ≥ 1 lux.");
        if (num(part.emergAutonomia) < 1) errs.push("ITC-BT-28: la autonomía mínima del alumbrado de emergencia debe ser ≥ 1 hora.");
      }
      if (part.isGarage && !part.garageVentOk) {
        errs.push("ITC-BT-29 Anexo III: confirma las condiciones de ventilación natural y cableado seguro en garaje.");
      }

      const warns = [];
      if (pInst > pPrev && pPrev > 0) {
        warns.push(`La potencia instalada total (${pInst} W) supera la prevista (${pPrev} W): es válido en viviendas por simultaneidad de uso, pero recuerda que el IGA limitará el consumo simultáneo a ${pPrev} W.`);
      }

      // Sincronizar marca de descarga bidireccionalmente desde receptores hacia Fase 5
      syncDescargaFromReceptors();

      finalizeValidation(3, errs, [
        `Receptores validados (${state.receptors.length} filas · Potencia Total Instalada = ${pInst} W).`,
        ...warns
      ]);
    });
    bindFooterNav(3);
  }

  // --- FASE 4 ---
  function renderPhase4(cont) {
    normalizeEnlaceDefaults();
    const e = state.enlace;
    const potPrevW = num(state.admin.potenciaPrevista, 5750);
    const tensV = num(e.diTension || state.admin.tension, 230);
    const fases = state.admin.fases || "Monofásica";
    const isUnico = e.esquemaEnlace === "unico";
    const maxCdtDI = isUnico ? 1.5 : e.esquemaEnlace === "concentrados" ? 1.0 : 0.5;
    const boxOptions = isUnico ? DATA.CPM_TYPES : DATA.CGP_TYPES;
    const fuseOptions = isUnico ? DATA.FUSIBLES_CPM_GG : DATA.FUSIBLES_CGP_GG;
    const hasLegacyBox = Boolean(e.cgpTipo && !boxOptions[e.cgpTipo]);
    const hasLegacyFuse = Boolean(e.fusibleA && !fuseOptions.map(String).includes(String(e.fusibleA)));

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 4 · Instalaciones de Enlace y Derivación Individual (Pág. 3 MTD CLM)</span>
          <span style="font-size:0.78rem;color:var(--muted);">ITC-BT-12 a 16, ITC-BT-20, Anexo 2 y i-DE MT 2.80.12</span>
        </div>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-top:0;">
          En la pág. 8 de <code>mtd_clm.pdf</code> los desplegables de Material, Aislamiento y Tipo ITC-BT-20 vienen rotos. Aquí los tienes operativos con validación automática de coherencia cable–canalización, CGP/CPM y fusibles gG conforme a REBT e i-DE MT 2.80.12.
        </p>

        <h4 style="margin:8px 0 6px;color:var(--navy);">4.1. Acometida, CGP/CPM y LGA</h4>
        <div class="form-grid">
          <div class="field">
            <label for="e-ac-pto">Punto de conexión (Nota 3):</label>
            <select id="e-ac-pto">
              <option value="RBT" ${e.acometidaPunto === "RBT" ? "selected" : ""}>RBT (Red Baja Tensión)</option>
              <option value="CT" ${e.acometidaPunto === "CT" ? "selected" : ""}>CT (Centro Transformación)</option>
            </select>
          </div>
          <div class="field">
            <label for="e-ac-tipo">Tipo de acometida (Nota 4):</label>
            <select id="e-ac-tipo">
              <option value="Subterránea" ${e.acometidaTipo === "Subterránea" ? "selected" : ""}>Subterránea</option>
              <option value="Aérea" ${e.acometidaTipo === "Aérea" ? "selected" : ""}>Aérea</option>
              <option value="Interior" ${e.acometidaTipo === "Interior" ? "selected" : ""}>Interior</option>
            </select>
          </div>
          <div class="field">
            <label for="e-esq">Esquema de contadores (límite ΔU DI):</label>
            <select id="e-esq">
              <option value="unico" ${e.esquemaEnlace === "unico" ? "selected" : ""}>Suministro único (CPM · sin LGA · DI ≤ 1,5 %)</option>
              <option value="concentrados" ${e.esquemaEnlace === "concentrados" ? "selected" : ""}>Contadores totalmente concentrados (DI ≤ 1,0 %)</option>
              <option value="parciales" ${e.esquemaEnlace === "parciales" ? "selected" : ""}>Centralizaciones parciales (DI ≤ 0,5 %)</option>
            </select>
          </div>
          <div class="field">
            <label for="e-cgp">CGP / CPM (REBT ITC-BT-13 · i-DE MT 2.80.12):</label>
            <select id="e-cgp">
              <option value="">-- Elegir ${isUnico ? "CPM (NI 42.72.00)" : "CGP (NI 76.50.01)"} --</option>
              ${hasLegacyBox ? `<option value="${esc(e.cgpTipo)}" selected>${esc(e.cgpTipo)} (valor heredado de versión previa)</option>` : ""}
              ${Object.entries(boxOptions).map(([k, v]) => `<option value="${esc(k)}" ${e.cgpTipo === k ? "selected" : ""}>${esc(v.label)}</option>`).join("")}
            </select>
            <span class="hint-sub">${isUnico ? "Suministro único / 2 usuarios sin LGA: usar CPM" : "Edificio con LGA: usar CGP acorde a potencia y acometida"}</span>
          </div>
          <div class="field">
            <label for="e-fus">Fusible cartucho gG (A):</label>
            <select id="e-fus">
              <option value="">-- Elegir fusible gG --</option>
              ${hasLegacyFuse ? `<option value="${esc(e.fusibleA)}" selected>${esc(e.fusibleA)} A (valor heredado)</option>` : ""}
              ${fuseOptions.map(a => `<option value="${a}" ${String(e.fusibleA) === String(a) ? "selected" : ""}>${a} A (gG)</option>`).join("")}
            </select>
            <span class="hint-sub">${isUnico ? "CPM: gG ≥ Ib/IGA y ≤ Iadm(DI); rec. MT 2.80.12: In ≤ 0,91·Iz" : "CGP: cuchilla gG mín. 63 A, ≤ In(CGP) y acorde a LGA (Tabla 1)"}</span>
          </div>
          <div class="field">
            <label for="e-mod-tipo">Módulo / equipo de medida (Pág. 1 MTD):</label>
            <select id="e-mod-tipo">
              <option value="">-- Elegir equipo de medida --</option>
              ${e.moduloTipo && !MODULO_TIPOS.includes(e.moduloTipo) ? `<option value="${esc(e.moduloTipo)}" selected>${esc(e.moduloTipo)} (valor heredado)</option>` : ""}
              ${MODULO_TIPOS.map(mt => `<option value="${esc(mt)}" ${e.moduloTipo === mt ? "selected" : ""}>${esc(mt)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="e-mod-sit">Situación de contadores / módulo:</label>
            <select id="e-mod-sit">
              <option value="">-- Elegir situación --</option>
              ${e.moduloSituacion && !MODULO_SITUACIONES.includes(e.moduloSituacion) ? `<option value="${esc(e.moduloSituacion)}" selected>${esc(e.moduloSituacion)} (valor heredado)</option>` : ""}
              ${MODULO_SITUACIONES.map(ms => `<option value="${esc(ms)}" ${e.moduloSituacion === ms ? "selected" : ""}>${esc(ms)}</option>`).join("")}
            </select>
          </div>
        </div>

        ${!isUnico ? `
        <div class="form-grid" style="background:var(--surface-sub);padding:10px;border-radius:8px;border:1px solid var(--border);">
          <div class="field">
            <label for="e-lga-sec">L.G.A. · Sección (mm² Cu, REBT mín. 10 / i-DE 16):</label>
            <input type="number" inputmode="decimal" id="e-lga-sec" value="${esc(e.lgaSeccion)}">
          </div>
          <div class="field">
            <label for="e-lga-len">L.G.A. · Longitud (m):</label>
            <input type="number" inputmode="decimal" id="e-lga-len" value="${esc(e.lgaLongitud)}">
          </div>
          <div class="field">
            <label for="e-lga-cdt">L.G.A. · Caída de tensión (%) ≤ ${e.esquemaEnlace === "concentrados" ? "0,5" : "1,0"} %:</label>
            <input type="number" inputmode="decimal" step="0.01" id="e-lga-cdt" value="${esc(e.lgaCdt)}">
          </div>
        </div>` : ""}

        <h4 style="margin:12px 0 6px;color:var(--navy);">4.2. Derivación Individual (D.I.) — Límite ΔU máx: ${maxCdtDI} %</h4>
        <div class="table-scroll-hint">Desliza la tabla horizontalmente ↔</div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de Derivación Individual">
          <table class="data-table table-wide">
            <thead>
              <tr>
                <th>P cálc. (kW)</th>
                <th>Tensión (V)</th>
                <th>Intens. Ib (A)</th>
                <th>Sección (mm²)</th>
                <th>Material</th>
                <th>Aislamiento</th>
                <th>Tipo Inst. (ITC-BT-20)</th>
                <th>Long. (m)</th>
                <th>ΔU calc. (%)</th>
                <th>Ø Tubo (mm)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input type="number" inputmode="decimal" step="0.01" id="di-p" value="${esc(e.diPotenciaKw || round2(potPrevW/1000))}" style="min-width:68px;"></td>
                <td><input type="number" inputmode="decimal" id="di-v" value="${esc(tensV)}" style="min-width:62px;"></td>
                <td><input type="number" inputmode="decimal" step="0.01" id="di-i" value="${esc(e.diIntensidad)}" placeholder="Ib (A)" style="min-width:68px;"></td>
                <td>
                  <select id="di-s">
                    <option value="">--</option>
                    ${["6", "10", "16", "25", "35", "50"].map(s => `<option value="${s}" ${String(e.diSeccion) === s ? "selected" : ""}>${s}</option>`).join("")}
                  </select>
                </td>
                <td>
                  <select id="di-mat">
                    <option value="">--</option>
                    <option value="Cu" ${e.diMaterial === "Cu" ? "selected" : ""}>Cu</option>
                    <option value="Al" ${e.diMaterial === "Al" ? "selected" : ""}>Al</option>
                  </select>
                </td>
                <td>
                  <select id="di-aisl">
                    <option value="">--</option>
                    <option value="450/750 V" ${e.diAislamiento === "450/750 V" ? "selected" : ""}>450/750 V</option>
                    <option value="0,6/1 kV" ${e.diAislamiento === "0,6/1 kV" ? "selected" : ""}>0,6/1 kV</option>
                  </select>
                </td>
                <td>
                  <select id="di-met" style="min-width:155px;">
                    <option value="">-- Elegir método --</option>
                    ${DATA.METODOS_BT20.map(m => `<option value="${m.id}" ${e.diMetodo === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
                  </select>
                </td>
                <td><input type="number" inputmode="decimal" id="di-l" value="${esc(e.diLongitud)}" style="width:65px;"></td>
                <td><input type="number" inputmode="decimal" step="0.01" id="di-cdt" value="${esc(e.diCdt)}" placeholder="%" style="width:70px;"></td>
                <td><input type="number" inputmode="decimal" id="di-tubo" value="${esc(e.diTubo)}" placeholder="mm" style="width:68px;"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <details class="calc-drawer">
          <summary style="cursor:pointer;font-weight:700;color:var(--navy);">Ayuda de cálculo Enlace (Anexo 2 REBT e i-DE MT 2.80.12)</summary>
          <div style="margin-top:8px;font-size:0.82rem;color:var(--text-secondary);">
            <p style="margin:4px 0;">
              • <strong>Intensidad (cos φ = 1 para IGA):</strong> Monofásica <code>I = P(W) / V</code> · Trifásica <code>I = P(W) / (√3 · V)</code>.<br>
              • <strong>Caída de tensión:</strong> Monofásica <code>ΔU(%) = [2 · P · L / (γ · S · V)] · (100 / V)</code> · Trifásica <code>ΔU(%) = [P · L / (γ · S · V)] · (100 / V)</code>
              (conductividad Cu: γ ≈ 48 a 70 °C / 45,5 a 90 °C; Al: γ ≈ 30 / 28).<br>
              • <strong>Sección mínima DI según ITC-BT-15:</strong> 6 mm² Cu (tubo mínimo DI Ø 32 mm; sobre pared, enterrado o bandeja requiere 0,6/1 kV).<br>
              • <strong>i-DE MT 2.80.12 (CGP/CPM y fusibles gG):</strong> Suministro único → <code>CPM1-D2-M</code> (1F) / <code>CPM2-D4-M</code> (3F) hasta 63 A, con fusible gG ≥ Ib/IGA y ≤ Iadm (criterio estricto: <code>In ≤ 0,91·Iz</code>). Con LGA → CGP (<code>100 A ≤ 62 kW</code>, <code>160 A ≤ 99 kW</code>, <code>250 A ≤ 155 kW</code>, <code>400 A ≤ 249 kW</code>) y fusible gG mín. <strong>63 A</strong> (Tabla 1: LGA 16 mm² → máx. 63 A; 25 mm² → 80 A; 50 mm² → 125 A).
            </p>
            <button type="button" class="btn btn-sm" id="btn-check-di-helper">Comprobar Iadm y ΔU de los valores actuales</button>
            <span id="di-helper-out" style="margin-left:10px;font-weight:600;color:var(--clm-blue);"></span>
          </div>
        </details>

        ${renderHintSection(4)}
        ${renderFeedbackBox(4)}
        ${renderPhaseFooter(4)}
      </div>
    `;

    function syncPhase4FromDom() {
      e.acometidaPunto = document.getElementById("e-ac-pto").value;
      e.acometidaTipo = document.getElementById("e-ac-tipo").value;
      e.cgpTipo = document.getElementById("e-cgp").value;
      e.fusibleA = document.getElementById("e-fus").value;
      e.moduloTipo = document.getElementById("e-mod-tipo").value;
      e.moduloSituacion = document.getElementById("e-mod-sit").value;
      e.esquemaEnlace = document.getElementById("e-esq").value;
      e.tieneLGA = e.esquemaEnlace === "unico" ? "NO" : "SI";
      if (e.esquemaEnlace !== "unico") {
        e.lgaSeccion = document.getElementById("e-lga-sec")?.value || "";
        e.lgaLongitud = document.getElementById("e-lga-len")?.value || "";
        e.lgaCdt = document.getElementById("e-lga-cdt")?.value || "";
      }
      e.diPotenciaKw = document.getElementById("di-p").value;
      e.diTension = document.getElementById("di-v").value;
      e.diIntensidad = document.getElementById("di-i").value;
      e.diSeccion = document.getElementById("di-s").value;
      e.diMaterial = document.getElementById("di-mat").value;
      e.diAislamiento = document.getElementById("di-aisl").value;
      e.diMetodo = document.getElementById("di-met").value;
      e.diLongitud = document.getElementById("di-l").value;
      e.diCdt = document.getElementById("di-cdt").value;
      e.diTubo = document.getElementById("di-tubo").value;
    }

    document.getElementById("e-esq").addEventListener("change", () => {
      const wasUnico = isUnico;
      syncPhase4FromDom();
      const nowUnico = e.esquemaEnlace === "unico";
      if (wasUnico !== nowUnico) {
        e.cgpTipo = "";
        e.fusibleA = "";
      }
      e.moduloTipo = "";
      e.moduloSituacion = "";
      invalidatePhase(4);
      saveState();
      renderAll();
    });

    [
      "e-ac-pto", "e-ac-tipo", "e-cgp", "e-fus",
      "e-lga-sec", "e-lga-len", "e-lga-cdt",
      "di-p", "di-v", "di-i", "di-s", "di-mat", "di-aisl", "di-met", "di-l", "di-cdt", "di-tubo"
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", () => {
          syncPhase4FromDom();
          const changed = invalidatePhase(4);
          saveState();
          if (changed) {
            updateHeaderUI();
            renderStepper();
            const fbEl = document.getElementById("phase-feedback-4");
            if (fbEl) fbEl.remove();
            const nextBtn = document.getElementById("btn-next-phase");
            if (nextBtn) nextBtn.disabled = true;
          }
        });
      }
    });

    const helperBtn = document.getElementById("btn-check-di-helper");
    if (helperBtn) {
      helperBtn.addEventListener("click", () => {
        const s = document.getElementById("di-s").value;
        const mat = document.getElementById("di-mat").value || "Cu";
        const aisl = document.getElementById("di-aisl").value || "0,6/1 kV";
        const l = num(document.getElementById("di-l").value, 0);
        const pW = num(document.getElementById("di-p").value, 0) * 1000;
        const v = num(document.getElementById("di-v").value, 230);
        const iadm = getIadm(s, mat, aisl, fases);
        const cdtCalc = calcCdtPct(pW, l, s, v, mat, aisl, fases);
        const ibCalc = round2(fases === "Trifásica" ? pW / (Math.sqrt(3) * v) : pW / v);
        document.getElementById("di-helper-out").textContent = s
          ? `Referencia para S=${s} mm² (${mat}, ${aisl}): Ib ≈ ${ibCalc} A | Iadm ≈ ${iadm} A | ΔU ≈ ${cdtCalc} %`
          : "Selecciona primero una sección para ver la referencia.";
      });
    }

    bindHintEvents(4);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      syncPhase4FromDom();

      const errs = [];
      const okNotes = [];
      const schemeUnico = e.esquemaEnlace === "unico";
      const igaA = num(state.admin.iga, 0);
      const fusA = num(e.fusibleA, 0);
      const potKw = num(e.diPotenciaKw, 0);

      if (!e.diSeccion || !e.diMaterial || !e.diAislamiento || !e.diMetodo || !e.diIntensidad || !e.diCdt || !e.moduloTipo || !e.moduloSituacion) {
        errs.push("Completa todos los campos del enlace y la Derivación Individual (Módulo/Situación de contadores, Ib, Sección, Material, Aislamiento, Tipo ITC-BT-20 y ΔU %).");
      }

      if (state.mode === "guided" && state.scenario && state.scenario.expected) {
        const exp = state.scenario.expected;
        if (exp.esquemaEnlace && e.esquemaEnlace !== exp.esquemaEnlace) {
          errs.push("El esquema de contadores elegido no coincide con el enunciado del supuesto.");
        }
        if (exp.diLength && Math.abs(num(e.diLongitud, 0) - num(exp.diLength, 0)) > 0.5) {
          errs.push(`La longitud de la DI introducida (${e.diLongitud || 0} m) no coincide con la indicada en el enunciado (${exp.diLength} m).`);
        }
        if (state.scenario.templateId === "viv_basica" && e.diMetodo === "tubo_enterrado") {
          errs.push("En un piso de edificio de viviendas con contadores concentrados, la Derivación Individual no discurre enterrada; revisa el método de instalación ITC-BT-20.");
        }
      }

      if (e.moduloTipo && e.moduloSituacion) {
        if (schemeUnico) {
          const expectedCpm = fases === "Trifásica" ? "CPM Trifásico" : "CPM Monofásico";
          if (e.moduloTipo !== expectedCpm || e.moduloSituacion !== "En Fachada") {
            errs.push(`En suministro único ${fases.toLowerCase()} corresponde «${expectedCpm}» situado «En Fachada».`);
          }
        } else if (e.esquemaEnlace === "concentrados") {
          if (e.moduloTipo !== "Centralización total de contadores" || e.moduloSituacion !== "Cuarto / Armario de contadores (planta baja)") {
            errs.push("En edificios con contadores totalmente concentrados, no procede CPM en fachada: selecciona «Centralización total de contadores» en «Cuarto / Armario de contadores (planta baja)».");
          }
        } else if (e.esquemaEnlace === "parciales") {
          if (e.moduloTipo !== "Centralizaciones parciales de contadores" || e.moduloSituacion !== "Armarios de contadores por planta") {
            errs.push("En centralizaciones parciales, selecciona «Centralizaciones parciales de contadores» en «Armarios de contadores por planta».");
          }
        }
      }

      const metObj = DATA.METODOS_BT20.find(m => m.id === e.diMetodo);
      if (metObj && metObj.minV === "0,6/1 kV" && e.diAislamiento === "450/750 V") {
        errs.push(`Incompatibilidad ITC-BT-20: el método «${metObj.label}» exige cable de tensión asignada mínima 0,6/1 kV (no 450/750 V).`);
      }

      const pW = potKw * 1000;
      const v = num(e.diTension, 230);
      const ibTheo = fases === "Trifásica" ? pW / (Math.sqrt(3) * v) : pW / v;
      const ibUser = num(e.diIntensidad, 0);
      if (ibUser > 0 && (ibUser < ibTheo * 0.9 || ibUser > ibTheo * 1.1)) {
        errs.push(`La intensidad Ib introducida (${ibUser} A) no cuadra con P=${e.diPotenciaKw} kW a ${v} V. Recalcula Ib = P / V${fases === "Trifásica" ? " (÷ √3)" : ""}.`);
      }

      const iadm = getIadm(e.diSeccion, e.diMaterial, e.diAislamiento, fases);
      if (iadm > 0 && ibUser > iadm) {
        errs.push(`Criterio térmico incumplido: Ib (${ibUser} A) supera la intensidad máxima admisible (${iadm} A) de ${e.diSeccion} mm².`);
      }

      // Validación de CGP/CPM y fusibles gG según REBT + i-DE MT 2.80.12
      if (schemeUnico) {
        const cpmObj = DATA.CPM_TYPES[e.cgpTipo];
        if (!e.cgpTipo || !cpmObj) {
          errs.push(`Selecciona un tipo de CPM válido según i-DE NI 42.72.00 / ITC-BT-13 acorde a suministro ${fases.toLowerCase()} (consulta la Chuleta REBT).`);
        } else {
          if (cpmObj.fases !== "Ambas" && cpmObj.fases !== fases) {
            errs.push(`La caja ${e.cgpTipo} corresponde a suministro ${cpmObj.fases.toLowerCase()}, pero tu instalación es ${fases.toLowerCase()}. Elige una CPM acorde.`);
          }
          if (potKw > cpmObj.maxKw) {
            errs.push(`La potencia prevista (${potKw} kW) supera la capacidad máxima de ${e.cgpTipo} (${cpmObj.maxKw} kW).`);
          }
        }

        if (!e.fusibleA || !DATA.FUSIBLES_CPM_GG.includes(fusA)) {
          errs.push("Selecciona un calibre normalizado de fusible gG para la CPM (≥ Ib e IGA).");
        } else {
          if (fusA < ibTheo || (igaA > 0 && fusA < igaA)) {
            errs.push(`Fusible de CPM insuficiente (${fusA} A): debe ser ≥ Ib y ≥ IGA (${igaA} A) para evitar fusión en servicio normal.`);
          } else if (iadm > 0 && fusA > iadm) {
            errs.push(`Fusible ${fusA} A no protege térmicamente la DI (Iadm = ${iadm} A; UNE-HD 60364-4-43 / i-DE MT 2.80.12 exige In ≤ 0,91·Iz). Reduce el fusible o aumenta la sección de la DI.`);
          } else if (iadm > 0 && fusA > round2(0.91 * iadm)) {
            okNotes.push(`Nota i-DE MT 2.80.12 (ap. 4.1): el fusible ${fusA} A cumple In ≤ Iadm (${iadm} A), aunque supera 0,91·Iz (${round2(0.91 * iadm)} A); para máxima selectividad térmica conviene un escalón superior de sección en la DI.`);
          }
        }
      } else {
        const cgpObj = DATA.CGP_TYPES[e.cgpTipo];
        if (!e.cgpTipo || !cgpObj) {
          errs.push(`Selecciona una Caja General de Protección (CGP) normalizada según i-DE NI 76.50.01 / MT 2.80.12 acorde a ${potKw} kW y a tu acometida.`);
        } else {
          if (cgpObj.acometida === "Subterránea" && e.acometidaTipo === "Aérea") {
            errs.push(`Incompatibilidad MT 2.80.12: ${e.cgpTipo} es para red subterránea y la acometida elegida es aérea. Revisa la tabla de CGP o cambia la acometida.`);
          }
          if (potKw > cgpObj.maxKw) {
            errs.push(`La potencia (${potKw} kW) supera la admisible por ${e.cgpTipo} (${cgpObj.maxKw} kW, Tabla 2 MT 2.80.12).`);
          }
        }

        if (!e.fusibleA || !DATA.FUSIBLES_CGP_GG.includes(fusA) || fusA < 63) {
          errs.push("En CGP con LGA, i-DE MT 2.80.12 (pág. 30) exige fusible de cuchilla gG mínimo de 63 A acorde a la sección de la LGA.");
        } else {
          if (cgpObj && fusA > cgpObj.inA) {
            errs.push(`El fusible (${fusA} A) supera la intensidad nominal de la caja ${e.cgpTipo} (${cgpObj.inA} A).`);
          }
          const lgaSec = num(e.lgaSeccion, 0);
          const maxLgaFus = getMaxCgpFuseForLga(lgaSec);
          if (lgaSec >= 10 && maxLgaFus > 0 && fusA > maxLgaFus) {
            errs.push(`Según i-DE MT 2.80.12 Tabla 1, una LGA de ${lgaSec} mm² Cu admite un fusible máximo de ${maxLgaFus} A (has puesto ${fusA} A). Ajusta el fusible o la sección de la LGA según tabla.`);
          }
          if (lgaSec >= 10 && lgaSec < 16) {
            okNotes.push("Nota i-DE MT 2.80.12 Tabla 1: el REBT (ITC-BT-14) admite LGA desde 10 mm² Cu, aunque i-DE parte de 16 mm² Cu para fusibles de 63 A.");
          }
        }
      }

      const limDI = schemeUnico ? 1.5 : e.esquemaEnlace === "concentrados" ? 1.0 : 0.5;
      const cdtUser = num(e.diCdt, 99);
      const cdtTheo = calcCdtPct(pW, num(e.diLongitud, 0), e.diSeccion, v, e.diMaterial, e.diAislamiento, fases);
      if (e.diSeccion && num(e.diLongitud, 0) > 0 && cdtTheo > limDI + 0.02) {
        errs.push(`La sección elegida (${e.diSeccion} mm² ${e.diMaterial || "Cu"}, ${e.diAislamiento || "?"}) produce una caída de tensión real de ${cdtTheo} % > ${limDI} % permitido. Aumenta la sección de la DI y recalcula.`);
      }
      const cdtTolDI = Math.max(0.15, round2(cdtTheo * 0.12));
      if (cdtUser > limDI) {
        errs.push(`La caída de tensión de la DI (${cdtUser} %) supera el límite reglamentario de ${limDI} % para este esquema.`);
      } else if (e.diCdt !== "" && Math.abs(cdtUser - cdtTheo) > cdtTolDI) {
        errs.push(`Tu cálculo de ΔU (${cdtUser} %) difiere del cálculo reglamentario a temperatura de servicio (con γ = ${getGamma(e.diMaterial, e.diAislamiento)}). Revisa la fórmula.`);
      }

      if (e.diMaterial === "Al") {
        if (num(e.diSeccion) < 10) {
          errs.push("En aluminio (Al) no se admite 6 mm² para DI: según i-DE MT 2.80.12 (Tablas 3 y 4) la sección mínima tabulada es 10 mm² Al (recomendada ≥ 16 mm² Al según UNE-HD 60364-5-52).");
        } else if (num(e.diSeccion) === 10) {
          okNotes.push("Nota conductores de aluminio (Al): se recomienda ≥ 16 mm² Al (UNE-HD 60364-5-52 / ITC-BT-14) y emplear terminales bimetálicos en los bornes de conexión (i-DE MT 2.80.12 ap. 2.3.1).");
        } else {
          okNotes.push("Nota conductores de aluminio (Al): emplea terminales bimetálicos adecuados en los bornes de conexión (i-DE MT 2.80.12 ap. 2.3.1).");
        }
      } else if (num(e.diSeccion) < 6) {
        errs.push("La sección mínima reglamentaria de una DI de cobre es 6 mm² Cu (ITC-BT-15).");
      }

      const diTuboNum = num(e.diTubo, 0);
      if (metObj && metObj.tubeTable !== "none") {
        const minT = Math.max(32, getMinTube(e.diSeccion, fases === "Trifásica" ? 5 : 3, e.diMetodo));
        if (diTuboNum < minT) {
          errs.push(`El tubo de la DI debe tener un diámetro mínimo de Ø ${minT} mm (ITC-BT-15 exige mín. 32 mm y Tabla BT-21 para sección ${e.diSeccion} mm²).`);
        } else if (!VALID_TUBE_DIAMETERS.includes(diTuboNum)) {
          errs.push(`El diámetro de tubo de la DI (${e.diTubo} mm) no es un calibre comercial normalizado (32, 40, 50, 63, 75, 90, 110 mm…).`);
        }
      } else if (String(e.diTubo || "").trim() !== "" && diTuboNum > 0) {
        if (diTuboNum < 32 || !VALID_TUBE_DIAMETERS.includes(diTuboNum)) {
          errs.push(`Si indicas diámetro de tubo en la DI (${e.diTubo} mm), debe ser un diámetro normalizado y ≥ 32 mm según ITC-BT-15 (o déjalo vacío si el método no usa tubo).`);
        }
      }

      if (!schemeUnico) {
        const limLGA = e.esquemaEnlace === "concentrados" ? 0.5 : 1.0;
        const lgaSecNum = num(e.lgaSeccion, 0);
        if (lgaSecNum < 10) {
          errs.push("La LGA requiere sección mínima de 10 mm² Cu (ITC-BT-14; i-DE MT 2.80.12 recomienda ≥ 16 mm² Cu).");
        } else if (!VALID_LGA_SECTIONS.includes(lgaSecNum)) {
          errs.push(`La sección de LGA (${e.lgaSeccion} mm²) no es una sección comercial normalizada (10, 16, 25, 35, 50, 70, 95… mm²). Elige la sección normalizada inmediatamente superior.`);
        }
        if (num(e.lgaCdt) > limLGA) errs.push(`La ΔU de la LGA (${e.lgaCdt} %) supera el límite de ${limLGA} % (Anexo 2 Tabla 6).`);
      }

      finalizeValidation(4, errs, [
        `Instalación de enlace y DI validadas: ${e.cgpTipo} (fusible ${e.fusibleA} A), DI ${e.diSeccion} mm² ${e.diMaterial} (${e.diAislamiento}), ΔU = ${e.diCdt} % ≤ ${limDI} %.`,
        ...okNotes
      ]);
    });
    bindFooterNav(4);
  }

  // --- FASE 5 ---
  function toggleC4Split(shouldSplit) {
    const hasSingleC4 = state.circuits.some(c => c.codigo === "C4");
    const hasSplitC4 = state.circuits.some(c => /^C4\.[123]$/.test(c.codigo));

    if (shouldSplit && !hasSplitC4) {
      const idx = state.circuits.findIndex(c => c.codigo === "C4");
      const baseC4 = idx >= 0 ? state.circuits[idx] : {
        potenciaW: 4200, tension: 230, fases: "Monofásica", fAgrup: "1",
        material: "Cu", aislamiento: "450/750 V", metodo: "tubo_empotrado", longitud: "15", diffIdx: 0
      };
      // Intentar tomar potencias de receptores C4 si hay 3 filas
      const c4Receptors = (state.receptors || []).filter(r => String(r.circuito).trim() === "C4");
      const splitRows = DATA.C4_SPLIT_DEFS.map((def, j) => {
        const recW = c4Receptors[j] ? num(c4Receptors[j].ud, 1) * num(c4Receptors[j].pUnit, def.defaultW) : def.defaultW;
        return {
          codigo: def.codigo,
          nombre: def.nombre,
          potenciaW: recW > 0 ? Math.min(3450, recW) : def.defaultW,
          tension: baseC4.tension || 230,
          fases: baseC4.fases || "Monofásica",
          intensidad: "",
          fAgrup: baseC4.fAgrup || "1",
          seccion: "",
          seccionN: "",
          seccionPE: "",
          material: baseC4.material || "Cu",
          aislamiento: baseC4.aislamiento || "450/750 V",
          metodo: baseC4.metodo || "tubo_empotrado",
          longitud: baseC4.longitud || "15",
          cdtPct: "",
          pia: "",
          tubo: "",
          diffIdx: baseC4.diffIdx || 0,
          descarga: false
        };
      });
      if (idx >= 0) {
        state.circuits.splice(idx, 1, ...splitRows);
      } else {
        state.circuits.push(...splitRows);
      }
      state.c4Split = true;
    } else if (!shouldSplit && hasSplitC4) {
      const firstIdx = state.circuits.findIndex(c => /^C4\.[123]$/.test(c.codigo));
      const splitCircs = state.circuits.filter(c => /^C4\.[123]$/.test(c.codigo));
      const sumW = splitCircs.reduce((s, c) => s + num(c.potenciaW, 0), 0);
      const base = splitCircs[0] || {};
      const singleRow = {
        codigo: "C4",
        nombre: DATA.CIRCUITOS_BT25.C4.nombre,
        potenciaW: Math.min(4500, Math.max(2000, sumW)),
        tension: base.tension || 230,
        fases: base.fases || "Monofásica",
        intensidad: "",
        fAgrup: base.fAgrup || "1",
        seccion: "",
        seccionN: "",
        seccionPE: "",
        material: base.material || "Cu",
        aislamiento: base.aislamiento || "450/750 V",
        metodo: base.metodo || "tubo_empotrado",
        longitud: base.longitud || "15",
        cdtPct: "",
        pia: "",
        tubo: "",
        diffIdx: base.diffIdx || 0,
        descarga: false
      };
      state.circuits = state.circuits.filter(c => !/^C4\.[123]$/.test(c.codigo));
      if (firstIdx >= 0) state.circuits.splice(firstIdx, 0, singleRow);
      else state.circuits.push(singleRow);
      state.c4Split = false;
    }
    state.validated[5] = false;
    saveState();
    renderPhase();
  }

  function renderPhase5(cont) {
    const isViv = state.admin.uso === "Vivienda";
    const hasC4Group = state.circuits.some(c => c.codigo === "C4" || /^C4\.[123]$/.test(c.codigo));
    const isC4Split = state.circuits.some(c => /^C4\.[123]$/.test(c.codigo));
    state.c4Split = isC4Split;

    const cRows = state.circuits.map((c, i) => {
      const pNom = num(c.potenciaW, 0);
      const isDesc = isDescargaActive(c);
      const pEff = isDesc ? Math.round(pNom * 1.8) : pNom;
      return `
      <tr>
        <td><input type="text" data-c="${i}" data-k="codigo" value="${esc(c.codigo)}" style="width:62px;text-align:center;"></td>
        <td><input type="text" data-c="${i}" data-k="nombre" value="${esc(c.nombre)}" style="min-width:145px;"></td>
        <td>
          <input type="number" inputmode="decimal" data-c="${i}" data-k="potenciaW" value="${esc(c.potenciaW)}" style="width:78px;">
          ${isDesc ? `<div style="font-size:0.68rem;color:var(--warn-text);font-weight:700;">×1,8 = ${pEff} W</div>` : ""}
        </td>
        <td style="text-align:center;">
          <input type="checkbox" data-c="${i}" data-k="descarga" ${isDesc ? "checked" : ""} title="Aplicar factor 1,8 solo en alumbrado de descarga">
        </td>
        <td><input type="number" inputmode="decimal" step="0.01" data-c="${i}" data-k="intensidad" value="${esc(c.intensidad)}" placeholder="Ib (A)" style="width:76px;"></td>
        <td>
          <select data-c="${i}" data-k="fAgrup" style="width:82px;">
            ${[1, 2, 3, 4, 6, 9].map(n => `<option value="${n}" ${String(c.fAgrup) === String(n) ? "selected" : ""}>${n} (${DATA.FACTORES_AGRUPAMIENTO[n]})</option>`).join("")}
          </select>
        </td>
        <td>
          <select data-c="${i}" data-k="seccion" style="width:70px;">
            <option value="">--</option>
            ${["1.5", "2.5", "4", "6", "10", "16"].map(s => `<option value="${s}" ${String(c.seccion) === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td><input type="text" data-c="${i}" data-k="seccionPE" value="${esc(c.seccionPE)}" placeholder="PE" style="width:62px;text-align:center;"></td>
        <td>
          <select data-c="${i}" data-k="aislamiento" style="width:96px;">
            <option value="450/750 V" ${c.aislamiento === "450/750 V" ? "selected" : ""}>450/750 V</option>
            <option value="0,6/1 kV" ${c.aislamiento === "0,6/1 kV" ? "selected" : ""}>0,6/1 kV</option>
          </select>
        </td>
        <td>
          <select data-c="${i}" data-k="metodo" style="width:152px;">
            ${DATA.METODOS_BT20.map(m => `<option value="${m.id}" ${c.metodo === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
          </select>
        </td>
        <td><input type="number" inputmode="decimal" data-c="${i}" data-k="longitud" value="${esc(c.longitud)}" style="width:66px;"></td>
        <td><input type="number" inputmode="decimal" step="0.01" data-c="${i}" data-k="cdtPct" value="${esc(c.cdtPct)}" placeholder="%" style="width:70px;"></td>
        <td>
          <select data-c="${i}" data-k="pia" style="width:72px;">
            <option value="">--</option>
            ${[10, 16, 20, 25, 32, 40].map(a => `<option value="${a}" ${String(c.pia) === String(a) ? "selected" : ""}>${a} A</option>`).join("")}
          </select>
        </td>
        <td><input type="number" inputmode="decimal" data-c="${i}" data-k="tubo" value="${esc(c.tubo)}" placeholder="Ø mm" style="width:68px;"></td>
        <td style="text-align:center;"><button type="button" class="btn btn-sm" data-del-c="${i}">✕</button></td>
      </tr>
    `;
    }).join("");

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 5 · Cálculo de Circuitos Internos y Selección de Tubos (Pág. 4 MTD CLM)</span>
          <span style="font-size:0.78rem;color:var(--muted);">ITC-BT-19, Anexo 2, ITC-BT-20, ITC-BT-21 y ITC-BT-25</span>
        </div>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-top:0;">
          Calcula y valida cada circuito interior: intensidad de empleo <em>Ib</em>, sección de fase y PE, calibre del PIA omnipolar (siempre ≥ <em>Ib</em> y ≤ <em>Iadm</em>), caída de tensión (≤ ${isViv ? "3 %" : "3 % alumbrado / 5 % fuerza"}) y diámetro exterior mínimo de tubo.
          ${state.circuits.some(c => c.descarga) ? `<br><span style="color:var(--warn-text);"><strong>Nota descarga:</strong> en circuitos marcados con <em>Desc. (×1,8)</em>, la tabla muestra la potencia nominal (W) y aplica automáticamente <code>P_cálc = 1,8 × P</code> tanto en <em>Ib</em> como en <em>ΔU (%)</em>.</span>` : ""}
        </p>

        ${(isViv || hasC4Group) ? `
        <div class="alert alert-info" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>Configuración del circuito C4 (Guía-BT-25, Nota 8 Tabla 1):</strong>
            <div style="font-size:0.80rem;margin-top:2px;">
              ${isC4Split
                ? "Dividido en 3 circuitos independientes (<strong>C4.1 Lavadora</strong>, <strong>C4.2 Lavavajillas</strong> y <strong>C4.3 Termo eléctrico</strong>) con sección mín. 2,5 mm², tubo Ø 20 mm y PIA máx. 16 A."
                : "Circuito único <strong>C4</strong> (sección mín. 4 mm², tubo Ø 20 mm y PIA 20 A). Puedes dividirlo en 3 circuitos independientes de 16 A / 2,5 mm²."}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${!isC4Split ? "btn-primary" : ""}" id="btn-c4-single">C4 único (4 mm² · 20 A)</button>
            <button type="button" class="btn btn-sm ${isC4Split ? "btn-primary" : ""}" id="btn-c4-split">Dividir en C4.1 / C4.2 / C4.3 (2,5 mm² · 16 A)</button>
          </div>
        </div>` : ""}

        <div class="table-scroll-hint">Desliza la tabla horizontalmente ↔ (la columna Cód. queda fija)</div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de cálculo de circuitos interiores">
          <table class="data-table table-circuits table-sticky-first">
            <thead>
              <tr>
                <th>Cód.</th>
                <th>Circuito</th>
                <th>P nom. (W)</th>
                <th>Desc. (×1,8)</th>
                <th>Ib (A)</th>
                <th>Agrup. (Tab. E)</th>
                <th>S Fase (mm²)</th>
                <th>S PE (mm²)</th>
                <th>Aisl.</th>
                <th>Tipo Inst. (BT-20)</th>
                <th>L (m)</th>
                <th>ΔU (%)</th>
                <th>PIA (A)</th>
                <th>Tubo (mm)</th>
                <th>—</th>
              </tr>
            </thead>
            <tbody>${cRows}</tbody>
          </table>
        </div>
        <button type="button" class="btn btn-sm" id="btn-add-circ">+ Añadir circuito</button>

        <details class="calc-drawer" style="margin-top:12px;">
          <summary style="cursor:pointer;font-weight:700;color:var(--navy);">Ayuda de cálculo Circuitos (calculadora de apoyo y fórmulas)</summary>
          <div style="margin-top:8px;font-size:0.82rem;">
            <p style="margin:0 0 8px;color:var(--text-secondary);">
              Fórmulas aplicadas en la validación: <code>Ib = P_cálc / V</code> (con <code>P_cálc = 1,8 · P</code> si descarga) y
              <code>ΔU(%) = [2 · P_cálc · L / (γ · S · V)] · (100 / V)</code> en monofásica (<code>γ = 48</code> para Cu PVC 70 °C; <code>45,5</code> para Cu XLPE 90 °C).
            </p>
            <div class="form-grid">
              <div class="field">
                <label for="hc-p">Potencia nominal P (W):</label>
                <input type="number" inputmode="decimal" id="hc-p" value="2300">
              </div>
              <div class="field">
                <label for="hc-l">Longitud L (m):</label>
                <input type="number" inputmode="decimal" id="hc-l" value="18">
              </div>
              <div class="field">
                <label for="hc-s">Sección S (mm²):</label>
                <select id="hc-s">
                  ${["1.5", "2.5", "4", "6", "10", "16"].map(s => `<option value="${s}" ${s === "2.5" ? "selected" : ""}>${s} mm²</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="hc-aisl">Aislamiento:</label>
                <select id="hc-aisl">
                  <option value="450/750 V">450/750 V (PVC 70 °C)</option>
                  <option value="0,6/1 kV">0,6/1 kV (XLPE 90 °C)</option>
                </select>
              </div>
              <div class="field">
                <label for="hc-agrup">Agrupamiento (Tabla E):</label>
                <select id="hc-agrup">
                  ${[1, 2, 3, 4, 6, 9].map(n => `<option value="${n}">${n} circ. (×${DATA.FACTORES_AGRUPAMIENTO[n]})</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="hc-desc">¿Lámparas de descarga (×1,8)?</label>
                <select id="hc-desc">
                  <option value="no">No (cos φ = 1)</option>
                  <option value="si">Sí (aplicar 1,8·W)</option>
                </select>
              </div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-hc-calc">Calcular valores orientativos</button>
            <div id="hc-out" style="margin-top:6px;font-weight:600;color:var(--clm-blue);"></div>
          </div>
        </details>

        ${renderHintSection(5)}
        ${renderFeedbackBox(5)}
        ${renderPhaseFooter(5)}
      </div>
    `;

    const btnC4Single = document.getElementById("btn-c4-single");
    const btnC4Split = document.getElementById("btn-c4-split");
    if (btnC4Single) btnC4Single.addEventListener("click", () => toggleC4Split(false));
    if (btnC4Split) btnC4Split.addEventListener("click", () => toggleC4Split(true));

    cont.querySelectorAll("[data-c]").forEach(inp => {
      inp.addEventListener("change", () => {
        const idx = Number(inp.dataset.c);
        const k = inp.dataset.k;
        state.circuits[idx][k] = inp.type === "checkbox" ? inp.checked : inp.value;
        saveState();
        if (k === "descarga" || k === "potenciaW") {
          renderPhase();
        }
      });
    });
    cont.querySelectorAll("[data-del-c]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (state.circuits.length <= 1) return;
        state.circuits.splice(Number(btn.dataset.delC), 1);
        saveState();
        renderPhase();
      });
    });
    document.getElementById("btn-add-circ").addEventListener("click", () => {
      const n = state.circuits.length + 1;
      state.circuits.push({
        codigo: `C${n}`, nombre: `Circuito ${n}`, potenciaW: 2000, tension: 230, fases: "Monofásica",
        intensidad: "", fAgrup: "1", seccion: "2.5", seccionN: "2.5", seccionPE: "2.5", material: "Cu",
        aislamiento: "450/750 V", metodo: "tubo_empotrado", longitud: "15", cdtPct: "", pia: "16", tubo: "20", diffIdx: 0, descarga: false
      });
      saveState();
      renderPhase();
    });

    document.getElementById("btn-hc-calc").addEventListener("click", () => {
      const pRaw = num(document.getElementById("hc-p").value, 0);
      const isDesc = document.getElementById("hc-desc").value === "si";
      const pCalc = isDesc ? pRaw * 1.8 : pRaw;
      const l = num(document.getElementById("hc-l").value, 0);
      const s = document.getElementById("hc-s").value;
      const aisl = document.getElementById("hc-aisl").value;
      const nAgr = num(document.getElementById("hc-agrup").value, 1);
      const fAgr = DATA.FACTORES_AGRUPAMIENTO[nAgr] || 1;
      const v = num(state.admin.tension, 230);
      const ib = round2(pCalc / v);
      const iadmBase = getIadm(s, "Cu", aisl, "Monofásica");
      const iadmCorr = round2(iadmBase * fAgr);
      const cdt = calcCdtPct(pCalc, l, s, v, "Cu", aisl, "Monofásica");
      const tMin = getMinTube(s, 3, "tubo_empotrado");
      document.getElementById("hc-out").textContent =
        `P cálc = ${round2(pCalc)} W | Ib = ${ib} A | Iadm corr. (${aisl}, ${nAgr} circ. ×${fAgr}) = ${iadmCorr} A | ΔU = ${cdt} % | Tubo mín. empotrado (3 cond.) = Ø ${tMin} mm`;
    });

    bindHintEvents(5);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      const errs = [];
      const guidedExp = (state.mode === "guided" && state.scenario && state.scenario.expected) ? state.scenario.expected : null;
      const sumRecC1 = (state.receptors || [])
        .filter(r => String(r.circuito || "").trim().toUpperCase() === "C1")
        .reduce((acc, r) => acc + num(r.ud, 0) * num(r.pUnit, 0), 0);

      state.circuits.forEach((c) => {
        const label = c.codigo || c.nombre || "Circuito";
        if (!c.seccion || !c.intensidad || !c.pia || c.cdtPct === "" || !c.seccionPE) {
          errs.push(`${label}: faltan campos por completar (Ib, Sección Fase/PE, ΔU % o PIA).`);
          return;
        }
        const metObj = DATA.METODOS_BT20.find(m => m.id === c.metodo);
        if (metObj && metObj.minV === "0,6/1 kV" && c.aislamiento === "450/750 V") {
          errs.push(`${label}: el método «${metObj.label}» requiere aislamiento 0,6/1 kV (ITC-BT-20).`);
        }

        if (guidedExp && guidedExp.circuitLengths) {
          const codeKey = /^C4\.[123]$/i.test(String(c.codigo || "")) ? "C4" : c.codigo;
          const expLen = guidedExp.circuitLengths[codeKey];
          if (expLen && Math.abs(num(c.longitud, 0) - num(expLen, 0)) > 0.5) {
            errs.push(`${label}: la longitud introducida (${c.longitud} m) no coincide con la del supuesto (${expLen} m). Ajústala y recalcula ΔU %.`);
          }
        }

        if (isViv && String(c.codigo || "").toUpperCase() === "C1" && sumRecC1 > 0 && num(c.potenciaW, 0) < sumRecC1) {
          errs.push(`${label}: la potencia de cálculo (${c.potenciaW} W) es inferior incluso a la suma real de receptores de C1 (${sumRecC1} W). No confundas la potencia de un único punto de la Tabla 1 de BT-25 con la potencia total del circuito.`);
        }

        const isDesc = isDescargaActive(c);
        const pEff = isDesc ? num(c.potenciaW) * 1.8 : num(c.potenciaW);
        const v = num(c.tension || state.admin.tension, 230);
        const ibTheo = c.fases === "Trifásica" ? pEff / (Math.sqrt(3) * v) : pEff / v;
        const ibUser = num(c.intensidad);
        const piaNum = num(c.pia, -1);
        const minIb = Math.max(0, ibTheo * 0.94 - 0.05);
        const maxIb = ibTheo * 1.06 + 0.05;
        if (ibUser < minIb || ibUser > maxIb) {
          if (Math.abs(ibUser - piaNum) < 0.05 && Math.abs(ibTheo - piaNum) >= 0.3) {
            errs.push(`${label}: has puesto en Ib (${ibUser} A) el calibre del PIA en lugar de la intensidad de empleo. Calcula Ib = ${round2(pEff)} W / ${v} V.`);
          } else {
            errs.push(`${label}: la Ib introducida (${ibUser} A) no corresponde con P=${c.potenciaW} W${isDesc ? " (×1,8 descarga = " + round2(pEff) + " W)" : " (sin ×1,8)"} a ${v} V. Revisa la fórmula Ib = P_cálc / V.`);
          }
        }

        const fAgr = DATA.FACTORES_AGRUPAMIENTO[num(c.fAgrup, 1)] || 1;
        const iadmCorr = round2(getIadm(c.seccion, c.material || "Cu", c.aislamiento, c.fases) * fAgr);
        if (ibUser > iadmCorr) {
          errs.push(`${label}: sobrecarga térmica: Ib (${ibUser} A) > Iadm corregida (${iadmCorr} A).`);
        }
        if (ibUser > num(c.pia)) {
          errs.push(`${label}: la intensidad de empleo Ib (${ibUser} A) supera el calibre del PIA (${c.pia} A). Ajusta la potencia o el circuito.`);
        }
        if (num(c.pia) > iadmCorr) {
          errs.push(`${label}: el calibre del PIA (${c.pia} A) no protege al cable (Iadm corregida = ${iadmCorr} A).`);
        }

        const minPE = getMinSeccionPE(c.seccion);
        if (num(c.seccionPE) < minPE) {
          errs.push(`${label}: la sección de protección PE (${c.seccionPE} mm²) debe ser ≥ ${minPE} mm² (UNE 20460-5-54).`);
        }

        // Reglas BT-25 si es vivienda con código estándar C1..C12 o subcircuito C4.1..C4.3
        const splitDef = DATA.C4_SPLIT_DEFS.find(d => d.codigo === c.codigo);
        if (isViv && splitDef) {
          if (num(c.seccion) < splitDef.minSecc) errs.push(`${label}: sección mínima para circuito individual C4.x según BT-25 Nota 8 es ${splitDef.minSecc} mm².`);
          if (num(c.pia) > splitDef.pia) errs.push(`${label}: calibre máximo PIA para circuito individual C4.x según BT-25 Nota 8 es ${splitDef.pia} A.`);
        } else if (isViv && DATA.CIRCUITOS_BT25[c.codigo]) {
          const ref = DATA.CIRCUITOS_BT25[c.codigo];
          if (num(c.seccion) < ref.minSecc) errs.push(`${label}: sección mínima reglamentaria según Tabla 1 BT-25 es ${ref.minSecc} mm².`);
          if (num(c.pia) > ref.pia) errs.push(`${label}: calibre máximo PIA según Tabla 1 BT-25 es ${ref.pia} A.`);
        }

        const isAlum = c.codigo === "C1" || c.codigo === "C6" || c.codigo === "L1" || c.codigo === "G1";
        const cdtLim = (isViv || isAlum) ? 3.0 : 5.0;
        const cdtUser = num(c.cdtPct);
        const gammaUsed = getGamma(c.material || "Cu", c.aislamiento);
        const gammaK = (c.material || "Cu") === "Al" ? 35 : 56;
        const cdtTheo = calcCdtPct(pEff, num(c.longitud), c.seccion, v, c.material || "Cu", c.aislamiento, c.fases, gammaUsed);
        const cdtTheoK = calcCdtPct(pEff, num(c.longitud), c.seccion, v, c.material || "Cu", c.aislamiento, c.fases, gammaK);
        const bestDiff = Math.min(Math.abs(cdtUser - cdtTheo), Math.abs(cdtUser - cdtTheoK));
        const cdtTol = Math.max(0.15, round2(Math.min(cdtTheo, cdtTheoK) * 0.15));
        if (cdtUser > cdtLim) {
          errs.push(`${label}: la caída de tensión (${cdtUser} %) supera el máximo reglamentario (${cdtLim} %).`);
        } else if (bestDiff > cdtTol) {
          errs.push(`${label}: la ΔU introducida (${cdtUser} %) se desvía del cálculo reglamentario (revisa con P_cálc=${round2(pEff)} W${isDesc ? " [×1,8 descarga]" : " [sin ×1,8]"}, L=${c.longitud} m, S=${c.seccion} mm², γ=${gammaUsed}).`);
        }

        if (metObj && metObj.tubeTable !== "none") {
          const minT = getMinTube(c.seccion, c.fases === "Trifásica" ? 5 : 3, c.metodo);
          const bt25T = splitDef ? splitDef.minTubo : ((isViv && DATA.CIRCUITOS_BT25[c.codigo]) ? DATA.CIRCUITOS_BT25[c.codigo].minTubo : 0);
          const reqT = Math.max(minT, bt25T);
          const tuboNum = num(c.tubo, 0);
          if (tuboNum < reqT) {
            errs.push(`${label}: diámetro de tubo insuficiente (${c.tubo || 0} mm); mínimo exigido Ø ${reqT} mm.`);
          } else if (!VALID_TUBE_DIAMETERS.includes(tuboNum)) {
            errs.push(`${label}: el diámetro de tubo (${c.tubo} mm) no es un calibre comercial normalizado (16, 20, 25, 32, 40 mm…).`);
          }
        }
      });

      finalizeValidation(5, errs, [
        `Todos los circuitos (${state.circuits.length}) validados en criterio térmico (Ib ≤ PIA ≤ Iadm), caída de tensión, sección PE y diámetro de tubo.`
      ]);
    });
    bindFooterNav(5);
  }

  // --- FASE 6 ---
  function renderPhase6(cont) {
    ensureDifferentialIntegrity();
    const cu = state.cuadro;
    const igaA = num(state.admin.iga, 25);
    const minTierra = getMinTierraSeccion();
    const hasC4SplitAny = state.circuits.some(c => /^C4\.[123]$/i.test(String(c.codigo || "").trim()));

    const diffRows = cu.diferenciales.map((d, idx) => {
      const counts = countEffectiveCircuitsForDiff(idx);
      const countLabel = counts.hasC4Split
        ? `${counts.effective} / 5 máx. (${counts.physical} PIAs · C4.x = 1)`
        : `${counts.effective} / 5 máx.`;
      return `<tr>
        <td><strong>${esc(d.id)}</strong></td>
        <td>
          <select data-diff="${idx}" data-dk="inA">
            ${[25, 40, 63, 80].map(a => `<option value="${a}" ${String(d.inA) === String(a) ? "selected" : ""}>${a} A</option>`).join("")}
          </select>
        </td>
        <td>
          <select data-diff="${idx}" data-dk="sensMa">
            ${[30, 300].map(s => `<option value="${s}" ${String(d.sensMa) === String(s) ? "selected" : ""}>${s} mA</option>`).join("")}
          </select>
        </td>
        <td>
          <select data-diff="${idx}" data-dk="tipo">
            ${["AC", "A", "F", "B"].map(t => `<option value="${t}" ${d.tipo === t ? "selected" : ""}>Tipo ${t}</option>`).join("")}
          </select>
        </td>
        <td style="text-align:center;font-weight:700;color:${counts.effective > 5 ? "var(--err-text)" : "var(--ok-text)"};">${countLabel}</td>
        <td style="text-align:center;">
          ${cu.diferenciales.length > 1 ? `<button type="button" class="btn btn-sm" data-del-diff="${idx}">✕</button>` : "—"}
        </td>
      </tr>`;
    }).join("");

    const circAssign = state.circuits.map((c, ci) => `
      <div style="display:inline-flex;align-items:center;gap:6px;background:var(--surface-sub);border:1px solid var(--border);border-radius:6px;padding:4px 8px;font-size:0.8rem;">
        <strong>${esc(c.codigo)}</strong>
        <select data-assign-c="${ci}" style="width:auto;padding:2px 6px;">
          ${cu.diferenciales.map((d, di) => `<option value="${di}" ${Number(c.diffIdx || 0) === di ? "selected" : ""}>${esc(d.id)}</option>`).join("")}
        </select>
      </div>
    `).join("");

    const maxS = Math.max(...cu.diferenciales.map(d => num(d.sensMa, 30))) / 1000;
    const raN = num(cu.ra, 0);
    const uLimN = num(cu.uLimiteTT, 24);
    const prodTT = round2(raN * maxS);
    const ttOkNow = raN > 0 && prodTT <= uLimN;
    const ttCls = !ttOkNow ? "err" : (raN > 37 ? "warn" : "ok");
    const ttMsg = raN <= 0
      ? `Introduce RA > 0 Ω para comprobar RA · Ia ≤ ${uLimN} V`
      : (!ttOkNow
          ? `RA · Ia = ${raN} × ${maxS} = ${prodTT} V (> ${uLimN} V · NO CUMPLE ITC-BT-24)`
          : (raN > 37
              ? `RA · Ia = ${raN} × ${maxS} = ${prodTT} V (≤ ${uLimN} V · Cumple BT-24 | ⚠ RA > 37 Ω: tierra alta según MT 2.80.12 ap. 2.7)`
              : `RA · Ia = ${raN} × ${maxS} = ${prodTT} V (≤ ${uLimN} V · CUMPLE)`));

    const svgStr = UNIFILAR.renderSVG(state);

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 6 · Cuadro CGMP, Coordinación TT y Esquema Unifilar (Pág. 5 MTD)</span>
          <span style="font-size:0.78rem;color:var(--muted);">ITC-BT-17, ITC-BT-18/19, ITC-BT-24 y Pág. 10 de mtd_clm.pdf</span>
        </div>

        <h4 style="margin:6px 0;color:var(--navy);">6.1. Características del Cuadro General de Mando y Protección (ITC-BT-17)</h4>
        <div class="form-grid">
          <div class="field">
            <label for="q-alt">Altura montaje desde suelo (m):</label>
            <input type="number" inputmode="decimal" step="0.05" id="q-alt" value="${esc(cu.alturaM)}">
            <span class="hint-sub">Viviendas: 1,4–2,0 m | Locales: ≥ 1,0 m</span>
          </div>
          <div class="field">
            <label for="q-ip">Grado IP / IK envolvente:</label>
            <div style="display:flex;gap:6px;">
              <input type="number" inputmode="decimal" id="q-ip" value="${esc(cu.ipEnvolvente)}" placeholder="IP (mín 30)">
              <input type="text" id="q-ik" aria-label="Grado IK envolvente" value="${esc(cu.ikEnvolvente)}" placeholder="IK (mín 07)">
            </div>
          </div>
          <div class="field">
            <label for="q-pdc">Poder de corte IGA (kA) — mín. 4,5 kA:</label>
            <input type="number" inputmode="decimal" step="0.5" id="q-pdc" value="${esc(cu.pdcKa)}">
          </div>
          <div class="field">
            <span class="field-label">Opciones CGMP (BT-17 / BT-23):</span>
            <label style="font-size:0.78rem;font-weight:400;"><input type="checkbox" id="q-icp" ${cu.icpIntegrado ? "checked" : ""}> ICP integrado en contador (RD 1110/2007)</label>
            <label style="font-size:0.78rem;font-weight:400;"><input type="checkbox" id="q-spd" ${cu.spd ? "checked" : ""}> Protector sobretensiones (ITC-BT-23)</label>
          </div>
        </div>

        <h4 style="margin:12px 0 6px;color:var(--navy);">6.2. Diferenciales (máx. 5 circuitos/ID) y Protección Esquema TT (ITC-BT-24)</h4>
        <div class="table-scroll-hint">Desliza la tabla horizontalmente ↔</div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de interruptores diferenciales">
          <table class="data-table table-medium">
            <thead>
              <tr><th>ID</th><th>Calibre In (≥ IGA ${igaA} A)</th><th>Sensibilidad IΔn</th><th>Tipo</th><th>Circuitos asignados</th><th>Quitar</th></tr>
            </thead>
            <tbody>${diffRows}</tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <button type="button" class="btn btn-sm" id="btn-add-diff">+ Añadir interruptor diferencial</button>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${circAssign}</div>
        </div>
        ${hasC4SplitAny ? `
        <div class="alert alert-info" style="margin-top:0;margin-bottom:10px;font-size:0.81rem;">
          <strong>Criterio Guía-BT-25 (Nota 8 Tabla 1):</strong> los subcircuitos <code>C4.1</code>, <code>C4.2</code> y <code>C4.3</code> asignados a un mismo interruptor diferencial computan conjuntamente como <strong>1 único circuito</strong> a efectos del límite de 5 circuitos por diferencial.
        </div>` : ""}

        <div class="form-grid" style="background:var(--surface-sub);padding:10px;border-radius:8px;border:1px solid var(--border);">
          <div class="field">
            <label for="q-ulim">Tensión límite convencional U (BT-24):</label>
            <select id="q-ulim">
              <option value="24" ${String(cu.uLimiteTT) === "24" ? "selected" : ""}>24 V (locales húmedos, baños, garajes o exteriores)</option>
              <option value="50" ${String(cu.uLimiteTT) === "50" ? "selected" : ""}>50 V (locales secos en condiciones normales)</option>
            </select>
          </div>
          <div class="field">
            <label for="q-ra">Resistencia de puesta a tierra RA (Ω):</label>
            <input type="number" inputmode="decimal" step="0.1" id="q-ra" value="${esc(cu.ra)}">
            <span class="hint-sub">Debe cumplir RA·Ia ≤ U (rec. ≤ 37 Ω según i-DE MT 2.80.12 ap. 2.7)</span>
          </div>
          <div class="field">
            <label for="q-le">Línea de Enlace Tierra (mm² Cu):</label>
            <input type="number" inputmode="decimal" id="q-le" value="${esc(cu.lineaEnlacePe)}" placeholder="Enlace (ej. 16)">
            <span class="hint-sub">Mín. ${minTierra} mm² Cu (ITC-BT-18 Tabla 1 · MT 2.80.12)</span>
          </div>
          <div class="field">
            <label for="q-lp">Línea Principal Tierra (mm² Cu):</label>
            <input type="number" inputmode="decimal" id="q-lp" value="${esc(cu.lineaPrincipalPe)}" placeholder="Principal (ej. 16)">
            <span class="hint-sub">Mín. ${minTierra} mm² Cu (ITC-BT-18 · ITC-BT-19 Tabla 2)</span>
          </div>
          <div class="field">
            <span class="field-label">Comprobación rápida RA · Ia ≤ U:</span>
            <div class="tt-check-box ${ttCls}">${esc(ttMsg)}</div>
          </div>
        </div>

        <h4 style="margin:14px 0 6px;color:var(--navy);">6.3. Esquema Unifilar generado dinámicamente (listo para pegar en Plantilla_MTD_CLM_Taller.docx)</h4>
        <div class="table-scroll-hint">Desliza horizontalmente para recorrer el esquema unifilar ↔</div>
        <div class="svg-scroll" id="unifilar-container">${svgStr}</div>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" id="btn-dl-png">Descargar Esquema Unifilar (.PNG)</button>
          <button type="button" class="btn btn-sm" id="btn-dl-svg">Descargar Esquema Unifilar (.SVG)</button>
          <button type="button" class="btn btn-sm" id="btn-dl-dxf">Descargar Esquema Unifilar (.DXF)</button>
        </div>

        ${renderHintSection(6)}
        ${renderFeedbackBox(6)}
        ${renderPhaseFooter(6)}
      </div>
    `;

    // Live updates for cuadro fields -> redraw unifilar
    const syncAndRedraw = () => {
      cu.alturaM = document.getElementById("q-alt").value;
      cu.ipEnvolvente = String(document.getElementById("q-ip").value || "").replace(/^IP\s*/i, "").trim();
      cu.ikEnvolvente = String(document.getElementById("q-ik").value || "").replace(/^IK\s*/i, "").trim();
      cu.pdcKa = document.getElementById("q-pdc").value;
      cu.icpIntegrado = document.getElementById("q-icp").checked;
      cu.spd = document.getElementById("q-spd").checked;
      cu.uLimiteTT = document.getElementById("q-ulim").value;
      cu.ra = document.getElementById("q-ra").value;
      state.ensayos.ra = cu.ra;
      cu.lineaEnlacePe = document.getElementById("q-le").value;
      cu.lineaPrincipalPe = document.getElementById("q-lp").value;
      saveState();
      document.getElementById("unifilar-container").innerHTML = UNIFILAR.renderSVG(state);
    };
    ["q-alt", "q-ip", "q-ik", "q-pdc", "q-icp", "q-spd", "q-ulim", "q-ra", "q-le", "q-lp"].forEach(id => {
      document.getElementById(id).addEventListener("change", () => {
        syncAndRedraw();
        invalidatePhase(6);
        saveState();
        updateHeaderUI();
        renderStepper();
        renderPhase();
      });
    });

    cont.querySelectorAll("[data-diff]").forEach(sel => {
      sel.addEventListener("change", () => {
        cu.diferenciales[Number(sel.dataset.diff)][sel.dataset.dk] = sel.value;
        invalidatePhase(6);
        saveState();
        updateHeaderUI();
        renderStepper();
        renderPhase();
      });
    });
    cont.querySelectorAll("[data-del-diff]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (cu.diferenciales.length <= 1) return;
        const idx = Number(btn.dataset.delDiff);
        cu.diferenciales.splice(idx, 1);
        state.circuits.forEach(c => {
          const dIdx = Number(c.diffIdx || 0);
          if (dIdx === idx) c.diffIdx = 0;
          else if (dIdx > idx) c.diffIdx = dIdx - 1;
        });
        cu.diferenciales.forEach((d, i) => { d.id = `ID${i + 1}`; });
        invalidatePhase(6);
        saveState();
        updateHeaderUI();
        renderStepper();
        renderPhase();
      });
    });
    document.getElementById("btn-add-diff").addEventListener("click", () => {
      cu.diferenciales.forEach((d, i) => { d.id = `ID${i + 1}`; });
      const nextN = cu.diferenciales.length + 1;
      cu.diferenciales.push({ id: `ID${nextN}`, inA: normalizeDiffInA(igaA || 40), sensMa: "30", tipo: "A" });
      invalidatePhase(6);
      saveState();
      updateHeaderUI();
      renderStepper();
      renderPhase();
    });
    cont.querySelectorAll("[data-assign-c]").forEach(sel => {
      sel.addEventListener("change", () => {
        state.circuits[Number(sel.dataset.assignC)].diffIdx = Number(sel.value);
        invalidatePhase(6);
        saveState();
        updateHeaderUI();
        renderStepper();
        renderPhase();
      });
    });

    document.getElementById("btn-dl-svg").addEventListener("click", () => {
      UNIFILAR.downloadSVG(UNIFILAR.renderSVG(state), `Unifilar_${state.scenario?.code || "MTD_CLM"}.svg`);
    });
    document.getElementById("btn-dl-png").addEventListener("click", () => {
      UNIFILAR.downloadPNG(UNIFILAR.renderSVG(state), `Unifilar_${state.scenario?.code || "MTD_CLM"}.png`);
      state.exportsLog = Object.assign({}, state.exportsLog, { unifilarPng: true });
      saveState();
    });
    document.getElementById("btn-dl-dxf").addEventListener("click", () => {
      UNIFILAR.downloadDXF(UNIFILAR.renderDXF(state), `Unifilar_${state.scenario?.code || "MTD_CLM"}.dxf`);
      state.exportsLog = Object.assign({}, state.exportsLog, { unifilarDxf: true });
      saveState();
    });

    bindHintEvents(6);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      syncAndRedraw();
      const errs = [];
      const alt = num(cu.alturaM);
      if (state.admin.uso === "Vivienda" && (alt < 1.4 || alt > 2.0)) {
        errs.push("ITC-BT-17 ap. 1.1: en viviendas la altura del cuadro debe estar comprendida entre 1,40 m y 2,00 m.");
      } else if (state.admin.uso !== "Vivienda" && alt < 1.0) {
        errs.push("ITC-BT-17 ap. 1.1: en locales comerciales/industriales la altura mínima del cuadro es 1,00 m.");
      }
      const ipNum = num(String(cu.ipEnvolvente || "").replace(/^IP\s*/i, "").trim(), 0);
      const ikNum = num(String(cu.ikEnvolvente || "").replace(/^IK\s*/i, "").trim(), 0);
      if (ipNum < 30 || ikNum < 7) {
        errs.push("ITC-BT-17 ap. 1.2: la envolvente del cuadro debe cumplir mínimo IP30 e IK07.");
      }
      if (num(cu.pdcKa) < 4.5) {
        errs.push("ITC-BT-17 ap. 1.3: el IGA debe tener un poder de corte mínimo de 4,5 kA (4 500 A).");
      }

      cu.diferenciales.forEach((d, idx) => {
        if (num(d.inA) < igaA) errs.push(`${d.id}: su intensidad asignada (${d.inA} A) no puede ser inferior al IGA (${igaA} A).`);
        if (state.admin.uso === "Vivienda" && num(d.sensMa) > 30) errs.push(`${d.id}: en viviendas todos los circuitos deben estar protegidos por diferencial ≤ 30 mA (ITC-BT-25).`);
        const counts = countEffectiveCircuitsForDiff(idx);
        if (counts.effective > 5) {
          errs.push(`${d.id}: tiene ${counts.effective} circuitos equivalentes asignados (${counts.physical} PIAs). La ITC-BT-25 limita a un máximo de 5 circuitos por diferencial (pista: pasa ${counts.effective - 5} circuito(s) a otro diferencial).`);
        }
      });

      const minTierraReq = getMinTierraSeccion();
      const leSec = num(cu.lineaEnlacePe, 0);
      const lpSec = num(cu.lineaPrincipalPe, 0);
      if (leSec < minTierraReq) {
        errs.push(`Línea de Enlace de tierra insuficiente (${leSec || 0} mm²): según ITC-BT-18 Tabla 1, ITC-BT-19 Tabla 2 e i-DE MT 2.80.12 ap. 2.7 debe ser ≥ ${minTierraReq} mm² Cu (solución recomendada: ${minTierraReq} mm² Cu).`);
      }
      if (lpSec < minTierraReq) {
        errs.push(`Línea Principal de Tierra insuficiente (${lpSec || 0} mm²): según ITC-BT-18, ITC-BT-19 Tabla 2 e i-DE MT 2.80.12 ap. 2.7 debe ser ≥ ${minTierraReq} mm² Cu para tu DI de ${state.enlace.diSeccion || "?"} mm² (solución recomendada: ${minTierraReq} mm² Cu).`);
      }

      const requires24V = state.particular.hasBathroom || state.particular.isGarage || state.phase1.tipoGrupo === "local_humedo";
      if (requires24V && num(cu.uLimiteTT) > 24) {
        errs.push("ITC-BT-24 ap. 4.1.2: al existir locales húmedos/baño/garaje debe verificarse la tensión límite más restrictiva U = 24 V.");
      }
      const maxIa = Math.max(...cu.diferenciales.map(d => num(d.sensMa, 30))) / 1000;
      const raVal = num(cu.ra, 0);
      if (raVal <= 0) {
        errs.push("Introduce un valor válido de resistencia de puesta a tierra RA (> 0 Ω).");
      } else if (raVal * maxIa > num(cu.uLimiteTT, 24)) {
        errs.push(`Incumplimiento esquema TT (ITC-BT-24): RA·Ia = ${round2(raVal * maxIa)} V supera U = ${cu.uLimiteTT} V (con Ia = ${maxIa} A, máximo permitido RA ≤ ${Math.floor(num(cu.uLimiteTT, 24) / maxIa)} Ω).`);
      }

      state.ensayos.ra = cu.ra;
      const okMsgs = [
        `Cuadro CGMP, coordinación diferencial (≤ 5 circ./ID), línea de tierra (≥ ${minTierraReq} mm² Cu) y condición TT (RA·Ia = ${round2(raVal * maxIa)} V ≤ ${cu.uLimiteTT} V) validados.`
      ];
      if (errs.length === 0 && raVal > 37) {
        okMsgs.push(`Aviso orientativo: aunque ${raVal} Ω cumple ITC-BT-24 con diferencial de ${maxIa * 1000} mA, i-DE MT 2.80.12 ap. 2.7 recomienda RA ≤ 37 Ω (sin pararrayos) para una puesta a tierra óptima.`);
      }
      if (errs.length === 0 && state.mode === "guided" && state.scenario && state.scenario.expected && state.scenario.expected.raSimulada) {
        const expRa = num(state.scenario.expected.raSimulada, 0);
        if (expRa > 0 && Math.abs(raVal - expRa) > 0.5) {
          okMsgs.push(`Aviso del supuesto: la resistencia de puesta a tierra medida asignada a tu caso era RA = ${expRa} Ω (has introducido ${raVal} Ω).`);
        }
      }
      finalizeValidation(6, errs, okMsgs);
    });
    bindFooterNav(6);
  }

  // --- FASE 7 ---
  function computeCrossAudit() {
    ensureDifferentialIntegrity();
    const a = state.admin;
    const e = state.enlace;
    const cu = state.cuadro;
    const en = state.ensayos;
    const pInst = calcTotalPotenciaInstalada();
    const maxIa = Math.max(...cu.diferenciales.map(d => num(d.sensMa, 30))) / 1000;
    const maxCircPerDiff = Math.max(...cu.diferenciales.map((_, idx) => countEffectiveCircuitsForDiff(idx).effective));
    const minTierra = getMinTierraSeccion();
    const tierraSecOk = num(cu.lineaEnlacePe) >= minTierra && num(cu.lineaPrincipalPe) >= minTierra;
    const raEff = num(en.ra || cu.ra, 0);
    const uLim = num(cu.uLimiteTT, 24);
    const vContact = round2(raEff * maxIa);
    const ttOk = raEff > 0 && vContact <= uLim;
    const raHighWarn = ttOk && raEff > 37;
    const eHardOk = num(cu.pdcKa) >= 4.5 && maxCircPerDiff <= 5 && ttOk && tierraSecOk;

    const items = [
      {
        title: "A. Encuadre ITC-BT-04 / BT-05",
        status: state.validated[1] ? "ok" : "warn",
        detail: state.validated[1] ? "Admisible por MTD y sin OCA inicial." : "Fase 1 pendiente de validación."
      },
      {
        title: "B. Coherencia CIE ↔ MTD ↔ Unifilar",
        status: (a.potenciaPrevista && a.iga && e.diSeccion && pInst > 0) ? "ok" : "err",
        detail: `P. Prevista: ${a.potenciaPrevista || "?"} W | P. Instalada: ${pInst} W | IGA: ${a.iga || "?"} A | DI: ${e.diSeccion || "?"} mm²`
      },
      {
        title: "C. Previsión de cargas ITC-BT-10",
        status: state.validated[2] ? "ok" : "warn",
        detail: `Grado: ${a.grado || "—"} | Superficie: ${a.superficie || "?"} m² | Aforo: ${a.aforo || "?"} pers.`
      },
      {
        title: "D. Enlace, secciones, ΔU y tubos",
        status: (state.validated[4] && state.validated[5]) ? "ok" : "warn",
        detail: `CGP/CPM: ${e.cgpTipo || "?"} (${e.fusibleA || "?"} A) | DI ${e.diSeccion || "?"} mm² (${e.diAislamiento || "?"}), ΔU DI=${e.diCdt || "?"}% | ${state.circuits.length} circuitos.`
      },
      {
        title: "E. Cuadro CGMP, tierras y esquema TT",
        status: !eHardOk ? "err" : (raHighWarn ? "warn" : "ok"),
        blocking: !eHardOk,
        detail: `PdC ${cu.pdcKa} kA | Máx. ${maxCircPerDiff} circ. equiv./ID | Tierras ${cu.lineaEnlacePe || "?"}/${cu.lineaPrincipalPe || "?"} mm² (mín. ${minTierra}) | RA·Ia = ${vContact} V ${ttOk ? "≤" : ">"} ${uLim} V${raHighWarn ? " (⚠ RA > 37 Ω rec.)" : ""}.`
      },
      {
        title: "F. Ensayos UNE 20-460 (Bloque 04 CIE)",
        status: (en.continuidadPE === "SI" && en.botonTest === "SI" && num(en.rAislCond) >= 0.5 && num(en.rAislTierra) >= 0.5 && num(en.tiempoIdn) > 0 && num(en.tiempoIdn) <= 300 && num(en.tiempo5Idn) > 0 && num(en.tiempo5Idn) <= 40 && num(en.tiempo5Idn) <= num(en.tiempoIdn)) ? "ok" : "err",
        detail: `R_aisl(cond)=${en.rAislCond || "?"} MΩ | R_aisl(tierra)=${en.rAislTierra || "?"} MΩ | T_ID=${en.tiempoIdn || "?"}/${en.tiempo5Idn || "?"} ms.`
      }
    ];
    return items.map((it, idx) => Object.assign({ blocking: idx < 5 ? (it.blocking !== undefined ? it.blocking : it.status !== "ok") : it.status !== "ok" }, it));
  }

  function buildDocxReportTexts() {
    const a = state.admin;
    const e = state.enlace;
    const cu = state.cuadro;
    const en = state.ensayos;
    const pInst = calcTotalPotenciaInstalada();
    const minSens = Math.min(...cu.diferenciales.map(d => num(d.sensMa, 30)));
    const maxSens = Math.max(...cu.diferenciales.map(d => num(d.sensMa, 30)));
    const maxInDiff = Math.max(...cu.diferenciales.map(d => num(d.inA, 25)));
    const raEff = num(en.ra || cu.ra, 0);
    const vContact = round2(raEff * (maxSens / 1000));
    const ttCumple = raEff > 0 && vContact <= num(cu.uLimiteTT, 24);
    const originNote = (state.importedFromVersion && state.importedFromVersion !== APP_VERSION)
      ? ` (migrado desde ${state.importedFromVersion})`
      : "";

    const cieText = [
      `01 TITULAR: ${a.titular}  |  NIF/NIE: ${a.nif}`,
      `02 EMPLAZAMIENTO: ${a.direccion} | CP: ${a.cp} | Localidad: ${a.localidad} | Provincia: ${a.provincia}`,
      `   Ref. Catastral: ${a.refCatastral} | UTM (ETRS89) X:${a.utmX || "—"} Y:${a.utmY || "—"} | CUPS: ${a.cups}`,
      `03 DATOS INSTALACIÓN: ${a.instalacionTipo === "N" ? "Nueva" : a.instalacionTipo === "A" ? "Ampliación" : "Modificación"} | Uso: ${a.uso}`,
      `   Potencia instalada: ${pInst} W | Tensión: ${a.tension} V | Sección DI/LGA: ${e.diSeccion} mm²`,
      `   RD 1890/2008 Alumbrado Exterior: ${a.rd1890 || "NO"} | Maxímetro no interrumpible: No aplica`,
      `04 EXAMEN UNE 20-460: Fecha: ${en.fecha} | R_aisl entre conductores: ${en.rAislCond} MΩ (${num(en.rAislCond) * 1e6} Ω)`,
      `   R_aisl con tierra: ${en.rAislTierra} MΩ (${num(en.rAislTierra) * 1e6} Ω) | R puesta a tierra: ${en.ra} Ω`,
      `05 DOCUMENTACIÓN ADJUNTA: [X] Memoria técnica de diseño`,
      `06 EMPRESA/DISTRIBUIDORA: ${a.empresaInst} (Reg: ${a.regEmpresa}) | Instalador: ${a.instalador} | Distribuidora: ${a.distribuidora}`,
      `--- Generado con Asistente MTD/CIE CLM · ${APP_VERSION}${originNote} ---`
    ].join("\n");

    const mtdP1 = [
      `Titular: ${a.titular} (${a.nif}) | Emplazamiento: ${a.localidad}, ${a.direccion}`,
      `Tensión: ${a.tension} V | Potencia prevista: ${a.potenciaPrevista} W | IGA/ICPM: ${a.iga} A | R tierra: ${en.ra || cu.ra} Ohm`,
      `Instalación: ${a.instalacionTipo} | Uso: ${a.uso} (${a.grado}) | Superficie: ${a.superficie} m² | Aforo: ${a.aforo} personas`,
      `Acometida: Conexión ${e.acometidaPunto} | Tipo ${e.acometidaTipo} | Sección ${e.acometidaSeccion} mm² ${e.acometidaMaterial}`,
      `CGP/CPM: ${e.cgpTipo} | In Cartucho: ${e.fusibleA || "—"} A | DI: ${e.diMaterial} ${e.diAislamiento}, S = ${e.diSeccion} mm²`,
      `Módulo/Medida: ${e.moduloTipo} | Situación: ${e.moduloSituacion}`,
      `Protección: IGA In=${a.iga} A (PdC ${cu.pdcKa} kA) | ID In=${maxInDiff} A | Sensibilidad If=${minSens} mA`,
      `Puesta a tierra: ${cu.electrodosNum} ${cu.electrodosTipo} | Línea enlace: ${cu.lineaEnlacePe} mm² Cu | Línea principal: ${cu.lineaPrincipalPe} mm² Cu`,
      `Versión asistente: ${APP_VERSION}${originNote}`
    ].join("\n");

    const metDiLabel = (DATA.METODOS_BT20.find(m => m.id === e.diMetodo) || {}).label || e.diMetodo;
    const mtdP2 = [
      `RELACIÓN NOMINAL DE RECEPTORES (Suma = ${pInst} W):`,
      ...state.receptors.map(r => `  - [${r.circuito}] ${r.desc}: ${r.ud} × ${r.pUnit} W = ${num(r.ud)*num(r.pUnit)} W (Regl.: ${r.regl})`),
      ``,
      `MEMORIA DESCRIPTIVA ORIENTATIVA (copiar en pág. 2 de Plantilla_MTD_CLM_Taller.docx):`,
      `1. Objeto y encuadre (ITC-BT-04): Instalación eléctrica de baja tensión para ${a.uso} (${a.superficie} m², aforo ${a.aforo} pers.) en ${a.localidad}, tramitada mediante MTD al no superar los límites del ap. 3.1 de la ITC-BT-04.`,
      `2. Suministro y cargas (ITC-BT-08/10): Suministro ${a.fases.toLowerCase()} a ${a.tension} V / 50 Hz, esquema de distribución TT. Grado/previsión «${a.grado}» con Potencia Prevista de ${a.potenciaPrevista} W (IGA ${a.iga} A) y Potencia Instalada de ${pInst} W.`,
      `3. Instalación de enlace (ITC-BT-12 a 16): Acometida ${e.acometidaTipo.toLowerCase()} desde ${e.acometidaPunto}, ${e.cgpTipo} (fusible ${e.fusibleA || "—"} A), ${e.tieneLGA === "SI" ? `LGA ${e.lgaSeccion} mm² Cu (ΔU ${e.lgaCdt}%)` : "sin LGA por suministro único"}, DI de ${e.diSeccion} mm² ${e.diMaterial} (${e.diAislamiento}) instalada ${metDiLabel.toLowerCase()} en L=${e.diLongitud} m (ΔU=${e.diCdt}%, tubo Ø${e.diTubo} mm).`,
      `4. Cuadro CGMP (ITC-BT-17): Envolvente IP${cu.ipEnvolvente}/IK${cu.ikEnvolvente} situada a ${cu.alturaM} m, con IGA omnipolar de ${a.iga} A (PdC ${cu.pdcKa} kA), ${cu.diferenciales.length} diferencial(es) de ${minSens} mA (${cu.diferenciales.map(d => `${d.id}:${d.inA}A Tipo ${d.tipo}`).join(", ")}) y PIAs omnipolares.${state.c4Split ? " Circuito C4 desdoblado en 3 circuitos independientes (C4.1 Lavadora, C4.2 Lavavajillas y C4.3 Termo eléctrico) de 2,5 mm² y PIA 16 A (Nota 8 Tabla 1 BT-25)." : ""}`,
      `5. Puesta a tierra y protección TT (ITC-BT-18/24): Toma de tierra mediante ${cu.electrodosNum} ${cu.electrodosTipo.toLowerCase()}, línea enlace ${cu.lineaEnlacePe} mm² Cu y principal ${cu.lineaPrincipalPe} mm² Cu. Con RA medida = ${en.ra || cu.ra} Ω, ${ttCumple ? "se cumple" : "NO cumple"} RA·Ia = ${vContact} V ${ttCumple ? "≤" : ">"} ${cu.uLimiteTT} V.`,
      state.particular.hasBathroom ? `6. Baños/Duchas (ITC-BT-27): Volúmenes 0–3 delimitados en croquis con grados IPX7/IPX4/IPX1 y conexión equipotencial local suplementaria.` : "",
      state.particular.hasEmergency ? `6. Alumbrado de seguridad (ITC-BT-28): Evacuación ≥ ${state.particular.emergLux} lux y autonomía ≥ ${state.particular.emergAutonomia} h.` : "",
      state.particular.isGarage ? `6. Garaje ≤ 5 plazas (ITC-BT-29 Anexo III): Ventilación natural suficiente para desclasificación y cableado protegido según altura.` : ""
    ].filter(Boolean).join("\n");

    const mtdP34 = [
      `RESUMEN ENLACE (Pág. 3 MTD):`,
      `DI: P=${e.diPotenciaKw} kW | U=${e.diTension} V | Ib=${e.diIntensidad} A | S=${e.diSeccion} mm² ${e.diMaterial} | Aisl=${e.diAislamiento} | Inst=${metDiLabel} | L=${e.diLongitud} m | ΔU=${e.diCdt}% | Fus=${e.fusibleA} A | IGA=${a.iga} A | ID=${maxInDiff} A`,
      ``,
      `RESUMEN CIRCUITOS INTERNOS (Pág. 4 MTD):`,
      ...state.circuits.map(c => {
        const mLbl = (DATA.METODOS_BT20.find(m => m.id === c.metodo) || {}).label || c.metodo;
        const pNote = isDescargaActive(c) ? `${c.potenciaW} W (×1,8 = ${Math.round(num(c.potenciaW)*1.8)} W)` : `${c.potenciaW} W`;
        return `  - ${c.codigo} (${c.nombre}): P=${pNote} | Ib=${c.intensidad} A | S=${c.seccion}/${c.seccionPE} mm² ${c.material} | ${c.aislamiento} | ${mLbl} | L=${c.longitud} m | ΔU=${c.cdtPct}% | PIA=${c.pia} A | Tubo Ø${c.tubo} mm`;
      })
    ].join("\n");

    return { cieText, mtdP1, mtdP2, mtdP34 };
  }

  function renderPhase7(cont) {
    const en = state.ensayos;
    const audit = computeCrossAudit();
    const rep = buildDocxReportTexts();
    const showFieldErrors = Boolean(state.feedback[7] && state.feedback[7].status === "err");
    const maxIaGlobal = Math.max(...state.cuadro.diferenciales.map(d => num(d.sensMa, 30))) / 1000;
    const uLimGlobal = num(state.cuadro.uLimiteTT, 24);

    function getPhase7FieldInvalidFlags() {
      return {
        "en-cont": en.continuidadPE !== "SI",
        "en-ac": num(en.rAislCond) < 0.5,
        "en-at": num(en.rAislTierra) < 0.5,
        "en-ra": num(en.ra) <= 0 || num(en.ra) * maxIaGlobal > uLimGlobal,
        "en-t1": num(en.tiempoIdn) <= 0 || num(en.tiempoIdn) > 300,
        "en-t5": num(en.tiempo5Idn) <= 0 || num(en.tiempo5Idn) > 40 || (num(en.tiempoIdn) > 0 && num(en.tiempo5Idn) > num(en.tiempoIdn)),
        "en-test": en.botonTest !== "SI"
      };
    }
    const invalidFlags = showFieldErrors ? getPhase7FieldInvalidFlags() : {};
    const invCls = (id) => (invalidFlags[id] ? "field-invalid" : "");
    const invAttr = (id) => `aria-invalid="${invalidFlags[id] ? "true" : "false"}"`;
    const statusPillHtml = state.validated[7]
      ? `<span id="report-status-pill" class="status-pill status-ok">✓ Auditoría superada · Listo para copiar/imprimir</span>`
      : `<span id="report-status-pill" class="status-pill status-warn">Borrador · Pendiente de validar en 7.1–7.2</span>`;
    const guidedExp7 = (state.mode === "guided" && state.scenario && state.scenario.expected) ? state.scenario.expected : null;
    const valCount7 = [1, 2, 3, 4, 5, 6, 7].filter(p => state.validated[p]).length;
    const expLog = state.exportsLog || {};
    const hasUnifilarDl = Boolean(expLog.unifilarPng || expLog.unifilarDxf);

    cont.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Fase 7 · Verificaciones en Taller (UNE 20-460), Auditoría y Exportación</span>
          <span style="font-size:0.78rem;color:var(--muted);">Bloque 04 CIE + Traslado a Plantillas .DOCX</span>
        </div>

        <h4 style="margin:6px 0;color:var(--navy);">7.1. Registro de ensayos reales en panel / taller (UNE 20-460 / ITC-BT-19 / BT-24)</h4>
        ${guidedExp7 ? `
        <div class="alert alert-info" style="margin:6px 0 10px;">
          <strong>Lecturas simuladas del comprobador multifunción para tu supuesto:</strong>
          R<sub>aisl</sub> entre conductores = <strong>${esc(guidedExp7.rAislCond)} MΩ</strong> ·
          R<sub>aisl</sub> con tierra = <strong>${esc(guidedExp7.rAislTierra)} MΩ</strong> ·
          Resistencia de tierra R<sub>A</sub> = <strong>${esc(guidedExp7.raSimulada)} Ω</strong>.
          <span style="display:block;font-size:0.80rem;margin-top:2px;">Introdúcelas abajo (o tus medidas reales si estás verificando un panel físico) y comprueba si cumplen los límites UNE 20-460 (tiempos de disparo IΔn ≤ 300 ms y 5·IΔn ≤ 40 ms).</span>
        </div>` : ""}
        <div class="form-grid">
          <div class="field">
            <label for="en-fecha">Fecha de verificación sin tensión:</label>
            <input type="date" id="en-fecha" value="${esc(en.fecha)}">
          </div>
          <div class="field">
            <label for="en-cont">Continuidad PE y equipotencialidad:</label>
            <select id="en-cont" class="${invCls("en-cont")}" ${invAttr("en-cont")}>
              <option value="SI" ${en.continuidadPE === "SI" ? "selected" : ""}>Verificada (APTO)</option>
              <option value="NO" ${en.continuidadPE === "NO" ? "selected" : ""}>No verificada / Fallo</option>
            </select>
          </div>
          <div class="field">
            <label for="en-ac">R. aislamiento entre conductores (MΩ a 500 Vcc · valor alto, mín. 0,5 MΩ):</label>
            <input type="number" inputmode="decimal" step="0.01" id="en-ac" class="${invCls("en-ac")}" ${invAttr("en-ac")} value="${esc(en.rAislCond)}" placeholder="Mín. 0,5 MΩ">
          </div>
          <div class="field">
            <label for="en-at">R. aislamiento con tierra (MΩ a 500 Vcc · valor alto, mín. 0,5 MΩ):</label>
            <input type="number" inputmode="decimal" step="0.01" id="en-at" class="${invCls("en-at")}" ${invAttr("en-at")} value="${esc(en.rAislTierra)}" placeholder="Mín. 0,5 MΩ">
          </div>
          <div class="field">
            <label for="en-ra">Resistencia de puesta a tierra RA medida (Ω · valor bajo, rec. ≤ 37 Ω):</label>
            <input type="number" inputmode="decimal" step="0.1" id="en-ra" class="${invCls("en-ra")}" ${invAttr("en-ra")} value="${esc(en.ra)}">
          </div>
          <div class="field">
            <label for="en-t1">Disparo ID a IΔn (ms) — máx. 300 ms:</label>
            <input type="number" inputmode="decimal" id="en-t1" class="${invCls("en-t1")}" ${invAttr("en-t1")} value="${esc(en.tiempoIdn)}" placeholder="Máx. 300 ms">
          </div>
          <div class="field">
            <label for="en-t5">Disparo ID a 5·IΔn (ms) — máx. 40 ms:</label>
            <input type="number" inputmode="decimal" id="en-t5" class="${invCls("en-t5")}" ${invAttr("en-t5")} value="${esc(en.tiempo5Idn)}" placeholder="Máx. 40 ms">
          </div>
          <div class="field">
            <label for="en-test">Prueba botón Test diferencial:</label>
            <select id="en-test" class="${invCls("en-test")}" ${invAttr("en-test")}>
              <option value="SI" ${en.botonTest === "SI" ? "selected" : ""}>Dispara correctamente</option>
              <option value="NO" ${en.botonTest === "NO" ? "selected" : ""}>No dispara</option>
            </select>
          </div>
        </div>

        <h4 style="margin:14px 0 8px;color:var(--navy);">7.2. Auditoría automática cruzada (basada en Checklist_Revision_Tecnica_MTD_CLM.docx)</h4>
        <div class="audit-grid">
          ${audit.map(it => `<div class="audit-item ${it.status}">
            <strong>${esc(it.title)}</strong>
            <div style="margin-top:3px;">${esc(it.detail)}</div>
          </div>`).join("")}
        </div>

        ${renderHintSection(7)}
        ${renderFeedbackBox(7)}
        ${renderPhaseFooter(7)}
      </div>

      <div class="card">
        <div class="card-title">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>7.3. Informe Final para trasladar a Plantilla_MTD_CLM_Taller.docx y Plantilla_CIE_CLM_Taller.docx</span>
            ${statusPillHtml}
          </div>
          <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-success" id="btn-export-json-7">Exportar .JSON (entrega obligatoria)</button>
            <button type="button" class="btn btn-sm" id="btn-dl-png-7">Descargar Unifilar (.PNG)</button>
            <button type="button" class="btn btn-sm" id="btn-dl-dxf-7">Descargar Unifilar (.DXF)</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-print-report">Imprimir / Guardar PDF</button>
          </div>
        </div>
        <div class="report-version-meta">
          <span>Versión del asistente: <strong>${esc(APP_VERSION)}</strong> · Supuesto: <strong>${esc(state.scenario ? state.scenario.code : "TALLER")}</strong></span>
          ${(state.importedFromVersion && state.importedFromVersion !== APP_VERSION)
            ? `<span>Progreso migrado desde <strong>${esc(state.importedFromVersion)}</strong> (compatible sin pérdida de datos)</span>`
            : `<span>Puntuación actual: <strong>${computeScore()} / 700 pts</strong></span>`}
        </div>

        <div class="delivery-checklist no-print" id="delivery-checklist">
          <span class="check-chip ${valCount7 === 7 ? "done" : "pending"}">${valCount7 === 7 ? "✓" : "○"} ${valCount7} / 7 fases validadas</span>
          <span class="check-chip ${hasUnifilarDl ? "done" : "pending"}" id="chip-unifilar">${hasUnifilarDl ? "✓" : "○"} Unifilar descargado (.PNG / .DXF)</span>
          <span class="check-chip ${expLog.jsonExported ? "done" : "pending"}" id="chip-json">${expLog.jsonExported ? "✓" : "○"} Respaldo .JSON exportado</span>
        </div>

        <div class="docx-guide-box no-print">
          <h4>Guía paso a paso: cómo pasar estos datos a tus plantillas Word (.docx)</h4>
          <p style="margin:0;">
            <strong>Importante: no pegues un bloque entero de golpe en una sola casilla.</strong> Cada bloque de abajo reúne tus datos ya validados para evitar errores de transcripción, pero debes copiar cada dato a su celda, casilla o desplegable correspondiente en Word (salvo la <em>Memoria Descriptiva</em> de la pág. 2, que sí puedes copiar y adaptar como texto).
          </p>
          <ol class="docx-guide-steps">
            <li><strong><code>Plantilla_CIE_CLM_Taller.docx</code> (Bloques 01 a 06):</strong> usa el <strong>primer bloque</strong> de abajo para rellenar las casillas de titular y emplazamiento ficticio (01–02), potencia instalada, tensión y sección de DI/LGA (03), las medidas UNE 20-460 en MΩ y Ω (04), marcar <code>[X] Memoria técnica de diseño</code> (05) y los datos ficticios de empresa/instalador (06).</li>
            <li><strong><code>Plantilla_MTD_CLM_Taller.docx</code> (Páginas 1 a 5 + Anexo de cálculos):</strong>
              <ul>
                <li><em>Página 1 (Ficha Técnica):</em> traslada cada dato del <strong>segundo bloque</strong> a su casilla correspondiente.</li>
                <li><em>Página 2 (Receptores, Memoria y Croquis):</em> pasa fila a fila los receptores del <strong>tercer bloque</strong> a su tabla, copia y revisa la <em>Memoria Descriptiva</em> en su recuadro y añade el croquis de trazado.</li>
                <li><em>Páginas 3 y 4 (Enlace y Circuitos):</em> pasa celda a celda los valores del <strong>cuarto bloque</strong> a las tablas de Derivación Individual y circuitos internos, eligiendo en Word los desplegables de Material, Aislamiento y Tipo ITC-BT-20.</li>
                <li><em>Página 5 (Esquema Unifilar):</em> descarga el <strong>Unifilar (.PNG)</strong> arriba e insértalo en Word (<em>Insertar → Imágenes</em>), o edítalo en AutoCAD/LibreCAD con el <strong>(.DXF)</strong>.</li>
                <li><em>Anexo docente de cálculos:</em> escribe las fórmulas justificativas (<code>Ib</code>, <code>ΔU %</code>, criterio térmico y tierra TT) que respaldan tus tablas.</li>
              </ul>
            </li>
            <li><strong>Revisión final y entrega en Moodle:</strong> completa y firma <code>Checklist_Revision_Tecnica_MTD_CLM.docx</code>, exporta MTD, CIE y Checklist a <strong>PDF</strong> y súbelos a Moodle junto con tu archivo <strong><code>.JSON</code></strong> descargado con <strong>«Exportar .JSON»</strong>.</li>
          </ol>
        </div>

        <div class="report-block">
          <h4><span>Plantilla_CIE_CLM_Taller.docx (Bloques 01 a 06)</span><button type="button" class="btn btn-sm no-print" data-copy="cie">Copiar bloque</button></h4>
          <pre class="report-pre" id="rep-cie">${esc(rep.cieText)}</pre>
        </div>
        <div class="report-block">
          <h4><span>Plantilla_MTD_CLM_Taller.docx · Página 1 (Ficha Técnica Resumen)</span><button type="button" class="btn btn-sm no-print" data-copy="p1">Copiar bloque</button></h4>
          <pre class="report-pre" id="rep-p1">${esc(rep.mtdP1)}</pre>
        </div>
        <div class="report-block">
          <h4><span>Plantilla_MTD_CLM_Taller.docx · Página 2 (Receptores y Memoria Descriptiva)</span><button type="button" class="btn btn-sm no-print" data-copy="p2">Copiar bloque</button></h4>
          <pre class="report-pre" id="rep-p2">${esc(rep.mtdP2)}</pre>
        </div>
        <div class="report-block">
          <h4><span>Plantilla_MTD_CLM_Taller.docx · Páginas 3 y 4 (Tablas de Enlace y Circuitos)</span><button type="button" class="btn btn-sm no-print" data-copy="p34">Copiar bloque</button></h4>
          <pre class="report-pre" id="rep-p34">${esc(rep.mtdP34)}</pre>
        </div>
      </div>
    `;

    ["en-fecha", "en-cont", "en-ac", "en-at", "en-ra", "en-t1", "en-t5", "en-test"].forEach(id => {
      document.getElementById(id).addEventListener("change", () => {
        en.fecha = document.getElementById("en-fecha").value;
        en.continuidadPE = document.getElementById("en-cont").value;
        en.rAislCond = document.getElementById("en-ac").value;
        en.rAislTierra = document.getElementById("en-at").value;
        en.ra = document.getElementById("en-ra").value;
        state.cuadro.ra = en.ra;
        en.tiempoIdn = document.getElementById("en-t1").value;
        en.tiempo5Idn = document.getElementById("en-t5").value;
        en.botonTest = document.getElementById("en-test").value;

        const wasValidated = state.validated[7];
        if (wasValidated) {
          invalidatePhase(7);
        }
        saveState();
        if (wasValidated) {
          updateHeaderUI();
          renderStepper();
          const fbEl = document.getElementById("phase-feedback-7");
          if (fbEl) fbEl.remove();
          const pill = document.getElementById("report-status-pill");
          if (pill) {
            pill.className = "status-pill status-warn";
            pill.textContent = "Borrador · Pendiente de validar en 7.1–7.2";
          }
        }
        if (state.feedback[7] && state.feedback[7].status === "err") {
          const flagsNow = getPhase7FieldInvalidFlags();
          Object.entries(flagsNow).forEach(([fId, bad]) => {
            const fEl = document.getElementById(fId);
            if (fEl) {
              const isBad = Boolean(bad);
              fEl.classList.toggle("field-invalid", isBad);
              fEl.setAttribute("aria-invalid", isBad ? "true" : "false");
            }
          });
        }

        const auditGrid = cont.querySelector(".audit-grid");
        if (auditGrid) {
          auditGrid.innerHTML = computeCrossAudit().map(it => `<div class="audit-item ${it.status}"><strong>${esc(it.title)}</strong><div style="margin-top:3px;">${esc(it.detail)}</div></div>`).join("");
        }
        const repNow = buildDocxReportTexts();
        const setTxt = (elId, txt) => { const el = document.getElementById(elId); if (el) el.textContent = txt; };
        setTxt("rep-cie", repNow.cieText);
        setTxt("rep-p1", repNow.mtdP1);
        setTxt("rep-p2", repNow.mtdP2);
        setTxt("rep-p34", repNow.mtdP34);
      });
    });

    function fallbackCopyText(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    document.getElementById("btn-print-report").addEventListener("click", () => window.print());
    const btnExport7 = document.getElementById("btn-export-json-7");
    if (btnExport7) {
      btnExport7.addEventListener("click", () => exportProgressJson());
    }
    document.getElementById("btn-dl-png-7").addEventListener("click", () => {
      UNIFILAR.downloadPNG(UNIFILAR.renderSVG(state), `Unifilar_${state.scenario?.code || "MTD_CLM"}.png`);
      state.exportsLog = Object.assign({}, state.exportsLog, { unifilarPng: true });
      saveState();
      const chipU = document.getElementById("chip-unifilar");
      if (chipU) {
        chipU.className = "check-chip done";
        chipU.textContent = "✓ Unifilar descargado (.PNG / .DXF)";
      }
    });
    const btnDxf7 = document.getElementById("btn-dl-dxf-7");
    if (btnDxf7) {
      btnDxf7.addEventListener("click", () => {
        UNIFILAR.downloadDXF(UNIFILAR.renderDXF(state), `Unifilar_${state.scenario?.code || "MTD_CLM"}.dxf`);
        state.exportsLog = Object.assign({}, state.exportsLog, { unifilarDxf: true });
        saveState();
        const chipU = document.getElementById("chip-unifilar");
        if (chipU) {
          chipU.className = "check-chip done";
          chipU.textContent = "✓ Unifilar descargado (.PNG / .DXF)";
        }
      });
    }
    cont.querySelectorAll("[data-copy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.copy;
        const text = document.getElementById("rep-" + key).textContent;
        const showCopied = () => {
          const orig = btn.textContent;
          btn.textContent = "✓ Copiado";
          setTimeout(() => { btn.textContent = orig; }, 1500);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(showCopied).catch(() => {
            if (fallbackCopyText(text)) showCopied();
          });
        } else if (fallbackCopyText(text)) {
          showCopied();
        }
      });
    });

    bindHintEvents(7);
    document.getElementById("btn-validate-phase").addEventListener("click", () => {
      en.fecha = document.getElementById("en-fecha").value;
      en.continuidadPE = document.getElementById("en-cont").value;
      en.rAislCond = document.getElementById("en-ac").value;
      en.rAislTierra = document.getElementById("en-at").value;
      en.ra = document.getElementById("en-ra").value;
      state.cuadro.ra = en.ra;
      en.tiempoIdn = document.getElementById("en-t1").value;
      en.tiempo5Idn = document.getElementById("en-t5").value;
      en.botonTest = document.getElementById("en-test").value;

      const errs = [];
      const missingPhases = [1, 2, 3, 4, 5, 6].filter(p => !state.validated[p]);
      if (missingPhases.length > 0) {
        errs.push(`Debes validar previamente todas las fases anteriores (pendiente: Fase ${missingPhases.join(", ")}).`);
      }
      computeCrossAudit().forEach((it, idx) => {
        if (idx < 5 && it.blocking) {
          errs.push(`Auditoría cruzada (${it.title}): ${it.detail}`);
        }
      });
      if (en.continuidadPE !== "SI") errs.push("Debe verificarse la continuidad del conductor de protección PE y uniones equipotenciales.");
      if (num(en.rAislCond) < 0.5) errs.push("ITC-BT-19 ap. 2.9: la resistencia de aislamiento entre conductores (a 500 Vcc) debe ser ≥ 0,5 MΩ.");
      if (num(en.rAislTierra) < 0.5) errs.push("ITC-BT-19 ap. 2.9: la resistencia de aislamiento con tierra (a 500 Vcc) debe ser ≥ 0,5 MΩ.");
      const maxIa = Math.max(...state.cuadro.diferenciales.map(d => num(d.sensMa, 30))) / 1000;
      if (num(en.ra) <= 0 || num(en.ra) * maxIa > num(state.cuadro.uLimiteTT, 24)) {
        errs.push(`La resistencia de tierra medida (${en.ra || "?"} Ω) no cumple RA·Ia ≤ ${state.cuadro.uLimiteTT} V.`);
      }
      if (num(en.tiempoIdn) <= 0 || num(en.tiempoIdn) > 300) errs.push("El tiempo de disparo del diferencial a 1·IΔn debe ser ≤ 300 ms.");
      if (num(en.tiempo5Idn) <= 0 || num(en.tiempo5Idn) > 40) errs.push("El tiempo de disparo del diferencial a 5·IΔn debe ser ≤ 40 ms.");
      if (num(en.tiempoIdn) > 0 && num(en.tiempo5Idn) > 0 && num(en.tiempo5Idn) > num(en.tiempoIdn)) {
        errs.push(`Incoherencia en tiempos de disparo del diferencial: a 5·IΔn (${en.tiempo5Idn} ms) no puede ser mayor que a 1·IΔn (${en.tiempoIdn} ms).`);
      }
      if (en.botonTest !== "SI") errs.push("El botón de prueba del diferencial debe actuar correctamente.");

      const okMsgs = [
        "¡Práctica completada! Ensayos UNE 20-460 y auditoría cruzada superados. Ya puedes copiar o imprimir los bloques para tu entrega en Word."
      ];
      if (errs.length === 0 && num(en.ra) > 37) {
        okMsgs.push(`Aviso orientativo: la resistencia de tierra (${en.ra} Ω) cumple ITC-BT-24 (RA·Ia ≤ ${state.cuadro.uLimiteTT} V), aunque supera los 37 Ω recomendados por i-DE MT 2.80.12 ap. 2.7.`);
      }
      if (errs.length === 0 && guidedExp7 && (num(en.rAislCond) <= 1 || num(en.rAislTierra) <= 1)) {
        okMsgs.push(`Aviso orientativo: un aislamiento tan próximo al mínimo de 0,5 MΩ es anómalo en una instalación nueva (tu supuesto indicaba ${guidedExp7.rAislCond} MΩ y ${guidedExp7.rAislTierra} MΩ).`);
      }

      finalizeValidation(7, errs, okMsgs);
      requestAnimationFrame(() => {
        const fb = document.getElementById("phase-feedback-7");
        if (fb) {
          const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          fb.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        }
      });
    });
    bindFooterNav(7);
  }

  // -------------------- FINALIZACIÓN DE VALIDACIÓN Y NAVEGACIÓN --------------------
  function finalizeValidation(phase, errs, okMessages) {
    state.validationAttempts = state.validationAttempts || {};
    state.failedAttempts = state.failedAttempts || {};
    state.validatedAt = state.validatedAt || {};
    state.validationAttempts[phase] = (state.validationAttempts[phase] || 0) + 1;
    if (errs.length > 0) {
      state.validated[phase] = false;
      state.failedAttempts[phase] = (state.failedAttempts[phase] || 0) + 1;
      state.feedback[phase] = { status: "err", messages: errs };
    } else {
      state.validated[phase] = true;
      state.validatedAt[phase] = new Date().toISOString();
      if (phase < 7 && state.maxUnlocked < phase + 1) {
        state.maxUnlocked = phase + 1;
      }
      state.feedback[phase] = { status: "ok", messages: okMessages };
    }
    saveState();
    renderAll();
  }

  function bindFooterNav(phase) {
    const prev = document.getElementById("btn-prev-phase");
    if (prev) {
      prev.addEventListener("click", () => {
        state.currentPhase = Math.max(1, phase - 1);
        saveState();
        renderAll();
      });
    }
    const next = document.getElementById("btn-next-phase");
    if (next) {
      next.addEventListener("click", () => {
        if (state.validated[phase] && phase < 7) {
          state.currentPhase = phase + 1;
          saveState();
          renderAll();
        }
      });
    }
  }

  // -------------------- CHULETA REBT MODAL --------------------
  function renderChuletaTab(tab) {
    const body = document.getElementById("chuleta-body");
    if (tab === "bt10") {
      body.innerHTML = `
        <h4>Escalones de potencia monofásicos 230 V (Guía-BT-10 Tabla C)</h4>
        <table class="data-table"><thead><tr><th>Grado</th><th>Potencia prevista (W)</th><th>Calibre IGA (A)</th></tr></thead>
        <tbody>
          <tr><td>Básica</td><td>5 750 W</td><td>25 A</td></tr>
          <tr><td>Básica</td><td>7 360 W</td><td>32 A</td></tr>
          <tr><td>Elevada (S > 160 m², A/A, calef., secadora, domótica, >30 luz, >20 tomas)</td><td>9 200 W</td><td>40 A</td></tr>
          <tr><td>Elevada</td><td>11 500 W</td><td>50 A</td></tr>
          <tr><td>Elevada</td><td>14 490 W</td><td>63 A</td></tr>
        </tbody></table>
        <p><strong>Otros suministros (Fs = 1):</strong> Locales/Oficinas ≥ 100 W/m² (mín. 3 450 W/local); Garajes vent. natural ≥ 10 W/m² / forzada ≥ 20 W/m² (mín. 3 450 W); Industrias ≥ 125 W/m² (mín. 10 350 W).</p>
        <h4>Límites de Caída de Tensión (Guía-BT-Anexo 2 Tabla 6)</h4>
        <table class="data-table"><thead><tr><th>Tramo</th><th>Límite reglamentario</th></tr></thead>
        <tbody>
          <tr><td>LGA</td><td>0,5 % (contadores concentrados) | 1,0 % (centralizaciones parciales)</td></tr>
          <tr><td>DI</td><td>1,5 % (usuario único CPM) | 1,0 % (concentrados) | 0,5 % (parciales)</td></tr>
          <tr><td>Interiores</td><td>3 % viviendas y alumbrado | 5 % fuerza en otros usos (compensable con DI)</td></tr>
        </tbody></table>
        <h4 style="margin-top:12px;">CGP / CPM y Fusibles gG (i-DE MT 2.80.12 · Ed. 05)</h4>
        <table class="data-table"><thead><tr><th>Elemento</th><th>Criterio normativo</th></tr></thead>
        <tbody>
          <tr><td>CPM (sin LGA)</td><td>NI 42.72.00: <code>CPM1-D2-M</code> (1F ≤ 63 A) / <code>CPM2-D4-M</code> (3F ≤ 63 A). Fusible gG ≥ Ib/IGA y ≤ Iadm(DI) (criterio MT: In ≤ 0,91·Iz).</td></tr>
          <tr><td>CGP (con LGA)</td><td>NI 76.50.01 Tabla 2: 100 A (≤ 62 kW), 160 A (≤ 99 kW), 250 A (≤ 155 kW), 400 A (≤ 249 kW). Fusible cuchilla gG mín. <strong>63 A</strong>.</td></tr>
          <tr><td>LGA Tabla 1</td><td>16 mm² Cu → fusible máx. 63 A | 25 mm² → 80 A | 50 mm² → 125 A | 95 mm² → 200 A | 150 mm² → 250 A | 240 mm² → 315 A.</td></tr>
        </tbody></table>`;
    } else if (tab === "bt25") {
      body.innerHTML = `
        <h4>Circuitos interiores en viviendas (Guía-BT-25 Tablas 1 y B)</h4>
        <table class="data-table"><thead><tr><th>Circuito</th><th>P toma</th><th>Fs</th><th>Fu</th><th>PIA</th><th>Máx. ptos</th><th>Secc.</th><th>Tubo</th><th>L máx (Tab. B)</th></tr></thead>
        <tbody>
          ${Object.entries(DATA.CIRCUITOS_BT25).map(([k, v]) => `<tr><td><strong>${k}</strong> · ${esc(v.nombre.replace(/^C\d+\s*·\s*/, ""))}</td><td>${v.pToma} W</td><td>${v.fs}</td><td>${v.fu}</td><td>${v.pia} A</td><td>${v.maxPtos}</td><td>${v.minSecc} mm²</td><td>Ø ${v.minTubo} mm</td><td>${v.lMaxB} m</td></tr>`).join("")}
        </tbody></table>`;
    } else if (tab === "bt21") {
      body.innerHTML = `
        <h4>Diámetros mínimos de tubos empotrados (Guía-BT-21 Tabla 5)</h4>
        <table class="data-table"><thead><tr><th>Sección unipolar</th><th>1 cond.</th><th>2 cond.</th><th>3 cond.</th><th>4 cond.</th><th>5 cond.</th></tr></thead>
        <tbody>
          ${Object.entries(DATA.TUBO_EMPOTRADO_TAB5).map(([s, r]) => `<tr><td><strong>${s} mm²</strong></td><td>${r[1]} mm</td><td>${r[2]} mm</td><td>${r[3]} mm</td><td>${r[4]} mm</td><td>${r[5]} mm</td></tr>`).join("")}
        </tbody></table>
        <p style="margin-top:8px;"><strong>Reglas adicionales BT-21:</strong> Si hay más conductores o secciones distintas, sección interior ≥ 3× (empotradas, Tab. 5), ≥ 2,5× (superficiales, Tab. 2) o ≥ 4× (enterradas, Tab. 9).</p>
        <h4>Factores de agrupamiento (Guía-BT-19 Tabla E · Empotrados en paralelo ≥ 2 m)</h4>
        <p>1 circuito: <strong>1,00</strong> | 2 circuitos: <strong>0,80</strong> | 3 circuitos: <strong>0,70</strong> | 4 circuitos: <strong>0,70</strong> | 6 circuitos: <strong>0,55</strong> | 9 circuitos: <strong>0,50</strong>.</p>`;
    } else if (tab === "protecciones") {
      body.innerHTML = `
        <ul>
          <li><strong>Cuadro CGMP (ITC-BT-17):</strong> Altura 1,4–2,0 m en viviendas (≥ 1,0 m locales). Envolvente mínimo <strong>IP30 / IK07</strong>. IGA omnipolar independiente con poder de corte <strong>≥ 4 500 A</strong>.</li>
          <li><strong>Diferenciales y TT (ITC-BT-24 / BT-25):</strong> In(ID) ≥ In(IGA). Sensibilidad ≤ 30 mA en viviendas. <strong>Máximo 5 circuitos por diferencial</strong>. Condición TT: <strong>RA · Ia ≤ U</strong> (U = 50 V secos; <strong>24 V</strong> baños, garajes, húmedos/exteriores).</li>
          <li><strong>Baños y duchas (ITC-BT-27):</strong> Vol. 0 (<strong>IPX7</strong>), Vol. 1 (<strong>IPX4</strong> / IPX5 hidromasaje), Vol. 2 (+0,60 m, <strong>IPX4</strong>), Vol. 3 (+2,40 m, <strong>IPX1</strong>, tomas con ID ≤ 30 mA). Obligatoria <strong>conexión equipotencial local suplementaria</strong>.</li>
          <li><strong>Ensayos UNE 20-460 (BT-19 / CIE Bloque 04):</strong> Aislamiento a 500 Vcc <strong>≥ 0,5 MΩ</strong> entre conductores y con tierra; disparo ID ≤ 300 ms (IΔn) y ≤ 40 ms (5·IΔn).</li>
        </ul>`;
    } else if (tab === "glosario") {
      body.innerHTML = `<table class="data-table"><thead><tr><th>Sigla</th><th>Significado reglamentario</th></tr></thead><tbody>
        ${DATA.GLOSSARY.map(g => `<tr><td><strong>${esc(g.term)}</strong></td><td style="text-align:left;">${esc(g.desc)}</td></tr>`).join("")}
      </tbody></table>`;
    } else if (tab === "errores") {
      body.innerHTML = `<ol>${DATA.TOP_10_ERRORS.map(e => `<li style="margin-bottom:6px;">${esc(e)}</li>`).join("")}</ol>`;
    }
  }

  // -------------------- TEMA (CLARO POR DEFECTO / OSCURO SUTIL) --------------------
  function readSavedTheme() {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch (e) {
      return "light";
    }
  }

  function applyTheme(theme, persist) {
    const isDark = theme === "dark";
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#13253D" : "#16365C");
    }

    const toggleBtn = document.getElementById("btn-theme-toggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
      const iconEl = toggleBtn.querySelector(".theme-toggle-icon");
      const labelEl = toggleBtn.querySelector(".theme-toggle-label");
      if (iconEl) iconEl.textContent = isDark ? "☀" : "☾";
      if (labelEl) labelEl.textContent = isDark ? "Modo claro" : "Modo oscuro";
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
      } catch (e) {
        // ignore storage errors
      }
    }
  }

  applyTheme(readSavedTheme(), false);

  function sanitizeFileSlug(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 32);
  }

  function exportProgressJson() {
    state.studentMeta = state.studentMeta || { alumno: "", grupo: "1.º SEA" };
    if (!String(state.studentMeta.alumno || "").trim()) {
      const resp = window.prompt(
        "Introduce tu nombre y apellidos para incluirlo en el nombre del archivo .JSON de entrega (los datos del CIE/MTD seguirán siendo ficticios):",
        ""
      );
      if (resp && resp.trim()) {
        state.studentMeta.alumno = resp.trim();
        const nameInp = document.getElementById("student-name-input");
        if (nameInp) nameInp.value = state.studentMeta.alumno;
      }
    }

    const validatedCount = [1, 2, 3, 4, 5, 6, 7].filter(p => state.validated[p]).length;
    const deliveryStatus = validatedCount === 7 ? "COMPLETA" : `PARCIAL_F${validatedCount}`;
    state.exportsLog = Object.assign({}, state.exportsLog, { jsonExported: true });
    saveState();

    const payload = Object.assign({}, state, {
      appVersion: APP_VERSION,
      schemaVersion: STATE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      validatedCount,
      deliveryStatus
    });
    const slug = sanitizeFileSlug(state.studentMeta.alumno);
    const code = state.scenario ? state.scenario.code : "MTD_CLM";
    const fileName = `Progreso_${code}${slug ? "_" + slug : ""}_${deliveryStatus}.json`;

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const chipJ = document.getElementById("chip-json");
    if (chipJ) {
      chipJ.className = "check-chip done";
      chipJ.textContent = "✓ Respaldo .JSON exportado";
    }
    const badge = document.getElementById("save-badge");
    if (badge) {
      badge.textContent = validatedCount === 7
        ? "Exportado (COMPLETA)"
        : `Exportado borrador PARCIAL (${validatedCount}/7)`;
    }
  }

  // -------------------- EVENTOS GLOBALES --------------------
  function init() {
    applyTheme(readSavedTheme(), false);
    const themeToggleBtn = document.getElementById("btn-theme-toggle");
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", () => {
        const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme, true);
      });
    }
    const headerVer = document.getElementById("app-version-pill");
    if (headerVer) headerVer.textContent = APP_VERSION;
    const footerVer = document.getElementById("footer-version");
    if (footerVer) footerVer.textContent = APP_VERSION;

    renderResumeButton();
    updateHeaderUI();

    document.querySelectorAll(".scenario-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".scenario-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedTemplate = btn.dataset.tpl;
      });
    });

    document.getElementById("btn-start-guided").addEventListener("click", () => startGuidedScenario(selectedTemplate));
    document.getElementById("btn-start-free").addEventListener("click", startFreeCase);
    document.getElementById("btn-home").addEventListener("click", showModeScreen);

    // Modal Chuleta
    const modal = document.getElementById("chuleta-modal");
    const closeModalBtn = document.getElementById("btn-close-chuleta");
    let lastModalTrigger = null;

    function setActiveChuletaTab(tabName) {
      document.querySelectorAll("#chuleta-tabs .modal-tab").forEach(x => {
        const isSelected = x.dataset.tab === tabName;
        x.classList.toggle("active", isSelected);
        x.setAttribute("aria-selected", isSelected ? "true" : "false");
      });
      renderChuletaTab(tabName);
    }

    function closeChuletaModal() {
      modal.classList.remove("open");
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
        lastModalTrigger.focus();
      }
      lastModalTrigger = null;
    }

    document.getElementById("btn-open-chuleta").addEventListener("click", () => {
      lastModalTrigger = document.activeElement;
      modal.classList.add("open");
      setActiveChuletaTab("bt10");
      if (closeModalBtn) closeModalBtn.focus();
    });
    closeModalBtn.addEventListener("click", closeChuletaModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeChuletaModal(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        e.preventDefault();
        closeChuletaModal();
      }
    });
    document.querySelectorAll("#chuleta-tabs .modal-tab").forEach(t => {
      t.addEventListener("click", () => {
        setActiveChuletaTab(t.dataset.tab);
      });
    });

    // Export / Import JSON
    document.getElementById("btn-export-json").addEventListener("click", exportProgressJson);

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (parsed && parsed.admin && parsed.enlace) {
            state = migrateState(parsed);
            ensureDifferentialIntegrity();
            normalizeEnlaceDefaults();
            saveState();
            enterWorkspace();
          } else {
            alert("El archivo JSON no corresponde a un progreso válido de esta aplicación.");
          }
        } catch (err) {
          alert("Error al leer el archivo JSON.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    registerServiceWorker();
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const proto = window.location.protocol;
    const host = window.location.hostname;
    const isSecure = proto === "https:" || host === "localhost" || host === "127.0.0.1";
    if (!isSecure) return;

    const showUpdateBanner = (waitingWorker) => {
      const banner = document.getElementById("pwa-update-banner");
      const btn = document.getElementById("btn-pwa-reload");
      if (!banner || !btn) return;
      banner.style.display = "flex";
      btn.onclick = () => {
        if (waitingWorker) {
          waitingWorker.postMessage({ type: "SKIP_WAITING" });
        } else {
          window.location.reload();
        }
      };
    };

    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
      .then((reg) => {
        if (reg.waiting && hadController) {
          showUpdateBanner(reg.waiting);
        }
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateBanner(nw);
            }
          });
        });
      })
      .catch(() => {
        // Ignorar en entornos sin soporte de SW o acceso restringido
      });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
