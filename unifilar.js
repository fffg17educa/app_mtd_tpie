/* ============================================================================
 * Generador dinámico de Esquema Unifilar en SVG (Simbología IEC 60617)
 * y exportadores SVG / PNG / DXF (AC1009 / AutoCAD R12)
 * Práctica docente · 1.º CFGS SEA (TPIE) · IES Justo Millán (Hellín, CLM)
 * fffg17educa · CC BY-NC-SA 4.0
 * ========================================================================== */

window.UNIFILAR_BUILDER = (function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isDescarga(c) {
    return Boolean(c && (c.descarga === true || c.descarga === "true"));
  }

  function toDxfAscii(str) {
    // Normaliza texto a ASCII seguro para DXF AC1009 (R12) en AutoCAD y LibreCAD
    return String(str || "")
      .replace(/[áàäâ]/g, "a").replace(/[ÁÀÄÂ]/g, "A")
      .replace(/[éèëê]/g, "e").replace(/[ÉÈËÊ]/g, "E")
      .replace(/[íìïî]/g, "i").replace(/[ÍÌÏÎ]/g, "I")
      .replace(/[óòöô]/g, "o").replace(/[ÓÒÖÔ]/g, "O")
      .replace(/[úùüû]/g, "u").replace(/[ÚÙÜÛ]/g, "U")
      .replace(/ñ/g, "n").replace(/Ñ/g, "N")
      .replace(/²/g, "2").replace(/³/g, "3")
      .replace(/Ø/g, "%%c").replace(/ø/g, "%%c")
      .replace(/Δ/g, "d").replace(/Ω/g, "Ohm")
      .replace(/·/g, "-").replace(/…/g, "...")
      .replace(/[^\x20-\x7E]/g, "");
  }

  function formatShortCircuitLabel(c) {
    const raw = String(c.nombre || "").replace(/^C\d+(?:\.\d+)?\s*·\s*/i, "").trim();
    if (!raw) return c.codigo || "";
    return raw.length > 20 ? raw.slice(0, 19) + "…" : raw;
  }

  function formatDxfCircuitLabel(c) {
    const raw = String(c.nombre || "")
      .replace(/^(?:C\d+(?:\.\d+)?|L\d+|G\d+)\s*·\s*/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!raw) return c.codigo || "";
    return raw.length > 64 ? raw.slice(0, 61) + "..." : raw;
  }

  // -------------------- MODELO GEOMÉTRICO UNIFICADO (SVG + DXF) --------------------
  function computeLayout(state) {
    const circuits = state.circuits || [];
    const diffs = state.cuadro && state.cuadro.diferenciales && state.cuadro.diferenciales.length
      ? state.cuadro.diferenciales
      : [{ id: "ID1", inA: state.admin.iga || 25, sensMa: 30, tipo: "A" }];

    const grouped = diffs.map(() => []);
    circuits.forEach((c) => {
      const idx = Math.min(Math.max(0, Number(c.diffIdx || 0)), diffs.length - 1);
      grouped[idx].push(c);
    });

    const totalCols = Math.max(1, circuits.length);
    const colW = 176;
    const leftReserve = 134;
    const width = Math.max(960, totalCols * colW + leftReserve + 64);
    const height = 640;
    const cxMain = Math.round((leftReserve + width - 30) / 2);

    const cgmpTop = 188;
    const yDiffBus = cgmpTop + 112;
    const yPiaBus = yDiffBus + 82;
    const yPiaBot = yPiaBus + 70;
    const yPeBus = 472;
    const cgmpBot = 492;
    const yCircInfo = 502;
    const yCircBox = 582;

    let cursorX = leftReserve + Math.round((width - leftReserve - 36 - totalCols * colW) / 2);
    if (cursorX < leftReserve) cursorX = leftReserve;

    const diffRanges = [];
    let currentX = cursorX;
    grouped.forEach((cList, dIdx) => {
      const count = Math.max(1, cList.length);
      const startX = currentX + colW / 2;
      const endX = startX + (count - 1) * colW;
      const midX = (startX + endX) / 2;
      diffRanges.push({ dIdx, diff: diffs[dIdx], cList, midX, startX, endX });
      currentX += count * colW;
    });

    const busLeft = Math.min(cxMain, ...diffRanges.map(r => r.midX));
    const busRight = Math.max(cxMain, ...diffRanges.map(r => r.midX));

    return {
      circuits, diffs, grouped, totalCols, colW, leftReserve, width, height, cxMain,
      cgmpTop, yDiffBus, yPiaBus, yPiaBot, yPeBus, cgmpBot, yCircInfo, yCircBox,
      diffRanges, busLeft, busRight
    };
  }

  // -------------------- SIMBOLOGÍA SVG IEC 60617 --------------------
  function drawPoleTicks(x, y, poles, color) {
    const count = poles === 4 ? 4 : 2;
    const step = 4;
    const startOffset = -((count - 1) * step) / 2;
    let out = "";
    for (let i = 0; i < count; i++) {
      const oy = y + startOffset + i * step;
      out += `<line x1="${x - 5}" y1="${oy + 3}" x2="${x + 5}" y2="${oy - 3}" stroke="${color}" stroke-width="1.3"/>`;
    }
    return out;
  }

  function drawBreakerIEC(x, yTop, yBot, poles, color, isMain) {
    // Interruptor automático magnetotérmico (estilo 3. MCB with Qualifiers):
    // - Marcas de polos (2P / 4P), aspa X en contacto superior y cuchilla móvil desde pivote inferior
    // - Cualificadores térmico (escalón) y magnético (flecha) adosados directamente a la cuchilla
    const yContact = yTop + 18;
    const yPivot = yContact + 26;
    const sw = isMain ? 2.2 : 1.8;

    let out = "";
    out += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yContact}" stroke="${color}" stroke-width="${sw}"/>`;
    out += drawPoleTicks(x, yTop + 8, poles, color);
    // Aspa X en contacto fijo superior
    out += `<line x1="${x - 3.6}" y1="${yContact - 3.6}" x2="${x + 3.6}" y2="${yContact + 3.6}" stroke="${color}" stroke-width="1.5"/>`;
    out += `<line x1="${x - 3.6}" y1="${yContact + 3.6}" x2="${x + 3.6}" y2="${yContact - 3.6}" stroke="${color}" stroke-width="1.5"/>`;
    // Cuchilla móvil recta desde pivote inferior (x, yPivot) hacia arriba-izquierda (x - 9, yContact + 1)
    out += `<line x1="${x}" y1="${yPivot}" x2="${x - 9}" y2="${yContact + 1}" stroke="${color}" stroke-width="${sw}"/>`;
    out += `<circle cx="${x}" cy="${yPivot}" r="1.8" fill="${color}"/>`;
    out += `<line x1="${x}" y1="${yPivot}" x2="${x}" y2="${yBot}" stroke="${color}" stroke-width="${sw}"/>`;
    // Disparador térmico superior adosado perpendicularmente a la cuchilla
    out += `<polyline points="${x - 5.9},${yContact + 9.5} ${x - 9.2},${yContact + 10.7} ${x - 10.7},${yContact + 6.5} ${x - 15.9},${yContact + 8.3} ${x - 14.4},${yContact + 12.6} ${x - 18.2},${yContact + 13.9}" fill="none" stroke="${color}" stroke-width="1.25" stroke-linejoin="miter"/>`;
    // Disparador magnético inferior (flecha perpendicular a la cuchilla)
    out += `<line x1="${x - 3.2}" y1="${yContact + 17.0}" x2="${x - 13.1}" y2="${yContact + 20.6}" stroke="${color}" stroke-width="1.25"/>`;
    out += `<polygon points="${x - 17.8},${yContact + 22.2} ${x - 13.1},${yContact + 17.6} ${x - 11.2},${yContact + 22.9}" fill="${color}"/>`;
    return out;
  }

  function drawDiffIEC(x, yTop, yBot, poles, color) {
    // Interruptor diferencial unifilar (adaptado de referencia 840.s_2):
    // - Línea principal única con aspa X superior y cuchilla móvil directa
    // - Toroide oval horizontal atravesado por la línea
    // - Bloque de disparo a la izquierda con cruz interior + barra I y doble enlace discontinuo
    const yContact = yTop + 18;
    const yPivot = yContact + 25;
    const yMid = (yContact + yPivot) / 2;
    const yTorus = yPivot + 19;
    const bx = x - 38;
    const by = yMid - 8;

    let out = "";
    out += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yContact}" stroke="${color}" stroke-width="2"/>`;
    out += drawPoleTicks(x, yTop + 8, poles, color);
    // Aspa X en contacto fijo superior
    out += `<line x1="${x - 3.8}" y1="${yContact - 3.8}" x2="${x + 3.8}" y2="${yContact + 3.8}" stroke="${color}" stroke-width="1.5"/>`;
    out += `<line x1="${x - 3.8}" y1="${yContact + 3.8}" x2="${x + 3.8}" y2="${yContact - 3.8}" stroke="${color}" stroke-width="1.5"/>`;
    // Cuchilla directa desde pivote inferior
    out += `<line x1="${x}" y1="${yPivot}" x2="${x - 9}" y2="${yContact + 1}" stroke="${color}" stroke-width="2"/>`;
    out += `<circle cx="${x}" cy="${yPivot}" r="1.8" fill="${color}"/>`;
    // Conductor continuo atravesando el toroide
    out += `<line x1="${x}" y1="${yPivot}" x2="${x}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`;
    // Óvalo toroidal horizontal
    out += `<ellipse cx="${x}" cy="${yTorus}" rx="14" ry="4.5" fill="none" stroke="${color}" stroke-width="1.5"/>`;
    // Bloque de disparo con cruz (+) y trazo izquierdo (I)
    out += `<rect x="${bx}" y="${by}" width="16" height="16" fill="#ECFEFF" stroke="${color}" stroke-width="1.2"/>`;
    out += `<line x1="${bx}" y1="${yMid}" x2="${bx + 16}" y2="${yMid}" stroke="${color}" stroke-width="1.15"/>`;
    out += `<line x1="${bx + 8}" y1="${by}" x2="${bx + 8}" y2="${by + 16}" stroke="${color}" stroke-width="1.15"/>`;
    out += `<line x1="${bx - 5}" y1="${yMid - 5}" x2="${bx - 5}" y2="${yMid + 5}" stroke="${color}" stroke-width="1.35"/>`;
    // Enlaces mecánico y de bobina toroidal en línea discontinua
    out += `<line x1="${x - 4.5}" y1="${yMid}" x2="${bx + 16}" y2="${yMid}" stroke="${color}" stroke-width="1.15" stroke-dasharray="3 2"/>`;
    out += `<polyline points="${bx + 8},${by + 16} ${bx + 8},${yTorus} ${x - 14},${yTorus}" fill="none" stroke="${color}" stroke-width="1.15" stroke-dasharray="3 2"/>`;
    return out;
  }

  function drawSpdIEC(cxMain, cgmpTop, colors) {
    // Protección contra sobretensiones (SPD / BT-23, fiel a referencia reglamentaria):
    // - Derivación bajo el IGA, bornes circulares O + cuchilla oblicua con disparo térmico-magnético
    // - Cuerpo vertical del descargador SPD, salida a tierra PE y cartela SPD (BT-23)
    const yTap = cgmpTop + 98;
    const xSpd = cxMain - 102;
    const yB1 = 279;
    const yB2 = 257;
    const yBodyBot = 250;
    const yBodyTop = 222;
    const xPe = xSpd + 30;
    const yGnd = 236;
    const { navy, earthCol } = colors;

    let out = "";
    // Nodo de derivación y acometida al borne inferior
    out += `<circle cx="${cxMain}" cy="${yTap}" r="2.4" fill="${navy}"/>`;
    out += `<polyline points="${cxMain},${yTap} ${xSpd},${yTap} ${xSpd},281.3" fill="none" stroke="${navy}" stroke-width="1.6"/>`;
    // Cuchilla desconectadora oblicua y bornes circulares O
    out += `<line x1="${xSpd - 1.0}" y1="259.1" x2="${xSpd - 11.0}" y2="277.0" stroke="${navy}" stroke-width="1.5"/>`;
    out += `<circle cx="${xSpd}" cy="${yB1}" r="2.3" fill="#ffffff" stroke="#B45309" stroke-width="1.3"/>`;
    out += `<circle cx="${xSpd}" cy="${yB2}" r="2.3" fill="#ffffff" stroke="#B45309" stroke-width="1.3"/>`;
    // Disparo térmico + magnético adosado directamente a la cuchilla
    out += `<polyline points="${xSpd - 4.0},264.5 ${xSpd - 6.8},262.9 ${xSpd - 4.9},259.6 ${xSpd - 9.3},257.2 ${xSpd - 11.2},260.5 ${xSpd - 14.0},258.9" fill="none" stroke="#B45309" stroke-width="1.2" stroke-linejoin="miter"/>`;
    out += `<line x1="${xSpd - 6.6}" y1="269.1" x2="${xSpd - 14.0}" y2="265.0" stroke="#B45309" stroke-width="1.2"/>`;
    out += `<polygon points="${xSpd - 18.4},262.5 ${xSpd - 12.3},262.9 ${xSpd - 14.9},267.5" fill="#B45309"/>`;
    // Tramo al cuerpo vertical del descargador SPD
    out += `<line x1="${xSpd}" y1="254.7" x2="${xSpd}" y2="${yBodyBot}" stroke="${navy}" stroke-width="1.6"/>`;
    out += `<rect x="${xSpd - 6.5}" y="${yBodyTop}" width="13" height="${yBodyBot - yBodyTop}" fill="#FFFBEB" stroke="#B45309" stroke-width="1.5"/>`;
    // Derivación a tierra / PE
    out += `<polyline points="${xSpd},${yBodyTop} ${xSpd},212 ${xPe},212 ${xPe},${yGnd}" fill="none" stroke="${earthCol}" stroke-width="1.6"/>`;
    out += `<line x1="${xPe - 9}" y1="${yGnd}" x2="${xPe + 9}" y2="${yGnd}" stroke="${earthCol}" stroke-width="1.7"/>`;
    out += `<line x1="${xPe - 6}" y1="${yGnd + 4}" x2="${xPe + 6}" y2="${yGnd + 4}" stroke="${earthCol}" stroke-width="1.6"/>`;
    out += `<line x1="${xPe - 3}" y1="${yGnd + 8}" x2="${xPe + 3}" y2="${yGnd + 8}" stroke="${earthCol}" stroke-width="1.5"/>`;
    out += `<text x="${xPe}" y="${yGnd + 19}" fill="${earthCol}" font-size="8" font-weight="bold" text-anchor="middle">PE</text>`;
    // Cartela SPD (BT-23) con holgura respecto a los disparadores
    out += `<rect x="${xSpd - 110}" y="238" width="78" height="24" fill="#FEF3C7" stroke="#B45309" stroke-width="1.3"/>`;
    out += `<text x="${xSpd - 71}" y="253" fill="#92400E" font-size="9.5" font-weight="bold" text-anchor="middle">SPD (BT-23)</text>`;
    return out;
  }

  function renderSVG(state) {
    const L = computeLayout(state);
    const {
      width, height, cxMain, cgmpTop, yDiffBus, yPiaBus, yPiaBot,
      yPeBus, cgmpBot, yCircInfo, yCircBox, diffRanges, busLeft, busRight
    } = L;

    const navy = "#16365C";
    const blue = "#1F4E79";
    const dark = "#1E293B";
    const muted = "#475569";
    const earthCol = "#15803D";

    const diSec = state.enlace.diSeccion || "?";
    const diMat = state.enlace.diMaterial || "Cu";
    const diAisl = state.enlace.diAislamiento || "0,6/1 kV";
    const diL = state.enlace.diLongitud || "?";
    const diTubo = state.enlace.diTubo || "32";
    const igaA = state.admin.iga || "?";
    const pdcKa = state.cuadro.pdcKa || "4,5";
    const ipEnv = String((state.cuadro && state.cuadro.ipEnvolvente) || "30").replace(/^IP\s*/i, "").trim() || "30";
    const ikEnv = String((state.cuadro && state.cuadro.ikEnvolvente) || "07").replace(/^IK\s*/i, "").trim() || "07";
    const raVal = (state.ensayos && state.ensayos.ra) || state.cuadro.ra || "?";
    const peSec = state.cuadro.lineaPrincipalPe || "16";
    const tens = state.admin.tension || 230;
    const is3F = state.admin.fases === "Trifásica";
    const mainPoles = is3F ? 4 : 2;
    const potPrev = state.admin.potenciaPrevista || "?";
    const cgpTipo = state.enlace.cgpTipo || "CPM / CGP";
    const fusA = state.enlace.fusibleA || "—";

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background:#ffffff;font-family:Calibri,Arial,sans-serif;">`;
    svg += `<rect x="8" y="8" width="${width - 16}" height="${height - 16}" fill="#ffffff" stroke="${navy}" stroke-width="2"/>`;
    svg += `<rect x="8" y="8" width="${width - 16}" height="32" fill="${navy}"/>`;
    svg += `<text x="20" y="29" fill="#ffffff" font-size="13" font-weight="bold">ESQUEMA UNIFILAR (IEC 60617) · MTD CASTILLA-LA MANCHA</text>`;
    svg += `<text x="${width - 20}" y="29" fill="#DBEAFE" font-size="11" text-anchor="end">U: ${esc(tens)} V (${is3F ? "3F+N" : "1F+N"}) | P. Prevista: ${esc(potPrev)} W | Esquema: TT</text>`;

    // Acometida -> CGP/CPM -> Contador -> DI
    svg += `<line x1="${cxMain}" y1="44" x2="${cxMain}" y2="108" stroke="${navy}" stroke-width="2.2"/>`;
    svg += `<text x="${cxMain + 14}" y="58" fill="${muted}" font-size="10">Acometida (${esc(state.enlace.acometidaTipo || "Subt.")} · ${esc(state.enlace.acometidaSeccion || "?")} mm²)</text>`;
    svg += `<rect x="${cxMain - 24}" y="64" width="48" height="36" fill="#F8FAFC" stroke="${navy}" stroke-width="1.6"/>`;
    svg += `<rect x="${cxMain - 7}" y="70" width="14" height="24" fill="#ffffff" stroke="${navy}" stroke-width="1.6"/>`;
    svg += `<line x1="${cxMain}" y1="70" x2="${cxMain}" y2="94" stroke="${navy}" stroke-width="1.5"/>`;
    svg += `<text x="${cxMain + 32}" y="86" fill="${navy}" font-size="10.5" font-weight="bold">${esc(cgpTipo)} · Fusible ${esc(fusA)} A</text>`;

    svg += `<rect x="${cxMain - 22}" y="108" width="44" height="34" fill="#ffffff" stroke="${navy}" stroke-width="1.8"/>`;
    svg += `<line x1="${cxMain - 22}" y1="117" x2="${cxMain + 22}" y2="117" stroke="${navy}" stroke-width="1.2"/>`;
    svg += `<text x="${cxMain}" y="135" fill="${navy}" font-size="11" font-weight="bold" text-anchor="middle">kWh</text>`;
    svg += `<text x="${cxMain + 32}" y="129" fill="${muted}" font-size="10">Contador (${state.cuadro.icpIntegrado ? "ICP integrado" : "con ICP"})</text>`;

    svg += `<line x1="${cxMain}" y1="142" x2="${cxMain}" y2="${cgmpTop}" stroke="${navy}" stroke-width="2.4"/>`;
    svg += drawPoleTicks(cxMain, 164, mainPoles, navy);
    svg += `<text x="${cxMain - 14}" y="168" fill="${blue}" font-size="10.5" font-weight="bold" text-anchor="end">D.I.: ${is3F ? "5" : "3"}×${esc(diSec)} mm² ${esc(diMat)} (${esc(diAisl)}) · L=${esc(diL)} m · Ø${esc(diTubo)} mm</text>`;

    // Envolvente CGMP
    svg += `<rect x="24" y="${cgmpTop}" width="${width - 48}" height="${cgmpBot - cgmpTop}" fill="#FAFCFF" stroke="${blue}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    svg += `<text x="36" y="${cgmpTop + 16}" fill="${blue}" font-size="10.5" font-weight="bold">CUADRO GENERAL DE MANDO Y PROTECCIÓN (IP${esc(ipEnv)} / IK${esc(ikEnv)})</text>`;

    // IGA (estilo MCB con cualificadores)
    svg += drawBreakerIEC(cxMain, cgmpTop, yDiffBus, mainPoles, navy, true);
    svg += `<rect x="${cxMain + 16}" y="${cgmpTop + 20}" width="132" height="28" fill="#EBF1F6" stroke="${navy}" stroke-width="1.3"/>`;
    svg += `<text x="${cxMain + 82}" y="${cgmpTop + 38}" fill="${navy}" font-size="10.5" font-weight="bold" text-anchor="middle">IGA ${esc(igaA)} A (PdC ${esc(pdcKa)} kA)</text>`;

    if (state.cuadro.spd) {
      svg += drawSpdIEC(cxMain, cgmpTop, { navy, earthCol });
    }

    // Embarrado horizontal hacia diferenciales
    svg += `<line x1="${busLeft}" y1="${yDiffBus}" x2="${busRight}" y2="${yDiffBus}" stroke="${navy}" stroke-width="2.4"/>`;

    diffRanges.forEach((rg) => {
      const dx = rg.midX;
      const d = rg.diff;
      svg += drawDiffIEC(dx, yDiffBus, yPiaBus, mainPoles, navy);

      svg += `<rect x="${dx + 18}" y="${yDiffBus + 20}" width="100" height="34" fill="#ECFEFF" stroke="#0E7490" stroke-width="1.3"/>`;
      svg += `<text x="${dx + 68}" y="${yDiffBus + 34}" fill="#155E75" font-size="9.5" font-weight="bold" text-anchor="middle">${esc(d.id || "ID")} · ${esc(d.inA)} A</text>`;
      svg += `<text x="${dx + 68}" y="${yDiffBus + 48}" fill="#155E75" font-size="9" text-anchor="middle">${esc(d.sensMa)} mA · Tipo ${esc(d.tipo || "A")}</text>`;

      if (rg.cList.length > 0) {
        const subLeft = Math.min(dx, rg.startX);
        const subRight = Math.max(dx, rg.endX);
        svg += `<line x1="${subLeft}" y1="${yPiaBus}" x2="${subRight}" y2="${yPiaBus}" stroke="${navy}" stroke-width="2"/>`;

        rg.cList.forEach((c, j) => {
          const px = rg.startX + j * L.colW;
          const cPoles = c.fases === "Trifásica" ? 4 : 2;
          svg += drawBreakerIEC(px, yPiaBus, yPiaBot, cPoles, navy, false);
          svg += `<line x1="${px}" y1="${yPiaBot}" x2="${px}" y2="${yCircBox}" stroke="${navy}" stroke-width="1.8"/>`;

          svg += `<rect x="${px + 12}" y="${yPiaBus + 20}" width="58" height="24" fill="#ffffff" stroke="${navy}" stroke-width="1.2"/>`;
          svg += `<text x="${px + 41}" y="${yPiaBus + 35}" fill="${navy}" font-size="9.5" font-weight="bold" text-anchor="middle">PIA ${esc(c.pia || "?")} A</text>`;

          const sF = c.seccion || "?";
          const sPE = c.seccionPE || sF;
          const tubo = c.tubo || "?";
          const mat = c.material || "Cu";
          const descOn = isDescarga(c);
          const pEff = descOn ? Math.round(Number(c.potenciaW || 0) * 1.8) : (c.potenciaW || "?");
          svg += `<rect x="${px - 70}" y="${yCircInfo}" width="140" height="70" fill="#ffffff"/>`;
          svg += `<text x="${px}" y="${yCircInfo + 15}" fill="${dark}" font-size="9.5" font-weight="bold" text-anchor="middle">${esc(c.codigo || "C?")}${descOn ? " (×1,8)" : ""}</text>`;
          svg += `<text x="${px}" y="${yCircInfo + 30}" fill="${muted}" font-size="8.8" text-anchor="middle">${esc(c.fases === "Trifásica" ? ("4×" + sF + "+" + sPE) : ("2×" + sF + "+" + sPE))} mm² ${esc(mat)}</text>`;
          svg += `<text x="${px}" y="${yCircInfo + 45}" fill="${muted}" font-size="8.5" text-anchor="middle">Tubo Ø${esc(tubo)} mm · ${esc(pEff)} W</text>`;
          svg += `<text x="${px}" y="${yCircInfo + 60}" fill="${muted}" font-size="8.2" text-anchor="middle">Ib: ${esc(c.intensidad || "?")} A | ΔU: ${esc(c.cdtPct || "?")}%</text>`;

          const shortName = formatShortCircuitLabel(c);
          svg += `<rect x="${px - 69}" y="${yCircBox}" width="138" height="26" rx="4" fill="#EBF1F6" stroke="${blue}" stroke-width="1"/>`;
          svg += `<text x="${px}" y="${yCircBox + 17}" fill="${navy}" font-size="9" font-weight="bold" text-anchor="middle">${esc(shortName)}</text>`;
        });
      }
    });

    // Barra PE y puesta a tierra (IEC 60617)
    const ex = 64;
    const ey = yPeBus;
    svg += `<line x1="${ex}" y1="${ey}" x2="${width - 48}" y2="${ey}" stroke="${earthCol}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    svg += `<rect x="30" y="${ey - 16}" width="72" height="14" fill="#FAFCFF"/>`;
    svg += `<text x="34" y="${ey - 6}" fill="${earthCol}" font-size="8.8" font-weight="bold">Barra PE</text>`;
    svg += `<line x1="${ex}" y1="${ey}" x2="${ex}" y2="544" stroke="${earthCol}" stroke-width="2.2"/>`;
    svg += `<line x1="${ex - 17}" y1="544" x2="${ex + 17}" y2="544" stroke="${earthCol}" stroke-width="2.4"/>`;
    svg += `<line x1="${ex - 11}" y1="552" x2="${ex + 11}" y2="552" stroke="${earthCol}" stroke-width="2.2"/>`;
    svg += `<line x1="${ex - 5}" y1="560" x2="${ex + 5}" y2="560" stroke="${earthCol}" stroke-width="2"/>`;
    svg += `<text x="${ex}" y="580" fill="${earthCol}" font-size="9.5" font-weight="bold" text-anchor="middle">L.P. PE: ${esc(peSec)} mm² Cu</text>`;
    svg += `<text x="${ex}" y="596" fill="${earthCol}" font-size="9" text-anchor="middle">RA = ${esc(raVal)} Ω</text>`;

    svg += `</svg>`;
    return svg;
  }

  // -------------------- EXPORTADOR DXF ASCII (AC1009 / AutoCAD R12) --------------------
  function renderDXF(state) {
    const L = computeLayout(state);
    const {
      width, height, cxMain, cgmpTop, yDiffBus, yPiaBus, yPiaBot,
      yPeBus, cgmpBot, yCircInfo, yCircBox, diffRanges, busLeft, busRight
    } = L;

    const entities = [];
    const fy = (y) => (height - y).toFixed(2);
    const fx = (x) => Number(x).toFixed(2);

    function addLine(layer, x1, y1, x2, y2, ltype) {
      const s = [
        "0", "LINE",
        "8", layer,
        ...(ltype ? ["6", ltype] : []),
        "10", fx(x1), "20", fy(y1), "30", "0.0",
        "11", fx(x2), "21", fy(y2), "31", "0.0"
      ];
      entities.push(s.join("\r\n"));
    }

    function addRect(layer, x, y, w, h, ltype) {
      addLine(layer, x, y, x + w, y, ltype);
      addLine(layer, x + w, y, x + w, y + h, ltype);
      addLine(layer, x + w, y + h, x, y + h, ltype);
      addLine(layer, x, y + h, x, y, ltype);
    }

    function addCircle(layer, cx, cy, r) {
      entities.push([
        "0", "CIRCLE",
        "8", layer,
        "10", fx(cx), "20", fy(cy), "30", "0.0",
        "40", Number(r).toFixed(2)
      ].join("\r\n"));
    }

    function addEllipseApprox(layer, cx, cy, rx, ry) {
      const segs = 24;
      for (let i = 0; i < segs; i++) {
        const a1 = (i / segs) * Math.PI * 2;
        const a2 = ((i + 1) / segs) * Math.PI * 2;
        addLine(layer, cx + rx * Math.cos(a1), cy + ry * Math.sin(a1), cx + rx * Math.cos(a2), cy + ry * Math.sin(a2));
      }
    }

    function addText(layer, text, x, y, textHeight, hAlign) {
      // hAlign: 0=left, 1=center, 2=right
      const clean = toDxfAscii(text);
      if (!clean) return;
      const lines = [
        "0", "TEXT",
        "8", layer,
        "10", fx(x), "20", fy(y), "30", "0.0",
        "40", Number(textHeight).toFixed(2),
        "1", clean,
        "7", "STANDARD"
      ];
      if (hAlign === 1 || hAlign === 2) {
        lines.push("72", String(hAlign), "11", fx(x), "21", fy(y), "31", "0.0");
      }
      entities.push(lines.join("\r\n"));
    }

    function dxfPoleTicks(x, y, poles) {
      const count = poles === 4 ? 4 : 2;
      const step = 4;
      const startOffset = -((count - 1) * step) / 2;
      for (let i = 0; i < count; i++) {
        const oy = y + startOffset + i * step;
        addLine("LINEAS", x - 5, oy + 3, x + 5, oy - 3);
      }
    }

    function dxfBreakerIEC(x, yTop, yBot, poles) {
      const yContact = yTop + 18;
      const yPivot = yContact + 26;
      addLine("LINEAS", x, yTop, x, yContact);
      dxfPoleTicks(x, yTop + 8, poles);
      // Aspa X superior
      addLine("PROTECCIONES", x - 3.6, yContact - 3.6, x + 3.6, yContact + 3.6);
      addLine("PROTECCIONES", x - 3.6, yContact + 3.6, x + 3.6, yContact - 3.6);
      // Cuchilla móvil recta desde pivote
      addLine("PROTECCIONES", x, yPivot, x - 9, yContact + 1);
      addCircle("PROTECCIONES", x, yPivot, 1.8);
      addLine("LINEAS", x, yPivot, x, yBot);
      // Disparador térmico superior adosado perpendicularmente a la cuchilla
      addLine("PROTECCIONES", x - 5.9, yContact + 9.5, x - 9.2, yContact + 10.7);
      addLine("PROTECCIONES", x - 9.2, yContact + 10.7, x - 10.7, yContact + 6.5);
      addLine("PROTECCIONES", x - 10.7, yContact + 6.5, x - 15.9, yContact + 8.3);
      addLine("PROTECCIONES", x - 15.9, yContact + 8.3, x - 14.4, yContact + 12.6);
      addLine("PROTECCIONES", x - 14.4, yContact + 12.6, x - 18.2, yContact + 13.9);
      // Disparador magnético inferior (flecha perpendicular a la cuchilla)
      addLine("PROTECCIONES", x - 3.2, yContact + 17.0, x - 13.1, yContact + 20.6);
      addLine("PROTECCIONES", x - 17.8, yContact + 22.2, x - 13.1, yContact + 17.6);
      addLine("PROTECCIONES", x - 13.1, yContact + 17.6, x - 11.2, yContact + 22.9);
      addLine("PROTECCIONES", x - 11.2, yContact + 22.9, x - 17.8, yContact + 22.2);
      addLine("PROTECCIONES", x - 17.8, yContact + 22.2, x - 12.15, yContact + 20.25);
      addLine("PROTECCIONES", x - 17.8, yContact + 22.2, x - 12.47, yContact + 19.37);
      addLine("PROTECCIONES", x - 17.8, yContact + 22.2, x - 11.83, yContact + 21.13);
    }

    function dxfDiffIEC(x, yTop, yBot, poles) {
      const yContact = yTop + 18;
      const yPivot = yContact + 25;
      const yMid = (yContact + yPivot) / 2;
      const yTorus = yPivot + 19;
      const bx = x - 38;
      const by = yMid - 8;
      addLine("LINEAS", x, yTop, x, yContact);
      dxfPoleTicks(x, yTop + 8, poles);
      addLine("PROTECCIONES", x - 3.8, yContact - 3.8, x + 3.8, yContact + 3.8);
      addLine("PROTECCIONES", x - 3.8, yContact + 3.8, x + 3.8, yContact - 3.8);
      addLine("PROTECCIONES", x, yPivot, x - 9, yContact + 1);
      addCircle("PROTECCIONES", x, yPivot, 1.8);
      addLine("LINEAS", x, yPivot, x, yBot);
      addEllipseApprox("PROTECCIONES", x, yTorus, 14, 4.5);
      addRect("PROTECCIONES", bx, by, 16, 16);
      addLine("PROTECCIONES", bx, yMid, bx + 16, yMid);
      addLine("PROTECCIONES", bx + 8, by, bx + 8, by + 16);
      addLine("PROTECCIONES", bx - 5, yMid - 5, bx - 5, yMid + 5);
      addLine("PROTECCIONES", x - 4.5, yMid, bx + 16, yMid, "DASHED_SM");
      addLine("PROTECCIONES", bx + 8, by + 16, bx + 8, yTorus, "DASHED_SM");
      addLine("PROTECCIONES", bx + 8, yTorus, x - 14, yTorus, "DASHED_SM");
    }

    function dxfSpdIEC(mainX, topCgmp) {
      const yTap = topCgmp + 98;
      const xSpd = mainX - 102;
      const yB1 = 279;
      const yB2 = 257;
      const yBodyBot = 250;
      const yBodyTop = 222;
      const xPe = xSpd + 30;
      const yGnd = 236;
      addCircle("LINEAS", mainX, yTap, 2.2);
      addLine("LINEAS", mainX, yTap, xSpd, yTap);
      addLine("LINEAS", xSpd, yTap, xSpd, 281.3);
      addLine("PROTECCIONES", xSpd - 1.0, 259.1, xSpd - 11.0, 277.0);
      addCircle("PROTECCIONES", xSpd, yB1, 2.3);
      addCircle("PROTECCIONES", xSpd, yB2, 2.3);
      addLine("PROTECCIONES", xSpd - 4.0, 264.5, xSpd - 6.8, 262.9);
      addLine("PROTECCIONES", xSpd - 6.8, 262.9, xSpd - 4.9, 259.6);
      addLine("PROTECCIONES", xSpd - 4.9, 259.6, xSpd - 9.3, 257.2);
      addLine("PROTECCIONES", xSpd - 9.3, 257.2, xSpd - 11.2, 260.5);
      addLine("PROTECCIONES", xSpd - 11.2, 260.5, xSpd - 14.0, 258.9);
      addLine("PROTECCIONES", xSpd - 6.6, 269.1, xSpd - 14.0, 265.0);
      addLine("PROTECCIONES", xSpd - 18.4, 262.5, xSpd - 12.3, 262.9);
      addLine("PROTECCIONES", xSpd - 12.3, 262.9, xSpd - 14.9, 267.5);
      addLine("PROTECCIONES", xSpd - 14.9, 267.5, xSpd - 18.4, 262.5);
      addLine("PROTECCIONES", xSpd - 18.4, 262.5, xSpd - 13.6, 265.2);
      addLine("PROTECCIONES", xSpd - 18.4, 262.5, xSpd - 13.17, 264.43);
      addLine("PROTECCIONES", xSpd - 18.4, 262.5, xSpd - 14.03, 265.97);
      addLine("LINEAS", xSpd, 254.7, xSpd, yBodyBot);
      addRect("PROTECCIONES", xSpd - 6.5, yBodyTop, 13, yBodyBot - yBodyTop);
      addLine("TIERRA_PE", xSpd, yBodyTop, xSpd, 212);
      addLine("TIERRA_PE", xSpd, 212, xPe, 212);
      addLine("TIERRA_PE", xPe, 212, xPe, yGnd);
      addLine("TIERRA_PE", xPe - 9, yGnd, xPe + 9, yGnd);
      addLine("TIERRA_PE", xPe - 6, yGnd + 4, xPe + 6, yGnd + 4);
      addLine("TIERRA_PE", xPe - 3, yGnd + 8, xPe + 3, yGnd + 8);
      addText("TIERRA_PE", "PE", xPe, yGnd + 19, 6.8, 1);
      addText("TEXTOS", "SPD (BT-23)", xSpd - 28, 252, 8.0, 2);
    }

    const diSec = state.enlace.diSeccion || "?";
    const diMat = state.enlace.diMaterial || "Cu";
    const diAisl = state.enlace.diAislamiento || "0,6/1 kV";
    const diL = state.enlace.diLongitud || "?";
    const diTubo = state.enlace.diTubo || "32";
    const igaA = state.admin.iga || "?";
    const pdcKa = state.cuadro.pdcKa || "4,5";
    const ipEnv = String((state.cuadro && state.cuadro.ipEnvolvente) || "30").replace(/^IP\s*/i, "").trim() || "30";
    const ikEnv = String((state.cuadro && state.cuadro.ikEnvolvente) || "07").replace(/^IK\s*/i, "").trim() || "07";
    const raVal = (state.ensayos && state.ensayos.ra) || state.cuadro.ra || "?";
    const peSec = state.cuadro.lineaPrincipalPe || "16";
    const tens = state.admin.tension || 230;
    const is3F = state.admin.fases === "Trifásica";
    const mainPoles = is3F ? 4 : 2;
    const potPrev = state.admin.potenciaPrevista || "?";
    const cgpTipo = state.enlace.cgpTipo || "CPM / CGP";
    const fusA = state.enlace.fusibleA || "-";

    // Marco y cajetín superior
    addRect("MARCO", 8, 8, width - 16, height - 16);
    addRect("MARCO", 8, 8, width - 16, 32);
    addText("TEXTOS", "ESQUEMA UNIFILAR (IEC 60617) - MTD CASTILLA-LA MANCHA", 20, 29, 10.5, 0);
    addText("TEXTOS", `U: ${tens} V (${is3F ? "3F+N" : "1F+N"}) | P. Prevista: ${potPrev} W | Esquema: TT`, width - 20, 29, 8.5, 2);

    // Acometida -> CGP/CPM -> Contador -> DI
    addLine("LINEAS", cxMain, 44, cxMain, 108);
    addText("TEXTOS", `Acometida (${state.enlace.acometidaTipo || "Subt."} - ${state.enlace.acometidaSeccion || "?"} mm2)`, cxMain + 14, 58, 8, 0);
    addRect("PROTECCIONES", cxMain - 24, 64, 48, 36);
    addRect("PROTECCIONES", cxMain - 7, 70, 14, 24);
    addLine("LINEAS", cxMain, 70, cxMain, 94);
    addText("TEXTOS", `${cgpTipo} - Fusible ${fusA} A`, cxMain + 32, 86, 8.5, 0);

    addRect("PROTECCIONES", cxMain - 22, 108, 44, 34);
    addLine("PROTECCIONES", cxMain - 22, 117, cxMain + 22, 117);
    addText("TEXTOS", "kWh", cxMain, 134, 9, 1);
    addText("TEXTOS", `Contador (${state.cuadro.icpIntegrado ? "ICP integrado" : "con ICP"})`, cxMain + 32, 129, 8, 0);

    addLine("LINEAS", cxMain, 142, cxMain, cgmpTop);
    dxfPoleTicks(cxMain, 164, mainPoles);
    addText("TEXTOS", `D.I.: ${is3F ? "5" : "3"}x${diSec} mm2 ${diMat} (${diAisl}) - L=${diL} m - Ø${diTubo} mm`, cxMain - 14, 168, 8.5, 2);

    // Envolvente CGMP
    addRect("MARCO", 24, cgmpTop, width - 48, cgmpBot - cgmpTop, "DASHED");
    addText("TEXTOS", `CUADRO GENERAL DE MANDO Y PROTECCION (IP${ipEnv} / IK${ikEnv})`, 36, cgmpTop + 16, 8.5, 0);

    // IGA
    dxfBreakerIEC(cxMain, cgmpTop, yDiffBus, mainPoles);
    addText("TEXTOS", `IGA ${igaA} A (PdC ${pdcKa} kA)`, cxMain + 16, cgmpTop + 35, 8.5, 0);

    if (state.cuadro.spd) {
      dxfSpdIEC(cxMain, cgmpTop);
    }

    // Embarrado horizontal diferenciales
    addLine("LINEAS", busLeft, yDiffBus, busRight, yDiffBus);

    diffRanges.forEach((rg) => {
      const dx = rg.midX;
      const d = rg.diff;
      dxfDiffIEC(dx, yDiffBus, yPiaBus, mainPoles);
      addText("TEXTOS", `${d.id || "ID"} - ${d.inA} A`, dx + 18, yDiffBus + 33, 8.2, 0);
      addText("TEXTOS", `${d.sensMa} mA - Tipo ${d.tipo || "A"}`, dx + 18, yDiffBus + 46, 7.4, 0);

      if (rg.cList.length > 0) {
        const subLeft = Math.min(dx, rg.startX);
        const subRight = Math.max(dx, rg.endX);
        addLine("LINEAS", subLeft, yPiaBus, subRight, yPiaBus);

        rg.cList.forEach((c, j) => {
          const px = rg.startX + j * L.colW;
          const cPoles = c.fases === "Trifásica" ? 4 : 2;
          dxfBreakerIEC(px, yPiaBus, yPiaBot, cPoles);
          addLine("LINEAS", px, yPiaBot, px, yCircInfo);
          addLine("LINEAS", px, yCircInfo + 70, px, yCircBox);

          addText("TEXTOS", `PIA ${c.pia || "?"} A`, px + 12, yPiaBus + 35, 7.8, 0);

          const sF = c.seccion || "?";
          const sPE = c.seccionPE || sF;
          const tubo = c.tubo || "?";
          const mat = c.material || "Cu";
          const descOn = isDescarga(c);
          const pEff = descOn ? Math.round(Number(c.potenciaW || 0) * 1.8) : (c.potenciaW || "?");

          addText("TEXTOS", `${c.codigo || "C?"}${descOn ? " (x1,8)" : ""}`, px, yCircInfo + 15, 8, 1);
          addText("TEXTOS", `${c.fases === "Trifásica" ? ("4x" + sF + "+" + sPE) : ("2x" + sF + "+" + sPE)} mm2 ${mat}`, px, yCircInfo + 30, 7.2, 1);
          addText("TEXTOS", `Tubo Ø${tubo} mm - ${pEff} W`, px, yCircInfo + 45, 7, 1);
          addText("TEXTOS", `Ib: ${c.intensidad || "?"} A | dU: ${c.cdtPct || "?"}%`, px, yCircInfo + 60, 6.8, 1);

          const dxfName = formatDxfCircuitLabel(c);
          addRect("MARCO", px - 77, yCircBox, 154, 26);
          if (dxfName.length <= 22) {
            addText("TEXTOS", dxfName, px, yCircBox + 17, 7.2, 1);
          } else if (dxfName.length <= 28) {
            addText("TEXTOS", dxfName, px, yCircBox + 17, 6.2, 1);
          } else if (dxfName.length <= 34) {
            addText("TEXTOS", dxfName, px, yCircBox + 16.5, 5.5, 1);
          } else {
            const words = dxfName.split(" ");
            let line1 = "";
            let line2 = "";
            const mid = Math.ceil(dxfName.length / 2);
            words.forEach((w) => {
              if (!line1 || (!line2 && (line1.length + 1 + w.length) <= mid + 3)) {
                line1 = line1 ? `${line1} ${w}` : w;
              } else {
                line2 = line2 ? `${line2} ${w}` : w;
              }
            });
            if (line2) {
              addText("TEXTOS", line1, px, yCircBox + 10.5, 5.5, 1);
              addText("TEXTOS", line2, px, yCircBox + 20.5, 5.5, 1);
            } else {
              addText("TEXTOS", dxfName, px, yCircBox + 16.5, 5.0, 1);
            }
          }
        });
      }
    });

    // Barra PE y puesta a tierra (TIERRA_PE)
    const ex = 64;
    const ey = yPeBus;
    addLine("TIERRA_PE", ex, ey, width - 48, ey, "DASHED");
    addText("TIERRA_PE", "Barra PE", 34, ey - 6, 7.2, 0);
    addLine("TIERRA_PE", ex, ey, ex, 544);
    addLine("TIERRA_PE", ex - 17, 544, ex + 17, 544);
    addLine("TIERRA_PE", ex - 11, 552, ex + 11, 552);
    addLine("TIERRA_PE", ex - 5, 560, ex + 5, 560);
    addText("TIERRA_PE", `L.P. PE: ${peSec} mm2 Cu`, ex, 580, 6.5, 1);
    addText("TIERRA_PE", `RA = ${raVal} Ohm`, ex, 596, 6.5, 1);

    // Ensamblar archivo DXF ASCII (AC1009 / R12)
    const layers = [
      { name: "0", color: 7, ltype: "CONTINUOUS" },
      { name: "MARCO", color: 7, ltype: "CONTINUOUS" },
      { name: "LINEAS", color: 150, ltype: "CONTINUOUS" },
      { name: "PROTECCIONES", color: 1, ltype: "CONTINUOUS" },
      { name: "TIERRA_PE", color: 92, ltype: "CONTINUOUS" },
      { name: "TEXTOS", color: 7, ltype: "CONTINUOUS" }
    ];

    const headerSec = [
      "0", "SECTION",
      "2", "HEADER",
      "9", "$ACADVER", "1", "AC1009",
      "9", "$LTSCALE", "40", "1.0",
      "9", "$LIMMIN", "10", "0.0", "20", "0.0",
      "9", "$LIMMAX", "10", fx(width), "20", fx(height),
      "9", "$EXTMIN", "10", "0.0", "20", "0.0", "30", "0.0",
      "9", "$EXTMAX", "10", fx(width), "20", fx(height), "30", "0.0",
      "0", "ENDSEC"
    ].join("\r\n");

    const viewCenterX = width / 2;
    const viewCenterY = height / 2;
    const padW = width * 1.10;
    const padH = height * 1.15;
    const viewHeight = Math.max(padH, padW / 1.85);
    const viewAspect = padW / viewHeight;

    const vportTable = [
      "0", "TABLE", "2", "VPORT", "70", "1",
      "0", "VPORT", "2", "*ACTIVE", "70", "0",
      "10", "0.0", "20", "0.0",
      "11", "1.0", "21", "1.0",
      "12", fx(viewCenterX), "22", fx(viewCenterY),
      "13", "0.0", "23", "0.0",
      "14", "10.0", "24", "10.0",
      "15", "10.0", "25", "10.0",
      "16", "0.0", "26", "0.0", "36", "1.0",
      "17", "0.0", "27", "0.0", "37", "0.0",
      "40", viewHeight.toFixed(2),
      "41", viewAspect.toFixed(4),
      "42", "50.0",
      "43", "0.0",
      "44", "0.0",
      "50", "0.0",
      "51", "0.0",
      "71", "0", "72", "100", "73", "1", "74", "1", "75", "0", "76", "0", "77", "0", "78", "0",
      "0", "ENDTAB"
    ].join("\r\n");

    const ltypeTable = [
      "0", "TABLE", "2", "LTYPE", "70", "3",
      "0", "LTYPE", "2", "CONTINUOUS", "70", "0", "3", "Solid line", "72", "65", "73", "0", "40", "0.0",
      "0", "LTYPE", "2", "DASHED", "70", "0", "3", "Dashed line", "72", "65", "73", "2", "40", "10.0", "49", "6.0", "49", "-4.0",
      "0", "LTYPE", "2", "DASHED_SM", "70", "0", "3", "Small dashed line", "72", "65", "73", "2", "40", "4.0", "49", "2.2", "49", "-1.8",
      "0", "ENDTAB"
    ].join("\r\n");

    const layerRows = layers.map(ly => [
      "0", "LAYER",
      "2", ly.name,
      "70", "0",
      "62", String(ly.color),
      "6", ly.ltype
    ].join("\r\n"));

    const layerTable = [
      "0", "TABLE", "2", "LAYER", "70", String(layers.length),
      ...layerRows,
      "0", "ENDTAB"
    ].join("\r\n");

    const styleTable = [
      "0", "TABLE", "2", "STYLE", "70", "1",
      "0", "STYLE", "2", "STANDARD", "70", "0", "40", "0.0", "41", "1.0", "50", "0.0", "71", "0", "42", "8.0", "3", "txt", "4", "",
      "0", "ENDTAB"
    ].join("\r\n");

    const tablesSec = [
      "0", "SECTION", "2", "TABLES",
      vportTable,
      ltypeTable,
      layerTable,
      styleTable,
      "0", "ENDSEC"
    ].join("\r\n");

    const blocksSec = [
      "0", "SECTION",
      "2", "BLOCKS",
      "0", "ENDSEC"
    ].join("\r\n");

    const entitiesSec = [
      "0", "SECTION", "2", "ENTITIES",
      ...entities,
      "0", "ENDSEC"
    ].join("\r\n");

    return [headerSec, tablesSec, blocksSec, entitiesSec, "0", "EOF", ""].join("\r\n");
  }

  function downloadSVG(svgString, filename) {
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "esquema_unifilar_mtd_clm.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadDXF(dxfString, filename) {
    const blob = new Blob([dxfString], { type: "application/dxf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "esquema_unifilar_mtd_clm.dxf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadPNG(svgString, filename) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");
    const svgEl = doc.documentElement;
    const w = parseInt(svgEl.getAttribute("width") || "960", 10);
    const h = parseInt(svgEl.getAttribute("height") || "640", 10);
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    const svg64 = btoa(unescape(encodeURIComponent(svgString)));
    img.onload = function () {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename || "esquema_unifilar_mtd_clm.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    };
    img.src = "data:image/svg+xml;base64," + svg64;
  }

  return { renderSVG, renderDXF, downloadSVG, downloadDXF, downloadPNG };
})();
