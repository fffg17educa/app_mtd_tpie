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
    const colW = 166;
    const leftReserve = 126;
    const width = Math.max(920, totalCols * colW + leftReserve + 60);
    const height = 590;
    const cxMain = Math.round((leftReserve + width - 30) / 2);

    const cgmpTop = 188;
    const cgmpBot = 436;
    const yDiffBus = cgmpTop + 68;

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
      cgmpTop, cgmpBot, yDiffBus, diffRanges, busLeft, busRight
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
    // Interruptor automático magnetotérmico IEC 60617 limpio y bien separado:
    // - Marcas de polos (2P / 4P)
    // - Contacto fijo superior con aspa X y cuchilla móvil recta desde pivote inferior
    // - Enlace mecánico discontinuo bien separado hacia eje vertical a la izquierda (x - 25)
    //   con disparador térmico (escalón cuadrado) arriba y disparador magnético (arco izq.) abajo.
    const yContact = yTop + 15;
    const yPivot = yContact + 24;
    const sw = isMain ? 2.2 : 1.8;
    const yMid = (yContact + yPivot) / 2;
    const bladeMidX = x - 5;
    const sx = x - 25;

    let out = "";
    out += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yContact}" stroke="${color}" stroke-width="${sw}"/>`;
    out += drawPoleTicks(x, yTop + 6.5, poles, color);
    // Aspa X en contacto fijo superior
    out += `<line x1="${x - 4}" y1="${yContact - 4}" x2="${x + 4}" y2="${yContact + 4}" stroke="${color}" stroke-width="1.6"/>`;
    out += `<line x1="${x - 4}" y1="${yContact + 4}" x2="${x + 4}" y2="${yContact - 4}" stroke="${color}" stroke-width="1.6"/>`;
    // Cuchilla móvil recta desde pivote inferior (x, yPivot) hacia arriba-izquierda (x - 10, yContact + 1)
    out += `<line x1="${x}" y1="${yPivot}" x2="${x - 10}" y2="${yContact + 1}" stroke="${color}" stroke-width="${sw}"/>`;
    out += `<circle cx="${x}" cy="${yPivot}" r="2" fill="${color}"/>`;
    out += `<line x1="${x}" y1="${yPivot}" x2="${x}" y2="${yBot}" stroke="${color}" stroke-width="${sw}"/>`;
    // Enlace mecánico discontinuo bien separado (de x-5 a x-25)
    out += `<line x1="${bladeMidX}" y1="${yMid}" x2="${sx}" y2="${yMid}" stroke="${color}" stroke-width="1.2" stroke-dasharray="3 2.5"/>`;
    // Eje vertical del disparador: segmento térmico (escalón rectangular izq.) + separación + magnético (arco izq. sweep=0)
    out += `<line x1="${sx}" y1="${yMid - 12}" x2="${sx}" y2="${yMid - 9}" stroke="${color}" stroke-width="1.4"/>`;
    out += `<polyline points="${sx},${yMid - 9} ${sx - 7},${yMid - 9} ${sx - 7},${yMid - 2.5} ${sx},${yMid - 2.5}" fill="none" stroke="${color}" stroke-width="1.4" stroke-linejoin="miter"/>`;
    out += `<line x1="${sx}" y1="${yMid - 2.5}" x2="${sx}" y2="${yMid + 2.5}" stroke="${color}" stroke-width="1.4"/>`;
    out += `<path d="M ${sx} ${yMid + 2.5} A 4.8 4.8 0 0 0 ${sx} ${yMid + 11.5}" fill="none" stroke="${color}" stroke-width="1.4"/>`;
    out += `<line x1="${sx}" y1="${yMid + 11.5}" x2="${sx}" y2="${yMid + 13.5}" stroke="${color}" stroke-width="1.4"/>`;
    return out;
  }

  function drawDiffIEC(x, yTop, yBot, poles, color) {
    const yPivot = yTop + 12;
    const yBladeEnd = yPivot + 20;
    const yTorus = yBladeEnd + 11;
    let out = "";
    out += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yPivot}" stroke="${color}" stroke-width="2"/>`;
    out += drawPoleTicks(x, yTop + 5, poles, color);
    out += `<circle cx="${x}" cy="${yPivot}" r="2.2" fill="#ffffff" stroke="${color}" stroke-width="1.5"/>`;
    out += `<line x1="${x}" y1="${yPivot}" x2="${x - 11}" y2="${yBladeEnd}" stroke="${color}" stroke-width="2"/>`;
    out += `<line x1="${x}" y1="${yBladeEnd}" x2="${x}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`;
    out += `<ellipse cx="${x}" cy="${yTorus}" rx="10" ry="5.5" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    out += `<line x1="${x - 6}" y1="${yPivot + 10}" x2="${x - 21}" y2="${yPivot + 10}" stroke="${color}" stroke-width="1.2" stroke-dasharray="2.5 2"/>`;
    out += `<line x1="${x - 21}" y1="${yPivot + 10}" x2="${x - 21}" y2="${yTorus}" stroke="${color}" stroke-width="1.2" stroke-dasharray="2.5 2"/>`;
    out += `<line x1="${x - 10}" y1="${yTorus}" x2="${x - 21}" y2="${yTorus}" stroke="${color}" stroke-width="1.3"/>`;
    out += `<rect x="${x - 36}" y="${yTorus - 8}" width="16" height="16" fill="#ECFEFF" stroke="${color}" stroke-width="1.2"/>`;
    out += `<text x="${x - 28}" y="${yTorus + 3}" fill="${color}" font-size="8.5" font-weight="bold" text-anchor="middle">IΔ</text>`;
    return out;
  }

  function renderSVG(state) {
    const L = computeLayout(state);
    const { width, height, cxMain, cgmpTop, cgmpBot, yDiffBus, diffRanges, busLeft, busRight } = L;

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
    svg += `<text x="36" y="${cgmpTop + 16}" fill="${blue}" font-size="10.5" font-weight="bold">CUADRO GENERAL DE MANDO Y PROTECCIÓN (IP30 / IK07)</text>`;

    // IGA (IEC 60617)
    svg += drawBreakerIEC(cxMain, cgmpTop, yDiffBus, mainPoles, navy, true);
    svg += `<rect x="${cxMain + 12}" y="${cgmpTop + 18}" width="118" height="28" fill="#EBF1F6" stroke="${navy}" stroke-width="1.3"/>`;
    svg += `<text x="${cxMain + 71}" y="${cgmpTop + 36}" fill="${navy}" font-size="10.5" font-weight="bold" text-anchor="middle">IGA ${esc(igaA)} A (PdC ${esc(pdcKa)} kA)</text>`;

    if (state.cuadro.spd) {
      svg += `<line x1="${cxMain}" y1="${cgmpTop + 58}" x2="${cxMain - 135}" y2="${cgmpTop + 58}" stroke="${muted}" stroke-width="1.5"/>`;
      svg += `<rect x="${cxMain - 215}" y="${cgmpTop + 45}" width="80" height="24" fill="#FEF3C7" stroke="#B45309" stroke-width="1.4"/>`;
      svg += `<text x="${cxMain - 175}" y="${cgmpTop + 61}" fill="#92400E" font-size="9.5" font-weight="bold" text-anchor="middle">SPD (BT-23)</text>`;
    }

    // Embarrado horizontal hacia diferenciales
    svg += `<line x1="${busLeft}" y1="${yDiffBus}" x2="${busRight}" y2="${yDiffBus}" stroke="${navy}" stroke-width="2.4"/>`;

    const yDiffTop = yDiffBus + 6;
    const yPiaBus = yDiffTop + 64;
    const yPiaTop = yPiaBus + 8;
    const yPiaBot = yPiaTop + 52;

    diffRanges.forEach((rg) => {
      const dx = rg.midX;
      const d = rg.diff;
      svg += drawDiffIEC(dx, yDiffBus, yPiaBus, mainPoles, navy);

      svg += `<rect x="${dx + 14}" y="${yDiffTop + 10}" width="96" height="32" fill="#ECFEFF" stroke="#0E7490" stroke-width="1.3"/>`;
      svg += `<text x="${dx + 62}" y="${yDiffTop + 24}" fill="#155E75" font-size="9.5" font-weight="bold" text-anchor="middle">${esc(d.id || "ID")} · ${esc(d.inA)} A</text>`;
      svg += `<text x="${dx + 62}" y="${yDiffTop + 37}" fill="#155E75" font-size="9" text-anchor="middle">${esc(d.sensMa)} mA · Tipo ${esc(d.tipo || "A")}</text>`;

      if (rg.cList.length > 0) {
        const subLeft = Math.min(dx, rg.startX);
        const subRight = Math.max(dx, rg.endX);
        svg += `<line x1="${subLeft}" y1="${yPiaBus}" x2="${subRight}" y2="${yPiaBus}" stroke="${navy}" stroke-width="2"/>`;

        rg.cList.forEach((c, j) => {
          const px = rg.startX + j * L.colW;
          const cPoles = c.fases === "Trifásica" ? 4 : 2;
          svg += drawBreakerIEC(px, yPiaBus, yPiaBot, cPoles, navy, false);
          svg += `<line x1="${px}" y1="${yPiaBot}" x2="${px}" y2="520" stroke="${navy}" stroke-width="1.8"/>`;

          svg += `<rect x="${px + 8}" y="${yPiaTop + 12}" width="54" height="22" fill="#ffffff" stroke="${navy}" stroke-width="1.2"/>`;
          svg += `<text x="${px + 35}" y="${yPiaTop + 27}" fill="${navy}" font-size="9.5" font-weight="bold" text-anchor="middle">PIA ${esc(c.pia || "?")} A</text>`;

          const sF = c.seccion || "?";
          const sPE = c.seccionPE || sF;
          const tubo = c.tubo || "?";
          const mat = c.material || "Cu";
          const descOn = isDescarga(c);
          const pEff = descOn ? Math.round(Number(c.potenciaW || 0) * 1.8) : (c.potenciaW || "?");
          svg += `<rect x="${px - 66}" y="444" width="132" height="66" fill="#ffffff"/>`;
          svg += `<text x="${px}" y="458" fill="${dark}" font-size="9.5" font-weight="bold" text-anchor="middle">${esc(c.codigo || "C?")}${descOn ? " (×1,8)" : ""}</text>`;
          svg += `<text x="${px}" y="472" fill="${muted}" font-size="8.8" text-anchor="middle">${esc(c.fases === "Trifásica" ? "3F+N+PE" : "2×" + sF + "+" + sPE)} mm² ${esc(mat)}</text>`;
          svg += `<text x="${px}" y="486" fill="${muted}" font-size="8.5" text-anchor="middle">Tubo Ø${esc(tubo)} mm · ${esc(pEff)} W</text>`;
          svg += `<text x="${px}" y="500" fill="${muted}" font-size="8.2" text-anchor="middle">Ib: ${esc(c.intensidad || "?")} A | ΔU: ${esc(c.cdtPct || "?")}%</text>`;

          const shortName = formatShortCircuitLabel(c);
          svg += `<rect x="${px - 65}" y="520" width="130" height="24" rx="4" fill="#EBF1F6" stroke="${blue}" stroke-width="1"/>`;
          svg += `<text x="${px}" y="536" fill="${navy}" font-size="9" font-weight="bold" text-anchor="middle">${esc(shortName)}</text>`;
        });
      }
    });

    // Barra PE y puesta a tierra (IEC 60617)
    const ex = 62;
    const ey = 418;
    svg += `<line x1="${ex}" y1="${ey}" x2="${width - 48}" y2="${ey}" stroke="${earthCol}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    svg += `<rect x="30" y="${ey - 16}" width="72" height="14" fill="#FAFCFF"/>`;
    svg += `<text x="34" y="${ey - 6}" fill="${earthCol}" font-size="8.8" font-weight="bold">Barra PE</text>`;
    svg += `<line x1="${ex}" y1="${ey}" x2="${ex}" y2="484" stroke="${earthCol}" stroke-width="2.2"/>`;
    svg += `<line x1="${ex - 17}" y1="484" x2="${ex + 17}" y2="484" stroke="${earthCol}" stroke-width="2.4"/>`;
    svg += `<line x1="${ex - 11}" y1="492" x2="${ex + 11}" y2="492" stroke="${earthCol}" stroke-width="2.2"/>`;
    svg += `<line x1="${ex - 5}" y1="500" x2="${ex + 5}" y2="500" stroke="${earthCol}" stroke-width="2"/>`;
    svg += `<text x="${ex}" y="518" fill="${earthCol}" font-size="9.5" font-weight="bold" text-anchor="middle">L.P. PE: ${esc(peSec)} mm² Cu</text>`;
    svg += `<text x="${ex}" y="532" fill="${earthCol}" font-size="9" text-anchor="middle">RA = ${esc(raVal)} Ω</text>`;

    svg += `</svg>`;
    return svg;
  }

  // -------------------- EXPORTADOR DXF ASCII (AC1009 / AutoCAD R12) --------------------
  function renderDXF(state) {
    const L = computeLayout(state);
    const { width, height, cxMain, cgmpTop, cgmpBot, yDiffBus, diffRanges, busLeft, busRight } = L;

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

    function addArc(layer, cx, cy, r, startDeg, endDeg) {
      entities.push([
        "0", "ARC",
        "8", layer,
        "10", fx(cx), "20", fy(cy), "30", "0.0",
        "40", Number(r).toFixed(2),
        "50", Number(startDeg).toFixed(2),
        "51", Number(endDeg).toFixed(2)
      ].join("\r\n"));
    }

    function addEllipseApprox(layer, cx, cy, rx, ry) {
      const segs = 16;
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
      const yContact = yTop + 15;
      const yPivot = yContact + 24;
      const yMid = (yContact + yPivot) / 2;
      const sx = x - 25;
      addLine("LINEAS", x, yTop, x, yContact);
      dxfPoleTicks(x, yTop + 6.5, poles);
      addLine("PROTECCIONES", x - 4, yContact - 4, x + 4, yContact + 4);
      addLine("PROTECCIONES", x - 4, yContact + 4, x + 4, yContact - 4);
      addLine("PROTECCIONES", x, yPivot, x - 10, yContact + 1);
      addCircle("PROTECCIONES", x, yPivot, 2);
      addLine("LINEAS", x, yPivot, x, yBot);
      addLine("PROTECCIONES", x - 5, yMid, sx, yMid, "DASHED");
      addLine("PROTECCIONES", sx, yMid - 12, sx, yMid - 9);
      addLine("PROTECCIONES", sx, yMid - 9, sx - 7, yMid - 9);
      addLine("PROTECCIONES", sx - 7, yMid - 9, sx - 7, yMid - 2.5);
      addLine("PROTECCIONES", sx - 7, yMid - 2.5, sx, yMid - 2.5);
      addLine("PROTECCIONES", sx, yMid - 2.5, sx, yMid + 2.5);
      // Semicírculo izquierdo en coords DXF (+Y arriba): 90 deg a 270 deg
      addArc("PROTECCIONES", sx, yMid + 7, 4.5, 90, 270);
      addLine("PROTECCIONES", sx, yMid + 11.5, sx, yMid + 13.5);
    }

    function dxfDiffIEC(x, yTop, yBot, poles) {
      const yPivot = yTop + 12;
      const yBladeEnd = yPivot + 20;
      const yTorus = yBladeEnd + 11;
      addLine("LINEAS", x, yTop, x, yPivot);
      dxfPoleTicks(x, yTop + 5, poles);
      addCircle("PROTECCIONES", x, yPivot, 2.2);
      addLine("PROTECCIONES", x, yPivot, x - 11, yBladeEnd);
      addLine("LINEAS", x, yBladeEnd, x, yBot);
      addEllipseApprox("PROTECCIONES", x, yTorus, 10, 5.5);
      addLine("PROTECCIONES", x - 6, yPivot + 10, x - 21, yPivot + 10, "DASHED");
      addLine("PROTECCIONES", x - 21, yPivot + 10, x - 21, yTorus, "DASHED");
      addLine("PROTECCIONES", x - 10, yTorus, x - 21, yTorus);
      addRect("PROTECCIONES", x - 36, yTorus - 8, 16, 16);
      addText("TEXTOS", "Id", x - 28, yTorus + 3, 7, 1);
    }

    const diSec = state.enlace.diSeccion || "?";
    const diMat = state.enlace.diMaterial || "Cu";
    const diAisl = state.enlace.diAislamiento || "0,6/1 kV";
    const diL = state.enlace.diLongitud || "?";
    const diTubo = state.enlace.diTubo || "32";
    const igaA = state.admin.iga || "?";
    const pdcKa = state.cuadro.pdcKa || "4,5";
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
    addText("TEXTOS", "CUADRO GENERAL DE MANDO Y PROTECCION (IP30 / IK07)", 36, cgmpTop + 16, 8.5, 0);

    // IGA
    dxfBreakerIEC(cxMain, cgmpTop, yDiffBus, mainPoles);
    addRect("PROTECCIONES", cxMain + 12, cgmpTop + 18, 118, 28);
    addText("TEXTOS", `IGA ${igaA} A (PdC ${pdcKa} kA)`, cxMain + 71, cgmpTop + 36, 8.5, 1);

    if (state.cuadro.spd) {
      addLine("LINEAS", cxMain, cgmpTop + 58, cxMain - 135, cgmpTop + 58);
      addRect("PROTECCIONES", cxMain - 215, cgmpTop + 45, 80, 24);
      addText("TEXTOS", "SPD (BT-23)", cxMain - 175, cgmpTop + 61, 8, 1);
    }

    // Embarrado horizontal diferenciales
    addLine("LINEAS", busLeft, yDiffBus, busRight, yDiffBus);

    const yDiffTop = yDiffBus + 6;
    const yPiaBus = yDiffTop + 64;
    const yPiaTop = yPiaBus + 8;
    const yPiaBot = yPiaTop + 52;

    diffRanges.forEach((rg) => {
      const dx = rg.midX;
      const d = rg.diff;
      dxfDiffIEC(dx, yDiffBus, yPiaBus, mainPoles);
      addRect("PROTECCIONES", dx + 14, yDiffTop + 10, 96, 32);
      addText("TEXTOS", `${d.id || "ID"} - ${d.inA} A`, dx + 62, yDiffTop + 24, 8, 1);
      addText("TEXTOS", `${d.sensMa} mA - Tipo ${d.tipo || "A"}`, dx + 62, yDiffTop + 37, 7.5, 1);

      if (rg.cList.length > 0) {
        const subLeft = Math.min(dx, rg.startX);
        const subRight = Math.max(dx, rg.endX);
        addLine("LINEAS", subLeft, yPiaBus, subRight, yPiaBus);

        rg.cList.forEach((c, j) => {
          const px = rg.startX + j * L.colW;
          const cPoles = c.fases === "Trifásica" ? 4 : 2;
          dxfBreakerIEC(px, yPiaBus, yPiaBot, cPoles);
          addLine("LINEAS", px, yPiaBot, px, 444);
          addLine("LINEAS", px, 510, px, 520);

          addRect("PROTECCIONES", px + 8, yPiaTop + 12, 54, 22);
          addText("TEXTOS", `PIA ${c.pia || "?"} A`, px + 35, yPiaTop + 26, 7.8, 1);

          const sF = c.seccion || "?";
          const sPE = c.seccionPE || sF;
          const tubo = c.tubo || "?";
          const mat = c.material || "Cu";
          const descOn = isDescarga(c);
          const pEff = descOn ? Math.round(Number(c.potenciaW || 0) * 1.8) : (c.potenciaW || "?");

          addText("TEXTOS", `${c.codigo || "C?"}${descOn ? " (x1,8)" : ""}`, px, 458, 8, 1);
          addText("TEXTOS", `${c.fases === "Trifásica" ? "3F+N+PE" : "2x" + sF + "+" + sPE} mm2 ${mat}`, px, 472, 7.2, 1);
          addText("TEXTOS", `Tubo Ø${tubo} mm - ${pEff} W`, px, 486, 7, 1);
          addText("TEXTOS", `Ib: ${c.intensidad || "?"} A | dU: ${c.cdtPct || "?"}%`, px, 500, 6.8, 1);

          const shortName = formatShortCircuitLabel(c);
          addRect("MARCO", px - 65, 520, 130, 24);
          addText("TEXTOS", shortName, px, 536, 7.5, 1);
        });
      }
    });

    // Barra PE y puesta a tierra (TIERRA_PE)
    const ex = 62;
    const ey = 418;
    addLine("TIERRA_PE", ex, ey, width - 48, ey, "DASHED");
    addText("TIERRA_PE", "Barra PE", 34, ey - 6, 7.2, 0);
    addLine("TIERRA_PE", ex, ey, ex, 484);
    addLine("TIERRA_PE", ex - 17, 484, ex + 17, 484);
    addLine("TIERRA_PE", ex - 11, 492, ex + 11, 492);
    addLine("TIERRA_PE", ex - 5, 500, ex + 5, 500);
    addText("TIERRA_PE", `L.P. PE: ${peSec} mm2 Cu`, ex, 518, 7.5, 1);
    addText("TIERRA_PE", `RA = ${raVal} Ohm`, ex, 532, 7.2, 1);

    // Ensamblar archivo DXF ASCII (AC1009 / R12)
    const layers = [
      { name: "0", color: 7, ltype: "CONTINUOUS" },
      { name: "MARCO", color: 7, ltype: "CONTINUOUS" },
      { name: "LINEAS", color: 5, ltype: "CONTINUOUS" },
      { name: "PROTECCIONES", color: 1, ltype: "CONTINUOUS" },
      { name: "TIERRA_PE", color: 3, ltype: "CONTINUOUS" },
      { name: "TEXTOS", color: 7, ltype: "CONTINUOUS" }
    ];

    const headerSec = [
      "0", "SECTION",
      "2", "HEADER",
      "9", "$ACADVER", "1", "AC1009",
      "9", "$LIMMIN", "10", "0.0", "20", "0.0",
      "9", "$LIMMAX", "10", fx(width), "20", fx(height),
      "9", "$EXTMIN", "10", "0.0", "20", "0.0", "30", "0.0",
      "9", "$EXTMAX", "10", fx(width), "20", fx(height), "30", "0.0",
      "0", "ENDSEC"
    ].join("\r\n");

    const ltypeTable = [
      "0", "TABLE", "2", "LTYPE", "70", "2",
      "0", "LTYPE", "2", "CONTINUOUS", "70", "0", "3", "Solid line", "72", "65", "73", "0", "40", "0.0",
      "0", "LTYPE", "2", "DASHED", "70", "0", "3", "Dashed line", "72", "65", "73", "2", "40", "8.0", "49", "5.0", "49", "-3.0",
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
    const h = parseInt(svgEl.getAttribute("height") || "590", 10);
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
