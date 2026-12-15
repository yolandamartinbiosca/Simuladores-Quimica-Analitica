/* Motor de cálculo: volumetrías de precipitación (argentimetrías 1:1)
   Datos: tablas de constantes reducidas (Química Analítica I). Sin dependencias; usable en navegador y en node. */
(function (root) {
  "use strict";
  var lg = function (x) { return Math.log(x) / Math.LN10; };
  var p10 = function (x) { return Math.pow(10, x); };

  /* ── Datos de las tablas ── */
  var AG = { logKh: -11.7, nh3: [3.4, 7.4], pKaNH4: 9.245, pKsAg2O: 7.80 };
  // Aniones valorables con Ag+ (1:1). pKa: ácido conjugado (si lo hay en las tablas)
  var ANIONS = {
    Cl:  { pKs: 9.75,  pKa: null,  f: "Cl<sup>&minus;</sup>",  plain: "Cl⁻" },
    Br:  { pKs: 12.28, pKa: null,  f: "Br<sup>&minus;</sup>",  plain: "Br⁻" },
    I:   { pKs: 16.08, pKa: null,  f: "I<sup>&minus;</sup>",   plain: "I⁻" },
    SCN: { pKs: 11.97, pKa: null,  f: "SCN<sup>&minus;</sup>", plain: "SCN⁻" },
    IO3: { pKs: 7.52,  pKa: null,  f: "IO<sub>3</sub><sup>&minus;</sup>", plain: "IO₃⁻" },
    CN:  { pKs: 15.84, pKa: [9.2], f: "CN<sup>&minus;</sup>",  plain: "CN⁻" }
  };
  var CRO4 = { pKs: 11.95, logKprot: [6.5, -1] };            // Ag2CrO4 ; CrO4²⁻ + H⁺ (6,5) ; HCrO4⁻ + H⁺ (−1)
  var FE3 = { logKh: [-2.3, -3.4], logBetaSCN: 2.3 };         // hidrólisis de Fe³⁺ y FeSCN²⁺
  var FAJANS = {                                               // pKa orientativos de indicadores de adsorción
    fl:  { pKa: 7.0, name: "fl" },
    dcf: { pKa: 4.0, name: "dcf" },
    eo:  { pKa: 2.0, name: "eo" }
  };

  /* ── Reacciones laterales ── */
  function ligandFree(CNH3, pH) {
    if (!(CNH3 > 0)) return 0;
    var Ka = p10(-AG.pKaNH4), h = p10(-pH);
    return CNH3 * Ka / (Ka + h);
  }
  function alphaAgParts(pH, CNH3) {
    var oh = 1 + p10(pH + AG.logKh);
    var L = ligandFree(CNH3, pH), nh = 1;
    if (L > 0) nh += p10(AG.nh3[0]) * L + p10(AG.nh3[1]) * L * L;
    return { aOH: oh, aNH3: nh, L: L, alpha: oh + nh - 1 };
  }
  function alphaAnion(key, pH) {
    var a = ANIONS[key];
    if (!a.pKa) return 1;
    var s = 1, cum = 0;
    for (var i = a.pKa.length - 1; i >= 0; i--) { cum += a.pKa[i]; s += p10(cum - (a.pKa.length - i) * pH); }
    return s;
  }
  function alphaCrO4(pH) {
    return 1 + p10(CRO4.logKprot[0] - pH) + p10(CRO4.logKprot[0] + CRO4.logKprot[1] - 2 * pH);
  }
  function alphaFe(pH) {
    return 1 + p10(pH + FE3.logKh[0]) + p10(2 * pH + FE3.logKh[0] + FE3.logKh[1]);
  }
  function condKps(key, pH, CNH3) {
    var a = ANIONS[key], ag = alphaAgParts(pH, CNH3), ax = alphaAnion(key, pH);
    var logK = -a.pKs + lg(ag.alpha) + lg(ax);
    return { pKs: a.pKs, ag: ag, alphaAg: ag.alpha, alphaX: ax, logAAg: lg(ag.alpha), logAX: lg(ax), logK: logK, K: p10(logK), pK: -logK };
  }

  /* ── Curva de valoración exacta (1:1, varios analitos) ──
     Incógnita: concentración libre del valorante, u. Para cada analito i con c_i (diluida) y K′_i:
     p_i = max(0, c_i − K′_i/u);  balance del valorante:  u + Σ p_i = C_B·v/(V0+v)  (función creciente de u) */
  function solve(sys, v) {
    var V0 = sys.V0, d = V0 + v, cT = sys.CB * v / d, n = sys.an.length, c = [], i;
    for (i = 0; i < n; i++) c.push(sys.an[i].C * V0 / d);
    if (!(v > 0)) {
      return { v: 0, u: 0, cT: 0, c: c, p: c.map(function () { return 0; }), free: c.slice(), pT: Infinity };
    }
    var lo = -48, hi = lg(cT) + 1e-12, mid, u, s, pi;
    function f(lu) {
      var uu = p10(lu), ss = uu, k, q;
      for (k = 0; k < n; k++) { q = c[k] - sys.an[k].K / uu; if (q > 0) ss += q; }
      return ss - cT;
    }
    for (i = 0; i < 140; i++) { mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    u = p10((lo + hi) / 2);
    var p = [], free = [];
    for (i = 0; i < n; i++) {
      pi = c[i] - sys.an[i].K / u;
      if (pi > 0) { p.push(pi); free.push(sys.an[i].K / u); } else { p.push(0); free.push(c[i]); }
    }
    return { v: v, u: u, cT: cT, c: c, p: p, free: free, pT: -lg(u) };
  }
  // sistema de un analito: an = [{C, K}]
  function makeSys(an, CB, V0) { return { an: an, CB: CB, V0: V0 }; }
  function veqN(sys, k) {            // volumen de equivalencia acumulado hasta el analito k (0-based)
    var s = 0, i; for (i = 0; i <= k; i++) s += sys.an[i].C; return s * sys.V0 / sys.CB;
  }
  function pA(st, i) { return -lg(st.free[i]); }
  // Salto: valores de pA y pT al 99,9 % y 100,1 % de veq (analito único)
  function jump(sys) {
    var veq = veqN(sys, 0), a = solve(sys, 0.999 * veq), b = solve(sys, 1.001 * veq);
    return { veq: veq, pA1: pA(a, 0), pA2: pA(b, 0), pT1: a.pT, pT2: b.pT };
  }
  function curve(sys, vmax, N, which) {   // which: "A" (analito 0), "T" (titulante libre)
    var pts = [], i, v, st;
    for (i = 0; i <= N; i++) {
      v = vmax * i / N; if (v === 0) v = vmax * 1e-6;
      st = solve(sys, v);
      pts.push({ v: i === 0 ? 0 : v, A: sys.an.map(function (_, k) { return pA(st, k); }), T: st.pT });
    }
    return pts;
  }
  // Punto de la mezcla en el que empieza a precipitar el 2.º analito
  function onset2(sys) {
    var v2 = veqN(sys, 1), N = 3000, i, prev = 0, st, v;
    for (i = 1; i <= N; i++) {
      v = v2 * i / N; st = solve(sys, v);
      if (st.p[1] > 0) {
        var lo = prev, hi = v, m, s2;
        for (var k = 0; k < 60; k++) { m = (lo + hi) / 2; s2 = solve(sys, m); if (s2.p[1] > 0) hi = m; else lo = m; }
        return hi;
      }
      prev = v;
    }
    return v2;
  }

  /* ── Método de Mohr ──  (balances de masas incluyendo el Ag2CrO4 en el límite de apreciación) */
  function mohr(o) {
    var kx = condKps(o.an, o.pH, o.CNH3 || 0);
    var aAg = kx.alphaAg, aCr = alphaCrO4(o.pH);
    var Kcr = p10(-CRO4.pKs) * aAg * aAg * aCr;               // K′ps(Ag2CrO4)
    var CrF = o.Cind - o.plim;                                 // [CrO4′] = C − p
    var agF = Math.sqrt(Kcr / CrF), xF = kx.K / agF;
    var veq = o.CX * o.V0 / o.CAg;
    var w = (o.CX + agF - xF + 2 * o.plim) / (o.CAg + o.CX);
    var vf = o.V0 * w / (1 - w);
    var agEq = Math.sqrt(kx.K);
    return {
      kx: kx, aAg: aAg, aCr: aCr, Kcr: Kcr, CrF: CrF, agF: agF, pAgF: -lg(agF), xF: xF, pXF: -lg(xF),
      agEq: agEq, pAgEq: -lg(agEq), veq: veq, vf: vf, Er: (vf - veq) / veq * 100,
      CrOpt: Kcr / kx.K, precipBefore: agF < agEq
    };
  }

  /* ── Método de Volhard (valoración directa de Ag+ con SCN−) ── */
  function volhard(o) {
    var aFe = alphaFe(o.pH), Kc = p10(FE3.logBetaSCN) / aFe;
    var ag = alphaAgParts(o.pH, 0).alpha;
    var Kps = p10(-ANIONS.SCN.pKs) * ag;
    var xF = o.lim / (Kc * (o.CFe - o.lim));
    var aF = Kps / xF;
    var veq = o.CAg * o.V0 / o.CSCN;
    var w = (o.CAg + xF - aF + o.lim) / (o.CAg + o.CSCN);
    var vf = o.V0 * w / (1 - w);
    var xEq = Math.sqrt(Kps);
    return { aFe: aFe, Kc: Kc, logKc: lg(Kc), Kps: Kps, xF: xF, pSCNF: -lg(xF), aF: aF, xEq: xEq, pSCNEq: -lg(xEq),
      veq: veq, vf: vf, Er: (vf - veq) / veq * 100, FeFree: o.CFe / aFe };
  }
  // Desplazamiento AgX + SCN⁻ ⇄ AgSCN + X⁻
  function displacement(key) { return p10(ANIONS.SCN.pKs - ANIONS[key].pKs); }

  function fajansFraction(ind, pH) { return 1 / (1 + p10(FAJANS[ind].pKa - pH)); }
  // ¿Precipita Ag2O? [Ag+]·[OH-] ≥ Kps  (según tablas: 1,6·10⁻⁸)
  function ag2oRisk(agFree, pH) { return agFree * p10(pH - 14) >= p10(-AG.pKsAg2O); }

  var api = {
    lg: lg, p10: p10, AG: AG, ANIONS: ANIONS, CRO4: CRO4, FE3: FE3, FAJANS: FAJANS,
    alphaAgParts: alphaAgParts, alphaAnion: alphaAnion, alphaCrO4: alphaCrO4, alphaFe: alphaFe, condKps: condKps,
    makeSys: makeSys, solve: solve, veqN: veqN, pA: pA, jump: jump, curve: curve, onset2: onset2,
    mohr: mohr, volhard: volhard, displacement: displacement, fajansFraction: fajansFraction, ag2oRisk: ag2oRisk
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Eng = api;
})(typeof window !== "undefined" ? window : this);
/* Núcleo de la interfaz: idiomas, formato, gráficos SVG, matraz animado, diagramas lineales y enrutado de pestañas */
(function () {
  "use strict";
  var SIM = window.SIM = { LANG: "es", LOC: { es: "es-ES", va: "ca-ES", en: "en-GB" }, T: { es: {}, va: {}, en: {} }, S: {}, tabs: [], cur: null };

  /* ── Idiomas ── */
  SIM.addT = function (d) { for (var l in d) { for (var k in d[l]) SIM.T[l][k] = d[l][k]; } };
  SIM.t = function (key, vars) {
    var dict = SIM.T[SIM.LANG] || SIM.T.es;
    var s = dict[key] !== undefined ? dict[key] : (SIM.T.es[key] !== undefined ? SIM.T.es[key] : key);
    if (vars) { for (var k in vars) { s = s.split("{" + k + "}").join(vars[k]); } }
    return s;
  };
  var t = SIM.t;

  /* ── Formato numérico ── */
  function dec(s) { return SIM.LANG === "en" ? s : s.replace(".", ","); }
  SIM.fmt = function (x, n) {
    if (x === null || x === undefined || !isFinite(x)) return "—";
    n = (n == null ? 2 : n);
    var s = x.toFixed(n);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return dec(s).replace("-", "−");
  };
  SIM.sci = function (x, sig) {
    if (x === null || x === undefined || !isFinite(x) || x <= 0) return x === 0 ? "0" : "—";
    sig = (sig == null ? 2 : sig);
    var e = Math.floor(Math.log(x) / Math.LN10 + 1e-12), m = x / Math.pow(10, e);
    m = Number(m.toFixed(sig)); if (m >= 10) { m /= 10; e += 1; }
    return dec(m.toFixed(sig)) + "&middot;10<sup>" + String(e).replace("-", "−") + "</sup>";
  };
  // valor adaptativo: decimales fijos si es moderado; notación científica si es muy grande o pequeño
  SIM.auto = function (x, n) {
    if (x === null || x === undefined || !isFinite(x)) return "—";
    var a = Math.abs(x);
    if (a !== 0 && (a < 1e-3 || a >= 1e5)) return (x < 0 ? "−" : "") + SIM.sci(a, 2);
    return SIM.fmt(x, n == null ? 3 : n);
  };
  SIM.pct = function (x) {            // porcentaje con cifras adecuadas
    var a = Math.abs(x);
    var n = a >= 10 ? 1 : (a >= 1 ? 2 : (a >= 0.01 ? 3 : 4));
    if (a < 1e-4 && a !== 0) return (x < 0 ? "−" : "") + SIM.sci(a, 1) + "&nbsp;%";
    return SIM.fmt(x, n) + "&nbsp;%";
  };
  SIM.num = function (el) {          // lee un campo numérico (admite coma)
    var v = parseFloat(String(el.value).replace(",", "."));
    return isFinite(v) ? v : NaN;
  };
  SIM.clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  SIM.$ = function (id) { return document.getElementById(id); };

  /* ── Colores (mezcla hexadecimal) ── */
  SIM.mix = function (a, b, k) {
    function p(h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
    var A = p(a), B = p(b), r = [0, 1, 2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * SIM.clamp(k, 0, 1)); });
    return "#" + r.map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  };

  /* ── Pestañas / registro ── */
  SIM.register = function (tab) { if (["apps","sel","prob"].indexOf(tab.id) < 0) SIM.tabs.push(tab); };

  /* ══════════ Gráficos de líneas en SVG ══════════ */
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log(span / n) / Math.LN10)), err = span / n / step, out = [], x, s;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    s = Math.ceil(a / step - 1e-9) * step;
    for (x = s; x <= b + 1e-9; x += step) out.push(Math.round(x / step) * step);
    return out;
  }
  SIM.niceTicks = niceTicks;
  var chartUid = 0;
  /* cfg: w, h, x:[min,max], y:[min,max], xlabel, ylabel, xt (decimales ticks x), yt, xticks, yticks,
     series:[{pts:[[x,y]], color, dash, width, label, labelAt}], vlines:[{x,label,color,dash}], zones:[{x0,x1,label,color}],
     dots:[{x,y,color,label,dx,dy}], hlines:[{y,color,dash}] */
  // trazo progresivo: curva completa tenue + tramo recorrido hasta v marcado
  SIM.progSeries = function (se, v) {
    var done = se.pts.filter(function (p) { return p[0] <= v; }), out = [], faint = {}, k;
    for (k in se) faint[k] = se[k];
    faint.op = 0.22; faint.label = null; faint.labelPt = null; faint.width = Math.max(1.4, (se.width || 2.2) * 0.7);
    out.push(faint);
    if (done.length) { var dk = {}; for (k in se) dk[k] = se[k]; dk.pts = done; out.push(dk); }
    return out;
  };
  SIM.lineChart = function (cfg) {
    var W = cfg.w, H = cfg.h, m = { l: 46, r: 16, t: 16, b: 44 }, uid = ++chartUid;
    var x0 = cfg.x[0], x1 = cfg.x[1], y0 = cfg.y[0], y1 = cfg.y[1];
    var pw = W - m.l - m.r, ph = H - m.t - m.b;
    function X(v) { return m.l + (v - x0) / (x1 - x0) * pw; }
    function Y(v) { return m.t + ph - (v - y0) / (y1 - y0) * ph; }
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + (cfg.aria || "") + '">';
    s += '<defs><clipPath id="cp' + uid + '"><rect x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '"/></clipPath></defs>';
    // zonas
    (cfg.zones || []).forEach(function (z) {
      var a = Math.max(x0, z.x0), b = Math.min(x1, z.x1);
      if (b <= a) return;
      s += '<rect x="' + X(a).toFixed(1) + '" y="' + m.t + '" width="' + (X(b) - X(a)).toFixed(1) + '" height="' + ph + '" fill="' + z.color + '" opacity="' + (z.op || 0.1) + '"/>';
      if (z.label) s += '<text class="zl" x="' + ((X(a) + X(b)) / 2).toFixed(1) + '" y="' + (m.t + 13) + '" text-anchor="middle" fill="' + z.color + '">' + z.label + '</text>';
    });
    // rejilla y ejes
    var xt = cfg.xticks || niceTicks(x0, x1, Math.max(3, Math.floor(pw / 80))), yt = cfg.yticks || niceTicks(y0, y1, Math.max(3, Math.floor(ph / 42)));
    yt.forEach(function (v) {
      s += '<line class="cg" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/>';
      s += '<text class="ct" x="' + (m.l - 7) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end">' + SIM.fmt(v, cfg.yt == null ? 0 : cfg.yt) + '</text>';
    });
    xt.forEach(function (v) {
      s += '<line class="cg v" x1="' + X(v).toFixed(1) + '" x2="' + X(v).toFixed(1) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '"/>';
      s += '<text class="ct" x="' + X(v).toFixed(1) + '" y="' + (m.t + ph + 16) + '" text-anchor="middle">' + (cfg.xfmt ? cfg.xfmt(v) : SIM.fmt(v, cfg.xt == null ? 0 : cfg.xt)) + '</text>';
    });
    s += '<line class="ca" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (m.t + ph) + '" y2="' + (m.t + ph) + '"/><line class="ca" x1="' + m.l + '" x2="' + m.l + '" y1="' + m.t + '" y2="' + (m.t + ph) + '"/>';
    if (cfg.xlabel) s += '<text class="cl" x="' + (m.l + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + cfg.xlabel + '</text>';
    if (cfg.ylabel) s += '<text class="cl" transform="translate(13 ' + (m.t + ph / 2) + ') rotate(-90)" text-anchor="middle">' + cfg.ylabel + '</text>';
    s += '<g clip-path="url(#cp' + uid + ')">';
    (cfg.hlines || []).forEach(function (h) {
      s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(h.y).toFixed(1) + '" y2="' + Y(h.y).toFixed(1) + '" stroke="' + h.color + '" stroke-width="1.2" stroke-dasharray="' + (h.dash || "4 4") + '"/>';
    });
    (cfg.vlines || []).forEach(function (v) {
      if (v.x < x0 || v.x > x1) return;
      s += '<line x1="' + X(v.x).toFixed(1) + '" x2="' + X(v.x).toFixed(1) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '" stroke="' + v.color + '" stroke-width="' + (v.w || 1.3) + '" stroke-dasharray="' + (v.dash || "5 4") + '"/>';
    });
    (cfg.series || []).forEach(function (se) {
      var d = "", pen = false, i, p, yy;
      for (i = 0; i < se.pts.length; i++) {
        p = se.pts[i]; yy = p[1];
        if (!isFinite(yy) || yy > y1 + 0.5 || yy < y0 - 0.5) { pen = false; continue; }
        d += (pen ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(yy).toFixed(1) + " "; pen = true;
      }
      s += '<path d="' + d + '" fill="none" stroke="' + se.color + '" stroke-width="' + (se.width || 2.2) + '" stroke-linejoin="round" stroke-linecap="round"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : "") + (se.op != null ? ' opacity="' + se.op + '"' : "") + '/>';
    });
    s += '</g>';
    (cfg.vlines || []).forEach(function (v) {
      if (!v.label || v.x < x0 || v.x > x1) return;
      var anchor = X(v.x) > W - 60 ? "end" : "start", dx = anchor === "end" ? -4 : 4;
      s += '<text class="ct hl" x="' + (X(v.x) + dx).toFixed(1) + '" y="' + (m.t + ph - 6 - (v.row || 0) * 13) + '" text-anchor="' + anchor + '" fill="' + v.color + '">' + v.label + '</text>';
    });
    (cfg.series || []).forEach(function (se) {
      if (!se.label) return;
      var p = se.labelPt; if (!p) return;
      var ax = p[0] > x1 * 0.8 ? "end" : "start";
      s += '<text class="ct hl" x="' + (X(p[0]) + (ax === "end" ? -6 : 6)).toFixed(1) + '" y="' + (Y(p[1]) + (p[2] || 0)).toFixed(1) + '" text-anchor="' + ax + '" fill="' + se.color + '">' + se.label + '</text>';
    });
    (cfg.dots || []).forEach(function (d) {
      if (!isFinite(d.y)) return;
      var cx = X(d.x), cy = Y(SIM.clamp(d.y, y0, y1));
      s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (d.r || 5) + '" fill="' + d.color + '" stroke="var(--surface)" stroke-width="2"/>';
      if (d.label) s += '<text class="ct hl" x="' + (cx + (d.dx || 8)).toFixed(1) + '" y="' + (cy + (d.dy == null ? -8 : d.dy)).toFixed(1) + '" text-anchor="' + (d.anchor || "start") + '" fill="' + d.color + '">' + d.label + '</text>';
    });
    s += '</svg>';
    return { svg: s, meta: { x0: x0, x1: x1, ml: m.l, pw: pw, W: W } };
  };
  // Tamaño responsivo
  SIM.chartSize = function (el, ratio) {
    var W = Math.max(280, Math.floor(el.clientWidth || 600));
    return { w: W, h: Math.round(SIM.clamp(W * (ratio || 0.6), 240, 440)) };
  };
  // Interacción: arrastrar sobre el gráfico fija x
  SIM.chartDrag = function (el, getMeta, onX) {
    var down = false;
    function go(ev) {
      var meta = getMeta(); if (!meta) return;
      var r = el.getBoundingClientRect(), px = (ev.clientX - r.left) * (meta.W / r.width);
      var x = meta.x0 + (px - meta.ml) / meta.pw * (meta.x1 - meta.x0);
      onX(SIM.clamp(x, meta.x0, meta.x1));
    }
    el.addEventListener("pointerdown", function (ev) { down = true; try { el.setPointerCapture(ev.pointerId); } catch (e) { } go(ev); });
    el.addEventListener("pointermove", function (ev) { if (down) go(ev); });
    el.addEventListener("pointerup", function () { down = false; });
    el.addEventListener("pointercancel", function () { down = false; });
  };

  /* ══════════ Diagrama lineal de zonas de predominio (HTML, admite subíndices) ══════════ */
  SIM.linDiag = function (o) {
    var edges = [o.min].concat(o.bounds, [o.max]), s = '<div class="ld"><div class="ld-bar">', i, span = o.max - o.min;
    for (i = 0; i < o.labels.length; i++) {
      s += '<div class="ld-seg s' + (i % 2) + '" style="flex:' + (edges[i + 1] - edges[i]).toFixed(3) + '"><span>' + o.labels[i] + '</span></div>';
    }
    s += '</div><div class="ld-ticks">';
    o.bounds.forEach(function (b) { s += '<span style="left:' + ((b - o.min) / span * 100).toFixed(2) + '%">' + SIM.fmt(b, b % 1 ? 1 : 0) + '</span>'; });
    s += '</div>';
    if (o.marker !== undefined && o.marker !== null) {
      var pos = SIM.clamp((o.marker - o.min) / span, 0, 1) * 100;
      s += '<div class="ld-mark" style="left:' + pos.toFixed(2) + '%"><b>' + (o.mlabel || "") + '</b></div>';
    }
    s += '<div class="ld-axis">' + (o.axis || "") + '</div></div>';
    return s;
  };

  /* ══════════ Matraz y bureta animados ══════════ */
  function frac(x) { return x - Math.floor(x); }
  function rnd(i, k) { return frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453); }
  /* o: liquid (color), liqOp, solids:[{color, amt 0..1}], dropping, bur (0..1 vaciado), burColor, swirl, fl (fluorescencia), label */
  SIM.flask = function (o) {
    var uid = ++chartUid, s = '<svg class="flaskSvg" viewBox="0 0 180 336" role="img" aria-label="' + (o.aria || "") + '">';
    var fp = "M78 212 L78 242 L34 318 Q30 326 40 326 L140 326 Q150 326 146 318 L102 242 L102 212 Z";
    s += '<defs><clipPath id="fc' + uid + '"><path d="' + fp + '"/></clipPath><clipPath id="bc' + uid + '"><rect x="77" y="12" width="26" height="152" rx="2"/></clipPath></defs>';
    s += '<rect x="9" y="8" width="8" height="324" rx="2" fill="var(--border-strong)" opacity=".55"/><rect x="17" y="98" width="58" height="8" rx="2" fill="var(--border-strong)" opacity=".8"/>';
    // bureta
    s += '<rect x="75" y="10" width="30" height="156" rx="4" fill="var(--glass-2)" stroke="var(--glass)" stroke-width="1.5"/>';
    var used = SIM.clamp(o.bur || 0, 0, 1), ly = 12 + used * 150;
    s += '<rect x="77" y="' + ly.toFixed(1) + '" width="26" height="' + (164 - ly).toFixed(1) + '" fill="' + (o.burColor || "var(--glass)") + '" opacity=".75" clip-path="url(#bc' + uid + ')"/>';
    s += '<ellipse cx="90" cy="' + ly.toFixed(1) + '" rx="13" ry="2" fill="var(--border-strong)" opacity=".7" clip-path="url(#bc' + uid + ')"/>';
    for (var k = 0; k < 11; k++) s += '<line x1="77" x2="' + (k % 5 === 0 ? 87 : 83) + '" y1="' + (16 + k * 14.4).toFixed(1) + '" y2="' + (16 + k * 14.4).toFixed(1) + '" stroke="var(--ink-muted)" stroke-width="1" opacity=".6"/>';
    s += '<rect x="79" y="14" width="3" height="148" rx="1.5" fill="#fff" opacity=".28"/>';
    s += '<path d="M85 166 L95 166 L93 176 L87 176 Z" fill="var(--glass)"/><circle cx="90" cy="181" r="7" fill="var(--glass-2)" stroke="var(--glass)" stroke-width="1.5"/><rect x="80" y="179" width="20" height="4" rx="2" fill="var(--accent)"/>';
    s += '<path d="M87.5 188 L92.5 188 L91 202 L89 202 Z" fill="var(--glass-2)" stroke="var(--glass)" stroke-width="1"/>';
    if (o.dropping) s += '<ellipse class="drop" style="animation-delay:-' + Math.round((window.performance ? performance.now() : Date.now()) % 600) + 'ms" cx="90" cy="204" rx="2.6" ry="3.6" fill="var(--series-b)"/>';
    // matraz: líquido
    var top = 268, liqCol = o.liquid || "var(--glass-2)";
    s += '<g clip-path="url(#fc' + uid + ')"><rect x="20" y="' + top + '" width="140" height="62" fill="' + liqCol + '" opacity="' + (o.liqOp == null ? 0.55 : o.liqOp) + '"/>';
    if (o.fl) s += '<rect x="20" y="' + top + '" width="140" height="62" fill="' + o.fl + '" opacity=".16"/>';
    // sedimento y partículas
    var solids = o.solids || [], base = 326, si, N, j, y, lo, hi, x, r, cx, dxm;
    solids.forEach(function (sd, si2) {
      var amt = SIM.clamp(sd.amt, 0, 1);
      if (amt <= 0.0005) return;
      var h = 3 + 13 * Math.pow(amt, 0.6);
      s += '<rect x="20" y="' + (base - h).toFixed(1) + '" width="140" height="' + h.toFixed(1) + '" fill="' + sd.color + '" opacity=".92"/>';
      base -= h * 0.55;
    });
    solids.forEach(function (sd, si2) {
      var amt = SIM.clamp(sd.amt, 0, 1);
      if (amt <= 0.0005) return;
      N = Math.max(2, Math.round(46 * Math.pow(amt, 0.7)));
      for (j = 0; j < N; j++) {
        y = top + 8 + rnd(j + si2 * 97, 1) * 40;
        lo = 78 - (y - 242) * 44 / 76 + 4; hi = 180 - lo;
        x = lo + rnd(j + si2 * 97, 2) * (hi - lo);
        r = 1.1 + rnd(j + si2 * 97, 3) * 1.5;
        s += '<circle class="pt" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '" fill="' + sd.color + '" style="--dx:' + ((rnd(j, 4) - 0.5) * 9).toFixed(1) + 'px;--dy:' + ((rnd(j, 5) - 0.5) * 7).toFixed(1) + 'px;animation-duration:' + (3 + rnd(j, 6) * 4).toFixed(1) + 's;animation-delay:-' + (rnd(j, 7) * 6).toFixed(1) + 's"/>';
      }
    });
    s += '</g>';
    s += '<path d="' + fp + '" fill="none" stroke="var(--glass)" stroke-width="2" stroke-linejoin="round"/><path d="M84 218 L84 240 L50 300" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/><rect x="75" y="208" width="30" height="5" rx="2" fill="var(--glass)"/>';
    s += '</svg>';
    return s;
  };

  /* ══════════ Estructura general ══════════ */
  SIM.addT({
    es: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Volumetrías de precipitación",
      sub: "Construye curvas de valoración de argentimetrías, estudia el efecto del medio y de las mezclas y compara los métodos de Mohr, Volhard y Fajans.",
      ariaLang: "Idioma", ariaTabs: "Secciones del simulador",
      footer1: "Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      tabCurve: "Curva de valoración", tabMix: "Mezclas", tabEnd: "Punto final y error", tabApps: "Aplicaciones", tabSel: "Selección de método", tabProb: "Problemas propuestos",
      yes: "Sí", no: "No"
    },
    va: {
      eyebrow: "Química Analítica I · Grau en Química",
      h1: "Volumetries de precipitació",
      sub: "Construeix corbes de valoració d'argentimetries, estudia l'efecte del medi i de les mescles i compara els mètodes de Mohr, Volhard i Fajans.",
      ariaLang: "Idioma", ariaTabs: "Seccions del simulador",
      footer1: "Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      tabCurve: "Corba de valoració", tabMix: "Mescles", tabEnd: "Punt final i error", tabApps: "Aplicacions", tabSel: "Selecció de mètode", tabProb: "Problemes proposats",
      yes: "Sí", no: "No"
    },
    en: {
      eyebrow: "Analytical Chemistry I · Chemistry Degree",
      h1: "Precipitation titrations",
      sub: "Build argentometric titration curves, explore the effect of the medium and of mixtures, and compare the Mohr, Volhard and Fajans methods.",
      ariaLang: "Language", ariaTabs: "Simulator sections",
      footer1: "Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",
      tabCurve: "Titration curve", tabMix: "Mixtures", tabEnd: "End point and error", tabApps: "Applications", tabSel: "Method selection", tabProb: "Practice problems",
      yes: "Yes", no: "No"
    }
  });
  SIM.CONDURL = "../solubilidad-condicional/";
  SIM.addT({
    es: { k_link: "Ver el cálculo completo de K′ps (α de cada reacción lateral) en el simulador «Solubilidad condicional»" },
    va: { k_link: "Veure el càlcul complet de K′ps (α de cada reacció lateral) al simulador «Solubilitat condicional»" },
    en: { k_link: "See the full K′sp calculation (α of each side reaction) in the “Conditional solubility” simulator" }
  });
  SIM.condLink = function () { return '<a class="extlink" href="' + SIM.CONDURL + '" target="_blank" rel="noopener">' + t("k_link") + ' &#8599;</a>'; };
  var TABKEYS = { curve: "tabCurve", mix: "tabMix", end: "tabEnd", apps: "tabApps", sel: "tabSel", prob: "tabProb" };

  function byId(id) { for (var i = 0; i < SIM.tabs.length; i++) if (SIM.tabs[i].id === id) return SIM.tabs[i]; return null; }
  SIM.byId = byId;

  SIM.renderStatic = function () {
    document.documentElement.setAttribute("lang", SIM.LOC[SIM.LANG]);
    SIM.$("eyebrow").textContent = t("eyebrow");
    SIM.$("mastH1").textContent = t("h1");
    document.title = t("h1");
    SIM.$("mastSub").textContent = t("sub");
    SIM.$("footer").innerHTML = "<span>" + t("footer1") + "</span>";
    var ls = SIM.$("langSeg"); ls.setAttribute("aria-label", t("ariaLang"));
    Array.prototype.forEach.call(ls.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === SIM.LANG)); });
    var tb = SIM.$("tabbar"); tb.setAttribute("aria-label", t("ariaTabs"));
    tb.innerHTML = SIM.tabs.map(function (x) {
      return '<button type="button" role="tab" class="tabbtn" id="tb-' + x.id + '" data-action="settab" data-tab="' + x.id + '" aria-selected="' + (SIM.cur && SIM.cur.id === x.id) + '">' + t(TABKEYS[x.id]) + '</button>';
    }).join("");
  };
  SIM.showTab = function (id, keepScroll) {
    var tab = byId(id) || SIM.tabs[0];
    SIM.cur = tab;
    SIM.renderStatic();
    var c = SIM.$("tabContent");
    c.innerHTML = '<div class="tabpane" role="tabpanel" aria-labelledby="tb-' + tab.id + '">' + tab.build() + '</div>';
    if (tab.mount) tab.mount();
    if (!SIM._cpObs) { try { var qd = false; SIM._cpObs = new MutationObserver(function () { if (qd) return; qd = true; setTimeout(function () { qd = false; SIM.addCopyBtns(); }, 60); }); SIM._cpObs.observe(c, { childList: true, subtree: true }); } catch (e) {} }
    SIM.addCopyBtns();
    if (!keepScroll) { try { window.scrollTo({ top: 0 }); } catch (e) { } }
  };
  SIM.setLang = function (l) { SIM.LANG = l; SIM.showTab(SIM.cur ? SIM.cur.id : "curve", true); };


  /* ── copiar figura ── */
  SIM.addT({ es: { cp_btn: "Copiar figura", cp_ok: "Figura copiada", cp_fail: "No se ha podido copiar: mantén pulsada o haz clic derecho sobre la imagen para copiarla.", cp_close: "Cerrar" },
    va: { cp_btn: "Copiar la figura", cp_ok: "Figura copiada", cp_fail: "No s'ha pogut copiar: mantín premuda o fes clic dret sobre la imatge per a copiar-la.", cp_close: "Tancar" },
    en: { cp_btn: "Copy figure", cp_ok: "Figure copied", cp_fail: "Could not copy: long-press or right-click the image to copy it.", cp_close: "Close" } });
  var CPROPS = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-dasharray", "stroke-opacity", "opacity", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing"];
  function inlineSvg(svg) {
    var clone = svg.cloneNode(true), src = svg.querySelectorAll("*"), dst = clone.querySelectorAll("*");
    for (var i = 0; i < src.length; i++) {
      var cs = getComputedStyle(src[i]), st = "";
      CPROPS.forEach(function (p) { var v = cs.getPropertyValue(p); if (v) st += p + ":" + v + ";"; });
      if (cs.display === "none" || cs.visibility === "hidden") st += "display:none;";
      dst[i].setAttribute("style", st);
    }
    var r = svg.getBoundingClientRect();
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", Math.round(r.width)); clone.setAttribute("height", Math.round(r.height));
    return { xml: new XMLSerializer().serializeToString(clone), w: r.width, h: r.height };
  }
  function figToBlob(box, cb) {
    var svg = box.querySelector("svg"); if (!svg) return cb(null);
    var o = inlineSvg(svg), sc = 2, img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = Math.round(o.w * sc); c.height = Math.round(o.h * sc);
      var g = c.getContext("2d"); g.fillStyle = getComputedStyle(document.body).backgroundColor || "#fff"; g.fillRect(0, 0, c.width, c.height);
      var bg = getComputedStyle(box.closest(".panel") || document.body).backgroundColor; if (bg && bg !== "rgba(0, 0, 0, 0)") { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
      g.scale(sc, sc); g.drawImage(img, 0, 0, o.w, o.h);
      c.toBlob(function (b) { cb(b, c); }, "image/png");
    };
    img.onerror = function () { cb(null); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(o.xml);
  }
  function showFig(canvas, msg) {
    var d = document.getElementById("figdlg");
    if (!d) { d = document.createElement("div"); d.id = "figdlg"; d.className = "figdlg"; document.body.appendChild(d);
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".figclose")) d.hidden = true; }); }
    d.innerHTML = '<div class="figcard"><p>' + msg + '</p><img alt="" src="' + canvas.toDataURL("image/png") + '"><button type="button" class="btn sm figclose">' + t("cp_close") + '</button></div>';
    d.hidden = false;
  }
  function copyFig(btn) {
    var box = btn.previousElementSibling; if (!box) return;
    figToBlob(box, function (blob, canvas) {
      if (!blob) return;
      var done = function () { var o = btn.textContent; btn.textContent = "✓ " + t("cp_ok"); setTimeout(function () { btn.innerHTML = cpLabel(); }, 1800); };
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(done, function () { showFig(canvas, t("cp_fail")); });
          return;
        }
      } catch (e) {}
      showFig(canvas, t("cp_fail"));
    });
  }
  function cpLabel() { return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg> ' + t("cp_btn"); }
  SIM.addCopyBtns = function () {
    Array.prototype.forEach.call(document.querySelectorAll(".chartbox"), function (box) {
      var n = box.nextElementSibling;
      if (n && n.classList.contains("copyfig")) { if (n.getAttribute("data-l") !== SIM.LANG) { n.innerHTML = cpLabel(); n.setAttribute("data-l", SIM.LANG); } return; }
      var b = document.createElement("button"); b.type = "button"; b.className = "copyfig"; b.innerHTML = cpLabel(); b.setAttribute("data-l", SIM.LANG);
      b.addEventListener("click", function () { copyFig(b); });
      box.parentNode.insertBefore(b, box.nextSibling);
    });
  };
  SIM.init = function () {
    document.addEventListener("click", function (ev) {
      var el = ev.target.closest ? ev.target.closest("[data-action]") : null;
      if (!el) return;
      var a = el.getAttribute("data-action");
      if (a === "setlang") { SIM.setLang(el.getAttribute("data-lang")); return; }
      if (a === "settab") { SIM.showTab(el.getAttribute("data-tab")); return; }
      if (SIM.cur && SIM.cur.action) SIM.cur.action(a, el, ev);
    });
    function inp(ev) {
      var el = ev.target;
      if (el && el.classList && el.classList.contains("autostep")) { var nv = parseFloat(String(el.value).replace(",", ".")); if (nv > 0) el.step = SIM.autoStep(nv); }
      if (!el || !el.getAttribute || !el.getAttribute("data-k")) return;
      if (SIM.cur && SIM.cur.input) SIM.cur.input(el, ev);
    }
    document.addEventListener("input", inp);
    document.addEventListener("change", inp);
    var rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (SIM.cur && SIM.cur.resize) SIM.cur.resize(); }, 120); });
    var h = (location.hash || "").replace("#", "");
    SIM.showTab(byId(h) ? h : "curve", true);
  };
})();
/* Pestaña 1 · Curva de valoración (argentimetrías 1:1) */
(function () {
  "use strict";
  var SIM = window.SIM, E = window.Eng, t = SIM.t, F = SIM.fmt;
  var S = SIM.S.curve = { mode: "anion", an: "Cl", tt: "SCN", CA: 0.1, V0: 50, CB: 0.1, pH: 7, CNH3: 0, y: "A", v: 0 };
  var cache = { key: "", curve: null, meta: null }, playId = null, dropT = null, dropping = false, lastTs = 0;

  var PPT = { Cl: "#EEEBE2", Br: "#F1E7B8", I: "#E8D44D", SCN: "#EFEDE6", IO3: "#EFEDE6", CN: "#EDEAE2" };
  SIM.PPT = PPT;

  SIM.addT({
    es: {
      c_setup: "Montaje", c_type: "Tipo de valoración", c_mAnion: "Anión con Ag⁺", c_mCation: "Ag⁺ con anión",
      c_fAn: "Anión que se valora", c_fTt: "Anión valorante",
      c_analyte: "Analito · en el matraz", c_CA: "Concentración", c_V0: "Volumen de la alícuota",
      c_titrant: "Valorante · en la bureta", c_CB: "Concentración",
      c_medium: "Medio de reacción", c_pH: "pH", c_NH3: "NH₃ total (concentración analítica)",
      c_hintNH3: "Ligando auxiliar: forma Ag(NH₃)ₙ⁺ con la plata y aumenta la solubilidad del precipitado.",
      c_title: "Curva de valoración", c_aria: "Curva de valoración: pAg′ o pX′ frente al volumen de valorante",
      c_yA: "Analito", c_yT: "Valorante libre", c_yB: "Ambas",
      c_zA: "A · Antes de empezar", c_zB: "B · Exceso de {a}", c_zC: "C · Punto de equivalencia", c_zD: "D · Exceso de {t}",
      c_peLbl: "P.E.", c_x: "V valorante (mL)",
      c_rdV: "V añadido", c_rdF: "Fracción valorada f", c_rdPpt: "Analito precipitado", c_rdStage: "Región",
      c_play: "▶ Valorar", c_pause: "❚❚ Pausa", c_drop: "+ gota", c_m1: "− 1 mL", c_p1: "+ 1 mL", c_toEq: "Ir al P.E.", c_reset: "Reiniciar",
      c_ariaSlider: "Volumen de valorante añadido",
      c_jump: "Salto de la curva", c_jumpD: "Variación de {a} entre el 99,9 % y el 100,1 % de v<sub>eq</sub>",
      c_veq: "Volumen de equivalencia", c_peVal: "Valor en el P.E.", c_pKp: "pK′<sub>ps</sub>",
      c_regT: "Regiones de la curva y expresiones", c_regD: "Se resuelven los balances de masas del analito y del valorante junto con la expresión de K′<sub>ps</sub>. Se resalta la región en la que está el punto actual.<br><b>C<sub>A</sub></b>: concentración inicial del analito (en el matraz); <b>V<sub>0</sub></b>: volumen inicial de muestra; <b>C<sub>B</sub></b>: concentración del valorante (en la bureta); <b>v</b>: volumen de valorante añadido; <b>v<sub>eq</sub></b>: volumen en el punto de equivalencia.",
      c_rAt: "A · Antes de iniciar (v = 0)", c_rBt: "B · Exceso de {a} (v < v<sub>eq</sub>)", c_rCt: "C · Punto de equivalencia (v = v<sub>eq</sub>)", c_rDt: "D · Exceso de {t} (v > v<sub>eq</sub>)",
      c_rAd: "No se ha añadido valorante: la concentración de {a} es la analítica.",
      c_rBd: "Sobra {a}: el valorante añadido forma precipitado y [{t}] la fija la solubilidad.",
      c_rCd: "Cantidad estequiométrica: los dos iones proceden solo de la disolución del precipitado.",
      c_rDd: "Todo el {a} ha precipitado: sobra {t} y [{a}] la fija la solubilidad.",
      c_approx: "aprox.", c_exact: "exacta (la usada en la gráfica)", c_withData: "Con los datos actuales",
      c_kSimple: "A pH distinto de 7 el Ag⁺ se hidroliza (pH alto) y algunos aniones se protonan (CN⁻ a pH bajo): ambas reacciones aumentan la solubilidad y reducen pK′ps.", c_kT: "Constante condicional del precipitado", c_kRx: "Reacción de valoración", c_kSide: "Reacciones laterales",
      c_kHyd: "Hidrólisis de Ag⁺", c_kNH3: "Complejación de Ag⁺ con NH₃", c_kProt: "Protonación de {x}",
      c_kTagCond: "Constante condicional", c_kTagNH3: "[NH₃] libre a este pH", c_kTagHyd: "Coeficiente de hidrólisis", c_kTagCpl: "Coeficiente de complejación", c_kTagProt: "Coeficiente de protonación",
      c_kNoNH3: "Sin NH₃ en el medio: no hay complejación de Ag⁺.", c_kNoProt: "{x} no se protona de forma apreciable: α<sub>X</sub> = 1.",
      c_kDiagHyd: "Zonas de predominio de Ag⁺ y AgOH", c_kDiagNH3: "Zonas de predominio de los complejos Ag⁺/NH₃ (según el pNH₃ libre)", c_kDiagProt: "Zonas de predominio de HCN y CN⁻",
      c_kNH3Note: "Ag(NH₃)⁺ no predomina en ningún intervalo de pNH₃ (log K₂ > log K₁): la frontera relevante es Ag⁺ / Ag(NH₃)₂⁺.",
      c_wAg2O: "A este pH y con esta concentración de Ag⁺ el producto [Ag⁺][OH⁻] supera el K<sub>ps</sub> del Ag₂O (pK<sub>s</sub> = 7,80): precipitaría óxido de plata y el modelo de este simulador deja de ser válido. Baja el pH.",
      c_wCN: "El CN⁻ forma antes el complejo Ag(CN)₂⁻ (log β₂ = 21,1): en la práctica se valora por el método de Liebig (ver Aplicaciones). Aquí se trata como precipitación AgCN 1:1 para ver el efecto de la protonación.",
      c_wSmall: "El salto es muy pequeño: la señal en el entorno del punto de equivalencia apenas cambia y sería difícil detectar el punto final.",
      c_wNoPpt: "Con esta constante condicional y estas concentraciones no llega a formarse precipitado antes del punto de equivalencia.",
      c_cn: "Cianuro"
    },
    va: {
      c_setup: "Muntatge", c_type: "Tipus de valoració", c_mAnion: "Anió amb Ag⁺", c_mCation: "Ag⁺ amb anió",
      c_fAn: "Anió que es valora", c_fTt: "Anió valorant",
      c_analyte: "Anàlit · al matràs", c_CA: "Concentració", c_V0: "Volum de l'alíquota",
      c_titrant: "Valorant · a la bureta", c_CB: "Concentració",
      c_medium: "Medi de reacció", c_pH: "pH", c_NH3: "NH₃ total (concentració analítica)",
      c_hintNH3: "Lligand auxiliar: forma Ag(NH₃)ₙ⁺ amb la plata i augmenta la solubilitat del precipitat.",
      c_title: "Corba de valoració", c_aria: "Corba de valoració: pAg′ o pX′ davant del volum de valorant",
      c_yA: "Anàlit", c_yT: "Valorant lliure", c_yB: "Ambdues",
      c_zA: "A · Abans de començar", c_zB: "B · Excés de {a}", c_zC: "C · Punt d'equivalència", c_zD: "D · Excés de {t}",
      c_peLbl: "P.E.", c_x: "V valorant (mL)",
      c_rdV: "V afegit", c_rdF: "Fracció valorada f", c_rdPpt: "Anàlit precipitat", c_rdStage: "Regió",
      c_play: "▶ Valorar", c_pause: "❚❚ Pausa", c_drop: "+ gota", c_m1: "− 1 mL", c_p1: "+ 1 mL", c_toEq: "Anar al P.E.", c_reset: "Reiniciar",
      c_ariaSlider: "Volum de valorant afegit",
      c_jump: "Salt de la corba", c_jumpD: "Variació de {a} entre el 99,9 % i el 100,1 % de v<sub>eq</sub>",
      c_veq: "Volum d'equivalència", c_peVal: "Valor al P.E.", c_pKp: "pK′<sub>ps</sub>",
      c_regT: "Regions de la corba i expressions", c_regD: "Es resolen els balanços de masses de l'anàlit i del valorant junt amb l'expressió de K′<sub>ps</sub>. Es ressalta la regió on està el punt actual.<br><b>C<sub>A</sub></b>: concentració inicial de l'anàlit (al matràs); <b>V<sub>0</sub></b>: volum inicial de mostra; <b>C<sub>B</sub></b>: concentració del valorant (a la bureta); <b>v</b>: volum de valorant afegit; <b>v<sub>eq</sub></b>: volum en el punt d'equivalència.",
      c_rAt: "A · Abans d'iniciar (v = 0)", c_rBt: "B · Excés de {a} (v < v<sub>eq</sub>)", c_rCt: "C · Punt d'equivalència (v = v<sub>eq</sub>)", c_rDt: "D · Excés de {t} (v > v<sub>eq</sub>)",
      c_rAd: "No s'ha afegit valorant: la concentració de {a} és l'analítica.",
      c_rBd: "Sobra {a}: el valorant afegit forma precipitat i [{t}] la fixa la solubilitat.",
      c_rCd: "Quantitat estequiomètrica: els dos ions procedeixen només de la dissolució del precipitat.",
      c_rDd: "Tot el {a} ha precipitat: sobra {t} i [{a}] la fixa la solubilitat.",
      c_approx: "aprox.", c_exact: "exacta (la usada en la gràfica)", c_withData: "Amb les dades actuals",
      c_kSimple: "A pH diferent de 7 l'Ag⁺ s'hidrolitza (pH alt) i alguns anions es protonen (CN⁻ a pH baix): totes dues reaccions augmenten la solubilitat i redueixen pK′ps.", c_kT: "Constant condicional del precipitat", c_kRx: "Reacció de valoració", c_kSide: "Reaccions laterals",
      c_kHyd: "Hidròlisi d'Ag⁺", c_kNH3: "Complexació d'Ag⁺ amb NH₃", c_kProt: "Protonació de {x}",
      c_kTagCond: "Constant condicional", c_kTagNH3: "[NH₃] lliure a este pH", c_kTagHyd: "Coeficient d'hidròlisi", c_kTagCpl: "Coeficient de complexació", c_kTagProt: "Coeficient de protonació",
      c_kNoNH3: "Sense NH₃ al medi: no hi ha complexació d'Ag⁺.", c_kNoProt: "{x} no es protona de forma apreciable: α<sub>X</sub> = 1.",
      c_kDiagHyd: "Zones de predomini d'Ag⁺ i AgOH", c_kDiagNH3: "Zones de predomini dels complexos Ag⁺/NH₃ (segons el pNH₃ lliure)", c_kDiagProt: "Zones de predomini d'HCN i CN⁻",
      c_kNH3Note: "Ag(NH₃)⁺ no predomina en cap interval de pNH₃ (log K₂ > log K₁): la frontera rellevant és Ag⁺ / Ag(NH₃)₂⁺.",
      c_wAg2O: "A este pH i amb esta concentració d'Ag⁺ el producte [Ag⁺][OH⁻] supera el K<sub>ps</sub> de l'Ag₂O (pK<sub>s</sub> = 7,80): precipitaria òxid de plata i el model d'este simulador deixa de ser vàlid. Baixa el pH.",
      c_wCN: "El CN⁻ forma abans el complex Ag(CN)₂⁻ (log β₂ = 21,1): a la pràctica es valora pel mètode de Liebig (vegeu Aplicacions). Ací es tracta com a precipitació AgCN 1:1 per a veure l'efecte de la protonació.",
      c_wSmall: "El salt és molt xicotet: el senyal a l'entorn del punt d'equivalència quasi no canvia i seria difícil detectar el punt final.",
      c_wNoPpt: "Amb esta constant condicional i estes concentracions no arriba a formar-se precipitat abans del punt d'equivalència.",
      c_cn: "Cianur"
    },
    en: {
      c_setup: "Setup", c_type: "Titration type", c_mAnion: "Anion with Ag⁺", c_mCation: "Ag⁺ with anion",
      c_fAn: "Anion titrated", c_fTt: "Titrant anion",
      c_analyte: "Analyte · in the flask", c_CA: "Concentration", c_V0: "Aliquot volume",
      c_titrant: "Titrant · in the burette", c_CB: "Concentration",
      c_medium: "Reaction medium", c_pH: "pH", c_NH3: "Total NH₃ (analytical concentration)",
      c_hintNH3: "Auxiliary ligand: forms Ag(NH₃)ₙ⁺ with silver and raises the solubility of the precipitate.",
      c_title: "Titration curve", c_aria: "Titration curve: pAg′ or pX′ against titrant volume",
      c_yA: "Analyte", c_yT: "Free titrant", c_yB: "Both",
      c_zA: "A · Before starting", c_zB: "B · Excess of {a}", c_zC: "C · Equivalence point", c_zD: "D · Excess of {t}",
      c_peLbl: "E.P.", c_x: "Titrant V (mL)",
      c_rdV: "V added", c_rdF: "Fraction titrated f", c_rdPpt: "Analyte precipitated", c_rdStage: "Region",
      c_play: "▶ Titrate", c_pause: "❚❚ Pause", c_drop: "+ drop", c_m1: "− 1 mL", c_p1: "+ 1 mL", c_toEq: "Go to E.P.", c_reset: "Reset",
      c_ariaSlider: "Volume of titrant added",
      c_jump: "Curve jump", c_jumpD: "Change in {a} between 99.9 % and 100.1 % of v<sub>eq</sub>",
      c_veq: "Equivalence volume", c_peVal: "Value at the E.P.", c_pKp: "pK′<sub>sp</sub>",
      c_regT: "Curve regions and expressions", c_regD: "The mass balances of analyte and titrant are solved together with the K′<sub>sp</sub> expression. The region of the current point is highlighted.<br><b>C<sub>A</sub></b>: initial analyte concentration (in the flask); <b>V<sub>0</sub></b>: initial sample volume; <b>C<sub>B</sub></b>: titrant concentration (in the burette); <b>v</b>: volume of titrant added; <b>v<sub>eq</sub></b>: volume at the equivalence point.",
      c_rAt: "A · Before starting (v = 0)", c_rBt: "B · Excess of {a} (v < v<sub>eq</sub>)", c_rCt: "C · Equivalence point (v = v<sub>eq</sub>)", c_rDt: "D · Excess of {t} (v > v<sub>eq</sub>)",
      c_rAd: "No titrant added yet: the concentration of {a} is the analytical one.",
      c_rBd: "{a} is in excess: the titrant added forms precipitate and [{t}] is set by the solubility.",
      c_rCd: "Stoichiometric amount: both ions come only from the dissolution of the precipitate.",
      c_rDd: "All the {a} has precipitated: {t} is in excess and [{a}] is set by the solubility.",
      c_approx: "approx.", c_exact: "exact (used in the plot)", c_withData: "With the current data",
      c_kSimple: "Away from pH 7, Ag⁺ hydrolyses (high pH) and some anions are protonated (CN⁻ at low pH): both reactions raise the solubility and lower pK′sp.", c_kT: "Conditional constant of the precipitate", c_kRx: "Titration reaction", c_kSide: "Side reactions",
      c_kHyd: "Hydrolysis of Ag⁺", c_kNH3: "Complexation of Ag⁺ with NH₃", c_kProt: "Protonation of {x}",
      c_kTagCond: "Conditional constant", c_kTagNH3: "Free [NH₃] at this pH", c_kTagHyd: "Hydrolysis coefficient", c_kTagCpl: "Complexation coefficient", c_kTagProt: "Protonation coefficient",
      c_kNoNH3: "No NH₃ in the medium: Ag⁺ is not complexed.", c_kNoProt: "{x} is not appreciably protonated: α<sub>X</sub> = 1.",
      c_kDiagHyd: "Predominance zones of Ag⁺ and AgOH", c_kDiagNH3: "Predominance zones of the Ag⁺/NH₃ complexes (against free pNH₃)", c_kDiagProt: "Predominance zones of HCN and CN⁻",
      c_kNH3Note: "Ag(NH₃)⁺ does not predominate at any pNH₃ (log K₂ > log K₁): the relevant boundary is Ag⁺ / Ag(NH₃)₂⁺.",
      c_wAg2O: "At this pH and Ag⁺ concentration the product [Ag⁺][OH⁻] exceeds the K<sub>sp</sub> of Ag₂O (pK<sub>s</sub> = 7.80): silver oxide would precipitate and the model of this simulator is no longer valid. Lower the pH.",
      c_wCN: "CN⁻ first forms the Ag(CN)₂⁻ complex (log β₂ = 21.1): in practice it is titrated by the Liebig method (see Applications). Here it is treated as 1:1 AgCN precipitation to show the effect of protonation.",
      c_wSmall: "The jump is very small: the signal hardly changes around the equivalence point, so the end point would be hard to detect.",
      c_wNoPpt: "With this conditional constant and these concentrations no precipitate forms before the equivalence point.",
      c_cn: "Cyanide"
    }
  });

  function names() {
    var an = S.mode === "anion";
    return { a: an ? "X′" : "Ag′", t: an ? "Ag′" : "X′", aF: an ? "X′" : "Ag′" };
  }
  function anKey() { return S.mode === "anion" ? S.an : S.tt; }
  function model() {
    var kp = E.condKps(anKey(), S.pH, S.CNH3), sys = E.makeSys([{ C: S.CA, K: kp.K }], S.CB, S.V0);
    var veq = S.CA * S.V0 / S.CB;
    return { kp: kp, sys: sys, veq: veq, vmax: 1.6 * veq };
  }
  function getCurve(m) {
    var key = [S.mode, S.an, S.tt, S.CA, S.V0, S.CB, S.pH, S.CNH3].join("|");
    if (cache.key !== key) { cache.key = key; cache.curve = E.curve(m.sys, m.vmax, 520); }
    return cache.curve;
  }
  function stage(m, v) {
    if (v <= 0) return "A";
    if (Math.abs(v - m.veq) < m.veq * 5e-4) return "C";
    return v < m.veq ? "B" : "D";
  }
  function anionHTML(k) { return E.ANIONS[k].f; }
  function pAnum(m, st) { return S.mode === "anion" ? E.pA(st, 0) : st.pT; }
  // st = estado (analito 0): "analito libre" y "valorante libre"
  function pair(m, v) {
    var st = E.solve(m.sys, v), a = E.pA(st, 0), tt = st.pT;
    return { st: st, pa: a, pt: tt, ca: st.free[0], ct: st.u };
  }

  /* ───────── Construcción ───────── */
  function anOptions(sel) {
    return ["Cl", "Br", "I", "SCN", "IO3", "CN"].filter(function (k) { return S.mode === "anion" || k !== "CN"; }).map(function (k) {
      return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + E.ANIONS[k].plain + "</option>";
    }).join("");
  }
  function autoStep(v) { v = Math.abs(+v); if (!(v > 0)) return "any"; var e = Math.floor(Math.log(v) / Math.LN10 + 1e-9) - 1; return e >= 0 ? String(Math.pow(10, e)) : Math.pow(10, e).toFixed(-e); }
  SIM.autoStep = autoStep;
  function numField(id, k, val, unit, label, step) {
    return '<label class="f"><span>' + label + '</span><span class="unit"><input type="number" class="autostep" id="' + id + '" data-k="' + k + '" step="' + (step || autoStep(val)) + '" min="0" value="' + val + '"><i class="u">' + unit + '</i></span></label>';
  }
  SIM.numField = numField;

  function build() {
    var n = names();
    return '<div class="bench">' +
      '<section class="panel ctrl" aria-label="' + t("c_setup") + '"><div class="panel-head"><h2>' + t("c_setup") + '</h2></div>' +
      '<div class="grp"><div class="grp-t">' + t("c_type") + '</div><div class="seg full" id="c-mode" role="group">' +
      '<button type="button" data-action="mode" data-v="anion" aria-pressed="' + (S.mode === "anion") + '">' + t("c_mAnion") + '</button>' +
      '<button type="button" data-action="mode" data-v="cation" aria-pressed="' + (S.mode === "cation") + '">' + t("c_mCation") + '</button></div></div>' +
      '<div class="grp"><div class="grp-t">' + t("c_analyte") + '</div>' +
      '<label class="f" id="c-anbox"' + (S.mode === "anion" ? "" : " hidden") + '><span>' + t("c_fAn") + '</span><select id="c-an" data-k="an">' + anOptions(S.an) + '</select></label>' +
      '<label class="f" id="c-ttbox"' + (S.mode === "cation" ? "" : " hidden") + '><span>' + t("c_fTt") + '</span><select id="c-tt" data-k="tt">' + anOptions(S.tt) + '</select></label>' +
      '<div class="row2">' + numField("c-CA", "CA", S.CA, "M", t("c_CA")) + numField("c-V0", "V0", S.V0, "mL", t("c_V0")) + '</div></div>' +
      '<div class="grp"><div class="grp-t">' + t("c_titrant") + '</div>' + numField("c-CB", "CB", S.CB, "M", t("c_CB")) + '</div>' +
      '<div class="grp"><div class="grp-t">' + t("c_medium") + '</div>' +
      '<label class="f"><span>' + t("c_pH") + '</span><span class="row-r"><input type="range" id="c-pHr" data-k="pH" min="0" max="14" step="0.1" value="' + S.pH + '"><input type="number" id="c-pH" data-k="pH" class="nb" min="0" max="14" step="0.1" value="' + S.pH + '"></span></label>' +
      '</div></section>' +

      '<section class="panel main" aria-label="' + t("c_title") + '"><div class="panel-head"><h2>' + t("c_title") + '</h2>' +
      '<div class="seg mini" id="c-yseg" role="group"></div></div>' +
      '<div class="chartbox" id="c-chart" role="img" aria-label="' + t("c_aria") + '"></div><div class="legend" id="c-legend"></div>' +
      '<div class="drive"><input type="range" id="c-rng" min="0" max="1000" step="1" value="0" aria-label="' + t("c_ariaSlider") + '">' +
      '<div class="btnrow"><button class="btn primary sm" type="button" id="c-play" data-action="play">' + t("c_play") + '</button>' +
      '<button class="btn sm" type="button" data-action="drop">' + t("c_drop") + '</button>' +
      '<button class="btn sm" type="button" data-action="dv" data-d="-1">' + t("c_m1") + '</button>' +
      '<button class="btn sm" type="button" data-action="dv" data-d="1">' + t("c_p1") + '</button>' +
      '<span class="spacer"></span><button class="btn sm" type="button" data-action="toEq">' + t("c_toEq") + '</button>' +
      '<button class="btn sm" type="button" data-action="reset">' + t("c_reset") + '</button></div></div></section>' +

      '<aside class="rig" aria-live="off"><div class="apparatus" id="c-flask"></div><div class="readout" id="c-read"></div></aside>' +

      '<div class="below"><div id="c-warn"></div>' +
      '<section class="panel"><div class="panel-head"><div><h2>' + t("c_regT") + '</h2><p class="desc">' + t("c_regD") + '</p></div></div><div class="regions" id="c-regions"></div></section>' +
      '<section class="panel"><div class="panel-head"><h2>' + t("c_jump") + '</h2></div><div id="c-jump"></div></section>' +
      '<section class="panel"><div class="panel-head"><h2>' + t("c_kT") + '</h2></div><div id="c-consts"></div></section></div></div>';
  }

  /* ───────── Dinámica ───────── */
  function drawYSeg() {
    var n = names(), el = SIM.$("c-yseg");
    var lab = { A: "p" + n.aF, T: "p" + n.t, B: t("c_yB") };
    el.innerHTML = ["A", "T", "B"].map(function (k) {
      return '<button type="button" data-action="yvar" data-v="' + k + '" aria-pressed="' + (S.y === k) + '">' + lab[k] + '</button>';
    }).join("");
  }
  function drawChart() {
    var m = model(), n = names(), box = SIM.$("c-chart"), sz = SIM.chartSize(box, 0.6), pts = getCurve(m), v = S.v;
    var pK = m.kp.pK, yMax = Math.max(4, Math.ceil(pK + 0.5)), series = [], dots = [];
    var ptsA = pts.map(function (p) { return [p.v, p.A[0]]; });
    var ptsT = pts.map(function (p) { return [p.v, p.T]; });
    if (S.y === "A" || S.y === "B") series.push({ pts: ptsA, color: "var(--accent)", label: "p" + n.a, labelPt: S.y === "B" ? [m.vmax * 0.99, ptsA[ptsA.length - 1][1], -8] : null });
    if (S.y === "T" || S.y === "B") series.push({ pts: ptsT, color: "var(--series-b)", label: "p" + n.t, labelPt: S.y === "B" ? [m.vmax * 0.99, ptsT[ptsT.length - 1][1], 14] : null });
    // el eje y se ajusta a los datos mostrados
    var cur = pair(m, v);
    var mainY = { A: cur.pa, T: cur.pt };
    if (S.y === "A" || S.y === "B") dots.push({ x: v, y: mainY.A, color: "var(--accent)" });
    if (S.y === "T" || S.y === "B") dots.push({ x: v, y: mainY.T, color: "var(--series-b)" });
    series = [].concat.apply([], series.map(function (se) { return SIM.progSeries(se, v); }));
    var chart = SIM.lineChart({
      w: sz.w, h: sz.h, x: [0, m.vmax], y: [0, yMax], xlabel: t("c_x"), ylabel: S.y === "A" ? "p" + n.a : (S.y === "T" ? "p" + n.t : "p" + n.a + " · p" + n.t),
      xt: m.vmax >= 20 ? 0 : 1, yt: 0,
      zones: [],
      vlines: [{ x: m.veq, color: "var(--ink-secondary)", label: t("c_peLbl") }, { x: v, color: "var(--ink)", dash: "2 3", w: 1.2 }],
      series: series, dots: dots
    });
    box.innerHTML = chart.svg; cache.meta = chart.meta;
    var lg = "";
    if (S.y !== "T") lg += '<span class="lg"><i style="border-color:var(--accent)"></i>p' + n.a + ' · ' + t("c_yA").toLowerCase() + '</span>';
    if (S.y !== "A") lg += '<span class="lg"><i style="border-color:var(--series-b)"></i>p' + n.t + ' · ' + t("c_yT").toLowerCase() + '</span>';
    lg += '<span class="lg"><i class="dash"></i>' + t("c_peLbl") + '</span>';
    SIM.$("c-legend").innerHTML = lg;
  }
  function drawRig() {
    var m = model(), n = names(), v = S.v, cur = pair(m, v), stg = stage(m, v);
    var amt = v > 0 ? cur.st.p[0] * (S.V0 + v) / (S.CA * S.V0) : 0;
    SIM.$("c-flask").innerHTML = SIM.flask({
      liquid: "#BFD9E3", solids: [{ color: PPT[anKey()], amt: amt }], bur: v / m.vmax, burColor: "#BFD9E3", dropping: dropping,
      aria: t("c_title")
    });
    var zn = t("c_z" + stg, { a: n.a, t: n.t });
    var rows = '<div class="ph"><span class="k">p' + n.a + '</span><div class="v">' + F(cur.pa, 2) + '</div></div>' +
      '<div class="stage"><span class="dot z' + stg + '"></span><span>' + zn + '</span></div><dl class="rd">' +
      '<div><dt>' + t("c_rdV") + '</dt><dd>' + F(v, 2) + ' mL</dd></div>' +
      '<div><dt>' + t("c_rdF") + '</dt><dd>' + F(v / m.veq, 3) + '</dd></div>' +
      '<div><dt>p' + n.t + '</dt><dd>' + (isFinite(cur.pt) ? F(cur.pt, 2) : "—") + '</dd></div>' +
      '<div><dt>[' + n.a + ']</dt><dd>' + SIM.auto(cur.ca, 3) + ' M</dd></div>' +
      '<div><dt>[' + n.t + ']</dt><dd>' + (cur.ct > 0 ? SIM.auto(cur.ct, 3) + " M" : "—") + '</dd></div>' +
      '<div><dt>' + t("c_rdPpt") + '</dt><dd>' + F(amt * 100, 1) + ' %</dd></div></dl>';
    SIM.$("c-read").innerHTML = rows;
    SIM.$("c-rng").value = Math.round(v / m.vmax * 1000);
  }
  function drawRegions() {
    var m = model(), n = names(), v = S.v, stg = stage(m, v), cur = pair(m, v), K = m.kp.K, a = n.a, tt = n.t;
    var CA = S.CA, CB = S.CB, V0 = S.V0, d = V0 + v;
    var sA = SIM.sci(K, 2);
    var fx = function (x) { return '<div class="fx">' + x + '</div>'; };
    var rows = {
      A: fx("[" + a + "] = C<sub>A</sub> &nbsp;&rarr;&nbsp; p" + a + " = &minus;log C<sub>A</sub>"),
      B: fx("[" + a + "] &asymp; (C<sub>A</sub>V<sub>0</sub> &minus; C<sub>B</sub>v)/(V<sub>0</sub> + v) &nbsp;(" + t("c_approx") + ")") + fx("[" + tt + "] = K′<sub>ps</sub>/[" + a + "]"),
      C: fx("[" + a + "] = [" + tt + "] = s = &radic;K′<sub>ps</sub>") + fx("v<sub>eq</sub> = C<sub>A</sub>V<sub>0</sub>/C<sub>B</sub>"),
      D: fx("[" + tt + "] &asymp; (C<sub>B</sub>v &minus; C<sub>A</sub>V<sub>0</sub>)/(V<sub>0</sub> + v) &nbsp;(" + t("c_approx") + ")") + fx("[" + a + "] = K′<sub>ps</sub>/[" + tt + "]")
    };
    var data = { A: "", B: "", C: "", D: "" };
    if (stg === "A") data.A = fx("p" + a + " = &minus;log " + SIM.auto(CA, 3) + " = " + F(cur.pa, 2));
    if (stg === "B") {
      var ap = (CA * V0 - CB * v) / d;
      data.B = fx("[" + a + "] &asymp; (" + SIM.auto(CA, 3) + "&middot;" + F(V0, 1) + " &minus; " + SIM.auto(CB, 3) + "&middot;" + F(v, 2) + ")/(" + F(d, 2) + ") = " + SIM.auto(ap, 3) + " M &nbsp;&rarr;&nbsp; p" + a + " &asymp; " + F(-Math.log(Math.max(ap, 1e-30)) / Math.LN10, 2)) +
        fx(t("c_exact") + ": [" + a + "] = " + SIM.auto(cur.ca, 3) + " M &nbsp;&rarr;&nbsp; p" + a + " = " + F(cur.pa, 2) + " ; p" + tt + " = " + F(cur.pt, 2));
    }
    if (stg === "C") data.C = fx("s = &radic;" + sA + " = " + SIM.auto(Math.sqrt(K), 3) + " M &nbsp;&rarr;&nbsp; p" + a + " = p" + tt + " = " + F(cur.pa, 2));
    if (stg === "D") {
      var ap2 = (CB * v - CA * V0) / d;
      data.D = fx("[" + tt + "] &asymp; (" + SIM.auto(CB, 3) + "&middot;" + F(v, 2) + " &minus; " + SIM.auto(CA, 3) + "&middot;" + F(V0, 1) + ")/(" + F(d, 2) + ") = " + SIM.auto(ap2, 3) + " M &nbsp;&rarr;&nbsp; p" + tt + " &asymp; " + F(-Math.log(Math.max(ap2, 1e-30)) / Math.LN10, 2)) +
        fx(t("c_exact") + ": [" + tt + "] = " + SIM.auto(cur.ct, 3) + " M &nbsp;&rarr;&nbsp; p" + tt + " = " + F(cur.pt, 2) + " ; p" + a + " = " + F(cur.pa, 2));
    }
    var html = ["A", "B", "C", "D"].map(function (k) {
      var on = k === stg;
      return '<div class="reg' + (on ? " on" : "") + '"><div class="reg-h"><span class="dot z' + k + '"></span><b>' + t("c_r" + k + "t", { a: a, t: tt }) + '</b></div><p>' + t("c_r" + k + "d", { a: a, t: tt }) + '</p>' + rows[k] + (on ? '<div class="withdata"><span>' + t("c_withData") + '</span>' + data[k] + '</div>' : "") + '</div>';
    }).join("");
    var rg = SIM.$("c-regions"); if (rg) rg.innerHTML = html;
  }
  function drawJump() {
    var m = model(), n = names(), j = E.jump(m.sys), a = n.a;
    var pa1 = S.mode === "anion" ? j.pA1 : j.pA1, pa2 = j.pA2;
    var dA = Math.abs(pa2 - pa1);
    var eqp = Math.sqrt(m.kp.K);
    SIM.$("c-jump").innerHTML = '<p class="desc">' + t("c_jumpD", { a: "p" + a }) + '</p><div class="statrow">' +
      '<div class="statitem"><div class="k">' + t("c_veq") + '</div><div class="v">' + F(m.veq, 2) + ' mL</div></div>' +
      '<div class="statitem"><div class="k">p' + a + ' (99,9 %)</div><div class="v">' + F(pa1, 2) + '</div></div>' +
      '<div class="statitem key"><div class="k">p' + a + ' (' + t("c_peLbl") + ')</div><div class="v">' + F(-Math.log(eqp) / Math.LN10, 2) + '</div></div>' +
      '<div class="statitem"><div class="k">p' + a + ' (100,1 %)</div><div class="v">' + F(pa2, 2) + '</div></div>' +
      '<div class="statitem key"><div class="k">&Delta;p' + a + '</div><div class="v">' + F(dA, 2) + '</div></div></div>';
  }
  function drawConsts() {
    var m = model(), kp = m.kp, k = anKey(), ax = E.ANIONS[k], xH = ax.f, ag = kp.ag, h = "";
    h += '<div class="formula"><span class="tag">' + t("c_kRx") + '</span><div class="line">Ag<sup>+</sup> + ' + xH + ' &#8652; AgX&darr; &nbsp;&nbsp; K = 1/K<sub>ps</sub> = 10<sup>' + F(ax.pKs, 2) + '</sup></div></div>';
    h += '<div class="statrow"><div class="statitem"><div class="k">pK<sub>ps</sub></div><div class="v">' + F(ax.pKs, 2) + '</div></div>' +
      '<div class="statitem"><div class="k">log &alpha;<sub>Ag</sub> (pH ' + F(S.pH, 1) + ')</div><div class="v">' + F(kp.logAAg, 2) + '</div></div>' +
      '<div class="statitem"><div class="k">log &alpha;<sub>X(H)</sub></div><div class="v">' + F(kp.logAX, 2) + '</div></div>' +
      '<div class="statitem key"><div class="k">pK′<sub>ps</sub></div><div class="v">' + F(kp.pK, 2) + '</div></div></div>';
    h += '<p class="hint">' + t("c_kSimple") + '</p><p class="linkline">' + SIM.condLink() + '</p>';
    SIM.$("c-consts").innerHTML = h;
  }
  function drawWarn() {
    var m = model(), kp = m.kp, w = "", agMax;
    if (S.mode === "anion") agMax = E.solve(m.sys, m.vmax).u; else agMax = S.CA;
    if (E.ag2oRisk(agMax / kp.alphaAg, S.pH)) w += '<div class="markrow warn"><b>!</b><span>' + t("c_wAg2O") + '</span></div>';
    if (S.mode === "anion" && S.an === "CN") w += '<div class="markrow warn"><b>!</b><span>' + t("c_wCN") + '</span></div>';
    var j = E.jump(m.sys);
    if (Math.abs(j.pA2 - j.pA1) < 0.6) w += '<div class="markrow warn"><b>!</b><span>' + t("c_wSmall") + '</span></div>';
    SIM.$("c-warn").innerHTML = w;
  }
  function drawVDyn() { drawChart(); drawRig(); drawRegions(); }
  function drawAll() { drawYSeg(); drawVDyn(); drawJump(); drawConsts(); drawWarn(); }
  function sync() { // refresca valores de los campos tras acciones
    SIM.$("c-pHr").value = S.pH; SIM.$("c-pH").value = S.pH;
  }
  function mount() {
    drawAll();
    SIM.chartDrag(SIM.$("c-chart"), function () { return cache.meta; }, function (x) { stopPlay(); setV(x); });
    SIM.$("c-rng").addEventListener("input", function (e) { stopPlay(); setV(parseFloat(e.target.value) / 1000 * model().vmax); });
  }
  function setV(v, drop) {
    var m = model();
    S.v = SIM.clamp(v, 0, m.vmax);
    if (drop) flash();
    drawVDyn();
  }
  function flash() { dropping = true; clearTimeout(dropT); dropT = setTimeout(function () { dropping = false; if (SIM.cur && SIM.cur.id === "curve") drawRig(); }, 900); }
  function stopPlay() {
    var was = !!playId; if (playId) { cancelAnimationFrame(playId); playId = null; }
    dropping = false;
    var b = SIM.$("c-play"); if (b) { b.textContent = t("c_play"); if (was) drawRig(); }
  }
  function startPlay() {
    var m = model(); if (S.v >= m.vmax) S.v = 0;
    SIM.$("c-play").textContent = t("c_pause"); lastTs = 0; dropping = true;
    function step(ts) {
      if (!SIM.cur || SIM.cur.id !== "curve") { playId = null; return; }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      var mm = model(), dv = mm.vmax * dt / 11;
      if (Math.abs(S.v - mm.veq) < mm.veq * 0.04) dv *= 0.16;
      S.v = Math.min(mm.vmax, S.v + dv);
      drawVDyn();
      if (S.v >= mm.vmax) { stopPlay(); return; }
      playId = requestAnimationFrame(step);
    }
    playId = requestAnimationFrame(step);
  }

  SIM.register({
    id: "curve", build: build, mount: mount,
    resize: function () { drawChart(); },
    action: function (a, el) {
      if (a === "mode") {
        stopPlay(); S.mode = el.getAttribute("data-v"); if (S.mode === "cation" && S.tt === "CN") S.tt = "SCN"; S.v = 0;
        if (S.mode === "cation" && S.CA === 0.1) { /* valores razonables */ }
        SIM.showTab("curve", true); return;
      }
      if (a === "yvar") { S.y = el.getAttribute("data-v"); drawYSeg(); drawChart(); return; }
      if (a === "play") { if (playId) stopPlay(); else startPlay(); return; }
      if (a === "drop") { stopPlay(); setV(S.v + 0.05, true); return; }
      if (a === "dv") { stopPlay(); setV(S.v + parseFloat(el.getAttribute("data-d")), true); return; }
      if (a === "toEq") { stopPlay(); setV(model().veq); return; }
      if (a === "reset") { stopPlay(); setV(0); return; }
    },
    input: function (el) {
      var k = el.getAttribute("data-k"), v;
      if (el.tagName === "SELECT") { S[k] = el.value; if (k === "an" || k === "tt") { S.v = Math.min(S.v, model().vmax); } drawAll(); return; }
      v = SIM.num(el); if (isNaN(v)) return;
      if (k === "pH") { S.pH = SIM.clamp(v, 0, 14); sync(); }
      else if (k === "CNH3") { S.CNH3 = Math.max(0, v); }
      else { if (v <= 0) return; S[k] = v; }
      S.v = Math.min(S.v, model().vmax);
      drawAll();
    }
  });
})();
/* Pestaña 2 · Valoración de mezclas de dos aniones con Ag⁺ (precipitación fraccionada) */
(function () {
  "use strict";
  var SIM = window.SIM, E = window.Eng, t = SIM.t, F = SIM.fmt, PPT = SIM.PPT;
  var S = SIM.S.mix = { n: 2, x1: "I", x2: "Br", x3: "Cl", C1: 0.05, C2: 0.05, C3: 0.05, V0: 50, CB: 0.1, pH: 7, CNH3: 0, v: 0 };
  var meta = null, playId = null, lastTs = 0, dropping = false;

  SIM.addT({
    es: {
      m_nT: "Número de aniones", m_n2: "Dos aniones", m_n3: "Tres aniones", m_an3: "Anión C", m_c3: "Concentración de C",
      m_same3: "Elige tres aniones distintos para formar la mezcla.", m_order3: "Precipitan por orden de K′<sub>ps</sub> creciente: primero <b>{x1}</b>, después <b>{x2}</b> y por último <b>{x3}</b>.",
      m_veqI: "v<sub>eq,{i}</sub> ({x})", m_veqT: "v<sub>eq,{i}</sub> (total)", m_pagI: "pAg′ en v<sub>eq,{i}</sub>", m_coI: "% de {x2} precipitado en v<sub>eq,{i}</sub>",
      m_setup: "Montaje", m_an1: "Anión A", m_an2: "Anión B", m_mixT: "Mezcla en el matraz", m_ag: "Valorante · Ag⁺ en la bureta",
      m_title: "Curva de valoración de la mezcla con Ag⁺", m_aria: "Curva de pAg′ de la mezcla y de cada anión por separado",
      m_mix: "Mezcla", m_alone: "{x} solo", m_x: "V de Ag⁺ (mL)",
      m_same: "Elige dos aniones distintos para formar la mezcla.",
      m_order: "Precipita primero el compuesto más insoluble (menor K′<sub>ps</sub>): <b>{x1}</b>; después <b>{x2}</b>.",
      m_res: "Resultados de la precipitación fraccionada",
      m_veq1: "v<sub>eq,1</sub> ({x})", m_veq2: "v<sub>eq,2</sub> (total)", m_dpk: "ΔpK′<sub>ps</sub>", m_pag1: "pAg′ en v<sub>eq,1</sub>",
      m_co: "% de {x2} precipitado en v<sub>eq,1</sub>", m_on: "{x2} empieza a precipitar a", m_left: "% de {x1} aún en disolución en ese momento",
      m_chart2: "Fracción de cada anión precipitada", m_y2: "Precipitado (%)",
      m_read: "Ahora mismo", m_rdAg: "pAg′", m_rdP1: "{x} precipitado", m_rdP2: "{x} precipitado", m_rdV: "V añadido",
      m_exT: "Explora", m_e1: "Con concentraciones iguales, compara ΔpK′ps de las parejas I⁻/Br⁻, Br⁻/Cl⁻ y I⁻/Cl⁻. ¿En cuál se distinguen mejor los dos saltos?",
      m_e2: "Aumenta la concentración del segundo anión (por ejemplo, diez veces) y observa qué pasa con el % del segundo ya precipitado en el primer P.E.",
      m_e3: "Añade NH₃ al medio. ¿Cambia ΔpK′ps? Piensa qué reacción lateral afecta a ambos precipitados por igual y qué efecto tiene sobre la altura de los saltos.",
      m_c1: "Concentración de A", m_c2: "Concentración de B", m_V0: "Volumen de la mezcla", m_CB: "Concentración de Ag⁺", m_NH3: "NH₃ total"
    },
    va: {
      m_nT: "Nombre d'anions", m_n2: "Dos anions", m_n3: "Tres anions", m_an3: "Anió C", m_c3: "Concentració de C",
      m_same3: "Tria tres anions distints per a formar la mescla.", m_order3: "Precipiten per ordre de K′<sub>ps</sub> creixent: primer <b>{x1}</b>, després <b>{x2}</b> i finalment <b>{x3}</b>.",
      m_veqI: "v<sub>eq,{i}</sub> ({x})", m_veqT: "v<sub>eq,{i}</sub> (total)", m_pagI: "pAg′ en v<sub>eq,{i}</sub>", m_coI: "% de {x2} precipitat en v<sub>eq,{i}</sub>",
      m_setup: "Muntatge", m_an1: "Anió A", m_an2: "Anió B", m_mixT: "Mescla al matràs", m_ag: "Valorant · Ag⁺ a la bureta",
      m_title: "Corba de valoració de la mescla amb Ag⁺", m_aria: "Corba de pAg′ de la mescla i de cada anió per separat",
      m_mix: "Mescla", m_alone: "{x} sol", m_x: "V d'Ag⁺ (mL)",
      m_same: "Tria dos anions distints per a formar la mescla.",
      m_order: "Precipita primer el compost més insoluble (menor K′<sub>ps</sub>): <b>{x1}</b>; després <b>{x2}</b>.",
      m_res: "Resultats de la precipitació fraccionada",
      m_veq1: "v<sub>eq,1</sub> ({x})", m_veq2: "v<sub>eq,2</sub> (total)", m_dpk: "ΔpK′<sub>ps</sub>", m_pag1: "pAg′ en v<sub>eq,1</sub>",
      m_co: "% de {x2} precipitat en v<sub>eq,1</sub>", m_on: "{x2} comença a precipitar a", m_left: "% de {x1} encara en dissolució en eixe moment",
      m_chart2: "Fracció de cada anió precipitada", m_y2: "Precipitat (%)",
      m_read: "Ara mateix", m_rdAg: "pAg′", m_rdP1: "{x} precipitat", m_rdP2: "{x} precipitat", m_rdV: "V afegit",
      m_exT: "Explora", m_e1: "Amb concentracions iguals, compara ΔpK′ps de les parelles I⁻/Br⁻, Br⁻/Cl⁻ i I⁻/Cl⁻. En quina es distingeixen millor els dos salts?",
      m_e2: "Augmenta la concentració del segon anió (per exemple, deu voltes) i observa què passa amb el % del segon ja precipitat en el primer P.E.",
      m_e3: "Afig NH₃ al medi. Canvia ΔpK′ps? Pensa quina reacció lateral afecta els dos precipitats per igual i quin efecte té sobre l'altura dels salts.",
      m_c1: "Concentració d'A", m_c2: "Concentració de B", m_V0: "Volum de la mescla", m_CB: "Concentració d'Ag⁺", m_NH3: "NH₃ total"
    },
    en: {
      m_nT: "Number of anions", m_n2: "Two anions", m_n3: "Three anions", m_an3: "Anion C", m_c3: "Concentration of C",
      m_same3: "Choose three different anions to form the mixture.", m_order3: "They precipitate in order of increasing K′<sub>sp</sub>: first <b>{x1}</b>, then <b>{x2}</b> and finally <b>{x3}</b>.",
      m_veqI: "v<sub>eq,{i}</sub> ({x})", m_veqT: "v<sub>eq,{i}</sub> (total)", m_pagI: "pAg′ at v<sub>eq,{i}</sub>", m_coI: "% of {x2} precipitated at v<sub>eq,{i}</sub>",
      m_setup: "Setup", m_an1: "Anion A", m_an2: "Anion B", m_mixT: "Mixture in the flask", m_ag: "Titrant · Ag⁺ in the burette",
      m_title: "Titration curve of the mixture with Ag⁺", m_aria: "pAg′ curve of the mixture and of each anion alone",
      m_mix: "Mixture", m_alone: "{x} alone", m_x: "Ag⁺ V (mL)",
      m_same: "Choose two different anions to form the mixture.",
      m_order: "The least soluble compound (lowest K′<sub>sp</sub>) precipitates first: <b>{x1}</b>; then <b>{x2}</b>.",
      m_res: "Results of the fractional precipitation",
      m_veq1: "v<sub>eq,1</sub> ({x})", m_veq2: "v<sub>eq,2</sub> (total)", m_dpk: "ΔpK′<sub>sp</sub>", m_pag1: "pAg′ at v<sub>eq,1</sub>",
      m_co: "% of {x2} precipitated at v<sub>eq,1</sub>", m_on: "{x2} starts to precipitate at", m_left: "% of {x1} still in solution at that moment",
      m_chart2: "Fraction of each anion precipitated", m_y2: "Precipitated (%)",
      m_read: "Right now", m_rdAg: "pAg′", m_rdP1: "{x} precipitated", m_rdP2: "{x} precipitated", m_rdV: "V added",
      m_exT: "Explore", m_e1: "With equal concentrations, compare ΔpK′sp for the pairs I⁻/Br⁻, Br⁻/Cl⁻ and I⁻/Cl⁻. In which pair are the two jumps better resolved?",
      m_e2: "Raise the concentration of the second anion (say tenfold) and watch the % of the second one already precipitated at the first E.P.",
      m_e3: "Add NH₃ to the medium. Does ΔpK′sp change? Think which side reaction affects both precipitates equally and what it does to the height of the jumps.",
      m_c1: "Concentration of A", m_c2: "Concentration of B", m_V0: "Mixture volume", m_CB: "Ag⁺ concentration", m_NH3: "Total NH₃"
    }
  });

  var KEYS = ["Cl", "Br", "I", "SCN", "IO3"];
  var COLS = ["var(--accent)", "var(--accent-2)", "var(--deriv)"];
  var SUB = ["₁", "₂", "₃"];
  function opts(sel) { return KEYS.map(function (k) { return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + E.ANIONS[k].plain + "</option>"; }).join(""); }
  function model() {
    var n = S.n || 2, src = [{ key: S.x1, C: S.C1 }, { key: S.x2, C: S.C2 }, { key: S.x3, C: S.C3 }].slice(0, n);
    src.forEach(function (x) { x.kp = E.condKps(x.key, S.pH, S.CNH3); });
    var an = src.slice().sort(function (p, q) { return p.kp.K - q.kp.K; });   // el más insoluble primero
    var sys = E.makeSys(an.map(function (x) { return { C: x.C, K: x.kp.K }; }), S.CB, S.V0);
    var veq = an.map(function (x, i) { return E.veqN(sys, i); });
    var keys = src.map(function (x) { return x.key; }), same = keys.some(function (k, i) { return keys.indexOf(k) !== i; });
    return { n: n, an: an, sys: sys, veq: veq, veq1: veq[0], veq2: veq[n - 1], vmax: 1.25 * veq[n - 1], same: same };
  }
  function onsetK(sys, k) {   // volumen al que empieza a precipitar el analito k
    var vk = E.veqN(sys, k), N = 3000, i, prev = 0, st, v;
    for (i = 1; i <= N; i++) {
      v = vk * i / N; st = E.solve(sys, v);
      if (st.p[k] > 0) { var lo = prev, hi = v, mm; for (var j = 0; j < 60; j++) { mm = (lo + hi) / 2; if (E.solve(sys, mm).p[k] > 0) hi = mm; else lo = mm; } return hi; }
      prev = v;
    }
    return vk;
  }
  function anRow(i) {
    var xk = "x" + (i + 1), ck = "C" + (i + 1);
    return '<div class="row2"><label class="f"><span>' + t("m_an" + (i + 1)) + '</span><select id="m-' + xk + '" data-k="' + xk + '">' + opts(S[xk]) + '</select></label>' + SIM.numField("m-" + ck, ck, S[ck], "M", t("m_c" + (i + 1))) + '</div>';
  }

  function build() {
    var n = S.n || 2, eqb = "";
    for (var i = 0; i < n; i++) eqb += '<button class="btn sm" type="button" data-action="eqk" data-k="' + i + '">' + t("c_toEq") + ' ' + (i + 1) + '</button>';
    return '<div class="bench">' +
      '<section class="panel ctrl"><div class="panel-head"><h2>' + t("m_setup") + '</h2></div>' +
      '<div class="grp"><div class="grp-t">' + t("m_nT") + '</div><div class="seg full" role="group">' +
      '<button type="button" data-action="nan" data-v="2" aria-pressed="' + (n === 2) + '">' + t("m_n2") + '</button>' +
      '<button type="button" data-action="nan" data-v="3" aria-pressed="' + (n === 3) + '">' + t("m_n3") + '</button></div></div>' +
      '<div class="grp"><div class="grp-t">' + t("m_mixT") + '</div>' + anRow(0) + anRow(1) + (n === 3 ? anRow(2) : "") +
      SIM.numField("m-V0", "V0", S.V0, "mL", t("m_V0")) + '</div>' +
      '<div class="grp"><div class="grp-t">' + t("m_ag") + '</div>' + SIM.numField("m-CB", "CB", S.CB, "M", t("m_CB")) + '</div>' +
      '<div class="grp"><div class="grp-t">' + t("c_medium") + '</div>' +
      '<label class="f"><span>' + t("c_pH") + '</span><span class="row-r"><input type="range" id="m-pHr" data-k="pH" min="0" max="14" step="0.1" value="' + S.pH + '"><input type="number" id="m-pH" data-k="pH" class="nb" min="0" max="14" step="0.1" value="' + S.pH + '"></span></label>' +
      '</div></section>' +

      '<section class="panel main"><div class="panel-head"><h2>' + t("m_title") + '</h2></div><div id="m-msg"></div>' +
      '<div class="chartbox" id="m-chart" role="img" aria-label="' + t("m_aria") + '"></div><div class="legend" id="m-legend"></div>' +
      '<div class="drive"><input type="range" id="m-rng" min="0" max="1000" step="1" value="0" aria-label="' + t("c_ariaSlider") + '"><div class="btnrow">' +
      '<button class="btn primary sm" type="button" id="m-play" data-action="play">' + t("c_play") + '</button>' +
      '<button class="btn sm" type="button" data-action="dv" data-d="-1">' + t("c_m1") + '</button><button class="btn sm" type="button" data-action="dv" data-d="1">' + t("c_p1") + '</button>' +
      '<span class="spacer"></span>' + eqb +
      '<button class="btn sm" type="button" data-action="reset">' + t("c_reset") + '</button></div></div></section>' +
      '<aside class="rig"><div class="apparatus" id="m-flask"></div><div class="readout" id="m-read"></div></aside>' +

      '<div class="below"><section class="panel"><div class="panel-head"><h2>' + t("m_res") + '</h2></div><div id="m-res"></div></section>' +
      '<section class="panel"><div class="panel-head"><h2>' + t("m_chart2") + '</h2></div><div class="chartbox" id="m-chart2" role="img" aria-label="' + t("m_chart2") + '"></div><div class="legend" id="m-legend2"></div></section>' + '</div></div>';
  }

  function nm(k) { return E.ANIONS[k].f; }
  function eqLines(m) {
    var L = m.veq.map(function (x, i) { return { x: x, color: "var(--ink-secondary)", label: "P.E." + SUB[i] }; });
    L.push({ x: S.v, color: "var(--ink)", dash: "2 3", w: 1.2 }); return L;
  }
  function drawMsg(m) {
    var h;
    if (m.same) h = '<div class="markrow warn"><b>!</b><span>' + t(m.n === 3 ? "m_same3" : "m_same") + '</span></div>';
    else if (m.n === 3) h = '<p class="desc pad">' + t("m_order3", { x1: nm(m.an[0].key), x2: nm(m.an[1].key), x3: nm(m.an[2].key) }) + '</p>';
    else h = '<p class="desc pad">' + t("m_order", { x1: nm(m.an[0].key), x2: nm(m.an[1].key) }) + '</p>';
    SIM.$("m-msg").innerHTML = h;
  }
  function drawChart(m) {
    var box = SIM.$("m-chart"), sz = SIM.chartSize(box, 0.6), pts = E.curve(m.sys, m.vmax, 620), v = S.v;
    var yMax = Math.max(4, Math.ceil(Math.max.apply(null, m.an.map(function (x) { return x.kp.pK; })) + 0.5)), series = [];
    series = series.concat(SIM.progSeries({ pts: pts.map(function (p) { return [p.v, p.T]; }), color: "var(--series-b)", width: 2.8 }, v));
    m.an.forEach(function (x, k) {
      var s1 = E.makeSys([{ C: x.C, K: x.kp.K }], S.CB, S.V0), c1 = E.curve(s1, m.vmax, 520);
      series.push({ pts: c1.map(function (p) { return [p.v, p.T]; }), color: COLS[k], dash: "5 4", width: 1.8 });
    });
    var cur = E.solve(m.sys, v);
    var chart = SIM.lineChart({
      w: sz.w, h: sz.h, x: [0, m.vmax], y: [0, yMax], xlabel: t("m_x"), ylabel: "pAg′", xt: 0, yt: 0, series: series,
      vlines: eqLines(m), dots: [{ x: v, y: cur.pT, color: "var(--series-b)" }]
    });
    box.innerHTML = chart.svg; meta = chart.meta;
    SIM.$("m-legend").innerHTML = '<span class="lg"><i style="border-color:var(--series-b)"></i>' + t("m_mix") + ' (pAg′)</span>' +
      m.an.map(function (x, k) { return '<span class="lg"><i class="dash" style="border-color:' + COLS[k] + '"></i>' + t("m_alone", { x: nm(x.key) }) + '</span>'; }).join("");
  }
  function precPct(m, st, i) { return st.v > 0 ? 100 * st.p[i] * (S.V0 + st.v) / (m.an[i].C * S.V0) : 0; }
  function drawRig(m) {
    var v = S.v, st = E.solve(m.sys, v), pc = m.an.map(function (x, i) { return precPct(m, st, i); });
    SIM.$("m-flask").innerHTML = SIM.flask({ liquid: "#BFD9E3", solids: m.an.map(function (x, i) { return { color: PPT[x.key], amt: pc[i] / 100 }; }), bur: v / m.vmax, burColor: "#BFD9E3", dropping: dropping, aria: t("m_title") });
    SIM.$("m-read").innerHTML = '<div class="ph"><span class="k">' + t("m_rdAg") + '</span><div class="v">' + (isFinite(st.pT) ? F(st.pT, 2) : "—") + '</div></div><dl class="rd">' +
      '<div><dt>' + t("m_rdV") + '</dt><dd>' + F(v, 2) + ' mL</dd></div>' +
      m.an.map(function (x, i) { return '<div><dt>' + t("m_rdP1", { x: nm(x.key) }) + '</dt><dd>' + F(pc[i], 1) + ' %</dd></div>'; }).join("") + '</dl>';
    SIM.$("m-rng").value = Math.round(v / m.vmax * 1000);
  }
  function si(k, v, key) { return '<div class="statitem' + (key ? " key" : "") + '"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; }
  function drawRes(m) {
    var h = '<div class="statrow big">';
    m.veq.forEach(function (ve, i) {
      h += si(i === m.n - 1 ? t("m_veqT", { i: i + 1 }) : t("m_veqI", { i: i + 1, x: nm(m.an[i].key) }), F(ve, 2) + " mL");
    });
    h += '</div>';
    for (var i = 0; i < m.n - 1; i++) {
      var A = m.an[i], B = m.an[i + 1], s1 = E.solve(m.sys, m.veq[i]), on = onsetK(m.sys, i + 1), so = E.solve(m.sys, on);
      var x1 = nm(A.key), x2 = nm(B.key), co = 100 * s1.p[i + 1] / s1.c[i + 1], left = 100 * (1 - so.p[i] / so.c[i]);
      var dpk = Math.log(B.kp.K / A.kp.K) / Math.LN10;
      h += '<p class="subh pad">' + x1 + ' / ' + x2 + '</p><div class="statrow">' +
        si(t("m_dpk"), F(dpk, 2), true) + si(t("m_pagI", { i: i + 1 }), F(s1.pT, 2)) +
        si(t("m_coI", { x2: x2, i: i + 1 }), SIM.pct(co), true) + si(t("m_on", { x2: x2 }), F(on, 2) + " mL") +
        si(t("m_left", { x1: x1 }), SIM.pct(left), true) + '</div>';
    }
    SIM.$("m-res").innerHTML = h;
  }
  function drawChart2(m) {
    var box = SIM.$("m-chart2"), sz = SIM.chartSize(box, 0.4), N = 400, i, P = m.an.map(function () { return []; });
    for (i = 0; i <= N; i++) {
      var v = m.vmax * i / N, st = E.solve(m.sys, Math.max(v, m.vmax * 1e-6));
      P.forEach(function (arr, k) { arr.push([v, precPct(m, st, k)]); });
    }
    var ch = SIM.lineChart({
      w: sz.w, h: sz.h, x: [0, m.vmax], y: [0, 100], xlabel: t("m_x"), ylabel: t("m_y2"), xt: 0, yt: 0, yticks: [0, 25, 50, 75, 100],
      series: P.map(function (arr, k) { return { pts: arr, color: COLS[k] }; }), vlines: eqLines(m)
    });
    box.innerHTML = ch.svg;
    SIM.$("m-legend2").innerHTML = m.an.map(function (x, k) { return '<span class="lg"><i style="border-color:' + COLS[k] + '"></i>' + nm(x.key) + '</span>'; }).join("");
  }
  function drawDyn() { var m = model(); drawChart(m); drawRig(m); drawChart2(m); }
  function drawAll() { var m = model(); drawMsg(m); drawChart(m); drawRig(m); drawRes(m); drawChart2(m); }
  function setV(v, d) { var m = model(); S.v = SIM.clamp(v, 0, m.vmax); if (d) { dropping = true; setTimeout(function () { dropping = false; if (SIM.cur && SIM.cur.id === "mix") drawRig(model()); }, 900); } drawDyn(); }
  function stopPlay() { var was = !!playId; if (playId) { cancelAnimationFrame(playId); playId = null; } dropping = false; var b = SIM.$("m-play"); if (b) { b.textContent = t("c_play"); if (was) drawRig(model()); } }
  function startPlay() {
    var m = model(); if (S.v >= m.vmax) S.v = 0; SIM.$("m-play").textContent = t("c_pause"); lastTs = 0; dropping = true;
    function step(ts) {
      if (!SIM.cur || SIM.cur.id !== "mix") { playId = null; return; }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts; var mm = model();
      var dv = mm.vmax * dt / 13;
      if (mm.veq.some(function (x) { return Math.abs(S.v - x) < mm.veq1 * 0.04; })) dv *= 0.16;
      S.v = Math.min(mm.vmax, S.v + dv); drawDyn();
      if (S.v >= mm.vmax) { stopPlay(); return; }
      playId = requestAnimationFrame(step);
    }
    playId = requestAnimationFrame(step);
  }

  SIM.register({
    id: "mix", build: build,
    mount: function () {
      drawAll();
      SIM.chartDrag(SIM.$("m-chart"), function () { return meta; }, function (x) { stopPlay(); setV(x); });
      SIM.$("m-rng").addEventListener("input", function (e) { stopPlay(); setV(parseFloat(e.target.value) / 1000 * model().vmax); });
    },
    resize: function () { drawDyn(); },
    action: function (a, el) {
      if (a === "play") { if (playId) stopPlay(); else startPlay(); }
      else if (a === "dv") { stopPlay(); setV(S.v + parseFloat(el.getAttribute("data-d")), true); }
      else if (a === "eqk") { stopPlay(); setV(model().veq[+el.getAttribute("data-k")]); }
      else if (a === "nan") { stopPlay(); S.n = +el.getAttribute("data-v"); S.v = 0; SIM.showTab("mix", true); }
      else if (a === "reset") { stopPlay(); setV(0); }
    },
    input: function (el) {
      var k = el.getAttribute("data-k"), v;
      if (el.tagName === "SELECT") { S[k] = el.value; drawAll(); return; }
      v = SIM.num(el); if (isNaN(v)) return;
      if (k === "pH") { S.pH = SIM.clamp(v, 0, 14); SIM.$("m-pHr").value = S.pH; SIM.$("m-pH").value = S.pH; }
      else if (k === "CNH3") S.CNH3 = Math.max(0, v);
      else { if (v <= 0) return; S[k] = v; }
      S.v = Math.min(S.v, model().vmax); drawAll();
    }
  });
})();
/* Pestaña 3 · Detección del punto final y error de valoración (Mohr, Volhard, Fajans, indicadores redox) */
(function () {
  "use strict";
  var SIM = window.SIM, E = window.Eng, t = SIM.t, F = SIM.fmt, PPT = SIM.PPT;
  var S = SIM.S.end = {
    sub: "mohr",
    mohr: { an: "Cl", CX: 0.05, V0: 50, CAg: 0.05, Cind: 0.005, pH: 7.5, plim: 1e-5, CNH3: 0, xvar: "C", stage: 0 },
    volhard: { CAg: 0.05, V0: 50, CSCN: 0.05, CFe: 0.02, pH: 1, lim: 1e-5, xvar: "C", stage: 0, back: "Cl" },
    fajans: { ind: "fl", an: "Cl", pH: 8, stage: 0 },
    redox: { step: 0 }
  };
  var anim = null;

  SIM.addT({
    es: {
      f_title: "Qué ocurre sobre la superficie del precipitado", f_st0: "Antes del P.E.", f_st1: "En el P.E.", f_st2: "Después del P.E.",
      f_primX: "{x} adsorbido (exceso en la disolución)", f_primAg: "Ag⁺ adsorbido (primer exceso)", f_indFree: "Indicador aniónico libre en disolución", f_indAds: "Indicador adsorbido (cambia de color)", f_indH: "Indicador protonado HIn (no se adsorbe)", f_susp: "Color de la suspensión", f_orange: "naranja pálido",
      e_sub: "Sistema de detección", e_mohr: "Mohr", e_volhard: "Volhard", e_fajans: "Fajans", e_redox: "Indicador redox",
      e_subD_mohr: "Precipitado coloreado: Ag₂CrO₄ rojo", e_subD_volhard: "Complejo coloreado: FeSCN²⁺ rojo", e_subD_fajans: "Indicador de adsorción", e_subD_redox: "Cambio de potencial",
      e_CX: "Concentración del analito", e_V0: "Volumen de la alícuota", e_CAg: "Concentración de Ag⁺", e_Cind: "[CrO₄²⁻] total en el P.F.", e_plim: "Límite de apreciación (Ag₂CrO₄)",
      e_an: "Anión que se valora", e_pH: "pH", e_NH3: "NH₃ total",
      e_res: "Resultado", e_pagEq: "pAg′ en el P.E.", e_pagF: "pAg′ en el P.F.", e_veq: "v<sub>eq</sub>", e_vf: "v<sub>f</sub>", e_Er: "Error de valoración E<sub>r</sub>",
      e_crOpt: "[CrO₄²⁻] para que precipite justo en el P.E.", e_exc: "por exceso", e_def: "por defecto",
      e_mWarnX: "El método de Mohr no es adecuado para {x}: el Ag₂CrO₄ se adsorbe sobre el AgI y el AgSCN y el viraje se enmascara. Úsalo con Cl⁻ y Br⁻.",
      e_mWarnPH: "Fuera del intervalo 7–10 el método falla: por debajo de pH 7 el CrO₄²⁻ se protona (el Ag₂CrO₄ se solubiliza, el P.F. se retrasa) y por encima de pH 10 precipita AgOH/Ag₂O.",
      e_mBefore: "El Ag₂CrO₄ precipitaría <b>antes</b> del P.E. (pAg′ del P.F. mayor que el del P.E.): hay poco analito precipitado y el error es por defecto. Baja la concentración de cromato.",
      e_mCond: "Condición del método: el indicador debe ser más soluble que el precipitado de la valoración, de modo que precipite después del P.E.",
      e_stepsT: "Cálculo paso a paso",
      e_s1: "pAg′ en el punto de equivalencia", e_s1x: "Solo hay AgX en equilibrio: [Ag′] = [X′] = s",
      e_s2: "Volumen de equivalencia",
      e_s3: "K′ps del precipitado indicador (reacciones laterales)", e_s3x: "Los dos iones del indicador tienen reacción lateral: Ag⁺ (hidrólisis) y CrO₄²⁻ (protonación).",
      e_s4: "pAg′ en el punto final", e_s4x: "El Ag₂CrO₄ es visible cuando ha precipitado el límite de apreciación p, de modo que [CrO₄′] = C − p.",
      e_s5: "Volumen del punto final", e_s5x: "Balances de masas de Ag y de X en el P.F., incluyendo el AgX precipitado y el Ag₂CrO₄ (2p de plata).",
      e_s6: "Error de valoración",
      e_diagOH: "Ag⁺ / AgOH según el pH", e_diagCr: "Especies del cromato según el pH",
      e_zoomT: "Curva ampliada alrededor del punto de equivalencia", e_zoomX: "V valorante (mL)", e_zoomLinePF: "P.F.", e_zoomLinePE: "P.E.",
      e_errT: "¿Qué hace variar el error?", e_xvarC: "[CrO₄²⁻]", e_xvarPH: "pH", e_errY: "E_r (%)", e_xC: "log [CrO₄²⁻] (M)", e_xPH: "pH",
      e_recZone: "7 – 10", e_here: "valor actual", e_opt: "óptimo",
      e_obs: "Observa lo que ocurre en el matraz", e_play: "▶ Reproducir", e_stop: "❚❚ Parar",
      e_mS0: "Inicio", e_mS1: "Antes del P.E.", e_mS2: "Casi P.E.", e_mS3: "Punto final", e_mS4: "Exceso de Ag⁺",
      e_mD0: "Disolución amarilla de cromato; todavía no hay precipitado.",
      e_mD1: "Precipita AgCl blanco: la suspensión queda amarillo pálido (crema) por el CrO₄²⁻ de la disolución.",
      e_mD2: "Casi todo el analito ha precipitado; el Ag₂CrO₄ aún no precipita porque es más soluble.",
      e_mD3: "Con la primera gota en exceso precipita el Ag₂CrO₄ rojo junto al AgCl blanco y toda la suspensión vira a un color anaranjado: punto final.",
      e_mD4: "Exceso de Ag⁺: más Ag₂CrO₄ y color naranja-rojizo más intenso. Se ha sobrepasado el P.F.",
      e_blank: "El error por exceso del indicador puede corregirse valorando un blanco: una suspensión de CaCO₃ sin cloruro que simula el precipitado blanco de AgCl.",
      /* Volhard */
      e_vCAg: "Concentración de Ag⁺ (analito)", e_vCSCN: "Concentración de SCN⁻", e_vCFe: "[Fe³⁺] total en el P.F.", e_vlim: "Límite de apreciación ([FeSCN²⁺])",
      e_vpSCNEq: "pSCN′ en el P.E.", e_vpSCNF: "pSCN′ en el P.F.", e_vKc: "log K′(FeSCN²⁺)",
      e_vWarnPH: "En medio poco ácido el Fe³⁺ se hidroliza (FeOH²⁺, Fe(OH)₂⁺): baja [Fe³⁺] y el viraje se retrasa. Trabaja en medio ácido (HNO₃).",
      e_vS1: "Constante condicional del indicador", e_vS1x: "Reacción indicadora Fe³⁺ + SCN⁻ ⇄ FeSCN²⁺ (log β₁ = 2,3) con la hidrólisis del Fe³⁺.",
      e_vS2: "pSCN′ en el punto final", e_vS2x: "El complejo se aprecia cuando [FeSCN²⁺] alcanza el límite de apreciación. Se supone [Fe′] ≈ C<sub>Fe</sub>.",
      e_vS3: "pSCN′ en el punto de equivalencia y volumen de equivalencia",
      e_vS4: "Volumen del punto final", e_vS4x: "Balances de masas de Ag y de SCN en el P.F. (incluye el SCN⁻ del complejo).",
      e_vS5: "Error de valoración",
      e_vdiag: "Hidrólisis del Fe³⁺ según el pH",
      e_vD0: "Ag⁺ y Fe³⁺ en medio ácido: disolución incolora o muy pálida.",
      e_vD1: "Precipita AgSCN (blanco) con el SCN⁻ añadido.",
      e_vD2: "Primer exceso de SCN⁻: aparece el color rojo débil del FeSCN²⁺. Punto final.",
      e_vD3: "Más SCN⁻: rojo intenso por el aumento de [FeSCN²⁺].",
      e_vSt0: "Inicio", e_vSt1: "Antes del P.E.", e_vSt2: "Punto final", e_vSt3: "Exceso de SCN⁻",
      e_vXC: "log [Fe³⁺] (M)", e_vXPH: "pH", e_vXvC: "[Fe³⁺]",
      e_vBackT: "Retroceso con haluros", e_vBackD: "Se añade Ag⁺ en exceso y el sobrante se valora con SCN⁻. Hay que comprobar si el SCN⁻ ataca al AgX ya formado:",
      e_vBackK: "AgX + SCN⁻ ⇄ AgSCN + X⁻ &nbsp;&nbsp; K = K<sub>ps</sub>(AgX)/K<sub>ps</sub>(AgSCN)",
      e_vBackYes: "AgX es más soluble que AgSCN (K &gt; 1): el SCN⁻ desplaza al X⁻, el color rojo se desvanece y se comete un error por defecto. Hay que filtrar el AgX antes de valorar o recubrirlo (p. ej. con nitrobenceno).",
      e_vBackNo: "AgX es menos soluble que AgSCN (K &lt; 1): no hay desplazamiento apreciable y se puede valorar el exceso de Ag⁺ sin filtrar.",
      e_vBackX: "Haluro", e_vNote: "Este método no sirve para la valoración inversa (SCN⁻ con Ag⁺): el complejo rojo coprecipita con el AgSCN y la desaparición del color no se aprecia.",
      /* Fajans */
      e_fInd: "Indicador de adsorción", e_fFl: "Fluoresceína (pK<sub>a</sub> ≈ 7)", e_fDcf: "Diclorofluoresceína (pK<sub>a</sub> ≈ 4)", e_fEo: "Eosina (pK<sub>a</sub> ≈ 2)",
      e_fProg: "Progreso de la valoración (v/v<sub>eq</sub>)", e_fAnion: "Forma aniónica (la que se adsorbe)",
      e_fNote: "Cualitativo: no se calcula error. Los pK<sub>a</sub> son valores orientativos.",
      e_fWarnLow: "A este pH la mayor parte del indicador está protonada y no se adsorbe: el cambio de color no se observa bien. Sube el pH.",
      e_fWarnEo: "La eosina se adsorbe más fuertemente que el Cl⁻: vira antes del P.E. Úsala con Br⁻, I⁻ o SCN⁻.",
      e_fPre: "Antes del P.E.: el precipitado adsorbe el anión X⁻ en exceso y queda cargado negativamente; el indicador (aniónico) es repelido y permanece en disolución con su color.",
      e_fPeq: "Punto de equivalencia: la superficie está casi neutra.",
      e_fPost: "Tras el P.E.: el precipitado adsorbe Ag⁺ en exceso, queda cargado positivamente y atrae al indicador aniónico, que cambia de color al adsorberse.",
      e_fColl: "El precipitado debe ser coloidal para ofrecer una gran superficie: por eso se usa en AgCl, AgBr y AgI, y a veces se añade dextrina para evitar que coagule.",
      e_fSolC: "Color en disolución", e_fSurfC: "Color en la superficie", e_fYellowG: "amarillo verdoso", e_fPink: "rosa-rojo",
      e_fCharge: "Carga de la superficie", e_fNeg: "negativa (X⁻ adsorbido)", e_fNeu: "≈ neutra", e_fPos: "positiva (Ag⁺ adsorbido)",
      /* redox */
      e_rT: "Determinación de Zn²⁺ con ferrocianuro e indicador redox",
      e_rS0: "1 · Antes del P.F.", e_rS1: "2 · Se supera el P.F.", e_rS2: "3 · Exceso de ferrocianuro", e_rS3: "4 · Valoración por retroceso",
      e_rD0: "El Zn²⁺ aún no se ha valorado del todo: el potencial de la disolución es alto y la difenilamina permanece oxidada (azul).",
      e_rD1: "Se ha valorado todo el Zn²⁺: el exceso de Fe(CN)₆⁴⁻ hace caer el potencial y el indicador pasa a su forma reducida (amarillo-verdosa), pero lo hace lentamente.",
      e_rD2: "Como la reducción del indicador es lenta, se supera el P.F. y se añade un exceso de ferrocianuro (≈ 10 % del volumen consumido): la disolución queda amarillo-verdosa.",
      e_rD3: "Se valora el exceso con patrón de Zn²⁺ hasta que reaparece el azul de la forma oxidada: ese es el punto final.",
      e_rE: "Potencial de la disolución", e_rRed: "In reducido", e_rOx: "In oxidado", e_rEhigh: "alto", e_rElow: "bajo",
      e_rRx: "Reacción de valoración", e_rEo: "E° (Fe(CN)₆³⁻/Fe(CN)₆⁴⁻) = 0,36 V (tablas)",
      e_rCond: "Medio sulfúrico y ≈ 60 °C. Interfieren los cationes que precipitan con el ferrocianuro.",
      e_rStoich: "Relación estequiométrica: 3 mol de Zn²⁺ por cada 2 mol de Fe(CN)₆⁴⁻.",
      e_rLbl: "Fase", e_rSolC: "Color de la disolución", e_rBlue: "azul"
    },
    va: {
      f_title: "Què passa sobre la superfície del precipitat", f_st0: "Abans del P.E.", f_st1: "Al P.E.", f_st2: "Després del P.E.",
      f_primX: "{x} adsorbit (excés a la dissolució)", f_primAg: "Ag⁺ adsorbit (primer excés)", f_indFree: "Indicador aniònic lliure en dissolució", f_indAds: "Indicador adsorbit (canvia de color)", f_indH: "Indicador protonat HIn (no s'adsorbeix)", f_susp: "Color de la suspensió", f_orange: "taronja pàl·lid",
      e_sub: "Sistema de detecció", e_mohr: "Mohr", e_volhard: "Volhard", e_fajans: "Fajans", e_redox: "Indicador redox",
      e_subD_mohr: "Precipitat acolorit: Ag₂CrO₄ roig", e_subD_volhard: "Complex acolorit: FeSCN²⁺ roig", e_subD_fajans: "Indicador d'adsorció", e_subD_redox: "Canvi de potencial",
      e_CX: "Concentració de l'anàlit", e_V0: "Volum de l'alíquota", e_CAg: "Concentració d'Ag⁺", e_Cind: "[CrO₄²⁻] total al P.F.", e_plim: "Límit d'apreciació (Ag₂CrO₄)",
      e_an: "Anió que es valora", e_pH: "pH", e_NH3: "NH₃ total",
      e_res: "Resultat", e_pagEq: "pAg′ al P.E.", e_pagF: "pAg′ al P.F.", e_veq: "v<sub>eq</sub>", e_vf: "v<sub>f</sub>", e_Er: "Error de valoració E<sub>r</sub>",
      e_crOpt: "[CrO₄²⁻] perquè precipite just al P.E.", e_exc: "per excés", e_def: "per defecte",
      e_mWarnX: "El mètode de Mohr no és adequat per a {x}: l'Ag₂CrO₄ s'adsorbeix sobre l'AgI i l'AgSCN i el viratge s'emmascara. Utilitza'l amb Cl⁻ i Br⁻.",
      e_mWarnPH: "Fora de l'interval 7–10 el mètode falla: per davall de pH 7 el CrO₄²⁻ es protona (l'Ag₂CrO₄ se solubilitza, el P.F. s'endarrereix) i per damunt de pH 10 precipita AgOH/Ag₂O.",
      e_mBefore: "L'Ag₂CrO₄ precipitaria <b>abans</b> del P.E. (pAg′ del P.F. major que el del P.E.): hi ha poc anàlit precipitat i l'error és per defecte. Baixa la concentració de cromat.",
      e_mCond: "Condició del mètode: l'indicador ha de ser més soluble que el precipitat de la valoració, de manera que precipite després del P.E.",
      e_stepsT: "Càlcul pas a pas",
      e_s1: "pAg′ al punt d'equivalència", e_s1x: "Només hi ha AgX en equilibri: [Ag′] = [X′] = s",
      e_s2: "Volum d'equivalència",
      e_s3: "K′ps del precipitat indicador (reaccions laterals)", e_s3x: "Els dos ions de l'indicador tenen reacció lateral: Ag⁺ (hidròlisi) i CrO₄²⁻ (protonació).",
      e_s4: "pAg′ al punt final", e_s4x: "L'Ag₂CrO₄ és visible quan ha precipitat el límit d'apreciació p, de manera que [CrO₄′] = C − p.",
      e_s5: "Volum del punt final", e_s5x: "Balanços de masses d'Ag i de X al P.F., incloent l'AgX precipitat i l'Ag₂CrO₄ (2p de plata).",
      e_s6: "Error de valoració",
      e_diagOH: "Ag⁺ / AgOH segons el pH", e_diagCr: "Espècies del cromat segons el pH",
      e_zoomT: "Corba ampliada al voltant del punt d'equivalència", e_zoomX: "V valorant (mL)", e_zoomLinePF: "P.F.", e_zoomLinePE: "P.E.",
      e_errT: "Què fa variar l'error?", e_xvarC: "[CrO₄²⁻]", e_xvarPH: "pH", e_errY: "E_r (%)", e_xC: "log [CrO₄²⁻] (M)", e_xPH: "pH",
      e_recZone: "7 – 10", e_here: "valor actual", e_opt: "òptim",
      e_obs: "Observa què passa al matràs", e_play: "▶ Reproduir", e_stop: "❚❚ Parar",
      e_mS0: "Inici", e_mS1: "Abans del P.E.", e_mS2: "Quasi P.E.", e_mS3: "Punt final", e_mS4: "Excés d'Ag⁺",
      e_mD0: "Dissolució groga de cromat; encara no hi ha precipitat.",
      e_mD1: "Precipita AgCl blanc: la suspensió queda groc pàl·lid (crema) pel CrO₄²⁻ de la dissolució.",
      e_mD2: "Quasi tot l'anàlit ha precipitat; l'Ag₂CrO₄ encara no precipita perquè és més soluble.",
      e_mD3: "Amb la primera gota en excés precipita l'Ag₂CrO₄ roig al costat de l'AgCl blanc i tota la suspensió vira a un color taronja: punt final.",
      e_mD4: "Excés d'Ag⁺: més Ag₂CrO₄ i color taronja-rogenc més intens. S'ha sobrepassat el P.F.",
      e_blank: "L'error per excés de l'indicador es pot corregir valorant un blanc: una suspensió de CaCO₃ sense clorur que simula el precipitat blanc d'AgCl.",
      e_vCAg: "Concentració d'Ag⁺ (anàlit)", e_vCSCN: "Concentració de SCN⁻", e_vCFe: "[Fe³⁺] total al P.F.", e_vlim: "Límit d'apreciació ([FeSCN²⁺])",
      e_vpSCNEq: "pSCN′ al P.E.", e_vpSCNF: "pSCN′ al P.F.", e_vKc: "log K′(FeSCN²⁺)",
      e_vWarnPH: "En medi poc àcid el Fe³⁺ s'hidrolitza (FeOH²⁺, Fe(OH)₂⁺): baixa [Fe³⁺] i el viratge s'endarrereix. Treballa en medi àcid (HNO₃).",
      e_vS1: "Constant condicional de l'indicador", e_vS1x: "Reacció indicadora Fe³⁺ + SCN⁻ ⇄ FeSCN²⁺ (log β₁ = 2,3) amb la hidròlisi del Fe³⁺.",
      e_vS2: "pSCN′ al punt final", e_vS2x: "El complex s'aprecia quan [FeSCN²⁺] arriba al límit d'apreciació. Se suposa [Fe′] ≈ C<sub>Fe</sub>.",
      e_vS3: "pSCN′ al punt d'equivalència i volum d'equivalència",
      e_vS4: "Volum del punt final", e_vS4x: "Balanços de masses d'Ag i de SCN al P.F. (inclou el SCN⁻ del complex).",
      e_vS5: "Error de valoració",
      e_vdiag: "Hidròlisi del Fe³⁺ segons el pH",
      e_vD0: "Ag⁺ i Fe³⁺ en medi àcid: dissolució incolora o molt pàl·lida.",
      e_vD1: "Precipita AgSCN (blanc) amb el SCN⁻ afegit.",
      e_vD2: "Primer excés de SCN⁻: apareix el color roig feble del FeSCN²⁺. Punt final.",
      e_vD3: "Més SCN⁻: roig intens per l'augment de [FeSCN²⁺].",
      e_vSt0: "Inici", e_vSt1: "Abans del P.E.", e_vSt2: "Punt final", e_vSt3: "Excés de SCN⁻",
      e_vXC: "log [Fe³⁺] (M)", e_vXPH: "pH", e_vXvC: "[Fe³⁺]",
      e_vBackT: "Retrocés amb halurs", e_vBackD: "S'afig Ag⁺ en excés i el sobrant es valora amb SCN⁻. Cal comprovar si el SCN⁻ ataca l'AgX ja format:",
      e_vBackK: "AgX + SCN⁻ ⇄ AgSCN + X⁻ &nbsp;&nbsp; K = K<sub>ps</sub>(AgX)/K<sub>ps</sub>(AgSCN)",
      e_vBackYes: "L'AgX és més soluble que l'AgSCN (K &gt; 1): el SCN⁻ desplaça el X⁻, el color roig s'esvaeix i es comet un error per defecte. Cal filtrar l'AgX abans de valorar o recobrir-lo (p. ex. amb nitrobenzè).",
      e_vBackNo: "L'AgX és menys soluble que l'AgSCN (K &lt; 1): no hi ha desplaçament apreciable i es pot valorar l'excés d'Ag⁺ sense filtrar.",
      e_vBackX: "Halur", e_vNote: "Este mètode no serveix per a la valoració inversa (SCN⁻ amb Ag⁺): el complex roig coprecipita amb l'AgSCN i la desaparició del color no s'aprecia.",
      e_fInd: "Indicador d'adsorció", e_fFl: "Fluoresceïna (pK<sub>a</sub> ≈ 7)", e_fDcf: "Diclorofluoresceïna (pK<sub>a</sub> ≈ 4)", e_fEo: "Eosina (pK<sub>a</sub> ≈ 2)",
      e_fProg: "Progrés de la valoració (v/v<sub>eq</sub>)", e_fAnion: "Forma aniònica (la que s'adsorbeix)",
      e_fNote: "Qualitatiu: no es calcula error. Els pK<sub>a</sub> són valors orientatius.",
      e_fWarnLow: "A este pH la major part de l'indicador està protonada i no s'adsorbeix: el canvi de color no s'observa bé. Puja el pH.",
      e_fWarnEo: "L'eosina s'adsorbeix més fortament que el Cl⁻: vira abans del P.E. Utilitza-la amb Br⁻, I⁻ o SCN⁻.",
      e_fPre: "Abans del P.E.: el precipitat adsorbeix l'anió X⁻ en excés i queda carregat negativament; l'indicador (aniònic) és repel·lit i roman en dissolució amb el seu color.",
      e_fPeq: "Punt d'equivalència: la superfície està quasi neutra.",
      e_fPost: "Després del P.E.: el precipitat adsorbeix Ag⁺ en excés, queda carregat positivament i atrau l'indicador aniònic, que canvia de color en adsorbir-se.",
      e_fColl: "El precipitat ha de ser col·loïdal per a oferir una gran superfície: per això s'usa en AgCl, AgBr i AgI, i de vegades s'afig dextrina per a evitar que coagule.",
      e_fSolC: "Color en dissolució", e_fSurfC: "Color a la superfície", e_fYellowG: "groc verdós", e_fPink: "rosa-roig",
      e_fCharge: "Càrrega de la superfície", e_fNeg: "negativa (X⁻ adsorbit)", e_fNeu: "≈ neutra", e_fPos: "positiva (Ag⁺ adsorbit)",
      e_rT: "Determinació de Zn²⁺ amb ferrocianur i indicador redox",
      e_rS0: "1 · Abans del P.F.", e_rS1: "2 · Se supera el P.F.", e_rS2: "3 · Excés de ferrocianur", e_rS3: "4 · Valoració per retrocés",
      e_rD0: "El Zn²⁺ encara no s'ha valorat del tot: el potencial de la dissolució és alt i la difenilamina roman oxidada (blava).",
      e_rD1: "S'ha valorat tot el Zn²⁺: l'excés de Fe(CN)₆⁴⁻ fa caure el potencial i l'indicador passa a la seua forma reduïda (groga-verdosa), però ho fa lentament.",
      e_rD2: "Com que la reducció de l'indicador és lenta, se supera el P.F. i s'afig un excés de ferrocianur (≈ 10 % del volum consumit): la dissolució queda groga-verdosa.",
      e_rD3: "Es valora l'excés amb patró de Zn²⁺ fins que reapareix el blau de la forma oxidada: eixe és el punt final.",
      e_rE: "Potencial de la dissolució", e_rRed: "In reduït", e_rOx: "In oxidat", e_rEhigh: "alt", e_rElow: "baix",
      e_rRx: "Reacció de valoració", e_rEo: "E° (Fe(CN)₆³⁻/Fe(CN)₆⁴⁻) = 0,36 V (taules)",
      e_rCond: "Medi sulfúric i ≈ 60 °C. Interfereixen els cations que precipiten amb el ferrocianur.",
      e_rStoich: "Relació estequiomètrica: 3 mol de Zn²⁺ per cada 2 mol de Fe(CN)₆⁴⁻.",
      e_rLbl: "Fase", e_rSolC: "Color de la dissolució", e_rBlue: "blau"
    },
    en: {
      f_title: "What happens on the precipitate surface", f_st0: "Before the E.P.", f_st1: "At the E.P.", f_st2: "After the E.P.",
      f_primX: "Adsorbed {x} (excess in solution)", f_primAg: "Adsorbed Ag⁺ (first excess)", f_indFree: "Free anionic indicator in solution", f_indAds: "Adsorbed indicator (changes colour)", f_indH: "Protonated indicator HIn (not adsorbed)", f_susp: "Suspension colour", f_orange: "pale orange",
      e_sub: "Detection system", e_mohr: "Mohr", e_volhard: "Volhard", e_fajans: "Fajans", e_redox: "Redox indicator",
      e_subD_mohr: "Coloured precipitate: red Ag₂CrO₄", e_subD_volhard: "Coloured complex: red FeSCN²⁺", e_subD_fajans: "Adsorption indicator", e_subD_redox: "Potential change",
      e_CX: "Analyte concentration", e_V0: "Aliquot volume", e_CAg: "Ag⁺ concentration", e_Cind: "Total [CrO₄²⁻] at the E.P.", e_plim: "Visual limit (Ag₂CrO₄)",
      e_an: "Anion titrated", e_pH: "pH", e_NH3: "Total NH₃",
      e_res: "Result", e_pagEq: "pAg′ at the E.P.", e_pagF: "pAg′ at the end point", e_veq: "v<sub>eq</sub>", e_vf: "v<sub>f</sub>", e_Er: "Titration error E<sub>r</sub>",
      e_crOpt: "[CrO₄²⁻] for precipitation exactly at the E.P.", e_exc: "positive (excess)", e_def: "negative (deficit)",
      e_mWarnX: "The Mohr method is not suitable for {x}: Ag₂CrO₄ is adsorbed on AgI and AgSCN and the colour change is masked. Use it with Cl⁻ and Br⁻.",
      e_mWarnPH: "Outside pH 7–10 the method fails: below pH 7 CrO₄²⁻ is protonated (Ag₂CrO₄ dissolves, the end point is delayed) and above pH 10 AgOH/Ag₂O precipitates.",
      e_mBefore: "Ag₂CrO₄ would precipitate <b>before</b> the E.P. (end-point pAg′ higher than at the E.P.): little analyte has precipitated and the error is negative. Lower the chromate concentration.",
      e_mCond: "Method condition: the indicator must be more soluble than the titration precipitate, so that it precipitates after the E.P.",
      e_stepsT: "Step-by-step calculation",
      e_s1: "pAg′ at the equivalence point", e_s1x: "Only AgX is in equilibrium: [Ag′] = [X′] = s",
      e_s2: "Equivalence volume",
      e_s3: "K′sp of the indicator precipitate (side reactions)", e_s3x: "Both indicator ions have a side reaction: Ag⁺ (hydrolysis) and CrO₄²⁻ (protonation).",
      e_s4: "pAg′ at the end point", e_s4x: "Ag₂CrO₄ is visible once the visual limit p has precipitated, so [CrO₄′] = C − p.",
      e_s5: "End-point volume", e_s5x: "Mass balances of Ag and X at the end point, including the AgX precipitate and the Ag₂CrO₄ (2p of silver).",
      e_s6: "Titration error",
      e_diagOH: "Ag⁺ / AgOH against pH", e_diagCr: "Chromate species against pH",
      e_zoomT: "Zoomed curve around the equivalence point", e_zoomX: "Titrant V (mL)", e_zoomLinePF: "E.P.F.", e_zoomLinePE: "E.P.",
      e_errT: "What changes the error?", e_xvarC: "[CrO₄²⁻]", e_xvarPH: "pH", e_errY: "E_r (%)", e_xC: "log [CrO₄²⁻] (M)", e_xPH: "pH",
      e_recZone: "7 – 10", e_here: "current value", e_opt: "optimum",
      e_obs: "Watch what happens in the flask", e_play: "▶ Play", e_stop: "❚❚ Stop",
      e_mS0: "Start", e_mS1: "Before E.P.", e_mS2: "Almost E.P.", e_mS3: "End point", e_mS4: "Ag⁺ excess",
      e_mD0: "Yellow chromate solution; no precipitate yet.",
      e_mD1: "White AgCl precipitates: the suspension is pale yellow (cream) because of the CrO₄²⁻ in solution.",
      e_mD2: "Almost all the analyte has precipitated; Ag₂CrO₄ does not precipitate yet because it is more soluble.",
      e_mD3: "The first drop in excess precipitates red Ag₂CrO₄ together with the white AgCl and the whole suspension turns orange: end point.",
      e_mD4: "Ag⁺ excess: more Ag₂CrO₄ and a deeper reddish-orange colour. The end point has been passed.",
      e_blank: "The positive indicator error can be corrected by titrating a blank: a chloride-free CaCO₃ suspension that mimics the white AgCl precipitate.",
      e_vCAg: "Ag⁺ concentration (analyte)", e_vCSCN: "SCN⁻ concentration", e_vCFe: "Total [Fe³⁺] at the E.P.", e_vlim: "Visual limit ([FeSCN²⁺])",
      e_vpSCNEq: "pSCN′ at the E.P.", e_vpSCNF: "pSCN′ at the end point", e_vKc: "log K′(FeSCN²⁺)",
      e_vWarnPH: "In weakly acidic medium Fe³⁺ hydrolyses (FeOH²⁺, Fe(OH)₂⁺): [Fe³⁺] drops and the colour change is delayed. Work in acidic medium (HNO₃).",
      e_vS1: "Conditional constant of the indicator", e_vS1x: "Indicator reaction Fe³⁺ + SCN⁻ ⇄ FeSCN²⁺ (log β₁ = 2.3) with Fe³⁺ hydrolysis.",
      e_vS2: "pSCN′ at the end point", e_vS2x: "The complex is seen when [FeSCN²⁺] reaches the visual limit. [Fe′] ≈ C<sub>Fe</sub> is assumed.",
      e_vS3: "pSCN′ at the equivalence point and equivalence volume",
      e_vS4: "End-point volume", e_vS4x: "Mass balances of Ag and SCN at the end point (includes the SCN⁻ in the complex).",
      e_vS5: "Titration error",
      e_vdiag: "Fe³⁺ hydrolysis against pH",
      e_vD0: "Ag⁺ and Fe³⁺ in acidic medium: colourless or very pale solution.",
      e_vD1: "AgSCN (white) precipitates with the SCN⁻ added.",
      e_vD2: "First excess of SCN⁻: the faint red FeSCN²⁺ colour appears. End point.",
      e_vD3: "More SCN⁻: intense red as [FeSCN²⁺] increases.",
      e_vSt0: "Start", e_vSt1: "Before E.P.", e_vSt2: "End point", e_vSt3: "SCN⁻ excess",
      e_vXC: "log [Fe³⁺] (M)", e_vXPH: "pH", e_vXvC: "[Fe³⁺]",
      e_vBackT: "Back titration with halides", e_vBackD: "Excess Ag⁺ is added and the surplus is titrated with SCN⁻. Check whether SCN⁻ attacks the AgX already formed:",
      e_vBackK: "AgX + SCN⁻ ⇄ AgSCN + X⁻ &nbsp;&nbsp; K = K<sub>sp</sub>(AgX)/K<sub>sp</sub>(AgSCN)",
      e_vBackYes: "AgX is more soluble than AgSCN (K &gt; 1): SCN⁻ displaces X⁻, the red colour fades and a negative error results. Filter off the AgX before titrating or coat it (e.g. with nitrobenzene).",
      e_vBackNo: "AgX is less soluble than AgSCN (K &lt; 1): there is no appreciable displacement and the excess Ag⁺ can be titrated without filtering.",
      e_vBackX: "Halide", e_vNote: "This method cannot be used for the reverse titration (SCN⁻ with Ag⁺): the red complex co-precipitates with AgSCN and the disappearance of colour cannot be seen.",
      e_fInd: "Adsorption indicator", e_fFl: "Fluorescein (pK<sub>a</sub> ≈ 7)", e_fDcf: "Dichlorofluorescein (pK<sub>a</sub> ≈ 4)", e_fEo: "Eosin (pK<sub>a</sub> ≈ 2)",
      e_fProg: "Titration progress (v/v<sub>eq</sub>)", e_fAnion: "Anionic form (the one that is adsorbed)",
      e_fNote: "Qualitative: no error is calculated. The pK<sub>a</sub> values are approximate.",
      e_fWarnLow: "At this pH most of the indicator is protonated and is not adsorbed: the colour change is hard to see. Raise the pH.",
      e_fWarnEo: "Eosin is adsorbed more strongly than Cl⁻: it changes colour before the E.P. Use it with Br⁻, I⁻ or SCN⁻.",
      e_fPre: "Before the E.P.: the precipitate adsorbs the excess X⁻ and is negatively charged; the (anionic) indicator is repelled and stays in solution with its own colour.",
      e_fPeq: "Equivalence point: the surface is almost neutral.",
      e_fPost: "After the E.P.: the precipitate adsorbs the excess Ag⁺, becomes positively charged and attracts the anionic indicator, which changes colour when adsorbed.",
      e_fColl: "The precipitate must be colloidal to offer a large surface: that is why it is used with AgCl, AgBr and AgI, and dextrin is sometimes added to prevent coagulation.",
      e_fSolC: "Colour in solution", e_fSurfC: "Colour on the surface", e_fYellowG: "greenish yellow", e_fPink: "pink-red",
      e_fCharge: "Surface charge", e_fNeg: "negative (adsorbed X⁻)", e_fNeu: "≈ neutral", e_fPos: "positive (adsorbed Ag⁺)",
      e_rT: "Determination of Zn²⁺ with ferrocyanide and a redox indicator",
      e_rS0: "1 · Before the end point", e_rS1: "2 · End point passed", e_rS2: "3 · Ferrocyanide excess", e_rS3: "4 · Back titration",
      e_rD0: "Zn²⁺ is not completely titrated yet: the solution potential is high and diphenylamine stays oxidised (blue).",
      e_rD1: "All the Zn²⁺ has been titrated: the excess Fe(CN)₆⁴⁻ lowers the potential and the indicator goes to its reduced (greenish-yellow) form, but slowly.",
      e_rD2: "Since the indicator reduction is slow, the end point is overshot and an excess of ferrocyanide (≈ 10 % of the volume used) is added: the solution turns greenish-yellow.",
      e_rD3: "The excess is titrated with standard Zn²⁺ until the blue of the oxidised form reappears: that is the end point.",
      e_rE: "Solution potential", e_rRed: "In reduced", e_rOx: "In oxidised", e_rEhigh: "high", e_rElow: "low",
      e_rRx: "Titration reaction", e_rEo: "E° (Fe(CN)₆³⁻/Fe(CN)₆⁴⁻) = 0.36 V (tables)",
      e_rCond: "Sulfuric acid medium and ≈ 60 °C. Cations that precipitate with ferrocyanide interfere.",
      e_rStoich: "Stoichiometry: 3 mol Zn²⁺ per 2 mol Fe(CN)₆⁴⁻.",
      e_rLbl: "Stage", e_rSolC: "Solution colour", e_rBlue: "blue"
    }
  });

  var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  function supExp(n) { return "10" + String(Math.round(n)).split("").map(function (c) { return SUP[c] || c; }).join(""); }
  function ctrl(id, k, val, unit, label) { return SIM.numField(id, k, val, unit, label); }
  function si(label, val, key) { return '<div class="statitem' + (key ? " key" : "") + '"><div class="k">' + label + '</div><div class="v">' + val + '</div></div>'; }
  function step(n, title, body) { return '<div class="stp"><span class="nn">' + n + '</span><div><div class="tt">' + title + '</div>' + body + '</div></div>'; }
  function fx(x) { return '<div class="fx">' + x + '</div>'; }
  function erTxt(er) { return SIM.pct(er) + ' <span class="sgn">(' + (er >= 0 ? t("e_exc") : t("e_def")) + ')</span>'; }
  function warn(txt) { return '<div class="markrow warn"><b>!</b><span>' + txt + '</span></div>'; }
  function stageBtns(sub, stages, cur, labelPrefix) {
    return '<div class="seg full stseg" role="group">' + stages.map(function (s, i) {
      return '<button type="button" data-action="stage" data-sub="' + sub + '" data-v="' + i + '" aria-pressed="' + (cur === i) + '">' + t(labelPrefix + i) + '</button>';
    }).join("") + '</div>';
  }

  /* ───────── MOHR ───────── */
  function mohrIn() { var o = S.mohr; return { an: o.an, CX: o.CX, V0: o.V0, CAg: o.CAg, Cind: o.Cind, pH: o.pH, plim: o.plim, CNH3: 0 }; }
  function mohrView() {
    var o = S.mohr, r = E.mohr(mohrIn()), ax = E.ANIONS[o.an], h = "";
    var sys = E.makeSys([{ C: o.CX, K: r.kx.K }], o.CAg, o.V0);
    var xN = ax.f;
    var ctrls = '<section class="panel ctrl"><div class="panel-head"><h2>' + t("c_setup") + '</h2></div><div class="grp">' +
      '<label class="f"><span>' + t("e_an") + '</span><select id="e-m-an" data-k="m.an">' + ["Cl", "Br", "I", "SCN"].map(function (k) { return '<option value="' + k + '"' + (k === o.an ? " selected" : "") + ">" + E.ANIONS[k].plain + "</option>"; }).join("") + '</select></label>' +
      '<div class="row2">' + ctrl("e-m-CX", "m.CX", o.CX, "M", t("e_CX")) + ctrl("e-m-V0", "m.V0", o.V0, "mL", t("e_V0")) + '</div>' + ctrl("e-m-CAg", "m.CAg", o.CAg, "M", t("e_CAg")) + '</div>' +
      '<div class="grp"><div class="grp-t">CrO₄²⁻</div>' + ctrl("e-m-Cind", "m.Cind", o.Cind, "M", t("e_Cind")) + ctrl("e-m-plim", "m.plim", o.plim, "M", t("e_plim")) + '</div>' +
      '<div class="grp"><div class="grp-t">' + t("c_medium") + '</div><label class="f"><span>' + t("e_pH") + '</span><span class="row-r"><input type="range" data-k="m.pH" id="e-m-pHr" min="0" max="14" step="0.1" value="' + o.pH + '"><input type="number" class="nb" data-k="m.pH" id="e-m-pH" min="0" max="14" step="0.1" value="' + o.pH + '"></span></label>' +
      '</div></section>';

    var w = "";
    if (o.an === "I" || o.an === "SCN") w += warn(t("e_mWarnX", { x: xN }));
    if (o.pH < 7 || o.pH > 10) w += warn(t("e_mWarnPH"));
    if (r.precipBefore) w += warn(t("e_mBefore"));

    var res = '<section class="panel main"><div class="panel-head"><h2>' + t("e_res") + '</h2></div>' + w + '<div class="statrow big">' +
      si(t("e_pagEq"), F(r.pAgEq, 2)) + si(t("e_pagF"), F(r.pAgF, 2)) + si(t("e_veq"), F(r.veq, 2) + " mL") + si(t("e_vf"), F(r.vf, 3) + " mL") + si(t("e_Er"), erTxt(r.Er), true) + si(t("e_crOpt"), SIM.sci(r.CrOpt, 2) + " M") + '</div>' +
      '<p class="desc pad">' + t("e_mCond") + '</p><div class="zoomwrap"><h3 class="sub">' + t("e_zoomT") + '</h3><div class="chartbox" id="e-chart1" role="img" aria-label="' + t("e_zoomT") + '"></div><div class="legend" id="e-leg1"></div></div></section>';

    var rig = '<aside class="rig"><div class="apparatus" id="e-flask"></div><div class="readout"><div class="obs"><div class="grp-t">' + t("e_obs") + '</div>' + stageBtns("mohr", [0, 1, 2, 3, 4], o.stage, "e_mS") +
      '<p class="obsd" id="e-obsd">' + t("e_mD" + o.stage) + '</p><button class="btn sm" type="button" data-action="anim" data-sub="mohr" id="e-anim">' + t("e_play") + '</button></div></div></aside>';

    // pasos
    var ag = r.kx.ag, steps = '<div class="steps">';
    steps += step(1, t("e_s1"), fx("pAg′<sub>eq</sub> = ½ pK′<sub>ps</sub>(AgX) = ½·" + F(r.kx.pK, 2) + " = <b>" + F(r.pAgEq, 2) + "</b>") + '<p class="hint">' + t("e_s1x") + '</p>');
    steps += step(2, t("e_s2"), fx("v<sub>eq</sub> = C<sub>X</sub>V<sub>0</sub>/C<sub>Ag</sub> = " + SIM.auto(o.CX, 3) + "·" + F(o.V0, 1) + "/" + SIM.auto(o.CAg, 3) + " = <b>" + F(r.veq, 2) + " mL</b>"));
    steps += step(3, t("e_s3"), '<p class="hint">' + t("e_s3x") + '</p>' +
      fx("&alpha;<sub>Ag</sub> = " + SIM.auto(r.aAg, 3) + " &nbsp;; &nbsp; &alpha;<sub>CrO<sub>4</sub></sub> = 1 + 10<sup>6,5 &minus; pH</sup> + 10<sup>5,5 &minus; 2pH</sup> = " + SIM.auto(r.aCr, 3)) +
      fx("K′<sub>ps</sub>(Ag<sub>2</sub>CrO<sub>4</sub>) = K<sub>ps</sub>&middot;&alpha;<sub>Ag</sub><sup>2</sup>&middot;&alpha;<sub>CrO<sub>4</sub></sub> = 10<sup>&minus;11,95</sup>&middot;" + SIM.auto(r.aAg * r.aAg, 3) + "&middot;" + SIM.auto(r.aCr, 3) + " = <b>10<sup>" + F(Math.log(r.Kcr) / Math.LN10, 2) + "</sup></b>") +
      '<p class="linkline">' + SIM.condLink() + '</p>');
    steps += step(4, t("e_s4"), '<p class="hint">' + t("e_s4x") + '</p>' +
      fx("[CrO<sub>4</sub>′] = C &minus; p = " + SIM.auto(o.Cind, 3) + " &minus; " + SIM.sci(o.plim, 1) + " &asymp; " + SIM.auto(r.CrF, 4) + " M") +
      fx("[Ag′]<sub>f</sub> = &radic;(K′<sub>ps</sub>/[CrO<sub>4</sub>′]) = " + SIM.auto(r.agF, 3) + " M &nbsp;&rarr;&nbsp; pAg′<sub>f</sub> = <b>" + F(r.pAgF, 2) + "</b>"));
    steps += step(5, t("e_s5"), '<p class="hint">' + t("e_s5x") + '</p>' +
      fx("C<sub>Ag</sub>v/(v+V<sub>0</sub>) = [Ag′]<sub>f</sub> + C<sub>X</sub>V<sub>0</sub>/(v+V<sub>0</sub>) &minus; [X′]<sub>f</sub> + 2p") +
      fx("[X′]<sub>f</sub> = K′<sub>ps</sub>(AgX)/[Ag′]<sub>f</sub> = " + SIM.auto(r.xF, 3) + " M &nbsp;&rarr;&nbsp; v<sub>f</sub> = <b>" + F(r.vf, 3) + " mL</b>"));
    steps += step(6, t("e_s6"), fx("E<sub>r</sub> = (v<sub>f</sub> &minus; v<sub>eq</sub>)/v<sub>eq</sub> &times; 100 = (" + F(r.vf, 3) + " &minus; " + F(r.veq, 3) + ")/" + F(r.veq, 3) + " &times; 100 = <b>" + SIM.pct(r.Er) + "</b> (" + (r.Er >= 0 ? t("e_exc") : t("e_def")) + ")") + '<p class="hint">' + t("e_blank") + '</p>');
    steps += '</div>';

    var err = '<section class="panel"><div class="panel-head"><h2>' + t("e_errT") + '</h2><div class="seg mini" role="group"><button type="button" data-action="xvar" data-sub="mohr" data-v="C" aria-pressed="' + (o.xvar === "C") + '">' + t("e_xvarC") + '</button><button type="button" data-action="xvar" data-sub="mohr" data-v="pH" aria-pressed="' + (o.xvar === "pH") + '">' + t("e_xvarPH") + '</button></div></div><div class="chartbox" id="e-chart2" role="img" aria-label="' + t("e_errT") + '"></div></section>';
    return { c: ctrls, r: res + rig + '<div class="below"><section class="panel"><div class="panel-head"><h2>' + t("e_stepsT") + '</h2></div>' + steps + '</section>' + err + '</div>' };
  }
  function zoomChart(el, sys, veq, vf, pfLine, tName, legEl, which) {
    var sz = SIM.chartSize(el, 0.5), er = Math.abs(vf - veq) / veq, w = Math.max(0.0015, 4 * er, 0.002);
    var lo = veq * (1 - w), hi = veq * (1 + w), N = 300, i, ptsT = [], ptsA = [];
    for (i = 0; i <= N; i++) { var v = lo + (hi - lo) * i / N, st = E.solve(sys, v); ptsT.push([v, st.pT]); ptsA.push([v, E.pA(st, 0)]); }
    var ys = ptsT.concat(ptsA).map(function (p) { return p[1]; }).filter(isFinite), y0 = Math.floor(Math.min.apply(null, ys.concat([pfLine])) - 0.3), y1 = Math.ceil(Math.max.apply(null, ys.concat([pfLine])) + 0.3);
    var ch = SIM.lineChart({
      w: sz.w, h: sz.h, x: [lo, hi], y: [y0, y1], xlabel: t("e_zoomX"), ylabel: "p" + tName, xt: 2, yt: 1,
      series: [{ pts: which === "A" ? ptsA : ptsT, color: "var(--series-b)", width: 2.6 }],
      hlines: [{ y: pfLine, color: "var(--accent)" }],
      vlines: [{ x: veq, color: "var(--ink-secondary)", label: t("e_zoomLinePE") }, { x: vf, color: "var(--accent)", label: t("e_zoomLinePF"), row: 1 }],
      dots: [{ x: veq, y: which === "A" ? E.pA(E.solve(sys, veq), 0) : E.solve(sys, veq).pT, color: "var(--ink-secondary)", r: 4 }, { x: vf, y: pfLine, color: "var(--accent)", r: 5 }]
    });
    el.innerHTML = ch.svg;
    if (legEl) legEl.innerHTML = '<span class="lg"><i style="border-color:var(--series-b)"></i>p' + tName + '</span><span class="lg"><i class="dash" style="border-color:var(--accent)"></i>p' + tName + ' (' + t("e_zoomLinePF") + ')</span>';
  }
  function mohrDraw() {
    var o = S.mohr, r = E.mohr(mohrIn()), sys = E.makeSys([{ C: o.CX, K: r.kx.K }], o.CAg, o.V0);
    zoomChart(SIM.$("e-chart1"), sys, r.veq, r.vf, r.pAgF, "Ag′", SIM.$("e-leg1"), "T");
    // error vs variable
    var el = SIM.$("e-chart2"), sz = SIM.chartSize(el, 0.46), pts = [], i, N = 160, x0, x1, ev, base = mohrIn(), cfg;
    if (o.xvar === "C") { x0 = -4; x1 = 0; } else { x0 = 2; x1 = 12; }
    for (i = 0; i <= N; i++) {
      var xv = x0 + (x1 - x0) * i / N, q = {}; for (var k in base) q[k] = base[k];
      if (o.xvar === "C") q.Cind = Math.pow(10, xv); else q.pH = xv;
      if (q.Cind <= q.plim * 1.0001) { continue; }
      var rr = E.mohr(q); pts.push([xv, rr.Er]);
    }
    var ys = pts.map(function (p) { return p[1]; }), ymin = Math.min(0, Math.min.apply(null, ys)), ymax = Math.max(0, Math.max.apply(null, ys));
    ymax = Math.min(ymax, 8); ymin = Math.max(ymin, -8); var pad = (ymax - ymin) * 0.12 || 0.1; ymin -= pad; ymax += pad;
    var cur = o.xvar === "C" ? Math.log(o.Cind) / Math.LN10 : o.pH, vl = [{ x: cur, color: "var(--accent)", label: t("e_here") }], zones = [];
    if (o.xvar === "C") { var lo = Math.log(r.CrOpt) / Math.LN10; vl.push({ x: lo, color: "var(--accent-2)", label: t("e_opt"), row: 1 }); }
    else zones.push({ x0: 7, x1: 10, color: "var(--good)", op: 0.1, label: t("e_recZone") });
    var ch = SIM.lineChart({
      w: sz.w, h: sz.h, x: [x0, x1], y: [ymin, ymax], xlabel: o.xvar === "C" ? t("e_xC") : t("e_xPH"), ylabel: t("e_errY"), xt: 0, yt: 1,
      xfmt: o.xvar === "C" ? function (v) { return supExp(v); } : null, xticks: o.xvar === "C" ? [-4, -3, -2, -1, 0] : null,
      series: [{ pts: pts, color: "var(--accent)" }], vlines: vl, zones: zones, hlines: [{ y: 0, color: "var(--ink-muted)", dash: "2 3" }]
    });
    el.innerHTML = ch.svg;
    mohrFlask();
  }
  function mohrFlask() {
    var o = S.mohr, st = o.stage, el = SIM.$("e-flask"); if (!el) return;
    /* Aspecto real: disolución amarilla → suspensión crema (AgCl + CrO4²⁻) → suspensión anaranjada/salmón (Ag2CrO4 sobre AgCl) */
    var LQ = [["#F4D12E", 0.85], ["#F1E08A", 0.93], ["#F0E39C", 0.94], ["#EDB083", 0.93], ["#E58E60", 0.94]][st];
    var amt = [0, 0.45, 0.8, 0.9, 0.9][st];
    var sc = [PPT[o.an], PPT[o.an], PPT[o.an], "#EFC8A6", "#E3A37C"][st];
    el.innerHTML = SIM.flask({
      liquid: LQ[0], liqOp: LQ[1], solids: [{ color: sc, amt: amt }],
      bur: [0, 0.35, 0.68, 0.7, 0.78][st], burColor: "#BFD9E3", dropping: st > 0 && st < 4 && anim !== null, aria: t("e_obs")
    });
    var d = SIM.$("e-obsd"); if (d) d.textContent = t("e_mD" + st);
  }

  /* ───────── VOLHARD ───────── */
  function volIn() { var o = S.volhard; return { CAg: o.CAg, V0: o.V0, CSCN: o.CSCN, CFe: o.CFe, pH: o.pH, lim: o.lim }; }
  function volhardView() {
    var o = S.volhard, r = E.volhard(volIn()), h;
    var ctrls = '<section class="panel ctrl"><div class="panel-head"><h2>' + t("c_setup") + '</h2></div><div class="grp">' +
      '<div class="row2">' + ctrl("e-v-CAg", "v.CAg", o.CAg, "M", t("e_vCAg")) + ctrl("e-v-V0", "v.V0", o.V0, "mL", t("e_V0")) + '</div>' + ctrl("e-v-CSCN", "v.CSCN", o.CSCN, "M", t("e_vCSCN")) + '</div>' +
      '<div class="grp"><div class="grp-t">Fe³⁺</div>' + ctrl("e-v-CFe", "v.CFe", o.CFe, "M", t("e_vCFe")) + ctrl("e-v-lim", "v.lim", o.lim, "M", t("e_vlim")) + '</div>' +
      '<div class="grp"><div class="grp-t">' + t("c_medium") + '</div><label class="f"><span>' + t("e_pH") + '</span><span class="row-r"><input type="range" data-k="v.pH" id="e-v-pHr" min="0" max="14" step="0.1" value="' + o.pH + '"><input type="number" class="nb" data-k="v.pH" id="e-v-pH" min="0" max="14" step="0.1" value="' + o.pH + '"></span></label></div></section>';
    var w = ""; if (o.pH > 2) w += warn(t("e_vWarnPH"));
    var res = '<section class="panel main"><div class="panel-head"><h2>' + t("e_res") + '</h2></div>' + w + '<div class="statrow big">' +
      si(t("e_vpSCNEq"), F(r.pSCNEq, 2)) + si(t("e_vpSCNF"), F(r.pSCNF, 2)) + si(t("e_veq"), F(r.veq, 2) + " mL") + si(t("e_vf"), F(r.vf, 3) + " mL") + si(t("e_Er"), erTxt(r.Er), true) + si(t("e_vKc"), F(r.logKc, 2)) + '</div>' +
      '<div class="zoomwrap"><h3 class="sub">' + t("e_zoomT") + '</h3><div class="chartbox" id="e-chart1" role="img" aria-label="' + t("e_zoomT") + '"></div><div class="legend" id="e-leg1"></div></div></section>';
    var rig = '<aside class="rig"><div class="apparatus" id="e-flask"></div><div class="readout"><div class="obs"><div class="grp-t">' + t("e_obs") + '</div>' + stageBtns("volhard", [0, 1, 2, 3], o.stage, "e_vSt") +
      '<p class="obsd" id="e-obsd">' + t("e_vD" + o.stage) + '</p><button class="btn sm" type="button" data-action="anim" data-sub="volhard" id="e-anim">' + t("e_play") + '</button></div></div></aside>';
    var steps = '<div class="steps">';
    steps += step(1, t("e_vS1"), '<p class="hint">' + t("e_vS1x") + '</p>' + fx("&alpha;<sub>Fe(OH)</sub> = 1 + 10<sup>pH &minus; 2,3</sup> + 10<sup>2pH &minus; 5,7</sup> = " + SIM.auto(r.aFe, 3)) + fx("K′<sub>FeSCN</sub> = 10<sup>2,3</sup>/&alpha;<sub>Fe(OH)</sub> = " + SIM.auto(r.Kc, 3) + " &nbsp;(log K′ = " + F(r.logKc, 2) + ")") +
      SIM.linDiag({ labels: ["Fe<sup>3+</sup>", "FeOH<sup>2+</sup>", "Fe(OH)<sub>2</sub><sup>+</sup>"], bounds: [2.3, 3.4], min: 0, max: 8, marker: o.pH, mlabel: "pH " + F(o.pH, 1), axis: t("e_vdiag") }));
    steps += step(2, t("e_vS2"), '<p class="hint">' + t("e_vS2x") + '</p>' + fx("[SCN′]<sub>f</sub> = [FeSCN<sup>2+</sup>]/(K′<sub>FeSCN</sub>[Fe′]) = " + SIM.sci(o.lim, 1) + "/(" + SIM.auto(r.Kc, 3) + "&middot;" + SIM.auto(o.CFe, 3) + ") = " + SIM.auto(r.xF, 3) + " M &nbsp;&rarr;&nbsp; pSCN′<sub>f</sub> = <b>" + F(r.pSCNF, 2) + "</b>"));
    steps += step(3, t("e_vS3"), fx("K′<sub>ps</sub>(AgSCN) = " + SIM.auto(r.Kps, 3) + " &nbsp;&rarr;&nbsp; pSCN′<sub>eq</sub> = ½ pK′<sub>ps</sub> = <b>" + F(r.pSCNEq, 2) + "</b>") + fx("v<sub>eq</sub> = C<sub>Ag</sub>V<sub>0</sub>/C<sub>SCN</sub> = <b>" + F(r.veq, 2) + " mL</b>"));
    steps += step(4, t("e_vS4"), '<p class="hint">' + t("e_vS4x") + '</p>' + fx("C<sub>SCN</sub>v/(v+V<sub>0</sub>) = [SCN′]<sub>f</sub> + C<sub>Ag</sub>V<sub>0</sub>/(v+V<sub>0</sub>) &minus; [Ag′]<sub>f</sub> + [FeSCN<sup>2+</sup>]") + fx("[Ag′]<sub>f</sub> = K′<sub>ps</sub>/[SCN′]<sub>f</sub> = " + SIM.auto(r.aF, 3) + " M &nbsp;&rarr;&nbsp; v<sub>f</sub> = <b>" + F(r.vf, 3) + " mL</b>"));
    steps += step(5, t("e_vS5"), fx("E<sub>r</sub> = (v<sub>f</sub> &minus; v<sub>eq</sub>)/v<sub>eq</sub> &times; 100 = <b>" + SIM.pct(r.Er) + "</b> (" + (r.Er >= 0 ? t("e_exc") : t("e_def")) + ")"));
    steps += '</div>';
    var kdis = E.displacement(o.back), bk = '<section class="panel"><div class="panel-head"><h2>' + t("e_vBackT") + '</h2></div><p class="desc pad">' + t("e_vBackD") + '</p>' +
      '<label class="f inl"><span>' + t("e_vBackX") + '</span><select id="e-v-back" data-k="v.back">' + ["Cl", "Br", "I"].map(function (k) { return '<option value="' + k + '"' + (k === o.back ? " selected" : "") + ">" + E.ANIONS[k].plain + "</option>"; }).join("") + '</select></label>' +
      fx(t("e_vBackK")) + fx("K = 10<sup>" + F(E.ANIONS.SCN.pKs, 2) + " &minus; " + F(E.ANIONS[o.back].pKs, 2) + "</sup> = <b>" + SIM.auto(kdis, 2) + "</b>") +
      '<div class="markrow ' + (kdis > 1 ? "warn" : "ok") + '"><b>' + (kdis > 1 ? "!" : "✓") + '</b><span>' + (kdis > 1 ? t("e_vBackYes") : t("e_vBackNo")) + '</span></div><p class="hint pad">' + t("e_vNote") + '</p></section>';
    var err = '<section class="panel"><div class="panel-head"><h2>' + t("e_errT") + '</h2><div class="seg mini" role="group"><button type="button" data-action="xvar" data-sub="volhard" data-v="C" aria-pressed="' + (o.xvar === "C") + '">' + t("e_vXvC") + '</button><button type="button" data-action="xvar" data-sub="volhard" data-v="pH" aria-pressed="' + (o.xvar === "pH") + '">' + t("e_xvarPH") + '</button></div></div><div class="chartbox" id="e-chart2" role="img" aria-label="' + t("e_errT") + '"></div></section>';
    return { c: ctrls, r: res + rig + '<div class="below"><section class="panel"><div class="panel-head"><h2>' + t("e_stepsT") + '</h2></div>' + steps + '</section>' + err + bk + '</div>' };
  }
  function volDraw() {
    var o = S.volhard, r = E.volhard(volIn()), sys = E.makeSys([{ C: o.CAg, K: r.Kps }], o.CSCN, o.V0);
    zoomChart(SIM.$("e-chart1"), sys, r.veq, r.vf, r.pSCNF, "SCN′", SIM.$("e-leg1"), "T");
    var el = SIM.$("e-chart2"), sz = SIM.chartSize(el, 0.46), pts = [], i, N = 160, x0, x1, base = volIn();
    if (o.xvar === "C") { x0 = -4; x1 = 0; } else { x0 = 0; x1 = 6; }
    for (i = 0; i <= N; i++) {
      var xv = x0 + (x1 - x0) * i / N, q = {}; for (var k in base) q[k] = base[k];
      if (o.xvar === "C") q.CFe = Math.pow(10, xv); else q.pH = xv;
      if (q.CFe <= q.lim * 1.0001) continue;
      pts.push([xv, E.volhard(q).Er]);
    }
    var ys = pts.map(function (p) { return p[1]; }), ymin = Math.min(0, Math.min.apply(null, ys)), ymax = Math.max(0, Math.max.apply(null, ys));
    ymax = Math.min(ymax, 8); ymin = Math.max(ymin, -8); var pad = (ymax - ymin) * 0.12 || 0.1; ymin -= pad; ymax += pad;
    var cur = o.xvar === "C" ? Math.log(o.CFe) / Math.LN10 : o.pH;
    var ch = SIM.lineChart({
      w: sz.w, h: sz.h, x: [x0, x1], y: [ymin, ymax], xlabel: o.xvar === "C" ? t("e_vXC") : t("e_vXPH"), ylabel: t("e_errY"), xt: 0, yt: 1,
      xfmt: o.xvar === "C" ? function (v) { return supExp(v); } : null, xticks: o.xvar === "C" ? [-4, -3, -2, -1, 0] : null,
      series: [{ pts: pts, color: "var(--accent)" }], vlines: [{ x: cur, color: "var(--accent)", label: t("e_here") }], hlines: [{ y: 0, color: "var(--ink-muted)", dash: "2 3" }]
    });
    el.innerHTML = ch.svg;
    volFlask();
  }
  function volFlask() {
    var o = S.volhard, st = o.stage, el = SIM.$("e-flask"); if (!el) return;
    var tint = [0, 0.04, 0.3, 0.85][st];
    el.innerHTML = SIM.flask({
      liquid: SIM.mix("#F5EDC4", "#C3262C", tint), liqOp: 0.55 + tint * 0.4, solids: [{ color: PPT.SCN, amt: [0, 0.7, 1, 1][st] }],
      bur: [0, 0.4, 0.55, 0.65][st], burColor: "#BFD9E3", dropping: st > 0 && st < 3 && anim !== null, aria: t("e_obs")
    });
    var d = SIM.$("e-obsd"); if (d) d.textContent = t("e_vD" + st);
  }

  /* ───────── FAJANS ───────── */
  var FCOL = { fl: { free: "#D5E04A", ads: "#E8628F" }, dcf: { free: "#D5E04A", ads: "#E8628F" }, eo: { free: "#F2A65A", ads: "#C2306F" } };
  function fajansView() {
    var o = S.fajans;
    var ctrls = '<section class="panel ctrl"><div class="panel-head"><h2>' + t("c_setup") + '</h2></div><div class="grp">' +
      '<label class="f"><span>' + t("e_an") + '</span><select data-k="f.an">' + ["Cl", "Br", "I", "SCN"].map(function (k) { return '<option value="' + k + '"' + (k === o.an ? " selected" : "") + ">" + E.ANIONS[k].plain + "</option>"; }).join("") + '</select></label>' +
      '<label class="f"><span>' + t("e_fInd") + '</span><select data-k="f.ind"><option value="fl"' + (o.ind === "fl" ? " selected" : "") + '>' + t("e_fFl") + '</option><option value="dcf"' + (o.ind === "dcf" ? " selected" : "") + '>' + t("e_fDcf") + '</option><option value="eo"' + (o.ind === "eo" ? " selected" : "") + '>' + t("e_fEo") + '</option></select></label>' +
      '<label class="f"><span>' + t("e_pH") + '</span><span class="row-r"><input type="range" data-k="f.pH" id="e-f-pHr" min="0" max="14" step="0.1" value="' + o.pH + '"><input type="number" class="nb" data-k="f.pH" id="e-f-pH" min="0" max="14" step="0.1" value="' + o.pH + '"></span></label>' +
      '<p class="hint">' + t("e_fNote") + '</p></div></section>';
    var main = '<section class="panel main"><div class="panel-head"><h2>' + t("f_title") + '</h2></div><div id="e-fwarn"></div>' +
      stageBtns("fajans", [0, 1, 2], o.stage, "f_st") +
      '<div class="micro" id="e-micro"></div><div class="fleg" id="e-fleg"></div><p class="desc pad" id="e-fdesc"></p>' +
      '<div class="statrow" id="e-fstats"></div><p class="hint pad">' + t("e_fColl") + '</p></section>';
    var rig = '<aside class="rig"><div class="apparatus" id="e-flask"></div><div class="readout"><div class="obs"><button class="btn sm" type="button" data-action="anim" data-sub="fajans" id="e-anim">' + t("e_play") + '</button></div></div></aside>';
    return '<div class="bench">' + ctrls + main + rig + '</div>';
  }
  function dot(cx, cy, r, fill, sym, op) {
    return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : "") + ' stroke="var(--surface)" stroke-width="1.2"/>' +
      (sym ? '<text x="' + cx.toFixed(1) + '" y="' + (cy + r * 0.38).toFixed(1) + '" text-anchor="middle" class="ionsym" style="font-size:' + Math.round(r * 1.5) + 'px">' + sym + '</text>' : "");
  }
  function fajansDraw() {
    var o = S.fajans, st = o.stage, frac = E.fajansFraction(o.ind, o.pH), C = FCOL[o.ind], IND = E.FAJANS[o.ind], w = "", i, a, x, y;
    if (frac < 0.5) w += warn(t("e_fWarnLow"));
    if (o.ind === "eo" && o.an === "Cl") w += warn(t("e_fWarnEo"));
    SIM.$("e-fwarn").innerHTML = w;
    SIM.$("e-fdesc").textContent = t(["e_fPre", "e_fPeq", "e_fPost"][st]);
    var cx = 220, cy = 150, R = 50, W = 440, H = 300, post = st === 2, pre = st === 0;
    var pptCol = post ? SIM.mix(PPT[o.an], C.ads, 0.55) : PPT[o.an];
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="microsvg" role="img" aria-label="' + t("e_fCharge") + '"><rect width="' + W + '" height="' + H + '" fill="' + C.free + '" opacity="' + (post ? 0.07 : 0.2) + '"/><rect width="' + W + '" height="' + H + '" fill="var(--surface-2)" opacity=".55"/>';
    // partícula coloidal
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + pptCol + '" stroke="var(--border-strong)" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" class="ptxt">Ag' + E.ANIONS[o.an].plain.replace("⁻", "") + '</text>';
    // capa primaria adsorbida
    var nPrim = 22;
    if (st !== 1) for (i = 0; i < nPrim; i++) {
      a = i / nPrim * 6.2832; x = cx + (R + 9) * Math.cos(a); y = cy + (R + 9) * Math.sin(a);
      s += pre ? dot(x, y, 6.5, "#2E9E6B", "−") : dot(x, y, 6.5, "#6F7F96", "+");
    }
    if (st === 1) for (i = 0; i < 8; i++) { a = i / 8 * 6.2832 + 0.3; x = cx + (R + 9) * Math.cos(a); y = cy + (R + 9) * Math.sin(a); s += dot(x, y, 5, i % 2 ? "#6F7F96" : "#2E9E6B", i % 2 ? "+" : "−", 0.55); }
    // indicador: nTot moléculas; las aniónicas según el pH
    var nTot = 14, nAn = Math.round(nTot * frac), k, adsorbed = 0;
    for (k = 0; k < nTot; k++) {
      var an = k < nAn;
      if (an && post) { // adsorbido en la 2.ª capa
        a = (k + 0.5) / nAn * 6.2832 + 0.15; x = cx + (R + 31) * Math.cos(a); y = cy + (R + 31) * Math.sin(a);
        s += dot(x, y, 8.5, C.ads, "−"); adsorbed++;
      } else { // libre en disolución
        a = (k * 2.399) + 0.7; var rr = 112 + (k % 4) * 14; x = cx + rr * 1.35 * Math.cos(a); y = cy + rr * 0.95 * Math.sin(a);
        x = SIM.clamp(x, 18, W - 18); y = SIM.clamp(y, 18, H - 18);
        if (an) {
          if (pre) { // flechas de repulsión desde la partícula
            var x0 = cx + (R + 24) * Math.cos(Math.atan2(y - cy, x - cx)), y0 = cy + (R + 24) * Math.sin(Math.atan2(y - cy, x - cx));
            s += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + ((x0 * 0.45 + x * 0.55)).toFixed(1) + '" y2="' + ((y0 * 0.45 + y * 0.55)).toFixed(1) + '" stroke="var(--ink-muted)" stroke-width="1.2" stroke-dasharray="3 3" opacity=".6"/>';
          }
          s += dot(x, y, 8.5, C.free, "−");
        } else s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.5" fill="var(--surface)" stroke="var(--ink-muted)" stroke-width="1.6" stroke-dasharray="2.5 2"/>';
      }
    }
    s += '</svg>';
    SIM.$("e-micro").innerHTML = s;
    // leyenda
    var X = E.ANIONS[o.an].plain;
    var L = [];
    if (pre) L.push(["#2E9E6B", "−", t("f_primX", { x: X })]); else if (post) L.push(["#6F7F96", "+", t("f_primAg")]); else L.push(["#2E9E6B", "−", t("f_primX", { x: X }) + " / Ag⁺"]);
    if (post) L.push([C.ads, "−", t("f_indAds")]); else L.push([C.free, "−", t("f_indFree")]);
    L.push(["", "", t("f_indH")]);
    SIM.$("e-fleg").innerHTML = L.map(function (l) { return '<span class="lgi"><i class="' + (l[0] ? "" : "hollow") + '" style="' + (l[0] ? "background:" + l[0] : "") + '">' + l[1] + '</i>' + l[2] + '</span>'; }).join("");
    // lecturas
    var chg = pre ? t("e_fNeg") : (st === 1 ? t("e_fNeu") : t("e_fPos"));
    var solC = o.ind === "eo" ? t("f_orange") : t("e_fYellowG");
    SIM.$("e-fstats").innerHTML = si(t("e_fCharge"), chg) + si(t("f_susp"), '<span class="swatch" style="background:' + (post ? C.ads : C.free) + '"></span> ' + (post ? t("e_fPink") : solC), true) + si(t("e_fAnion"), F(frac * 100, 0) + " % (pK<sub>a</sub> " + IND.pKa + ")");
    // matraz: antes → suspensión crema-verdosa; después → suspensión rosada
    SIM.$("e-flask").innerHTML = SIM.flask({
      liquid: post ? "#F1BFD0" : C.free, liqOp: post ? 0.85 : 0.5, fl: post ? null : C.free,
      solids: [{ color: post ? SIM.mix(PPT[o.an], C.ads, 0.5) : PPT[o.an], amt: 0.85 }],
      bur: [0.35, 0.6, 0.66][st], burColor: "#BFD9E3", dropping: false, aria: t("f_title")
    });
    Array.prototype.forEach.call(document.querySelectorAll(".stseg button"), function (b, i2) { b.setAttribute("aria-pressed", String(i2 === st)); });
  }

  /* ───────── REDOX ───────── */
  var REDOXC = [{ liq: "#2B5BC4", op: 0.5, ppt: 0.5, E: 0.88 }, { liq: "#B7C74A", op: 0.5, ppt: 1, E: 0.15 }, { liq: "#B7C74A", op: 0.5, ppt: 1, E: 0.1 }, { liq: "#2B5BC4", op: 0.5, ppt: 1, E: 0.88 }];
  function redoxView() {
    var o = S.redox, s = o.step;
    return '<div class="bench narrow"><section class="panel main wide"><div class="panel-head"><h2>' + t("e_rT") + '</h2></div>' +
      '<div class="seg full stseg" role="group">' + [0, 1, 2, 3].map(function (i) { return '<button type="button" data-action="stage" data-sub="redox" data-v="' + i + '" aria-pressed="' + (s === i) + '">' + t("e_rS" + i) + '</button>'; }).join("") + '</div>' +
      '<p class="desc pad" id="e-rdesc"></p><div class="rx2"><div id="e-rE"></div><div>' +
      '<div class="formula"><span class="tag">' + t("e_rRx") + '</span><div class="line">3 Zn<sup>2+</sup> + 2 K<sup>+</sup> + 2 Fe(CN)<sub>6</sub><sup>4&minus;</sup> &rarr; K<sub>2</sub>Zn<sub>3</sub>[Fe(CN)<sub>6</sub>]<sub>2</sub>&darr;</div></div>' +
      '<p class="hint">' + t("e_rStoich") + '</p><p class="hint">' + t("e_rEo") + '</p><p class="hint">' + t("e_rCond") + '</p></div></div></section>' +
      '<aside class="rig"><div class="apparatus" id="e-flask"></div></aside></div>';
  }
  function redoxDraw() {
    var o = S.redox, s = o.step, c = REDOXC[s], low = c.E < 0.4;
    SIM.$("e-rdesc").textContent = t("e_rD" + s);
    SIM.$("e-rE").innerHTML = '<div class="subh">' + t("e_rE") + '</div>' + SIM.linDiag({ labels: [t("e_rRed"), t("e_rOx")], bounds: [0.5], blabels: ["E°′(In)"], min: 0, max: 1, marker: c.E, mlabel: (c.E > 0.5 ? t("e_rEhigh") : t("e_rElow")), axis: "E" }) +
      '<div class="statrow">' + si(t("e_rSolC"), '<span class="swatch" style="background:' + c.liq + '"></span> ' + (low ? t("e_fYellowG") : t("e_rBlue")), true) + '</div>';
    SIM.$("e-flask").innerHTML = SIM.flask({ liquid: c.liq, liqOp: c.op, solids: [{ color: "#EDEBDD", amt: c.ppt }], bur: [0.3, 0.5, 0.6, 0.8][s], burColor: "#BFD9E3", dropping: false, aria: t("e_rT") });
  }

  /* ───────── Estructura de pestaña ───────── */
  var SUBS = ["mohr", "volhard", "fajans", "redox"];
  function subBar() {
    return '<div class="subbar" role="tablist" aria-label="' + t("e_sub") + '">' + SUBS.map(function (k) {
      return '<button type="button" role="tab" class="subbtn" data-action="sub" data-v="' + k + '" aria-selected="' + (S.sub === k) + '"><b>' + t("e_" + k) + '</b><span>' + t("e_subD_" + k) + '</span></button>';
    }).join("") + '</div>';
  }
  function viewOf() { return S.sub === "mohr" ? mohrView() : volhardView(); }
  function build() {
    stopAnim();
    if (S.sub === "mohr" || S.sub === "volhard") { var v = viewOf(); return subBar() + '<div class="bench">' + v.c + '<div class="outwrap" id="e-out">' + v.r + '</div></div>'; }
    return subBar() + (S.sub === "fajans" ? fajansView() : redoxView());
  }
  function mount() {
    if (S.sub === "mohr") mohrDraw(); else if (S.sub === "volhard") volDraw(); else if (S.sub === "fajans") {
      fajansDraw();
    } else redoxDraw();
  }
  function stopAnim() {
    var was = !!anim; if (anim) { clearInterval(anim); anim = null; }
    var b = SIM.$ && SIM.$("e-anim"); if (b) b.textContent = t("e_play");
    if (was && b && SIM.$("e-flask")) { if (S.sub === "mohr") mohrFlask(); else if (S.sub === "volhard") volFlask(); }
  }
  function redrawSub() { if (S.sub === "mohr") mohrDraw(); else if (S.sub === "volhard") volDraw(); else if (S.sub === "fajans") fajansDraw(); else redoxDraw(); }
  function rebuild() { stopAnim(); SIM.showTab("end", true); }

  function setKey(k, v) {
    var p = k.split("."), tgt = p[0] === "m" ? S.mohr : p[0] === "v" ? S.volhard : S.fajans;
    tgt[p[1]] = v;
  }
  SIM.register({
    id: "end", build: build, mount: mount, resize: function () { redrawSub(); },
    action: function (a, el) {
      var sub = el.getAttribute("data-sub"), v = el.getAttribute("data-v");
      if (a === "sub") { S.sub = v; rebuild(); return; }
      if (a === "xvar") { S[sub].xvar = v; rebuild(); return; }
      if (a === "stage") {
        stopAnim();
        if (sub === "mohr") S.mohr.stage = +v; else if (sub === "volhard") S.volhard.stage = +v; else if (sub === "fajans") S.fajans.stage = +v; else S.redox.step = +v;
        rebuild(); return;
      }
      if (a === "anim") {
        if (anim) { stopAnim(); return; }
        var max = sub === "mohr" ? 4 : sub === "volhard" ? 3 : 2, cur = sub === "mohr" ? S.mohr.stage : sub === "volhard" ? S.volhard.stage : S.fajans.stage;
        if (cur >= max) cur = -1;
        var tick = function () {
          cur++;
          if (sub === "mohr") { S.mohr.stage = cur; mohrFlask(); } else if (sub === "volhard") { S.volhard.stage = cur; volFlask(); } else { S.fajans.stage = cur; fajansDraw(); }
          Array.prototype.forEach.call(document.querySelectorAll(".stseg button"), function (b, i) { b.setAttribute("aria-pressed", String(i === cur)); });
          if (cur >= max) stopAnim();
        };
        SIM.$("e-anim").textContent = t("e_stop");
        anim = setInterval(tick, 1800); tick();
      }
    },
    input: function (el) {
      var k = el.getAttribute("data-k"), v;
      if (el.tagName === "SELECT") { setKey(k, el.value); if (SIM.cur.id === "end") { stopAnim(); SIM.showTab("end", true); } return; }
      v = SIM.num(el); if (isNaN(v)) return;
      if (/pH$/.test(k)) {
        v = SIM.clamp(v, 0, 14); setKey(k, v);
        var id = k.split(".")[0]; var pre = id === "m" ? "e-m-" : id === "v" ? "e-v-" : "e-f-";
        var r1 = SIM.$(pre + "pHr"), n1 = SIM.$(pre + "pH"); if (r1 && r1 !== el) r1.value = v; if (n1 && n1 !== el) n1.value = v;
      } else if (k === "m.CNH3") setKey(k, Math.max(0, v));
      else { if (v <= 0) return; setKey(k, v); }
      // redibuja resultados sin perder el foco: reconstruye solo si no es un campo de texto activo
      softRefresh();
    }
  });
  var refreshT = null;
  function softRefresh() {
    clearTimeout(refreshT);
    refreshT = setTimeout(function () {
      stopAnim();
      if (S.sub === "fajans") { fajansDraw(); return; }
      var out = SIM.$("e-out"); if (!out) return;
      out.innerHTML = viewOf().r; redrawSub();
    }, 120);
  }
})();
/* Pestaña 4 · Aplicaciones de las volumetrías de precipitación */
(function () {
  "use strict";
  var SIM = window.SIM, t = SIM.t;
  var S = SIM.S.apps = { cat: "all", open: {} };

  SIM.addT({
    es: {
      a_intro: "¿Por qué hay tan pocas aplicaciones?",
      a_introP: "Para que una precipitación sirva como reacción de valoración tiene que ser cuantitativa, rápida y estequiométrica, y el punto final tiene que poder detectarse con claridad. Muchos precipitados se forman lentamente, coprecipitan o adsorben iones de la disolución, y no existen indicadores adecuados para casi ninguno. Por eso la práctica se reduce a las <b>argentimetrías</b> (Ag⁺ con haluros y pseudohaluros) y a unas pocas determinaciones más, casi siempre indirectas.",
      a_filter: "Filtrar por tipo", a_all: "Todas",
      a_cat_std: "Disoluciones patrón", a_cat_hal: "Haluros y pseudohaluros", a_cat_ag: "Plata y metales", a_cat_ind: "Determinaciones indirectas", a_cat_org: "Muestras reales",
      a_how: "Cómo se hace", a_watch: "Ojo con", a_try: "Probar en el simulador", a_method: "Método",
      a_show: "Ver detalles", a_hide: "Ocultar detalles",
      a_n: "{n} aplicaciones", a_footnote: "Las condiciones indicadas son las habituales en los textos de referencia; en el laboratorio se siguen siempre los procedimientos normalizados de cada matriz.",
      a_goSel: "¿No sabes qué método elegir? Usa «Selección de método»", a_goSelBtn: "Ir a Selección de método",
      a_reaction: "Reacción"
    },
    va: {
      a_intro: "Per què hi ha tan poques aplicacions?",
      a_introP: "Perquè una precipitació servisca com a reacció de valoració ha de ser quantitativa, ràpida i estequiomètrica, i el punt final s'ha de poder detectar amb claredat. Molts precipitats es formen lentament, coprecipiten o adsorbeixen ions de la dissolució, i no hi ha indicadors adequats per a quasi cap. Per això la pràctica es redueix a les <b>argentimetries</b> (Ag⁺ amb halurs i pseudohalurs) i a unes poques determinacions més, quasi sempre indirectes.",
      a_filter: "Filtrar per tipus", a_all: "Totes",
      a_cat_std: "Dissolucions patró", a_cat_hal: "Halurs i pseudohalurs", a_cat_ag: "Plata i metalls", a_cat_ind: "Determinacions indirectes", a_cat_org: "Mostres reals",
      a_how: "Com es fa", a_watch: "Compte amb", a_try: "Provar al simulador", a_method: "Mètode",
      a_show: "Veure detalls", a_hide: "Amagar detalls",
      a_n: "{n} aplicacions", a_footnote: "Les condicions indicades són les habituals als textos de referència; al laboratori se segueixen sempre els procediments normalitzats de cada matriu.",
      a_goSel: "No saps quin mètode triar? Usa «Selecció de mètode»", a_goSelBtn: "Anar a Selecció de mètode",
      a_reaction: "Reacció"
    },
    en: {
      a_intro: "Why are there so few applications?",
      a_introP: "For a precipitation to work as a titration reaction it must be quantitative, fast and stoichiometric, and the end point must be easy to detect. Many precipitates form slowly, co-precipitate or adsorb ions from the solution, and almost none has a suitable indicator. In practice the field is limited to <b>argentometric titrations</b> (Ag⁺ with halides and pseudohalides) and a few more determinations, nearly always indirect.",
      a_filter: "Filter by type", a_all: "All",
      a_cat_std: "Standard solutions", a_cat_hal: "Halides and pseudohalides", a_cat_ag: "Silver and metals", a_cat_ind: "Indirect determinations", a_cat_org: "Real samples",
      a_how: "How it is done", a_watch: "Watch out", a_try: "Try it in the simulator", a_method: "Method",
      a_show: "Show details", a_hide: "Hide details",
      a_n: "{n} applications", a_footnote: "The conditions given are those usual in reference texts; in the laboratory, always follow the standard procedure for each matrix.",
      a_goSel: "Not sure which method to choose? Use “Method selection”", a_goSelBtn: "Go to Method selection",
      a_reaction: "Reaction"
    }
  });

  /* try: {tab, set} acción para precargar el simulador */
  var CARDS = [
    { id: "agno3", cat: "std", meth: ["Mohr", "Fajans"], rx: "Ag<sup>+</sup> + Cl<sup>&minus;</sup> &rarr; AgCl&darr;",
      es: { t: "Estandarización del AgNO₃", w: "El AgNO₃ se estandariza frente a NaCl", h: "El AgNO₃ puede ser patrón primario si se seca antes (110 °C y luego 220–250 °C); si no, se estandariza frente a NaCl seco (150 °C) o a plata metálica disuelta en HNO₃. Se valora el NaCl por Mohr o con un indicador de adsorción.", g: "Es fotosensible: se guarda en frasco opaco y la disolución no debe recibir luz directa. La valoración se hace con la misma técnica y condiciones que se usarán en la muestra." },
      va: { t: "Estandardització de l'AgNO₃", w: "L'AgNO₃ s'estandarditza davant de NaCl", h: "L'AgNO₃ pot ser patró primari si s'asseca abans (110 °C i després 220–250 °C); si no, s'estandarditza davant de NaCl sec (150 °C) o de plata metàl·lica dissolta en HNO₃. Es valora el NaCl per Mohr o amb un indicador d'adsorció.", g: "És fotosensible: es guarda en flascó opac i la dissolució no ha de rebre llum directa. La valoració es fa amb la mateixa tècnica i condicions que s'usaran a la mostra." },
      en: { t: "Standardisation of AgNO₃", w: "AgNO₃ is standardised against NaCl", h: "AgNO₃ can be a primary standard if dried first (110 °C and then 220–250 °C); otherwise it is standardised against dried NaCl (150 °C) or against silver metal dissolved in HNO₃. NaCl is titrated by Mohr or with an adsorption indicator.", g: "It is light-sensitive: keep it in an opaque bottle and avoid direct light. Standardise with the same technique and conditions that will be used on the sample." },
      go: { tab: "end", sub: "mohr", an: "Cl" } },
    { id: "kscn", cat: "std", meth: ["Volhard"], rx: "Ag<sup>+</sup> + SCN<sup>&minus;</sup> &rarr; AgSCN&darr;",
      es: { t: "Estandarización del KSCN", w: "KSCN, patrón secundario", h: "El KSCN es higroscópico y no es patrón primario. Se valora con AgNO₃ patrón por el método de Volhard directo, con Fe³⁺ como indicador y en medio HNO₃.", g: "La disolución de Ag⁺ debe ser ácida (HNO₃) para evitar la hidrólisis del Fe³⁺. Hay que agitar con vigor cerca del punto final: el AgSCN adsorbe Ag⁺ y el color aparece antes de tiempo." },
      va: { t: "Estandardització del KSCN", w: "KSCN, patró secundari", h: "El KSCN és higroscòpic i no és patró primari. Es valora amb AgNO₃ patró pel mètode de Volhard directe, amb Fe³⁺ com a indicador i en medi HNO₃.", g: "La dissolució d'Ag⁺ ha de ser àcida (HNO₃) per evitar la hidròlisi del Fe³⁺. Cal agitar amb vigor prop del punt final: l'AgSCN adsorbeix Ag⁺ i el color apareix abans d'hora." },
      en: { t: "Standardisation of KSCN", w: "KSCN, a secondary standard", h: "KSCN is hygroscopic and not a primary standard. It is titrated with standard AgNO₃ by the direct Volhard method, with Fe³⁺ as indicator in HNO₃ medium.", g: "The Ag⁺ solution must be acidic (HNO₃) to prevent Fe³⁺ hydrolysis. Shake vigorously near the end point: AgSCN adsorbs Ag⁺ and the colour appears too early." },
      go: { tab: "end", sub: "volhard" } },
    { id: "cl", cat: "hal", meth: ["Mohr", "Fajans", "Volhard"], rx: "Ag<sup>+</sup> + Cl<sup>&minus;</sup> &rarr; AgCl&darr;",
      es: { t: "Cloruro en aguas, alimentos y suero", w: "Cl⁻ (salinidad del agua, sal en alimentos, cloruros en suero)", h: "Mohr en medio neutro (pH 7–10) con CrO₄²⁻ ≈ 5·10⁻³ M; Fajans con diclorofluoresceína si el medio es ligeramente ácido; Volhard por retroceso si la muestra es ácida o contiene componentes que reaccionan con el cromato.", g: "En Volhard el SCN⁻ desplaza al Cl⁻ del AgCl (el AgCl es más soluble que el AgSCN): hay que filtrar el AgCl o recubrirlo con nitrobenceno. En Mohr se corrige con un blanco de CaCO₃." },
      va: { t: "Clorur en aigües, aliments i sèrum", w: "Cl⁻ (salinitat de l'aigua, sal en aliments, clorurs en sèrum)", h: "Mohr en medi neutre (pH 7–10) amb CrO₄²⁻ ≈ 5·10⁻³ M; Fajans amb diclorofluoresceïna si el medi és lleugerament àcid; Volhard per retrocés si la mostra és àcida o conté components que reaccionen amb el cromat.", g: "En Volhard el SCN⁻ desplaça el Cl⁻ de l'AgCl (l'AgCl és més soluble que l'AgSCN): cal filtrar l'AgCl o recobrir-lo amb nitrobenzè. En Mohr es corregeix amb un blanc de CaCO₃." },
      en: { t: "Chloride in waters, foods and serum", w: "Cl⁻ (water salinity, salt in foods, serum chloride)", h: "Mohr in neutral medium (pH 7–10) with CrO₄²⁻ ≈ 5·10⁻³ M; Fajans with dichlorofluorescein if the medium is slightly acidic; back-titration Volhard if the sample is acidic or contains components that react with chromate.", g: "In Volhard, SCN⁻ displaces Cl⁻ from AgCl (AgCl is more soluble than AgSCN): filter the AgCl off or coat it with nitrobenzene. In Mohr, correct with a CaCO₃ blank." },
      go: { tab: "end", sub: "mohr", an: "Cl" } },
    { id: "sea", cat: "org", meth: ["Mohr"], rx: "Ag<sup>+</sup> + Cl<sup>&minus;</sup> &rarr; AgCl&darr;",
      es: { t: "Cloruro en agua de mar (salinidad)", w: "Cl⁻ total (los haluros se expresan como cloruro)", h: "Método de Mohr–Knudsen: se valora una alícuota de agua de mar con AgNO₃ patrón (normalmente estandarizado con agua de mar normal), con K₂CrO₄ como indicador. Es la base clásica para estimar la salinidad.", g: "En el agua de mar hay Br⁻ e I⁻ en cantidad pequeña: también precipitan y se expresan como Cl⁻ (cloruro total)." },
      va: { t: "Clorur en aigua de mar (salinitat)", w: "Cl⁻ total (els halurs s'expressen com a clorur)", h: "Mètode de Mohr–Knudsen: es valora una alíquota d'aigua de mar amb AgNO₃ patró (normalment estandarditzat amb aigua de mar normal), amb K₂CrO₄ com a indicador. És la base clàssica per a estimar la salinitat.", g: "A l'aigua de mar hi ha Br⁻ i I⁻ en quantitat petita: també precipiten i s'expressen com a Cl⁻ (clorur total)." },
      en: { t: "Chloride in seawater (salinity)", w: "Total Cl⁻ (halides expressed as chloride)", h: "Mohr–Knudsen method: an aliquot of seawater is titrated with standard AgNO₃ (usually standardised against standard seawater) using K₂CrO₄ as indicator. It is the classical basis for estimating salinity.", g: "Seawater has small amounts of Br⁻ and I⁻: they also precipitate and are reported as total Cl⁻." },
      go: { tab: "end", sub: "mohr", an: "Cl" } },
    { id: "br", cat: "hal", meth: ["Fajans", "Volhard", "Mohr"], rx: "Ag<sup>+</sup> + Br<sup>&minus;</sup> &rarr; AgBr&darr;",
      es: { t: "Bromuro (sales y fármacos)", w: "Br⁻ en KBr, NaBr y formulaciones", h: "Fajans con eosina (pH > 2) y, si se prefiere un punto final por color de disolución, Volhard por retroceso. Mohr también es posible porque el AgBr es menos soluble que el Ag₂CrO₄.", g: "En Volhard el AgBr no es atacado por el SCN⁻ (K < 1): no hace falta filtrar. La eosina se adsorbe incluso antes del P.E. con Cl⁻, pero con Br⁻ funciona bien." },
      va: { t: "Bromur (sals i fàrmacs)", w: "Br⁻ en KBr, NaBr i formulacions", h: "Fajans amb eosina (pH > 2) i, si es prefereix un punt final per color de dissolució, Volhard per retrocés. Mohr també és possible perquè l'AgBr és menys soluble que l'Ag₂CrO₄.", g: "En Volhard l'AgBr no és atacat pel SCN⁻ (K < 1): no cal filtrar. L'eosina s'adsorbeix fins i tot abans del P.E. amb Cl⁻, però amb Br⁻ funciona bé." },
      en: { t: "Bromide (salts and drugs)", w: "Br⁻ in KBr, NaBr and formulations", h: "Fajans with eosin (pH > 2) or, if a solution colour end point is preferred, back-titration Volhard. Mohr is also possible because AgBr is less soluble than Ag₂CrO₄.", g: "In Volhard, AgBr is not attacked by SCN⁻ (K < 1): no need to filter. Eosin adsorbs even before the E.P. with Cl⁻, but works well with Br⁻." },
      go: { tab: "end", sub: "fajans", an: "Br", ind: "eo" } },
    { id: "i", cat: "hal", meth: ["Fajans", "Volhard"], rx: "Ag<sup>+</sup> + I<sup>&minus;</sup> &rarr; AgI&darr;",
      es: { t: "Yoduro (fármacos, sal yodada)", w: "I⁻ en KI, NaI y sal yodada previamente reducida", h: "Fajans con eosina o, mejor, Volhard por retroceso. El AgI tiene un salto muy grande: pAg′ en el P.E. ≈ 8.", g: "En Volhard hay que añadir el Fe³⁺ <b>después</b> de la plata en exceso: el Fe³⁺ oxida el I⁻ a I₂. Mohr no sirve: el AgI adsorbe cromato y el viraje se enmascara." },
      va: { t: "Iodur (fàrmacs, sal iodada)", w: "I⁻ en KI, NaI i sal iodada prèviament reduïda", h: "Fajans amb eosina o, millor, Volhard per retrocés. L'AgI té un salt molt gran: pAg′ al P.E. ≈ 8.", g: "En Volhard cal afegir el Fe³⁺ <b>després</b> de la plata en excés: el Fe³⁺ oxida l'I⁻ a I₂. Mohr no serveix: l'AgI adsorbeix cromat i el viratge s'emmascara." },
      en: { t: "Iodide (drugs, iodised salt)", w: "I⁻ in KI, NaI and iodised salt after reduction", h: "Fajans with eosin or, better, back-titration Volhard. AgI has a very large jump: pAg′ at the E.P. ≈ 8.", g: "In Volhard, add Fe³⁺ <b>after</b> the excess silver: Fe³⁺ oxidises I⁻ to I₂. Mohr is not suitable: AgI adsorbs chromate and the colour change is masked." },
      go: { tab: "curve", an: "I" } },
    { id: "scn", cat: "hal", meth: ["Volhard", "Fajans"], rx: "Ag<sup>+</sup> + SCN<sup>&minus;</sup> &rarr; AgSCN&darr;",
      es: { t: "Tiocianato", w: "SCN⁻ en disoluciones y en el control de KSCN", h: "Por retroceso (Volhard): exceso conocido de Ag⁺ y valoración del sobrante con SCN⁻ patrón. También es posible por Fajans con fluoresceína.", g: "No se puede valorar SCN⁻ directamente con Ag⁺ y Fe³⁺ como indicador: el complejo coprecipita con el AgSCN y el color desaparece de forma gradual." },
      va: { t: "Tiocianat", w: "SCN⁻ en dissolucions i en el control de KSCN", h: "Per retrocés (Volhard): excés conegut d'Ag⁺ i valoració del sobrant amb SCN⁻ patró. També és possible per Fajans amb fluoresceïna.", g: "No es pot valorar SCN⁻ directament amb Ag⁺ i Fe³⁺ com a indicador: el complex coprecipita amb l'AgSCN i el color desapareix de manera gradual." },
      en: { t: "Thiocyanate", w: "SCN⁻ in solutions and in KSCN quality control", h: "By back titration (Volhard): a known excess of Ag⁺ and titration of the surplus with standard SCN⁻. Fajans with fluorescein is also possible.", g: "SCN⁻ cannot be titrated directly with Ag⁺ and Fe³⁺ as indicator: the complex co-precipitates with AgSCN and the colour fades gradually." },
      go: { tab: "end", sub: "volhard" } },
    { id: "ag", cat: "ag", meth: ["Volhard"], rx: "Ag<sup>+</sup> + SCN<sup>&minus;</sup> &rarr; AgSCN&darr;",
      es: { t: "Plata en aleaciones", w: "Ag en monedas, joyería y soldaduras", h: "Se disuelve la muestra en HNO₃ y se hierve para eliminar los óxidos de nitrógeno, que reaccionarían con el SCN⁻. Después se valora directamente con KSCN patrón y Fe³⁺ como indicador.", g: "El Hg(I) y otros iones que precipitan con SCN⁻ interfieren; el Cu²⁺ da color azul que dificulta el viraje, por lo que se trabaja con volúmenes de alícuota pequeños." },
      va: { t: "Plata en aliatges", w: "Ag en monedes, joieria i soldadures", h: "Es dissol la mostra en HNO₃ i es bull per eliminar els òxids de nitrogen, que reaccionarien amb el SCN⁻. Després es valora directament amb KSCN patró i Fe³⁺ com a indicador.", g: "El Hg(I) i altres ions que precipiten amb SCN⁻ interfereixen; el Cu²⁺ dóna color blau que dificulta el viratge, per això es treballa amb volums d'alíquota xicotets." },
      en: { t: "Silver in alloys", w: "Ag in coins, jewellery and solders", h: "The sample is dissolved in HNO₃ and boiled to remove nitrogen oxides, which would react with SCN⁻. It is then titrated directly with standard KSCN using Fe³⁺ as indicator.", g: "Hg(I) and other ions that precipitate with SCN⁻ interfere; Cu²⁺ gives a blue colour that hampers the colour change, so small aliquots are used." },
      go: { tab: "end", sub: "volhard" } },
    { id: "cn", cat: "ag", meth: ["Liebig"], rx: "2 CN<sup>&minus;</sup> + Ag<sup>+</sup> &rarr; Ag(CN)<sub>2</sub><sup>&minus;</sup>",
      es: { t: "Cianuro (método de Liebig)", w: "CN⁻ en baños galvánicos, aguas residuales y extractos de minería", h: "Se valora con Ag⁺ y primero se forma el complejo soluble Ag(CN)₂⁻. Cuando se ha consumido todo el CN⁻, el siguiente exceso de Ag⁺ precipita Ag[Ag(CN)₂]: el punto final es la aparición de turbidez permanente.", g: "Ocurre en medio básico (pH > 10) para que el cianuro no se pierda como HCN, que es muy tóxico. La variante de Denigés añade NH₃ y I⁻: el punto final es la turbidez de AgI." },
      va: { t: "Cianur (mètode de Liebig)", w: "CN⁻ en banys galvànics, aigües residuals i extractes de mineria", h: "Es valora amb Ag⁺ i primer es forma el complex soluble Ag(CN)₂⁻. Quan s'ha consumit tot el CN⁻, el següent excés d'Ag⁺ precipita Ag[Ag(CN)₂]: el punt final és l'aparició de terbolesa permanent.", g: "Ocorre en medi bàsic (pH > 10) perquè el cianur no es perga com a HCN, que és molt tòxic. La variant de Denigés afig NH₃ i I⁻: el punt final és la terbolesa d'AgI." },
      en: { t: "Cyanide (Liebig method)", w: "CN⁻ in plating baths, wastewater and mining extracts", h: "Titrate with Ag⁺: the soluble Ag(CN)₂⁻ complex forms first. When all CN⁻ is consumed, the next excess of Ag⁺ precipitates Ag[Ag(CN)₂]: the end point is the appearance of permanent turbidity.", g: "Work in basic medium (pH > 10) so cyanide is not lost as highly toxic HCN. The Denigés variant adds NH₃ and I⁻: the end point is AgI turbidity." },
      go: { tab: "curve", an: "CN" } },
    { id: "zn", cat: "ag", meth: ["Redox"], rx: "3 Zn<sup>2+</sup> + 2 K<sup>+</sup> + 2 Fe(CN)<sub>6</sub><sup>4&minus;</sup> &rarr; K<sub>2</sub>Zn<sub>3</sub>[Fe(CN)<sub>6</sub>]<sub>2</sub>&darr;",
      es: { t: "Zinc con ferrocianuro", w: "Zn²⁺ en aleaciones (latón), minerales y productos farmacéuticos", h: "Se valora Zn²⁺ con K₄Fe(CN)₆ en medio sulfúrico y ≈ 60 °C, con difenilamina como indicador redox: el punto final se detecta por el cambio de potencial al aparecer ferrocianuro en exceso.", g: "La reducción del indicador es lenta, por lo que se suele sobrepasar el punto final y valorar el exceso por retroceso con Zn²⁺ patrón. Interfieren Cd²⁺, Cu²⁺ y otros iones que precipitan con ferrocianuro." },
      va: { t: "Zinc amb ferrocianur", w: "Zn²⁺ en aliatges (llautó), minerals i productes farmacèutics", h: "Es valora Zn²⁺ amb K₄Fe(CN)₆ en medi sulfúric i ≈ 60 °C, amb difenilamina com a indicador redox: el punt final es detecta pel canvi de potencial en aparèixer ferrocianur en excés.", g: "La reducció de l'indicador és lenta, per això se sol sobrepassar el punt final i valorar l'excés per retrocés amb Zn²⁺ patró. Interfereixen Cd²⁺, Cu²⁺ i altres ions que precipiten amb ferrocianur." },
      en: { t: "Zinc with ferrocyanide", w: "Zn²⁺ in alloys (brass), ores and pharmaceuticals", h: "Zn²⁺ is titrated with K₄Fe(CN)₆ in sulfuric medium at ≈ 60 °C with diphenylamine as redox indicator: the end point is detected by the potential change when excess ferrocyanide appears.", g: "Indicator reduction is slow, so the end point is usually overshot and the excess back-titrated with standard Zn²⁺. Cd²⁺, Cu²⁺ and other ions that precipitate with ferrocyanide interfere." },
      go: { tab: "end", sub: "redox" } },
    { id: "as", cat: "ind", meth: ["Volhard"], rx: "AsO<sub>4</sub><sup>3&minus;</sup> + 3 Ag<sup>+</sup> &rarr; Ag<sub>3</sub>AsO<sub>4</sub>&darr;",
      es: { t: "Arsénico y fosfato por precipitación de la sal de plata", w: "As(V) como arseniato (análogamente fosfato)", h: "El analito se precipita como Ag₃AsO₄ con un exceso de Ag⁺. El precipitado se filtra, se lava y se disuelve en HNO₃; la plata liberada se valora por Volhard. Cada mol de arseniato equivale a 3 mol de Ag⁺.", g: "Es un método indirecto: los errores de filtrado, lavado y coprecipitación se suman al de la valoración. Hay que controlar el pH para precipitar cuantitativamente." },
      va: { t: "Arsènic i fosfat per precipitació de la sal de plata", w: "As(V) com a arseniat (anàlogament fosfat)", h: "L'anàlit es precipita com a Ag₃AsO₄ amb un excés d'Ag⁺. El precipitat es filtra, es renta i es dissol en HNO₃; la plata alliberada es valora per Volhard. Cada mol d'arseniat equival a 3 mol d'Ag⁺.", g: "És un mètode indirecte: els errors de filtrat, rentat i coprecipitació se sumen al de la valoració. Cal controlar el pH per precipitar quantitativament." },
      en: { t: "Arsenic and phosphate via the silver salt", w: "As(V) as arsenate (likewise phosphate)", h: "The analyte is precipitated as Ag₃AsO₄ with an excess of Ag⁺. The precipitate is filtered, washed and dissolved in HNO₃; the released silver is titrated by Volhard. Each mole of arsenate corresponds to 3 mol of Ag⁺.", g: "It is an indirect method: filtering, washing and co-precipitation errors add to the titration error. Control the pH for quantitative precipitation." },
      go: null },
    { id: "org", cat: "ind", meth: ["Volhard", "Mohr"], rx: "R&ndash;X &rarr; X<sup>&minus;</sup>;&nbsp; X<sup>&minus;</sup> + Ag<sup>+</sup> &rarr; AgX&darr;",
      es: { t: "Halógenos en compuestos orgánicos (DDT, plaguicidas)", w: "Cl, Br o I covalentes en fármacos y plaguicidas", h: "Primero se mineraliza la muestra (fusión con sodio, combustión en matraz de Schöniger o reducción) para pasar el halógeno a haluro. Después se determina el haluro por Volhard o por Mohr.", g: "La mineralización debe ser completa y no perder halógeno por volatilización; la muestra mineralizada hay que neutralizar o acidificar según el método elegido." },
      va: { t: "Halògens en compostos orgànics (DDT, plaguicides)", w: "Cl, Br o I covalents en fàrmacs i plaguicides", h: "Primer es mineralitza la mostra (fusió amb sodi, combustió en matràs de Schöniger o reducció) per passar l'halogen a halur. Després es determina l'halur per Volhard o per Mohr.", g: "La mineralització ha de ser completa i no perdre halogen per volatilització; la mostra mineralitzada cal neutralitzar-la o acidificar-la segons el mètode triat." },
      en: { t: "Halogens in organic compounds (DDT, pesticides)", w: "Covalent Cl, Br or I in drugs and pesticides", h: "The sample is first mineralised (sodium fusion, Schöniger flask combustion or reduction) to convert the halogen into halide. The halide is then determined by Volhard or Mohr.", g: "Mineralisation must be complete without loss of halogen by volatilisation; neutralise or acidify the mineralised sample according to the chosen method." },
      go: { tab: "end", sub: "volhard" } }
  ];
  var CATS = ["std", "hal", "ag", "ind", "org"];
  var MCOL = { Mohr: "mohr", Volhard: "volhard", Fajans: "fajans", Liebig: "liebig", Redox: "redox" };

  function cardHtml(c, i) {
    var L = c[SIM.LANG] || c.es, open = !!S.open[c.id];
    return '<article class="appc" data-cat="' + c.cat + '">' +
      '<div class="appc-top"><span class="chip c-' + c.cat + '">' + t("a_cat_" + c.cat) + '</span>' +
      '<span class="mchips">' + c.meth.map(function (m) { return '<span class="mchip ' + MCOL[m] + '">' + m + '</span>'; }).join("") + '</span></div>' +
      '<h3>' + L.t + '</h3><p class="appc-w">' + L.w + '</p>' +
      '<div class="appc-rx formula"><span class="tag">' + t("a_reaction") + '</span><div class="line">' + c.rx + '</div></div>' +
      '<button type="button" class="linkbtn" data-action="toggle" data-id="' + c.id + '" aria-expanded="' + open + '">' + (open ? t("a_hide") : t("a_show")) + '</button>' +
      (open ? '<div class="appc-body"><div><b>' + t("a_how") + '</b><p>' + L.h + '</p></div><div class="watch"><b>' + t("a_watch") + '</b><p>' + L.g + '</p></div></div>' : "") +
      (c.go ? '<button type="button" class="btn sm ghost" data-action="try" data-i="' + i + '">' + t("a_try") + ' →</button>' : "") + '</article>';
  }
  function build() {
    var h = '<section class="panel main wide"><div class="panel-head"><h2>' + t("a_intro") + '</h2></div><p class="desc pad">' + t("a_introP") + '</p></section>';
    h += '<section class="panel wide"><div class="panel-head"><h2>' + t("a_filter") + '</h2><span class="muted" id="a-count"></span></div><div class="chips" role="group">' +
      ['all'].concat(CATS).map(function (k) { return '<button type="button" class="chipbtn" data-action="cat" data-v="' + k + '" aria-pressed="' + (S.cat === k) + '">' + (k === "all" ? t("a_all") : t("a_cat_" + k)) + '</button>'; }).join("") + '</div></section>';
    var list = CARDS.map(function (c, i) { return { c: c, i: i }; }).filter(function (o) { return S.cat === "all" || o.c.cat === S.cat; });
    h += '<div class="appgrid">' + list.map(function (o) { return cardHtml(o.c, o.i); }).join("") + '</div>';
    h += '<section class="panel wide cta"><p>' + t("a_goSel") + '</p><button type="button" class="btn" data-action="gosel">' + t("a_goSelBtn") + '</button></section><p class="hint pad">' + t("a_footnote") + '</p>';
    return h;
  }
  function mount() { var n = document.querySelectorAll(".appc").length, el = SIM.$("a-count"); if (el) el.textContent = t("a_n", { n: n }); }

  function goPreset(g) {
    var E = SIM.S;
    if (g.tab === "end") {
      var e = E.end; e.sub = g.sub;
      if (g.an && g.sub === "mohr") e.mohr.an = g.an;
      if (g.sub === "fajans") { if (g.an) e.fajans.an = g.an; if (g.ind) { e.fajans.ind = g.ind; e.fajans.pH = g.ind === "eo" ? 4 : 8; } }
    } else if (g.tab === "curve" && g.an) { E.curve.mode = "anion"; E.curve.an = g.an; }
    SIM.showTab(g.tab);
  }
  SIM.register({
    id: "apps", build: build, mount: mount,
    action: function (a, el) {
      if (a === "cat") { S.cat = el.getAttribute("data-v"); SIM.showTab("apps", true); }
      else if (a === "toggle") { var id = el.getAttribute("data-id"); S.open[id] = !S.open[id]; SIM.showTab("apps", true); var b = document.querySelector('[data-action="toggle"][data-id="' + id + '"]'); if (b) b.focus(); }
      else if (a === "try") { goPreset(CARDS[+el.getAttribute("data-i")].go); }
      else if (a === "gosel") SIM.showTab("sel");
    }
  });
})();
/* Pestaña 5 · Selección de método: de la muestra al método más adecuado */
(function () {
  "use strict";
  var SIM = window.SIM, E = window.Eng, t = SIM.t, F = SIM.fmt;
  var S = SIM.S.sel = { an: "Cl", logC: -1.3, pH: 7, adj: true, acid: true, col: false, intf: false, oxi: false };

  SIM.addT({
    es: {
      s_intro: "Describe tu muestra y el simulador compara los métodos con los datos de las tablas y con el cálculo del error de valoración.",
      s_sample: "La muestra", s_an: "Analito", s_C: "Concentración aproximada", s_pH: "pH de la muestra",
      s_adj: "Se puede ajustar el pH (neutralizar o añadir tampón)", s_acid: "La muestra admite acidificarse con HNO₃",
      s_col: "La disolución está coloreada o turbia", s_nh3: "NH₃ total (M)", s_intf: "Hay aniones que precipitan con Ag⁺ en medio neutro (CO₃²⁻, PO₄³⁻, AsO₄³⁻, C₂O₄²⁻…)", s_oxi: "Hay oxidantes fuertes (NOₓ, NO₂⁻, Cr₂O₇²⁻…)",
      s_an_Cl: "Cl⁻", s_an_Br: "Br⁻", s_an_I: "I⁻", s_an_SCN: "SCN⁻", s_an_Ag: "Ag⁺", s_an_CN: "CN⁻", s_an_Zn: "Zn²⁺", s_an_ind: "Otro analito (determinación indirecta)",
      s_win: "Ventanas de pH de trabajo", s_winN: "Los intervalos son orientativos. La marca indica el pH de la muestra.",
      s_rec: "Método recomendado", s_none: "Ninguno de los métodos visuales es adecuado: el análisis exige una técnica instrumental (potenciometría).",
      s_ok: "Recomendado", s_warn: "Con precauciones", s_bad: "No adecuado", s_alt: "Alternativa instrumental",
      s_er: "Error de valoración estimado", s_noEr: "Punto final cualitativo: no se calcula error.",
      s_m_mohr: "Mohr", s_m_volhard: "Volhard", s_m_fajans: "Fajans", s_m_liebig: "Liebig–Denigés", s_m_redox: "Ferrocianuro + indicador redox", s_m_pot: "Potenciometría con electrodo de Ag", s_m_ind: "Precipitación con exceso de Ag⁺ + Volhard",
      s_md_mohr: "K₂CrO₄ como indicador (Ag₂CrO₄ rojo)", s_md_volhard: "Fe³⁺ como indicador (FeSCN²⁺ rojo)", s_md_fajans: "Indicador de adsorción", s_md_liebig: "Turbidez de Ag[Ag(CN)₂]", s_md_redox: "Difenilamina", s_md_pot: "Curva E–V y primera derivada", s_md_ind: "Se filtra el precipitado y se valora la plata",
      s_try: "Probar en el simulador",
      /* motivos */
      r_mohrOk: "Se trabaja a pH {pH} (intervalo 7–10): el CrO₄²⁻ no se protona y no precipita Ag₂O.",
      r_mohrPHbad: "El pH de la muestra ({pH}) está fuera del intervalo 7–10 y no se puede ajustar.",
      r_mohrAds: "No sirve para {x}: el precipitado adsorbe cromato y el Ag₂CrO₄ no se aprecia bien.",
      r_intf: "Los aniones que precipitan con Ag⁺ consumen valorante o dan precipitados coloreados antes del punto final.",
      r_nh3: "El NH₃ compleja al Ag⁺: pK′ps pasa de {p0} a {p1}. El salto se reduce y el precipitado puede disolverse.",
      r_nh3Acid: "En medio ácido el NH₃ queda como NH₄⁺ y no compleja al Ag⁺.",
      r_col: "El color o la turbidez de la muestra enmascara el cambio de color del punto final.",
      r_er: "Error de valoración estimado: {e}.",
      r_erBad: "Error muy grande ({e}): la concentración es demasiado baja para este indicador.",
      r_noAcid: "La muestra no admite acidificarse y a pH {pH} el Fe³⁺ se hidroliza: el indicador no funciona.",
      r_acidOk: "El medio ácido (pH ≈ 1) evita la hidrólisis del Fe³⁺ y la interferencia de carbonatos, fosfatos o arseniatos, cuyas sales de plata se disuelven.",
      r_clDisp: "El AgCl es más soluble que el AgSCN (K = {k}): el SCN⁻ ataca al precipitado. Hay que filtrar o añadir nitrobenceno.",
      r_brDisp: "No hay desplazamiento apreciable (K = {k}): no hace falta filtrar.",
      r_iFe: "Hay que añadir el Fe³⁺ después de la plata en exceso: de lo contrario oxida el I⁻.",
      r_oxi: "Los oxidantes consumen SCN⁻ y alteran el punto final; hay que eliminarlos antes (hervir con HNO₃).",
      r_back: "Es una valoración por retroceso: se añade Ag⁺ en exceso y se valora el sobrante con SCN⁻.",
      r_direct: "Valoración directa de Ag⁺ con SCN⁻ patrón: es el uso clásico del método.",
      r_fajInd: "Indicador recomendado: {ind}.",
      r_fajPH: "El pH ({pH}) está en el intervalo en el que el indicador está desprotonado y se adsorbe.",
      r_fajPHbad: "El pH ({pH}) no permite que el indicador esté desprotonado (intervalo {w}).",
      r_fajC: "Con concentraciones superiores a 0,1 M el precipitado coagula y se pierde la superficie coloidal.",
      r_fajCl: "Con concentraciones inferiores a 10⁻³ M se forma poco precipitado y el cambio de color es poco nítido.",
      r_fajOk: "Punto final cualitativo, rápido y sin calcular error; precipitado coloidal.",
      r_liebOk: "El cianuro se valora en medio básico; primero se forma Ag(CN)₂⁻ y la turbidez de Ag[Ag(CN)₂] marca el punto final.",
      r_liebPH: "A pH {pH} se pierde cianuro como HCN (muy tóxico): hay que alcalinizar (pH > 10).",
      r_liebC: "Con concentraciones bajas la turbidez es difícil de ver; la variante de Denigés (NH₃ + I⁻) mejora el punto final.",
      r_znOk: "Zn²⁺ con K₄Fe(CN)₆ en medio sulfúrico y caliente; el exceso de ferrocianuro se valora por retroceso con Zn²⁺ patrón.",
      r_znAcid: "La muestra tiene que poder acidificarse con H₂SO₄.",
      r_znInt: "Interfieren los cationes que precipitan con ferrocianuro (Cd²⁺, Cu²⁺…).",
      r_indOk: "El analito se precipita como sal de plata, se filtra, se lava, se disuelve en HNO₃ y se valora la plata liberada.",
      r_indWarn: "Es un método indirecto: se suman los errores de filtrado, lavado y coprecipitación.",
      r_potOk: "No depende del color ni de la turbidez: se sigue el potencial de un electrodo de plata y el punto final es el máximo de la primera derivada.",
      r_potCost: "Necesita electrodo, referencia y potenciómetro, y es más lento que un método visual.",
      r_smallJump: "El salto es pequeño ({j} unidades de pAg′): el punto final es poco nítido.",
      w_mohr: "Mohr", w_volhard: "Volhard", w_fajans: "Fajans", w_liebig: "Liebig", w_redox: "Redox"
    },
    va: {
      s_intro: "Descriu la teua mostra i el simulador compara els mètodes amb les dades de les taules i amb el càlcul de l'error de valoració.",
      s_sample: "La mostra", s_an: "Anàlit", s_C: "Concentració aproximada", s_pH: "pH de la mostra",
      s_adj: "Es pot ajustar el pH (neutralitzar o afegir tampó)", s_acid: "La mostra admet acidificar-se amb HNO₃",
      s_col: "La dissolució està acolorida o tèrbola", s_nh3: "NH₃ total (M)", s_intf: "Hi ha anions que precipiten amb Ag⁺ en medi neutre (CO₃²⁻, PO₄³⁻, AsO₄³⁻, C₂O₄²⁻…)", s_oxi: "Hi ha oxidants forts (NOₓ, NO₂⁻, Cr₂O₇²⁻…)",
      s_an_Cl: "Cl⁻", s_an_Br: "Br⁻", s_an_I: "I⁻", s_an_SCN: "SCN⁻", s_an_Ag: "Ag⁺", s_an_CN: "CN⁻", s_an_Zn: "Zn²⁺", s_an_ind: "Un altre anàlit (determinació indirecta)",
      s_win: "Finestres de pH de treball", s_winN: "Els intervals són orientatius. La marca indica el pH de la mostra.",
      s_rec: "Mètode recomanat", s_none: "Cap dels mètodes visuals és adequat: l'anàlisi exigeix una tècnica instrumental (potenciometria).",
      s_ok: "Recomanat", s_warn: "Amb precaucions", s_bad: "No adequat", s_alt: "Alternativa instrumental",
      s_er: "Error de valoració estimat", s_noEr: "Punt final qualitatiu: no es calcula error.",
      s_m_mohr: "Mohr", s_m_volhard: "Volhard", s_m_fajans: "Fajans", s_m_liebig: "Liebig–Denigés", s_m_redox: "Ferrocianur + indicador redox", s_m_pot: "Potenciometria amb elèctrode d'Ag", s_m_ind: "Precipitació amb excés d'Ag⁺ + Volhard",
      s_md_mohr: "K₂CrO₄ com a indicador (Ag₂CrO₄ roig)", s_md_volhard: "Fe³⁺ com a indicador (FeSCN²⁺ roig)", s_md_fajans: "Indicador d'adsorció", s_md_liebig: "Terbolesa d'Ag[Ag(CN)₂]", s_md_redox: "Difenilamina", s_md_pot: "Corba E–V i primera derivada", s_md_ind: "Es filtra el precipitat i es valora la plata",
      s_try: "Provar al simulador",
      r_mohrOk: "Es treballa a pH {pH} (interval 7–10): el CrO₄²⁻ no es protona i no precipita Ag₂O.",
      r_mohrPHbad: "El pH de la mostra ({pH}) està fora de l'interval 7–10 i no es pot ajustar.",
      r_mohrAds: "No serveix per a {x}: el precipitat adsorbeix cromat i l'Ag₂CrO₄ no s'aprecia bé.",
      r_intf: "Els anions que precipiten amb Ag⁺ consumeixen valorant o donen precipitats acolorits abans del punt final.",
      r_nh3: "El NH₃ complexa l'Ag⁺: pK′ps passa de {p0} a {p1}. El salt es redueix i el precipitat pot dissoldre's.",
      r_nh3Acid: "En medi àcid el NH₃ queda com a NH₄⁺ i no complexa l'Ag⁺.",
      r_col: "El color o la terbolesa de la mostra emmascara el canvi de color del punt final.",
      r_er: "Error de valoració estimat: {e}.",
      r_erBad: "Error molt gran ({e}): la concentració és massa baixa per a este indicador.",
      r_noAcid: "La mostra no admet acidificar-se i a pH {pH} el Fe³⁺ s'hidrolitza: l'indicador no funciona.",
      r_acidOk: "El medi àcid (pH ≈ 1) evita la hidròlisi del Fe³⁺ i la interferència de carbonats, fosfats o arseniats, les sals de plata dels quals es dissolen.",
      r_clDisp: "L'AgCl és més soluble que l'AgSCN (K = {k}): el SCN⁻ ataca el precipitat. Cal filtrar o afegir nitrobenzè.",
      r_brDisp: "No hi ha desplaçament apreciable (K = {k}): no cal filtrar.",
      r_iFe: "Cal afegir el Fe³⁺ després de la plata en excés: altrament oxida l'I⁻.",
      r_oxi: "Els oxidants consumeixen SCN⁻ i alteren el punt final; cal eliminar-los abans (bullir amb HNO₃).",
      r_back: "És una valoració per retrocés: s'afig Ag⁺ en excés i es valora el sobrant amb SCN⁻.",
      r_direct: "Valoració directa d'Ag⁺ amb SCN⁻ patró: és l'ús clàssic del mètode.",
      r_fajInd: "Indicador recomanat: {ind}.",
      r_fajPH: "El pH ({pH}) està a l'interval en què l'indicador està desprotonat i s'adsorbeix.",
      r_fajPHbad: "El pH ({pH}) no permet que l'indicador estiga desprotonat (interval {w}).",
      r_fajC: "Amb concentracions superiors a 0,1 M el precipitat coagula i es perd la superfície col·loïdal.",
      r_fajCl: "Amb concentracions inferiors a 10⁻³ M es forma poc precipitat i el canvi de color és poc nítid.",
      r_fajOk: "Punt final qualitatiu, ràpid i sense calcular error; precipitat col·loïdal.",
      r_liebOk: "El cianur es valora en medi bàsic; primer es forma Ag(CN)₂⁻ i la terbolesa d'Ag[Ag(CN)₂] marca el punt final.",
      r_liebPH: "A pH {pH} es perd cianur com a HCN (molt tòxic): cal alcalinitzar (pH > 10).",
      r_liebC: "Amb concentracions baixes la terbolesa és difícil de veure; la variant de Denigés (NH₃ + I⁻) millora el punt final.",
      r_znOk: "Zn²⁺ amb K₄Fe(CN)₆ en medi sulfúric i calent; l'excés de ferrocianur es valora per retrocés amb Zn²⁺ patró.",
      r_znAcid: "La mostra ha de poder acidificar-se amb H₂SO₄.",
      r_znInt: "Interfereixen els cations que precipiten amb ferrocianur (Cd²⁺, Cu²⁺…).",
      r_indOk: "L'anàlit es precipita com a sal de plata, es filtra, es renta, es dissol en HNO₃ i es valora la plata alliberada.",
      r_indWarn: "És un mètode indirecte: se sumen els errors de filtrat, rentat i coprecipitació.",
      r_potOk: "No depén del color ni de la terbolesa: se segueix el potencial d'un elèctrode de plata i el punt final és el màxim de la primera derivada.",
      r_potCost: "Necessita elèctrode, referència i potenciòmetre, i és més lent que un mètode visual.",
      r_smallJump: "El salt és petit ({j} unitats de pAg′): el punt final és poc nítid.",
      w_mohr: "Mohr", w_volhard: "Volhard", w_fajans: "Fajans", w_liebig: "Liebig", w_redox: "Redox"
    },
    en: {
      s_intro: "Describe your sample and the simulator compares the methods using the table data and the calculated titration error.",
      s_sample: "The sample", s_an: "Analyte", s_C: "Approximate concentration", s_pH: "Sample pH",
      s_adj: "The pH can be adjusted (neutralise or add buffer)", s_acid: "The sample can be acidified with HNO₃",
      s_col: "The solution is coloured or turbid", s_nh3: "Total NH₃ (M)", s_intf: "Anions that precipitate with Ag⁺ in neutral medium are present (CO₃²⁻, PO₄³⁻, AsO₄³⁻, C₂O₄²⁻…)", s_oxi: "Strong oxidants are present (NOₓ, NO₂⁻, Cr₂O₇²⁻…)",
      s_an_Cl: "Cl⁻", s_an_Br: "Br⁻", s_an_I: "I⁻", s_an_SCN: "SCN⁻", s_an_Ag: "Ag⁺", s_an_CN: "CN⁻", s_an_Zn: "Zn²⁺", s_an_ind: "Another analyte (indirect determination)",
      s_win: "Working pH windows", s_winN: "The ranges are approximate. The mark shows the sample pH.",
      s_rec: "Recommended method", s_none: "None of the visual methods is suitable: the analysis needs an instrumental technique (potentiometry).",
      s_ok: "Recommended", s_warn: "With precautions", s_bad: "Not suitable", s_alt: "Instrumental alternative",
      s_er: "Estimated titration error", s_noEr: "Qualitative end point: no error is calculated.",
      s_m_mohr: "Mohr", s_m_volhard: "Volhard", s_m_fajans: "Fajans", s_m_liebig: "Liebig–Denigés", s_m_redox: "Ferrocyanide + redox indicator", s_m_pot: "Potentiometry with Ag electrode", s_m_ind: "Precipitation with excess Ag⁺ + Volhard",
      s_md_mohr: "K₂CrO₄ indicator (red Ag₂CrO₄)", s_md_volhard: "Fe³⁺ indicator (red FeSCN²⁺)", s_md_fajans: "Adsorption indicator", s_md_liebig: "Ag[Ag(CN)₂] turbidity", s_md_redox: "Diphenylamine", s_md_pot: "E–V curve and first derivative", s_md_ind: "The precipitate is filtered and the silver is titrated",
      s_try: "Try it in the simulator",
      r_mohrOk: "Work at pH {pH} (range 7–10): CrO₄²⁻ is not protonated and Ag₂O does not precipitate.",
      r_mohrPHbad: "The sample pH ({pH}) is outside the 7–10 range and cannot be adjusted.",
      r_mohrAds: "Not suitable for {x}: the precipitate adsorbs chromate and Ag₂CrO₄ is hard to see.",
      r_intf: "Anions that precipitate with Ag⁺ consume titrant or give coloured precipitates before the end point.",
      r_nh3: "NH₃ complexes Ag⁺: pK′sp goes from {p0} to {p1}. The jump shrinks and the precipitate may dissolve.",
      r_nh3Acid: "In acidic medium NH₃ is present as NH₄⁺ and does not complex Ag⁺.",
      r_col: "Colour or turbidity of the sample masks the colour change at the end point.",
      r_er: "Estimated titration error: {e}.",
      r_erBad: "Very large error ({e}): the concentration is too low for this indicator.",
      r_noAcid: "The sample cannot be acidified and at pH {pH} Fe³⁺ hydrolyses: the indicator does not work.",
      r_acidOk: "Acidic medium (pH ≈ 1) prevents Fe³⁺ hydrolysis and interference from carbonates, phosphates or arsenates, whose silver salts dissolve.",
      r_clDisp: "AgCl is more soluble than AgSCN (K = {k}): SCN⁻ attacks the precipitate. Filter or add nitrobenzene.",
      r_brDisp: "No appreciable displacement (K = {k}): no need to filter.",
      r_iFe: "Add the Fe³⁺ after the excess silver: otherwise it oxidises I⁻.",
      r_oxi: "Oxidants consume SCN⁻ and distort the end point; remove them first (boil with HNO₃).",
      r_back: "It is a back titration: excess Ag⁺ is added and the surplus is titrated with SCN⁻.",
      r_direct: "Direct titration of Ag⁺ with standard SCN⁻: the classical use of the method.",
      r_fajInd: "Recommended indicator: {ind}.",
      r_fajPH: "The pH ({pH}) lies in the range in which the indicator is deprotonated and adsorbed.",
      r_fajPHbad: "The pH ({pH}) does not allow the indicator to be deprotonated (range {w}).",
      r_fajC: "Above 0.1 M the precipitate coagulates and the colloidal surface is lost.",
      r_fajCl: "Below 10⁻³ M little precipitate forms and the colour change is faint.",
      r_fajOk: "Qualitative, fast end point with no error calculation; colloidal precipitate.",
      r_liebOk: "Cyanide is titrated in basic medium; Ag(CN)₂⁻ forms first and turbidity of Ag[Ag(CN)₂] marks the end point.",
      r_liebPH: "At pH {pH} cyanide is lost as HCN (highly toxic): make the medium alkaline (pH > 10).",
      r_liebC: "At low concentrations the turbidity is hard to see; the Denigés variant (NH₃ + I⁻) gives a better end point.",
      r_znOk: "Zn²⁺ with K₄Fe(CN)₆ in hot sulfuric medium; the excess ferrocyanide is back-titrated with standard Zn²⁺.",
      r_znAcid: "The sample must tolerate acidification with H₂SO₄.",
      r_znInt: "Cations that precipitate with ferrocyanide (Cd²⁺, Cu²⁺…) interfere.",
      r_indOk: "The analyte is precipitated as a silver salt, filtered, washed, dissolved in HNO₃ and the released silver is titrated.",
      r_indWarn: "It is an indirect method: filtering, washing and co-precipitation errors add up.",
      r_potOk: "Independent of colour and turbidity: the potential of a silver electrode is followed and the end point is the maximum of the first derivative.",
      r_potCost: "Needs an electrode, a reference and a potentiometer, and is slower than a visual method.",
      r_smallJump: "The jump is small ({j} pAg′ units): the end point is poorly defined.",
      w_mohr: "Mohr", w_volhard: "Volhard", w_fajans: "Fajans", w_liebig: "Liebig", w_redox: "Redox"
    }
  });

  var ANS = ["Cl", "Br", "I", "SCN", "Ag", "CN", "Zn", "ind"];
  var RANK = { ok: 0, warn: 1, alt: 2, bad: 3 };
  var FAJIND = { Cl: "dcf", Br: "eo", I: "eo", SCN: "fl" };
  var FAJNAME = { dcf: "diclorofluoresceína", fl: "fluoresceína", eo: "eosina" };
  var FAJNAME_EN = { dcf: "dichlorofluorescein", fl: "fluorescein", eo: "eosin" };
  var FAJNAME_VA = { dcf: "diclorofluoresceïna", fl: "fluoresceïna", eo: "eosina" };
  var FAJW = { dcf: [4, 10], fl: [6.5, 10], eo: [2, 10] };
  var WIN = { mohr: [7, 10], volhard: [0, 2], fajans: [2, 10], liebig: [10, 14], redox: [0, 2] };

  function cVal() { return Math.pow(10, S.logC); }
  function fmtC(c) { return SIM.auto(c, c >= 0.01 ? 3 : 4) + " M"; }
  function erS(er) { return SIM.pct(er); }
  function rsn(s, k, v) { return { s: s, k: k, v: v || {} }; }
  function worst(rs) { var w = "ok"; rs.forEach(function (r) { if (RANK[r.s] > RANK[w] && r.s !== "alt") w = r.s; }); return w; }

  function evalAll() {
    var an = S.an, C = cVal(), pH = S.pH, out = [], r;
    var anion = ["Cl", "Br", "I", "SCN"].indexOf(an) >= 0;
    var pHm = S.adj ? 8 : pH, pHv = S.acid ? 1 : pH;

    function addEr(rs, er) {
      var a = Math.abs(er);
      if (a > 1) rs.push(rsn("bad", "r_erBad", { e: erS(er) }));
      else if (a > 0.2) rs.push(rsn("warn", "r_er", { e: erS(er) }));
      else rs.push(rsn("ok", "r_er", { e: erS(er) }));
    }
    if (anion || an === "Ag") {
      /* Mohr */
      var rm = [], m = null, erM = null;
      if (an === "Ag") { /* no aplicable directamente */ }
      else if (an === "I" || an === "SCN") rm.push(rsn("bad", "r_mohrAds", { x: E.ANIONS[an].plain }));
      else {
        if (S.adj) rm.push(rsn("ok", "r_mohrOk", { pH: F(pHm, 0) })); else if (pH >= 7 && pH <= 10) rm.push(rsn("ok", "r_mohrOk", { pH: F(pH, 1) })); else rm.push(rsn("bad", "r_mohrPHbad", { pH: F(pH, 1) }));
        if (S.intf) rm.push(rsn("bad", "r_intf"));
        if (S.col) rm.push(rsn("warn", "r_col"));
        m = E.mohr({ an: an, CX: C, V0: 50, CAg: C, Cind: 0.005, pH: pHm, plim: 1e-5, CNH3: 0 });
        erM = m.Er; addEr(rm, m.Er);
      }
      if (an !== "Ag") out.push({ id: "mohr", rs: rm, er: erM, go: an === "Cl" || an === "Br" ? { tab: "end", sub: "mohr", an: an } : null });

      /* Fajans */
      if (an !== "Ag") {
        var rf = [], ind = FAJIND[an], w = FAJW[ind];
        rf.push(rsn("ok", "r_fajInd", { ind: SIM.LANG === "en" ? FAJNAME_EN[ind] : (SIM.LANG === "va" ? FAJNAME_VA[ind] : FAJNAME[ind]) }));
        var phf = S.adj ? 8 : pH;
        if (phf >= w[0] && phf <= w[1]) rf.push(rsn("ok", "r_fajPH", { pH: F(phf, 1) })); else rf.push(rsn("bad", "r_fajPHbad", { pH: F(phf, 1), w: w[0] + "–" + w[1] }));
        if (S.intf) rf.push(rsn("bad", "r_intf"));
        if (C > 0.1) rf.push(rsn("warn", "r_fajC"));
        if (C < 1e-3) rf.push(rsn("warn", "r_fajCl"));
        if (S.col) rf.push(rsn("warn", "r_col"));
        rf.push(rsn("ok", "r_fajOk"));
        out.push({ id: "fajans", rs: rf, er: null, go: { tab: "end", sub: "fajans", an: an, ind: ind } });
      }

      /* Volhard */
      var rv = [], erV = null;
      if (S.acid) rv.push(rsn("ok", "r_acidOk")); else rv.push(rsn("bad", "r_noAcid", { pH: F(pH, 1) }));
      if (an === "Ag") rv.push(rsn("ok", "r_direct")); else rv.push(rsn("ok", "r_back"));
      if (an === "Cl") { var kd = E.displacement("Cl"); rv.push(rsn("warn", "r_clDisp", { k: SIM.auto(kd, 2) })); }
      if (an === "Br") { var kb = E.displacement("Br"); rv.push(rsn("ok", "r_brDisp", { k: SIM.auto(kb, 2) })); }
      if (an === "I") rv.push(rsn("warn", "r_iFe"));
      if (S.oxi) rv.push(rsn("warn", "r_oxi"));
      if (S.col) rv.push(rsn("warn", "r_col"));
      var v = E.volhard({ CAg: C, V0: 50, CSCN: C, CFe: 0.02, pH: pHv, lim: 1e-5 });
      erV = v.Er; addEr(rv, v.Er);
      out.push({ id: "volhard", rs: rv, er: erV, go: { tab: "end", sub: "volhard" } });
    }
    if (an === "CN") {
      var rl = [rsn("ok", "r_liebOk")];
      var phc = S.adj ? 11 : pH;
      if (phc < 10) rl.push(rsn("warn", "r_liebPH", { pH: F(phc, 1) }));
      if (C < 1e-3) rl.push(rsn("warn", "r_liebC"));
      if (S.col) rl.push(rsn("warn", "r_col"));
      var cond = E.condKps("CN", phc, 0);
      out.push({ id: "liebig", rs: rl, er: null, go: { tab: "curve", an: "CN" } });
    }
    if (an === "Zn") {
      var rz = [rsn("ok", "r_znOk")];
      if (!S.acid) rz.push(rsn("bad", "r_znAcid"));
      rz.push(rsn("warn", "r_znInt"));
      if (S.col) rz.push(rsn("warn", "r_col"));
      out.push({ id: "redox", rs: rz, er: null, go: { tab: "end", sub: "redox" } });
    }
    if (an === "ind") {
      var ri = [rsn("ok", "r_indOk"), rsn("warn", "r_indWarn")];
      if (!S.acid) ri.push(rsn("bad", "r_noAcid", { pH: F(pH, 1) }));
      out.push({ id: "ind", rs: ri, er: null, go: { tab: "end", sub: "volhard" } });
    }
    /* estado y puntuación */
    out.forEach(function (o) {
      o.st = worst(o.rs);
      o.score = RANK[o.st] * 100 + (o.er == null ? 5 : Math.min(Math.abs(o.er), 90));
    });
    out.sort(function (a, b) { return a.score - b.score; });
    var best = out.length ? out[0].st : "bad";
    var potRs = [rsn(S.col || best === "bad" ? "ok" : "warn", "r_potOk"), rsn("warn", "r_potCost")];
    out.push({ id: "pot", rs: potRs, er: null, st: (S.col || best === "bad") ? "ok" : "alt", score: 500, go: null });
    return out;
  }

  /* ventanas de pH */
  function windows() {
    var an = S.an, keys = [];
    if (["Cl", "Br", "I", "SCN"].indexOf(an) >= 0) keys = ["mohr", "fajans", "volhard"]; else if (an === "Ag") keys = ["volhard"]; else if (an === "CN") keys = ["liebig"]; else if (an === "Zn") keys = ["redox"]; else keys = ["volhard"];
    var h = '<div class="pwin">';
    keys.forEach(function (k) {
      var w = WIN[k].slice();
      if (k === "fajans" && FAJIND[an]) w = FAJW[FAJIND[an]];
      if (k === "mohr" && (an === "I" || an === "SCN")) return;
      h += '<div class="pw-row"><span class="pw-l">' + t("w_" + k) + '</span><div class="pw-track"><i style="left:' + (w[0] / 14 * 100) + '%;width:' + ((w[1] - w[0]) / 14 * 100) + '%" class="pw-seg ' + k + '"></i><b style="left:' + (SIM.clamp(S.pH, 0, 14) / 14 * 100) + '%" class="pw-mk"></b></div></div>';
    });
    h += '<div class="pw-axis"><span>0</span><span>7</span><span>14</span></div></div>';
    return h;
  }
  function icon(s) { return s === "ok" ? "✓" : (s === "warn" ? "!" : "✕"); }
  function card(o, first) {
    var h = '<article class="mcard st-' + o.st + (first ? " first" : "") + '"><div class="mcard-h"><div><h3>' + t("s_m_" + o.id) + '</h3><p class="muted">' + t("s_md_" + o.id) + '</p></div><span class="badge st-' + o.st + '">' + t("s_" + o.st) + '</span></div><ul class="rlist">' +
      o.rs.map(function (r) { return '<li class="r-' + r.s + '"><b>' + icon(r.s) + '</b><span>' + t(r.k, r.v) + '</span></li>'; }).join("") + '</ul>';
    if (["mohr", "volhard"].indexOf(o.id) >= 0 && o.er != null) h += '<div class="statrow"><div class="statitem key"><div class="k">' + t("s_er") + '</div><div class="v">' + erS(o.er) + '</div></div></div>';
    else if (o.id !== "pot") h += '<p class="hint">' + t("s_noEr") + '</p>';
    if (o.go) h += '<button type="button" class="btn sm ghost" data-action="try" data-id="' + o.id + '">' + t("s_try") + ' →</button>';
    return h + '</article>';
  }
  function view() {
    var res = evalAll(), keep = res.filter(function (o) { return o.id !== "pot"; }), best = keep[0], h = '';
    var bestOk = best && best.st !== "bad";
    var potFirst = !bestOk;
    var banner = '<div class="verdict ' + (bestOk ? "ok" : "warn") + '"><div class="v-t">' + t("s_rec") + '</div><div class="v-m">' + (bestOk ? t("s_m_" + best.id) : t("s_m_pot")) + '</div><p>' + (bestOk ? t("s_md_" + best.id) : t("s_none")) + '</p></div>';
    var list = potFirst ? [res.filter(function (o) { return o.id === "pot"; })[0]].concat(keep) : keep.concat(res.filter(function (o) { return o.id === "pot"; }));
    h += banner + '<div class="mcards">' + list.map(function (o, i) { return card(o, i === 0); }).join("") + '</div>';
    return { html: h, res: res };
  }

  function build() {
    var C = cVal();
    var sel = '<section class="panel ctrl"><div class="panel-head"><h2>' + t("s_sample") + '</h2></div><p class="hint pad">' + t("s_intro") + '</p><div class="grp">' +
      '<label class="f"><span>' + t("s_an") + '</span><select data-k="an" id="s-an">' + ANS.map(function (k) { return '<option value="' + k + '"' + (S.an === k ? " selected" : "") + '>' + t("s_an_" + k) + '</option>'; }).join("") + '</select></label>' +
      '<label class="f"><span>' + t("s_C") + ': <b id="s-Cv" class="mono">' + fmtC(C) + '</b></span><input type="range" data-k="logC" id="s-logC" min="-4" max="-0.3" step="0.05" value="' + S.logC + '"></label>' +
      '<label class="f"><span>' + t("s_pH") + ': <b id="s-pHv" class="mono">' + F(S.pH, 1) + '</b></span><input type="range" data-k="pH" id="s-pH" min="0" max="14" step="0.1" value="' + S.pH + '"></label>' +
      '</div>' +
      '<div class="grp">' + [["adj", "s_adj"], ["acid", "s_acid"], ["col", "s_col"], ["intf", "s_intf"], ["oxi", "s_oxi"]].map(function (p) {
        return '<label class="chk"><input type="checkbox" data-k="' + p[0] + '" ' + (S[p[0]] ? "checked" : "") + '><span>' + t(p[1]) + '</span></label>';
      }).join("") + '</div></section>';
    var winp = '<section class="panel"><div class="panel-head"><h2>' + t("s_win") + '</h2></div>' + '<div id="s-win">' + windows() + '</div><p class="hint pad">' + t("s_winN") + '</p></section>';
    return '<div class="bench sel">' + sel + '<div class="selcol">' + winp + '<div class="selout" id="s-out">' + view().html + '</div></div></div>';
  }

  function refresh() {
    var o = SIM.$("s-out"); if (!o) return;
    o.innerHTML = view().html;
    SIM.$("s-win").innerHTML = windows();
    SIM.$("s-Cv").textContent = fmtC(cVal()); SIM.$("s-pHv").textContent = F(S.pH, 1);
  }
  SIM.register({
    id: "sel", build: build,
    action: function (a, el) {
      if (a !== "try") return;
      var id = el.getAttribute("data-id"), o = evalAll().filter(function (x) { return x.id === id; })[0];
      if (!o || !o.go) return;
      var g = o.go;
      if (g.tab === "end") {
        var e = SIM.S.end; e.sub = g.sub;
        if (g.sub === "mohr") { e.mohr.an = g.an; e.mohr.CX = e.mohr.CAg = cVal(); e.mohr.pH = S.adj ? 8 : SIM.clamp(S.pH, 0, 14); }
        if (g.sub === "volhard") { e.volhard.CAg = e.volhard.CSCN = cVal(); e.volhard.pH = S.acid ? 1 : SIM.clamp(S.pH, 0, 14); }
        if (g.sub === "fajans") { e.fajans.an = g.an; e.fajans.ind = g.ind; e.fajans.pH = S.adj ? 8 : S.pH; }
      } else if (g.tab === "curve") { SIM.S.curve.mode = "anion"; SIM.S.curve.an = g.an; SIM.S.curve.CA = cVal(); SIM.S.curve.CB = cVal(); SIM.S.curve.pH = S.adj ? 11 : S.pH; }
      SIM.showTab(g.tab);
    },
    input: function (el) {
      var k = el.getAttribute("data-k");
      if (el.type === "checkbox") S[k] = el.checked;
      else if (el.tagName === "SELECT") { S[k] = el.value; }
      else { var v = SIM.num(el); if (isNaN(v)) return; S[k] = v; }
      refresh();
    }
  });
})();
/* Pestaña 6 · Problemas propuestos (enunciados generados con números distintos y resueltos con el motor de cálculo) */
(function () {
  "use strict";
  var SIM = window.SIM, E = window.Eng, t = SIM.t, F = SIM.fmt;
  var TYPES = ["curve", "mohr", "sel"];
  var S = SIM.S.prob = { type: "curve", seed: { curve: 1, mohr: 1, sel: 1 }, res: null, shown: false, hint: false, score: { ok: 0, tot: 0 }, done: {}, pick: null };

  SIM.addT({
    es: {
      p_intro: "Resuelve el problema a mano y comprueba tu resultado. Cada vez que pulsas «Otro enunciado» cambian los datos.",
      p_type_curve: "Curva de valoración", p_type_kps: "K′ps condicional", p_type_mohr: "Error de Mohr", p_type_mix: "Mezcla de aniones", p_type_volhard: "Retroceso de Volhard", p_type_sel: "Elegir método",
      p_level: "Nivel", p_l1: "Básico", p_l2: "Intermedio", p_l3: "Avanzado",
      p_ans: "Tu respuesta", p_check: "Comprobar", p_new: "Otro enunciado", p_hint: "Pista", p_sol: "Ver solución", p_hideSol: "Ocultar solución",
      p_ok: "Correcto.", p_bad: "No coincide.", p_close: "Casi: revisa las cifras.", p_empty: "Escribe un número para comprobar.",
      p_score: "Aciertos", p_of: "de", p_solT: "Solución paso a paso", p_res: "Resultado",
      p_tolAbs: "Se admite una tolerancia de ±{x}.", p_tolRel: "Se admite una tolerancia relativa del {x} %.", p_tolLog: "Se admite un error de ±{x} unidades logarítmicas (puedes escribir 1,2e-5).",
      p_pick: "Elige el método más adecuado:",
      p_curve_s: "Se valoran {V0} mL de {X} {CA} M con AgNO₃ {CB} M (pH 7, sin otras reacciones laterales). Calcula el pAg cuando se han añadido {v} mL de valorante ({f} del volumen de equivalencia).",
      p_curve_h: "Decide primero en qué región de la curva estás (antes, en o después del P.E.) y escribe el balance de masas correspondiente.",
      p_mohr_s: "Se valoran {V0} mL de {X} {C} M con AgNO₃ {C} M por el método de Mohr. [CrO₄²⁻] total = {cr} M y el Ag₂CrO₄ se aprecia visualmente cuando ha precipitado 1·10⁻⁵ M. pH = {pH}. Calcula el error de valoración (%). Datos: pKps(Ag₂CrO₄) = 11,95; CrO₄²⁻ + H⁺: log K = 6,5; HCrO₄⁻ + H⁺: log K = −1; Ag⁺/OH⁻: log K = −11,7.",
      p_mohr_h: "Pasos: α del cromato → K′ps(Ag₂CrO₄) → pAg′ en el P.F. → balance de masas de Ag y de X en el P.F. → E<sub>r</sub>.",
      p_mix_s: "Una disolución contiene {X1} {C1} M y {X2} {C2} M y se valora con AgNO₃. ¿Qué porcentaje del primer anión que precipita queda sin precipitar cuando comienza a precipitar el segundo? (pH 7, sin reacciones laterales).",
      p_mix_h: "Cuando empieza a precipitar el segundo anión, [Ag⁺] la fija el producto de solubilidad del segundo y su concentración es la inicial (diluida).",
      p_volhard_s: "Se determina {X} por retroceso (método de Volhard): exceso de Ag⁺ y valoración del sobrante con SCN⁻. Calcula log K de la reacción AgX + SCN⁻ ⇄ AgSCN + X⁻ para X = {X} e indica a partir del resultado si hay que filtrar el AgX. Introduce log K. Datos: pKps(AgSCN) = 11,97; pKps({X}) = {pKs}.",
      p_volhard_h: "K = Kps(AgX)/Kps(AgSCN). Si K &gt; 1 el SCN⁻ ataca al precipitado.",
      p_volhard_filter: "Hay que filtrar o recubrir el AgX (K &gt; 1).", p_volhard_nofilter: "No hace falta filtrar (K &lt; 1).",
      p_sel_h: "Piensa en el pH, en el tipo de punto final y en qué anión se valora.",
      p_o_mohr: "Mohr", p_o_volhard: "Volhard", p_o_fajans: "Fajans", p_o_liebig: "Liebig (CN⁻)", p_o_redox: "Ferrocianuro + indicador redox",
      p_sel_1: "Cl⁻ en un vino blanco de pH 3 que no se puede neutralizar.",
      p_sel_2: "I⁻ en una disolución neutra transparente y se quiere una valoración directa, sin retroceso ni filtrado.",
      p_sel_3: "Ag⁺ en una aleación (moneda) disuelta en HNO₃.",
      p_sel_4: "CN⁻ en un baño galvánico a pH 12.",
      p_sel_5: "Cl⁻ en una dilución de agua de mar (≈ 0,05 M) a pH 8, sin colorantes.",
      p_sel_6: "Zn²⁺ en una muestra de latón disuelta en medio ácido.",
      p_sx_1: "Mohr no funciona por debajo de pH 7 (el CrO₄²⁻ se protona). En medio ácido se usa Volhard por retroceso, filtrando el AgCl o recubriéndolo.",
      p_sx_2: "El AgI adsorbe cromato, así que Mohr no sirve. Con eosina (Fajans) el punto final es directo y rápido.",
      p_sx_3: "La plata se valora directamente con SCN⁻ y Fe³⁺ en medio HNO₃: es la aplicación clásica de Volhard.",
      p_sx_4: "El cianuro se valora con Ag⁺ en medio básico: primero Ag(CN)₂⁻ y después turbidez de Ag[Ag(CN)₂] (Liebig).",
      p_sx_5: "Con pH 8 y disolución incolora, Mohr es adecuado: el AgCl es menos soluble que el Ag₂CrO₄ y la concentración es suficiente.",
      p_sx_6: "El Zn²⁺ precipita con ferrocianuro; el punto final se detecta con difenilamina (indicador redox).",
      p_s_alpha: "Coeficientes de reacción parásita", p_s_eq: "Cálculo",
      p_stp_veq: "Volumen de equivalencia", p_stp_reg: "Región de la curva", p_stp_pre: "Antes del P.E.: exceso de {X}", p_stp_pe: "En el P.E.", p_stp_post: "Después del P.E.: exceso de Ag⁺"
    },
    va: {
      p_intro: "Resol el problema a mà i comprova el resultat. Cada vegada que premes «Un altre enunciat» canvien les dades.",
      p_type_curve: "Corba de valoració", p_type_kps: "K′ps condicional", p_type_mohr: "Error de Mohr", p_type_mix: "Mescla d'anions", p_type_volhard: "Retrocés de Volhard", p_type_sel: "Triar mètode",
      p_level: "Nivell", p_l1: "Bàsic", p_l2: "Intermedi", p_l3: "Avançat",
      p_ans: "La teua resposta", p_check: "Comprovar", p_new: "Un altre enunciat", p_hint: "Pista", p_sol: "Veure solució", p_hideSol: "Amagar solució",
      p_ok: "Correcte.", p_bad: "No coincideix.", p_close: "Quasi: revisa les xifres.", p_empty: "Escriu un número per comprovar.",
      p_score: "Encerts", p_of: "de", p_solT: "Solució pas a pas", p_res: "Resultat",
      p_tolAbs: "S'admet una tolerància de ±{x}.", p_tolRel: "S'admet una tolerància relativa del {x} %.", p_tolLog: "S'admet un error de ±{x} unitats logarítmiques (pots escriure 1,2e-5).",
      p_pick: "Tria el mètode més adequat:",
      p_curve_s: "Es valoren {V0} mL de {X} {CA} M amb AgNO₃ {CB} M (pH 7, sense altres reaccions laterals). Calcula el pAg quan s'han afegit {v} mL de valorant ({f} del volum d'equivalència).",
      p_curve_h: "Decideix primer en quina regió de la corba estàs (abans, en o després del P.E.) i escriu el balanç de masses corresponent.",
      p_mohr_s: "Es valoren {V0} mL de {X} {C} M amb AgNO₃ {C} M pel mètode de Mohr. [CrO₄²⁻] total = {cr} M i l'Ag₂CrO₄ s'aprecia visualment quan ha precipitat 1·10⁻⁵ M. pH = {pH}. Calcula l'error de valoració (%). Dades: pKps(Ag₂CrO₄) = 11,95; CrO₄²⁻ + H⁺: log K = 6,5; HCrO₄⁻ + H⁺: log K = −1; Ag⁺/OH⁻: log K = −11,7.",
      p_mohr_h: "Passos: α del cromat → K′ps(Ag₂CrO₄) → pAg′ al P.F. → balanç de masses d'Ag i de X al P.F. → E<sub>r</sub>.",
      p_mix_s: "Una dissolució conté {X1} {C1} M i {X2} {C2} M i es valora amb AgNO₃. Quin percentatge del primer anió que precipita queda sense precipitar quan comença a precipitar el segon? (pH 7, sense reaccions laterals).",
      p_mix_h: "Quan comença a precipitar el segon anió, [Ag⁺] la fixa el producte de solubilitat del segon i la seua concentració és la inicial (diluïda).",
      p_volhard_s: "Es determina {X} per retrocés (mètode de Volhard): excés d'Ag⁺ i valoració del sobrant amb SCN⁻. Calcula log K de la reacció AgX + SCN⁻ ⇄ AgSCN + X⁻ per a X = {X} i indica a partir del resultat si cal filtrar l'AgX. Introdueix log K. Dades: pKps(AgSCN) = 11,97; pKps({X}) = {pKs}.",
      p_volhard_h: "K = Kps(AgX)/Kps(AgSCN). Si K &gt; 1 el SCN⁻ ataca el precipitat.",
      p_volhard_filter: "Cal filtrar o recobrir l'AgX (K &gt; 1).", p_volhard_nofilter: "No cal filtrar (K &lt; 1).",
      p_sel_h: "Pensa en el pH, en el tipus de punt final i en quin anió es valora.",
      p_o_mohr: "Mohr", p_o_volhard: "Volhard", p_o_fajans: "Fajans", p_o_liebig: "Liebig (CN⁻)", p_o_redox: "Ferrocianur + indicador redox",
      p_sel_1: "Cl⁻ en un vi blanc de pH 3 que no es pot neutralitzar.",
      p_sel_2: "I⁻ en una dissolució neutra transparent i es vol una valoració directa, sense retrocés ni filtrat.",
      p_sel_3: "Ag⁺ en un aliatge (moneda) dissolt en HNO₃.",
      p_sel_4: "CN⁻ en un bany galvànic a pH 12.",
      p_sel_5: "Cl⁻ en una dilució d'aigua de mar (≈ 0,05 M) a pH 8, sense colorants.",
      p_sel_6: "Zn²⁺ en una mostra de llautó dissolta en medi àcid.",
      p_sx_1: "Mohr no funciona per davall de pH 7 (el CrO₄²⁻ es protona). En medi àcid s'usa Volhard per retrocés, filtrant l'AgCl o recobrint-lo.",
      p_sx_2: "L'AgI adsorbeix cromat, així que Mohr no serveix. Amb eosina (Fajans) el punt final és directe i ràpid.",
      p_sx_3: "La plata es valora directament amb SCN⁻ i Fe³⁺ en medi HNO₃: és l'aplicació clàssica de Volhard.",
      p_sx_4: "El cianur es valora amb Ag⁺ en medi bàsic: primer Ag(CN)₂⁻ i després terbolesa d'Ag[Ag(CN)₂] (Liebig).",
      p_sx_5: "Amb pH 8 i dissolució incolora, Mohr és adequat: l'AgCl és menys soluble que l'Ag₂CrO₄ i la concentració és suficient.",
      p_sx_6: "El Zn²⁺ precipita amb ferrocianur; el punt final es detecta amb difenilamina (indicador redox).",
      p_s_alpha: "Coeficients de reacció paràsita", p_s_eq: "Càlcul",
      p_stp_veq: "Volum d'equivalència", p_stp_reg: "Regió de la corba", p_stp_pre: "Abans del P.E.: excés de {X}", p_stp_pe: "Al P.E.", p_stp_post: "Després del P.E.: excés d'Ag⁺"
    },
    en: {
      p_intro: "Solve the problem by hand and check your result. Each time you press “New statement” the data change.",
      p_type_curve: "Titration curve", p_type_kps: "Conditional K′sp", p_type_mohr: "Mohr error", p_type_mix: "Anion mixture", p_type_volhard: "Volhard back titration", p_type_sel: "Choose a method",
      p_level: "Level", p_l1: "Basic", p_l2: "Intermediate", p_l3: "Advanced",
      p_ans: "Your answer", p_check: "Check", p_new: "New statement", p_hint: "Hint", p_sol: "Show solution", p_hideSol: "Hide solution",
      p_ok: "Correct.", p_bad: "Does not match.", p_close: "Close: check your figures.", p_empty: "Enter a number to check.",
      p_score: "Correct", p_of: "of", p_solT: "Step-by-step solution", p_res: "Result",
      p_tolAbs: "A tolerance of ±{x} is accepted.", p_tolRel: "A relative tolerance of {x} % is accepted.", p_tolLog: "An error of ±{x} logarithmic units is accepted (you can type 1.2e-5).",
      p_pick: "Choose the most suitable method:",
      p_curve_s: "{V0} mL of {X} {CA} M are titrated with {CB} M AgNO₃ (pH 7, no other side reactions). Calculate pAg after adding {v} mL of titrant ({f} of the equivalence volume).",
      p_curve_h: "First decide which region of the curve you are in (before, at or after the E.P.) and write the corresponding mass balance.",
      p_mohr_s: "{V0} mL of {X} {C} M are titrated with {C} M AgNO₃ by the Mohr method. Total [CrO₄²⁻] = {cr} M and Ag₂CrO₄ is visible when 1·10⁻⁵ M has precipitated. pH = {pH}. Calculate the titration error (%). Data: pKsp(Ag₂CrO₄) = 11.95; CrO₄²⁻ + H⁺: log K = 6.5; HCrO₄⁻ + H⁺: log K = −1; Ag⁺/OH⁻: log K = −11.7.",
      p_mohr_h: "Steps: chromate α → K′sp(Ag₂CrO₄) → pAg′ at the end point → Ag and X mass balance at the end point → E<sub>r</sub>.",
      p_mix_s: "A solution contains {X1} {C1} M and {X2} {C2} M and is titrated with AgNO₃. What percentage of the first anion to precipitate remains unprecipitated when the second one starts to precipitate? (pH 7, no side reactions).",
      p_mix_h: "When the second anion starts to precipitate, [Ag⁺] is fixed by its solubility product and its concentration is the initial (diluted) one.",
      p_volhard_s: "{X} is determined by back titration (Volhard method): excess Ag⁺ and titration of the surplus with SCN⁻. Calculate log K for AgX + SCN⁻ ⇄ AgSCN + X⁻ with X = {X} and say from the result whether the AgX must be filtered. Enter log K. Data: pKsp(AgSCN) = 11.97; pKsp({X}) = {pKs}.",
      p_volhard_h: "K = Ksp(AgX)/Ksp(AgSCN). If K &gt; 1, SCN⁻ attacks the precipitate.",
      p_volhard_filter: "The AgX must be filtered or coated (K &gt; 1).", p_volhard_nofilter: "No need to filter (K &lt; 1).",
      p_sel_h: "Think about the pH, the type of end point and which anion is titrated.",
      p_o_mohr: "Mohr", p_o_volhard: "Volhard", p_o_fajans: "Fajans", p_o_liebig: "Liebig (CN⁻)", p_o_redox: "Ferrocyanide + redox indicator",
      p_sel_1: "Cl⁻ in a white wine of pH 3 that cannot be neutralised.",
      p_sel_2: "I⁻ in a clear neutral solution when a direct titration is wanted, with no back titration or filtration.",
      p_sel_3: "Ag⁺ in an alloy (coin) dissolved in HNO₃.",
      p_sel_4: "CN⁻ in a plating bath at pH 12.",
      p_sel_5: "Cl⁻ in a dilution of seawater (≈ 0.05 M) at pH 8, with no dyes.",
      p_sel_6: "Zn²⁺ in a brass sample dissolved in acid.",
      p_sx_1: "Mohr fails below pH 7 (CrO₄²⁻ is protonated). In acid medium use back-titration Volhard, filtering the AgCl or coating it.",
      p_sx_2: "AgI adsorbs chromate, so Mohr is not suitable. With eosin (Fajans) the end point is direct and fast.",
      p_sx_3: "Silver is titrated directly with SCN⁻ and Fe³⁺ in HNO₃ medium: the classical application of Volhard.",
      p_sx_4: "Cyanide is titrated with Ag⁺ in basic medium: Ag(CN)₂⁻ first and then Ag[Ag(CN)₂] turbidity (Liebig).",
      p_sx_5: "At pH 8 and a colourless solution, Mohr is suitable: AgCl is less soluble than Ag₂CrO₄ and the concentration is sufficient.",
      p_sx_6: "Zn²⁺ precipitates with ferrocyanide; the end point is detected with diphenylamine (redox indicator).",
      p_s_alpha: "Side-reaction coefficients", p_s_eq: "Calculation",
      p_stp_veq: "Equivalence volume", p_stp_reg: "Region of the curve", p_stp_pre: "Before the E.P.: excess of {X}", p_stp_pe: "At the E.P.", p_stp_post: "After the E.P.: excess of Ag⁺"
    }
  });

  /* PRNG con semilla */
  function rng(seed) { var a = seed * 2654435761 >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t1 = Math.imul(a ^ a >>> 15, 1 | a); t1 = t1 + Math.imul(t1 ^ t1 >>> 7, 61 | t1) ^ t1; return ((t1 ^ t1 >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function fx(x) { return '<div class="fx">' + x + '</div>'; }
  function sc(x, n) { return SIM.auto(x, n == null ? 3 : n); }
  var lg = E.lg;
  var LAB = { Cl: "Cl⁻", Br: "Br⁻", I: "I⁻", SCN: "SCN⁻" };

  function gen(type, seed) {
    var r = rng(seed * 97 + TYPES.indexOf(type) * 13 + 5), P = {}, p = {};
    p.type = type;
    if (type === "curve") {
      var an = pick(r, ["Cl", "Br", "I", "SCN"]), CA = pick(r, [0.05, 0.1]), CB = pick(r, [0.05, 0.1]), V0 = pick(r, [25, 50]), f = pick(r, [0.5, 0.9, 1, 1.1, 1.5]);
      var K = Math.pow(10, -E.ANIONS[an].pKs), sys = E.makeSys([{ C: CA, K: K }], CB, V0), veq = CA * V0 / CB, v = f * veq, st = E.solve(sys, v);
      p.stmt = t("p_curve_s", { V0: V0, X: E.ANIONS[an].plain, CA: SIM.fmt(CA, 3), CB: SIM.fmt(CB, 3), v: SIM.fmt(v, 2), f: f === 1 ? "100 %" : Math.round(f * 100) + " %" });
      p.hint = t("p_curve_h"); p.ans = st.pT; p.tol = { abs: 0.05 }; p.unit = "pAg";
      var pKs = E.ANIONS[an].pKs, s = fx("v<sub>eq</sub> = C<sub>X</sub>V<sub>0</sub>/C<sub>Ag</sub> = " + SIM.fmt(CA, 3) + "&middot;" + V0 + "/" + SIM.fmt(CB, 3) + " = " + SIM.fmt(veq, 2) + " mL &nbsp;&rarr;&nbsp; v/v<sub>eq</sub> = " + SIM.fmt(f, 2));
      if (f < 1) {
        var x = (CA * V0 - CB * v) / (V0 + v);
        s += '<p class="hint">' + t("p_stp_pre", { X: E.ANIONS[an].plain }) + '</p>' + fx("[X<sup>&minus;</sup>] = (C<sub>X</sub>V<sub>0</sub> &minus; C<sub>Ag</sub>v)/(V<sub>0</sub> + v) = " + sc(x, 3) + " M") + fx("pX = " + SIM.fmt(-lg(x), 2) + " &nbsp;&rarr;&nbsp; pAg = pK<sub>ps</sub> &minus; pX = " + SIM.fmt(pKs, 2) + " &minus; " + SIM.fmt(-lg(x), 2) + " = <b>" + SIM.fmt(st.pT, 2) + "</b>");
      } else if (f === 1) {
        s += '<p class="hint">' + t("p_stp_pe") + '</p>' + fx("pAg = &frac12; pK<sub>ps</sub> = &frac12;&middot;" + SIM.fmt(pKs, 2) + " = <b>" + SIM.fmt(st.pT, 2) + "</b>");
      } else {
        var a = (CB * v - CA * V0) / (V0 + v);
        s += '<p class="hint">' + t("p_stp_post") + '</p>' + fx("[Ag<sup>+</sup>] = (C<sub>Ag</sub>v &minus; C<sub>X</sub>V<sub>0</sub>)/(V<sub>0</sub> + v) = " + sc(a, 3) + " M &nbsp;&rarr;&nbsp; pAg = <b>" + SIM.fmt(st.pT, 2) + "</b>");
      }
      p.steps = s; p.level = 1;
    } else if (type === "mohr") {
      var am = pick(r, ["Cl", "Br"]), C = pick(r, [0.05, 0.1]), V0m = pick(r, [25, 50]), cr = pick(r, [0.001, 0.005, 0.01]), pHm = pick(r, [7, 8, 9]);
      var o = E.mohr({ an: am, CX: C, V0: V0m, CAg: C, Cind: cr, pH: pHm, plim: 1e-5, CNH3: 0 });
      p.stmt = t("p_mohr_s", { V0: V0m, X: LAB[am], C: SIM.fmt(C, 3), cr: SIM.fmt(cr, 3), pH: SIM.fmt(pHm, 1) });
      p.hint = t("p_mohr_h"); p.ans = o.Er; p.tol = { rel: 0.12, abs: 0.01 }; p.unit = "E<sub>r</sub> (%)"; p.level = 3;
      p.steps = fx("&alpha;<sub>CrO<sub>4</sub></sub> = 1 + 10<sup>6,5 &minus; pH</sup> + 10<sup>5,5 &minus; 2pH</sup> = " + sc(o.aCr, 3) + " &nbsp;; &nbsp; &alpha;<sub>Ag</sub> = " + sc(o.aAg, 3)) +
        fx("K′<sub>ps</sub>(Ag<sub>2</sub>CrO<sub>4</sub>) = 10<sup>&minus;11,95</sup>&alpha;<sub>Ag</sub><sup>2</sup>&alpha;<sub>CrO<sub>4</sub></sub> = " + sc(o.Kcr, 3)) +
        fx("[CrO<sub>4</sub>′] = C &minus; p = " + SIM.fmt(cr, 3) + " &minus; 1&middot;10<sup>&minus;5</sup> &asymp; " + sc(o.CrF, 4) + " M &nbsp;&rarr;&nbsp; [Ag′]<sub>f</sub> = &radic;(K′<sub>ps</sub>/[CrO<sub>4</sub>′]) = " + sc(o.agF, 3) + " M (pAg′<sub>f</sub> = " + SIM.fmt(o.pAgF, 2) + ")") +
        fx("[X′]<sub>f</sub> = K′<sub>ps</sub>(AgX)/[Ag′]<sub>f</sub> = " + sc(o.xF, 3) + " M") +
        fx("C<sub>Ag</sub>v/(v+V<sub>0</sub>) = [Ag′]<sub>f</sub> + C<sub>X</sub>V<sub>0</sub>/(v+V<sub>0</sub>) &minus; [X′]<sub>f</sub> + 2p &nbsp;&rarr;&nbsp; v<sub>f</sub> = " + SIM.fmt(o.vf, 3) + " mL") +
        fx("E<sub>r</sub> = (v<sub>f</sub> &minus; v<sub>eq</sub>)/v<sub>eq</sub> &times; 100 = (" + SIM.fmt(o.vf, 3) + " &minus; " + SIM.fmt(o.veq, 2) + ")/" + SIM.fmt(o.veq, 2) + " &times; 100 = <b>" + SIM.fmt(o.Er, 3) + " %</b>");
    } else if (type === "sel") {
      var qs = [{ q: 1, ok: "volhard" }, { q: 2, ok: "fajans" }, { q: 3, ok: "volhard" }, { q: 4, ok: "liebig" }, { q: 5, ok: "mohr" }, { q: 6, ok: "redox" }];
      var q = qs[Math.floor(r() * qs.length)];
      p.mcq = true; p.q = q.q; p.okId = q.ok; p.stmt = t("p_sel_" + q.q); p.hint = t("p_sel_h"); p.level = 1;
      p.opts = ["mohr", "volhard", "fajans", "liebig", "redox"];
      p.steps = '<p class="hint">' + t("p_sx_" + q.q) + '</p>';
    }
    return p;
  }

  function cur() { return gen(S.type, S.seed[S.type]); }
  function levelOf(p) { return t("p_l" + p.level); }
  function tolText(p) {
    if (p.mcq) return "";
    if (p.tol.log) return t("p_tolLog", { x: SIM.fmt(p.tol.log, 2) });
    if (p.tol.rel) return t("p_tolRel", { x: Math.round(p.tol.rel * 100) });
    return t("p_tolAbs", { x: SIM.fmt(p.tol.abs, 2) });
  }
  function judge(p, u) {
    if (p.tol.log) { if (!(u > 0)) return "bad"; var d = Math.abs(lg(u) - lg(p.ans)); return d <= p.tol.log ? "ok" : (d <= 2 * p.tol.log ? "close" : "bad"); }
    var tolv = p.tol.rel ? Math.max(p.tol.abs || 0, p.tol.rel * Math.abs(p.ans)) : p.tol.abs, d2 = Math.abs(u - p.ans);
    return d2 <= tolv ? "ok" : (d2 <= 2.5 * tolv ? "close" : "bad");
  }
  function ansTxt(p) { return p.tol.log ? SIM.sci(p.ans, 2) + " %" : SIM.fmt(p.ans, p.unit === "E<sub>r</sub> (%)" ? 3 : 2) + (p.unit === "E<sub>r</sub> (%)" ? " %" : ""); }

  function build() {
    var p = cur(), h = '<section class="panel main wide"><div class="panel-head"><h2>' + t("tabProb") + '</h2><span class="muted">' + t("p_score") + ': <b class="mono" id="p-score">' + S.score.ok + ' ' + t("p_of") + ' ' + S.score.tot + '</b></span></div><p class="hint pad">' + t("p_intro") + '</p>' +
      '<div class="chips" role="group">' + TYPES.map(function (k) { return '<button type="button" class="chipbtn" data-action="ptype" data-v="' + k + '" aria-pressed="' + (S.type === k) + '">' + t("p_type_" + k) + '</button>'; }).join("") + '</div>' +
      '<div class="prob"><div class="prob-h"><span class="chip">' + t("p_level") + ': ' + levelOf(p) + '</span></div><p class="stmt" id="p-stmt">' + p.stmt + '</p>';
    if (p.mcq) {
      h += '<div class="opts" role="radiogroup" aria-label="' + t("p_pick") + '">' + p.opts.map(function (o) {
        var cls = "opt", picked = S.pick === o;
        if (S.res) { if (o === p.okId) cls += " right"; else if (picked) cls += " wrong"; }
        return '<button type="button" class="' + cls + '" role="radio" aria-checked="' + picked + '" data-action="popt" data-v="' + o + '"' + (S.res ? " disabled" : "") + '>' + t("p_o_" + o) + '</button>';
      }).join("") + '</div>';
    } else {
      h += '<div class="ansrow"><label class="f"><span>' + t("p_ans") + ' (' + p.unit + ')</span><input type="text" inputmode="decimal" class="nb" id="p-in" autocomplete="off" value="' + (S.val || "") + '"></label>' +
        '<button type="button" class="btn" data-action="pcheck">' + t("p_check") + '</button></div><p class="hint">' + tolText(p) + '</p>';
    }
    h += '<div id="p-fb" aria-live="polite">' + fb(p) + '</div><div class="actions"><button type="button" class="btn ghost" data-action="phint" aria-expanded="' + S.hint + '">' + t("p_hint") + '</button>' +
      '<button type="button" class="btn ghost" data-action="psol" aria-expanded="' + S.shown + '">' + (S.shown ? t("p_hideSol") : t("p_sol")) + '</button><button type="button" class="btn" data-action="pnew">' + t("p_new") + '</button></div>' +
      (S.hint ? '<div class="markrow warn"><b>?</b><span>' + p.hint + '</span></div>' : "") +
      (S.shown ? '<div class="sol"><h3 class="sub">' + t("p_solT") + '</h3>' + p.steps + '<p class="ansfinal"><b>' + t("p_res") + ':</b> ' + (p.mcq ? t("p_o_" + p.okId) : ansTxt(p)) + '</p></div>' : "") + '</div></section>';
    return h;
  }
  function fb(p) {
    if (!S.res) return "";
    var k = S.res === "ok" ? "ok" : (S.res === "close" ? "warn" : "bad");
    var txt = S.res === "ok" ? t("p_ok") : (S.res === "close" ? t("p_close") : t("p_bad"));
    if (p.mcq) txt += " " + t("p_sx_" + p.q);
    return '<div class="markrow ' + k + '"><b>' + (k === "ok" ? "✓" : (k === "warn" ? "!" : "✕")) + '</b><span>' + txt + '</span></div>';
  }
  function reset() { S.res = null; S.val = ""; S.shown = false; S.hint = false; S.pick = null; S.counted = false; }
  function count(ok) { if (!S.counted) { S.score.tot++; if (ok) S.score.ok++; S.counted = true; } }

  SIM.register({
    id: "prob", build: build,
    action: function (a, el) {
      var p = cur();
      if (a === "ptype") { S.type = el.getAttribute("data-v"); reset(); SIM.showTab("prob", true); }
      else if (a === "pnew") { S.seed[S.type]++; reset(); SIM.showTab("prob", true); }
      else if (a === "phint") { S.hint = !S.hint; SIM.showTab("prob", true); }
      else if (a === "psol") { S.shown = !S.shown; var inp = SIM.$("p-in"); if (inp) S.val = inp.value; SIM.showTab("prob", true); }
      else if (a === "pcheck") {
        var inp2 = SIM.$("p-in"), u = parseFloat(String(inp2.value).replace(",", "."));
        S.val = inp2.value;
        if (!isFinite(u)) { SIM.$("p-fb").innerHTML = '<div class="markrow warn"><b>!</b><span>' + t("p_empty") + '</span></div>'; return; }
        S.res = judge(p, u); count(S.res === "ok"); SIM.showTab("prob", true);
        var f2 = SIM.$("p-in"); if (f2) f2.focus();
      } else if (a === "popt") {
        S.pick = el.getAttribute("data-v"); S.res = S.pick === p.okId ? "ok" : "bad"; count(S.res === "ok"); SIM.showTab("prob", true);
      }
    },
    input: function () { }
  });
})();
