/* ===========================================================
   Diagramas de zonas de predominio ácido-base — Química Analítica I
   =========================================================== */
(function () {
  "use strict";

  var LANG = "es";
  var LOC_LANG = { es: "es-ES", va: "ca-ES", en: "en-GB" };
  var PALETTE = ["--accent", "--accent-2", "--series-b", "--series-c", "--series-d"];

  /* ============================================================
     1. TEXTOS (ES / VA / EN)
     ============================================================ */

  var T = {
    es: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Diagramas de zonas de predominio ácido-base",
      sub: "Elige un sistema ácido-base real o uno personalizado y explora, en tiempo real, el diagrama lineal de zonas de predominio y el diagrama de distribución de especies.",
      footer1: "Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma",

      panelA_title: "Configura tu sistema ácido-base",
      panelA_desc: "Elige un ácido o base de la lista (o un sistema personalizado) y ajusta, si quieres, sus valores de pKa.",
      lbl_system: "Sistema ácido-base",
      lbl_nprotons: "Número de protones ionizables (n)",
      lbl_pkavalues: "Valores de pKa",
      note_resorted: "Los valores se han reordenado de menor a mayor para mantener la secuencia de especies.",
      th_step: "Paso k",
      th_step_i: "Paso i",
      th_step_j: "j",
      th_equilibrium: "Equilibrio",
      th_pka: "pKa",
      th_ka: "Ka",
      th_beta: "βk",
      th_logbeta: "log βk",
      cap_acid: "Equilibrios de acidez",
      cap_acid_hint: "Pérdida sucesiva de protones (Ka)",
      cap_prot: "Equilibrios de protonación consecutivos",
      cap_prot_hint: "Captación de los protones uno a uno (K), empezando por la especie totalmente desprotonada",
      cap_beta: "Equilibrios de protonación acumulados",
      cap_beta_hint: "Captación global de j protones a la vez (β)",
      note_knumbering: "Ojo con la numeración: las constantes de protonación se numeran en sentido inverso a las de acidez (K1 = 1/Ka(n), K2 = 1/Ka(n−1), …), porque la protonación empieza en la especie totalmente desprotonada.",
      lbl_phwork: "pH de trabajo",
      lbl_ph_short: "pH",
      ariaPhSlider: "Selecciona el pH de trabajo",
      lbl_predominant: "Especie predominante",
      predom_flag: "predomina",
      lbl_viewmode: "Modo de visualización",
      mode_delta: "Fracción molar (δ)",
      mode_conc: "Concentración",
      lbl_analytical_c: "C =",
      note_conc: "En modo concentración, [especie] = δᵢ · C.",

      th_direct: "Forma directa",
      th_log: "Forma logarítmica",
      lbl_denominator_beta: "Denominador común, en función de β (Dβ)",

      grp_mono: "Sistemas monopróticos",
      grp_di: "Sistemas dipróticos",
      grp_tri: "Sistemas tripróticos",
      grp_tetra: "Sistemas tetrapróticos",
      opt_custom: "Personalizado (introduce tus propios pKa)",

      panelB_title: "Diagrama lineal de zonas de predominio",
      panelB_desc: "Cada frontera entre zonas coincide con un valor de pKa: a la izquierda predomina la especie más protonada; a la derecha, la menos protonada.",
      ariaZone: "Diagrama lineal de zonas de predominio en función del pH",

      panelC_title: "Diagrama de distribución de especies",
      panelC_desc: "Elige arriba si quieres ver la fracción molar (δ) o la concentración de cada especie frente al pH. Las fracciones molares de todas las especies suman siempre 1. Las líneas verticales discontinuas grises señalan los valores de pKa; la roja, el pH de trabajo.",
      ariaDist: "Diagrama de distribución de especies frente al pH",

      panelD_title: "Fracciones molares: expresiones generales",
      panelD_desc: "Expresiones generales para un sistema con n protones ionizables, válidas para cualquier valor de pKa.",
      lbl_denominator: "Denominador común (D)",
      lbl_fracof: "Fracción molar de",

      hint_axis: "El eje de pH se representa fijo entre 0 y 14, el intervalo habitual en disolución acuosa.",

      c_acetic: "Ácido acético", c_arsenic: "Ácido arsénico", c_arsenious: "Ácido arsenioso",
      c_benzoic: "Ácido benzoico", c_boric: "Ácido bórico", c_carbonic: "Ácido carbónico", c_citric: "Ácido cítrico",
      c_edta: "Ácido etilendiaminotetraacético (AEDT)", c_formic: "Ácido fórmico",
      c_phosphoric: "Ácido fosfórico", c_ophthalic: "Ácido o-ftálico", c_maleic: "Ácido maleico",
      c_oxalic: "Ácido oxálico", c_phydroxybenzoic: "Ácido p-hidroxibenzoico",
      c_sulfamic: "Ácido sulfámico", c_sulfuric: "Ácido sulfúrico", c_tartaric: "Ácido tartárico",
      c_hcn: "Cianuro de hidrógeno", c_hf: "Fluoruro de hidrógeno", c_ammonium: "Ion amonio",
      c_benzylammonium: "Ion bencilamonio", c_h2s: "Sulfuro de hidrógeno"
    },

    va: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Diagrames de zones de predomini àcid-base",
      sub: "Tria un sistema àcid-base real o un de personalitzat i explora, en temps real, el diagrama lineal de zones de predomini i el diagrama de distribució d'espècies.",
      footer1: "Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma",

      panelA_title: "Configura el teu sistema àcid-base",
      panelA_desc: "Tria un àcid o base de la llista (o un sistema personalitzat) i ajusta, si vols, els seus valors de pKa.",
      lbl_system: "Sistema àcid-base",
      lbl_nprotons: "Nombre de protons ionitzables (n)",
      lbl_pkavalues: "Valors de pKa",
      note_resorted: "Els valors s'han reordenat de menor a major per a mantindre la seqüència d'espècies.",
      th_step: "Pas k",
      th_step_i: "Pas i",
      th_step_j: "j",
      th_equilibrium: "Equilibri",
      th_pka: "pKa",
      th_ka: "Ka",
      th_beta: "βk",
      th_logbeta: "log βk",
      cap_acid: "Equilibris d'acidesa",
      cap_acid_hint: "Pèrdua successiva de protons (Ka)",
      cap_prot: "Equilibris de protonació consecutius",
      cap_prot_hint: "Captació dels protons un a un (K), començant per l'espècie totalment desprotonada",
      cap_beta: "Equilibris de protonació acumulats",
      cap_beta_hint: "Captació global de j protons alhora (β)",
      note_knumbering: "Compte amb la numeració: les constants de protonació es numeren en sentit invers a les d'acidesa (K1 = 1/Ka(n), K2 = 1/Ka(n−1), …), perquè la protonació comença en l'espècie totalment desprotonada.",
      lbl_phwork: "pH de treball",
      lbl_ph_short: "pH",
      ariaPhSlider: "Selecciona el pH de treball",
      lbl_predominant: "Espècie predominant",
      predom_flag: "predomina",
      lbl_viewmode: "Mode de visualització",
      mode_delta: "Fracció molar (δ)",
      mode_conc: "Concentració",
      lbl_analytical_c: "C =",
      note_conc: "En mode concentració, [espècie] = δᵢ · C.",

      th_direct: "Forma directa",
      th_log: "Forma logarítmica",
      lbl_denominator_beta: "Denominador comú, en funció de β (Dβ)",

      grp_mono: "Sistemes monopròtics",
      grp_di: "Sistemes dipròtics",
      grp_tri: "Sistemes tripròtics",
      grp_tetra: "Sistemes tetrapròtics",
      opt_custom: "Personalitzat (introdueix els teus propis pKa)",

      panelB_title: "Diagrama lineal de zones de predomini",
      panelB_desc: "Cada frontera entre zones coincideix amb un valor de pKa: a l'esquerra predomina l'espècie més protonada; a la dreta, la menys protonada.",
      ariaZone: "Diagrama lineal de zones de predomini en funció del pH",

      panelC_title: "Diagrama de distribució d'espècies",
      panelC_desc: "Tria a dalt si vols veure la fracció molar (δ) o la concentració de cada espècie enfront del pH. Les fraccions molars de totes les espècies sumen sempre 1. Les línies verticals discontínues grises assenyalen els valors de pKa; la roja, el pH de treball.",
      ariaDist: "Diagrama de distribució d'espècies enfront del pH",

      panelD_title: "Fraccions molars: expressions generals",
      panelD_desc: "Expressions generals per a un sistema amb n protons ionitzables, vàlides per a qualsevol valor de pKa.",
      lbl_denominator: "Denominador comú (D)",
      lbl_fracof: "Fracció molar de",

      hint_axis: "L'eix de pH es representa fix entre 0 i 14, l'interval habitual en dissolució aquosa.",

      c_acetic: "Àcid acètic", c_arsenic: "Àcid arsènic", c_arsenious: "Àcid arseniós",
      c_benzoic: "Àcid benzoic", c_boric: "Àcid bòric", c_carbonic: "Àcid carbònic", c_citric: "Àcid cítric",
      c_edta: "Àcid etilendiaminotetraacètic (AEDT)", c_formic: "Àcid fòrmic",
      c_phosphoric: "Àcid fosfòric", c_ophthalic: "Àcid o-ftàlic", c_maleic: "Àcid maleic",
      c_oxalic: "Àcid oxàlic", c_phydroxybenzoic: "Àcid p-hidroxibenzoic",
      c_sulfamic: "Àcid sulfàmic", c_sulfuric: "Àcid sulfúric", c_tartaric: "Àcid tartàric",
      c_hcn: "Cianur d'hidrogen", c_hf: "Fluorur d'hidrogen", c_ammonium: "Ió amoni",
      c_benzylammonium: "Ió bencilamoni", c_h2s: "Sulfur d'hidrogen"
    },

    en: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Acid–base predominance-zone diagrams",
      sub: "Choose a real acid–base system or a custom one, and explore, in real time, the linear predominance-zone diagram and the species distribution diagram.",
      footer1: "Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",
      ariaLang: "Language",

      panelA_title: "Set up your acid–base system",
      panelA_desc: "Choose an acid or base from the list (or a custom system) and, if you like, adjust its pKa values.",
      lbl_system: "Acid–base system",
      lbl_nprotons: "Number of ionisable protons (n)",
      lbl_pkavalues: "pKa values",
      note_resorted: "The values have been re-sorted in increasing order to keep the species sequence consistent.",
      th_step: "Step k",
      th_step_i: "Step i",
      th_step_j: "j",
      th_equilibrium: "Equilibrium",
      th_pka: "pKa",
      th_ka: "Ka",
      th_beta: "βk",
      th_logbeta: "log βk",
      cap_acid: "Acidity equilibria",
      cap_acid_hint: "Successive loss of protons (Ka)",
      cap_prot: "Stepwise protonation equilibria",
      cap_prot_hint: "Uptake of protons one at a time (K), starting from the fully deprotonated species",
      cap_beta: "Cumulative protonation equilibria",
      cap_beta_hint: "Overall uptake of j protons at once (β)",
      note_knumbering: "Mind the numbering: the protonation constants are numbered in the opposite direction to the acidity constants (K1 = 1/Ka(n), K2 = 1/Ka(n−1), …), because protonation starts from the fully deprotonated species.",
      lbl_phwork: "Working pH",
      lbl_ph_short: "pH",
      ariaPhSlider: "Select the working pH",
      lbl_predominant: "Predominant species",
      predom_flag: "predominant",
      lbl_viewmode: "Display mode",
      mode_delta: "Molar fraction (δ)",
      mode_conc: "Concentration",
      lbl_analytical_c: "C =",
      note_conc: "In concentration mode, [species] = δᵢ · C.",

      th_direct: "Direct form",
      th_log: "Logarithmic form",
      lbl_denominator_beta: "Common denominator, in terms of β (Dβ)",

      grp_mono: "Monoprotic systems",
      grp_di: "Diprotic systems",
      grp_tri: "Triprotic systems",
      grp_tetra: "Tetraprotic systems",
      opt_custom: "Custom (enter your own pKa values)",

      panelB_title: "Linear predominance-zone diagram",
      panelB_desc: "Each boundary between zones coincides with a pKa value: the most protonated species predominates to the left, the least protonated to the right.",
      ariaZone: "Linear predominance-zone diagram as a function of pH",

      panelC_title: "Species distribution diagram",
      panelC_desc: "Choose above whether to show the molar fraction (δ) or the concentration of each species versus pH. The molar fractions of all species always add up to 1. The grey dashed vertical lines mark the pKa values; the red one marks the working pH.",
      ariaDist: "Species distribution diagram versus pH",

      panelD_title: "Molar fractions: general expressions",
      panelD_desc: "General expressions for a system with n ionisable protons, valid for any pKa values.",
      lbl_denominator: "Common denominator (D)",
      lbl_fracof: "Molar fraction of",

      hint_axis: "The pH axis is shown fixed between 0 and 14, the usual range in aqueous solution.",

      c_acetic: "Acetic acid", c_arsenic: "Arsenic acid", c_arsenious: "Arsenious acid",
      c_benzoic: "Benzoic acid", c_boric: "Boric acid", c_carbonic: "Carbonic acid", c_citric: "Citric acid",
      c_edta: "Ethylenediaminetetraacetic acid (EDTA)", c_formic: "Formic acid",
      c_phosphoric: "Phosphoric acid", c_ophthalic: "o-Phthalic acid", c_maleic: "Maleic acid",
      c_oxalic: "Oxalic acid", c_phydroxybenzoic: "p-Hydroxybenzoic acid",
      c_sulfamic: "Sulfamic acid", c_sulfuric: "Sulfuric acid", c_tartaric: "Tartaric acid",
      c_hcn: "Hydrogen cyanide", c_hf: "Hydrogen fluoride", c_ammonium: "Ammonium ion",
      c_benzylammonium: "Benzylammonium ion", c_h2s: "Hydrogen sulfide"
    }
  };

  function t(key, vars) {
    var dict = T[LANG] || T.es;
    var s = dict[key] !== undefined ? dict[key] : (T.es[key] !== undefined ? T.es[key] : key);
    if (vars) { for (var k in vars) { s = s.split("{" + k + "}").join(vars[k]); } }
    return s;
  }

  /* ============================================================
     2. SISTEMAS ÁCIDO-BASE REALES
     (fuente: tabla de constantes de disociación de ácidos en agua
     aportada por la profesora; pKa referidos a 25 ºC / fuerza iónica ~0)
     Cada "species" va de la especie más protonada (pos. 0) a la más
     desprotonada (pos. n), usando una notación compacta: "_" = subíndice,
     "^" = superíndice (carga).
     ============================================================ */

  var COMPOUNDS = [
    { key: "acetic", n: 1, nameKey: "c_acetic", pKa: [4.757], species: ["CH_3COOH", "CH_3COO^-"] },
    { key: "benzoic", n: 1, nameKey: "c_benzoic", pKa: [4.212], species: ["C_6H_5COOH", "C_6H_5COO^-"] },
    { key: "boric", n: 1, nameKey: "c_boric", pKa: [9.234], species: ["H_3BO_3", "H_2BO_3^-"] },
    { key: "formic", n: 1, nameKey: "c_formic", pKa: [3.752], species: ["HCOOH", "HCOO^-"] },
    { key: "sulfamic", n: 1, nameKey: "c_sulfamic", pKa: [0.998], species: ["H_2NSO_3H", "H_2NSO_3^-"] },
    { key: "sulfuric", n: 1, nameKey: "c_sulfuric", pKa: [1.921], species: ["H_2SO_4", "HSO_4^-"] },
    { key: "hcn", n: 1, nameKey: "c_hcn", pKa: [9.2], species: ["HCN", "CN^-"] },
    { key: "hf", n: 1, nameKey: "c_hf", pKa: [3.20], species: ["HF", "F^-"] },
    { key: "ammonium", n: 1, nameKey: "c_ammonium", pKa: [9.245], species: ["NH_4^+", "NH_3"] },
    { key: "benzylammonium", n: 1, nameKey: "c_benzylammonium", pKa: [9.35], species: ["C_6H_5CH_2NH_3^+", "C_6H_5CH_2NH_2"], zoneSpecies: ["BnNH_3^+", "BnNH_2"] },

    { key: "carbonic", n: 2, nameKey: "c_carbonic", pKa: [6.352, 10.33], species: ["H_2CO_3", "HCO_3^-", "CO_3^2-"] },
    { key: "ophthalic", n: 2, nameKey: "c_ophthalic", pKa: [2.95, 5.408], species: ["C_6H_4(COOH)_2", "C_6H_4(COOH)(COO)^-", "C_6H_4(COO)_2^2-"], zoneSpecies: ["H_2Ftal", "HFtal^-", "Ftal^2-"] },
    { key: "maleic", n: 2, nameKey: "c_maleic", pKa: [1.921, 6.225], species: ["HOOCCH=CHCOOH", "HOOCCH=CHCOO^-", "OOCCH=CHCOO^2-"], zoneSpecies: ["H_2Mal", "HMal^-", "Mal^2-"] },
    { key: "oxalic", n: 2, nameKey: "c_oxalic", pKa: [1.271, 4.266], species: ["HOOCCOOH", "HOOCCOO^-", "OOCCOO^2-"], zoneSpecies: ["H_2Ox", "HOx^-", "Ox^2-"] },
    { key: "phydroxybenzoic", n: 2, nameKey: "c_phydroxybenzoic", pKa: [4.582, 9.46], species: ["HOC_6H_4COOH", "HOC_6H_4COO^-", "OC_6H_4COO^2-"], zoneSpecies: ["H_2PHB", "HPHB^-", "PHB^2-"] },
    { key: "tartaric", n: 2, nameKey: "c_tartaric", pKa: [3.036, 4.366], species: ["HOOC(CHOH)_2COOH", "HOOC(CHOH)_2COO^-", "OOC(CHOH)_2COO^2-"], zoneSpecies: ["H_2Tart", "HTart^-", "Tart^2-"] },
    { key: "h2s", n: 2, nameKey: "c_h2s", pKa: [7.05, 12.9], species: ["H_2S", "HS^-", "S^2-"] },

    { key: "arsenic", n: 3, nameKey: "c_arsenic", pKa: [2.2, 6.9, 11.5], species: ["H_3AsO_4", "H_2AsO_4^-", "HAsO_4^2-", "AsO_4^3-"] },
    { key: "arsenious", n: 3, nameKey: "c_arsenious", pKa: [9.2, 12.1, 13.4], species: ["H_3AsO_3", "H_2AsO_3^-", "HAsO_3^2-", "AsO_3^3-"] },
    // Ácido cítrico: solo se consideran los tres protones carboxílicos (el OH
    // alcohólico no se ioniza en el intervalo de pH del agua). pKa a 25 ºC.
    { key: "citric", n: 3, nameKey: "c_citric", pKa: [3.128, 4.761, 6.396],
      species: ["H_3Cit", "H_2Cit^-", "HCit^2-", "Cit^3-"],
      selFormula: "C_3H_4(OH)(COOH)_3" },
    { key: "phosphoric", n: 3, nameKey: "c_phosphoric", pKa: [2.148, 7.198, 12.38], species: ["H_3PO_4", "H_2PO_4^-", "HPO_4^2-", "PO_4^3-"] },

    { key: "edta", n: 4, nameKey: "c_edta", pKa: [1.9, 2.5, 6.3, 11.0], species: ["H_4Y", "H_3Y^-", "H_2Y^2-", "HY^3-", "Y^4-"] }
  ];
  var COMPOUNDS_BY_KEY = {};
  COMPOUNDS.forEach(function (c) { COMPOUNDS_BY_KEY[c.key] = c; });

  /* ============================================================
     3. UTILIDADES NUMÉRICAS Y DE TEXTO
     ============================================================ */

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function round(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
  function fmt(x, d) { if (!isFinite(x)) return "—"; return x.toFixed(d == null ? 3 : d); }
  var SUP_MAP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
  var SUB_MAP = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  function toSup(n) { return String(n).split("").map(function (c) { return SUP_MAP[c] || c; }).join(""); }
  function toSub(n) { return String(n).split("").map(function (c) { return SUB_MAP[c] || c; }).join(""); }
  function visLen(s) { return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]/g, "x").length; }

  function fmtSci(x) {
    if (x === 0 || !isFinite(x)) return "0";
    var exp = Math.floor(Math.log10(Math.abs(x)));
    var mant = x / Math.pow(10, exp);
    if (Math.abs(mant - 10) < 1e-9) { mant = 1; exp += 1; }
    return mant.toFixed(2) + "×10" + toSup(exp);
  }

  function fmtConcVal(x) {
    if (!isFinite(x)) return "—";
    if (x === 0) return "0 M";
    if (Math.abs(x) < 1e-3) return fmtSci(x) + " M";
    return x.toFixed(4) + " M";
  }

  /* ============================================================
     4. QUÍMICA: Ka, β, δ
     ============================================================ */

  function sortedPKa(arr) { return arr.slice().sort(function (a, b) { return a - b; }); }
  function computeKa(pKaArr) { return pKaArr.map(function (p) { return Math.pow(10, -p); }); }

  // beta_j = constante de protonación acumulada para la especie con j protones (j=0..n)
  function computeBetas(KaArr) {
    var n = KaArr.length;
    var betas = [1];
    for (var j = 1; j <= n; j++) {
      var prod = 1;
      for (var k = n - j; k < n; k++) { prod *= KaArr[k]; }
      betas.push(1 / prod);
    }
    return betas;
  }

  // término_j(H) = H^j * Ka1*Ka2*...*Ka(n-j)  ->  delta_j = término_j / Σ términos
  function computeDeltas(KaArr, H) {
    var n = KaArr.length;
    var terms = [];
    for (var j = 0; j <= n; j++) {
      var prod = 1;
      for (var k = 0; k < (n - j); k++) { prod *= KaArr[k]; }
      terms.push(Math.pow(H, j) * prod);
    }
    var D = terms.reduce(function (a, b) { return a + b; }, 0);
    return terms.map(function (term) { return term / D; });
  }

  function kaLabel(idx) { return "K<sub>a" + idx + "</sub>"; }
  function pkaLabel(idx) { return "pK<sub>a" + idx + "</sub>"; }

  // β_j (constante de protonación acumulada, especie con j protones) es el
  // producto de las j últimas constantes de acidez invertidas, es decir:
  // β_j = 1 / (Ka_n·Ka_(n-1)···Ka_(n-j+1))
  function betaKaProductHTML(j, n) {
    if (j === 0) return "1";
    var s = "";
    for (var k = n; k >= n - j + 1; k--) { s += kaLabel(k); }
    return s;
  }
  function betaPKaSumHTML(j, n) {
    if (j === 0) return "0";
    var parts = [];
    for (var k = n; k >= n - j + 1; k--) { parts.push(pkaLabel(k)); }
    return parts.join(" + ");
  }

  // K1, K2, ..., Kj: constantes de protonación numeradas secuencialmente,
  // contando desde la especie totalmente desprotonada (K1 = constante del
  // primer protón añadido = 1/Ka_n; K2 = constante del segundo protón
  // añadido = 1/Ka_(n-1); ...; Ki = 1/Ka_(n-i+1)). OJO: en sistemas
  // polipróticos (n>1) el índice i de Ki NO coincide con el de Ka_i — son
  // dos numeraciones en sentido opuesto, relacionadas por i ↔ (n-i+1).
  // Así: β_j = K1·K2·...·Kj = 1/(Ka_n·Ka_(n-1)···Ka_(n-j+1))
  //      log β_j = log K1 + log K2 + ... + log Kj = pKa_n + pKa_(n-1) + ... + pKa_(n-j+1)
  function kSeqProductHTML(j) {
    if (j === 0) return "1";
    var s = "";
    for (var i = 1; i <= j; i++) { s += "K<sub>" + i + "</sub>"; }
    return s;
  }
  function logKSeqSumHTML(j) {
    if (j === 0) return "0";
    var parts = [];
    for (var i = 1; i <= j; i++) { parts.push("log K<sub>" + i + "</sub>"); }
    return parts.join(" + ");
  }

  /* ============================================================
     5. FÓRMULAS QUÍMICAS: parser compacto "_" (subíndice) / "^" (superíndice)
     ============================================================ */

  function parseFormula(spec) {
    var tokens = [];
    var re = /_(\d+)|\^(\d*[+\-])|([^_^]+)/g;
    var m;
    while ((m = re.exec(spec))) {
      if (m[1] !== undefined) tokens.push({ t: "sub", text: m[1] });
      else if (m[2] !== undefined) tokens.push({ t: "sup", text: m[2].replace("-", "−").replace("+", "+") });
      else tokens.push({ t: "n", text: m[3] });
    }
    return tokens;
  }

  function formulaHTML(spec) {
    return parseFormula(spec).map(function (p) {
      if (p.t === "n") return esc(p.text);
      var tag = p.t === "sub" ? "sub" : "sup";
      return "<" + tag + ">" + esc(p.text) + "</" + tag + ">";
    }).join("");
  }

  function formulaUnicode(spec) {
    return parseFormula(spec).map(function (p) {
      if (p.t === "n") return p.text;
      if (p.t === "sub") return toSub(p.text);
      return toSup(p.text.replace("−", "-"));
    }).join("");
  }

  function formulaSVGTspans(spec, fontSize) {
    var parts = parseFormula(spec);
    var subPx = (fontSize * 0.3);
    var subSize = (fontSize * 0.72).toFixed(1);
    var out = "";
    var shifted = 0;
    parts.forEach(function (p) {
      if (p.t === "n") {
        if (shifted) { out += '<tspan dy="' + (-shifted).toFixed(1) + '">' + esc(p.text) + "</tspan>"; shifted = 0; }
        else out += "<tspan>" + esc(p.text) + "</tspan>";
      } else if (p.t === "sub") {
        out += '<tspan dy="' + subPx.toFixed(1) + '" font-size="' + subSize + '">' + esc(p.text) + "</tspan>";
        shifted = subPx;
      } else {
        out += '<tspan dy="' + (-subPx).toFixed(1) + '" font-size="' + subSize + '">' + esc(p.text) + "</tspan>";
        shifted = -subPx;
      }
    });
    if (shifted) out += '<tspan dy="' + (-shifted).toFixed(1) + '"></tspan>';
    return out;
  }

  // especies genéricas H_nA...A^n- para el modo "personalizado"
  function genericSpeciesSpecs(n) {
    var out = [];
    for (var pos = 0; pos <= n; pos++) {
      var j = n - pos;
      var s = "";
      if (j > 0) { s += "H"; if (j > 1) s += "_" + j; }
      s += "A";
      if (pos > 0) s += "^" + (pos > 1 ? pos : "") + "-";
      out.push(s);
    }
    return out;
  }

  function colorVar(pos) { return "var(" + PALETTE[pos] + ")"; }
  function softFill(pos) { return "color-mix(in srgb, " + colorVar(pos) + " 30%, var(--surface))"; }

  /* ============================================================
     6. ESTADO
     ============================================================ */

  var S = { compoundKey: "phosphoric", n: 3, pKa: [2.148, 7.198, 12.38], ph: 7.00, mode: "delta", C: 0.10 };

  function currentSpecs() {
    if (S.compoundKey === "custom") return genericSpeciesSpecs(S.n);
    var c = COMPOUNDS_BY_KEY[S.compoundKey];
    return c ? c.species : genericSpeciesSpecs(S.n);
  }

  // fórmulas para el diagrama lineal de zonas: se usan abreviaturas cuando la
  // fórmula real es larga y se solaparía en zonas estrechas del diagrama.
  function currentZoneSpecs() {
    if (S.compoundKey === "custom") return genericSpeciesSpecs(S.n);
    var c = COMPOUNDS_BY_KEY[S.compoundKey];
    if (!c) return genericSpeciesSpecs(S.n);
    return c.zoneSpecies || c.species;
  }

  function defaultPKaFor(n, prevPKa) {
    var base = prevPKa && prevPKa.length ? sortedPKa(prevPKa) : [7];
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push(base[i] !== undefined ? base[i] : round((i + 1) * (14 / (n + 1)), 2));
    }
    return sortedPKa(out);
  }

  /* ============================================================
     7. DIAGRAMA LINEAL DE ZONAS DE PREDOMINIO (SVG)
     ============================================================ */

  function buildZoneSVG(n, pKaArr, ph, specs) {
    var width = 880;
    var pad = { l: 46, r: 44, b: 26 };
    var xMin = 0, xMax = 14;
    var innerW = width - pad.l - pad.r;
    var sx = function (v) { return pad.l + (v - xMin) / (xMax - xMin) * innerW; };

    var boundaryInfo = pKaArr.map(function (p, idx) {
      var label = "pKa" + (idx + 1) + " = " + fmt(p, 2);
      return { x: sx(p), label: label, sub: "a" + (idx + 1), val: fmt(p, 2), halfW: visLen(label) * 3 + 5 };
    }).sort(function (a, b) { return a.x - b.x; });
    var lastRightByLevel = [];
    var maxLevel = 0;
    boundaryInfo.forEach(function (e) {
      var level = 0;
      while (lastRightByLevel[level] !== undefined && (e.x - e.halfW) < lastRightByLevel[level] + 6) { level++; }
      e.level = level;
      lastRightByLevel[level] = e.x + e.halfW;
      if (level > maxLevel) maxLevel = level;
    });

    var levelStep = 13;
    var band = 50;
    var pad_t = 20 + maxLevel * levelStep;
    var height = pad_t + band + pad.b;
    var zoneTop = pad_t, zoneBottom = height - pad.b;
    var axisY = zoneBottom;

    var bounds = [xMin].concat(pKaArr).concat([xMax]);

    var zonesEls = "";
    for (var i = 0; i < bounds.length - 1; i++) {
      var pos = i;
      var x0 = sx(bounds[i]), x1 = sx(bounds[i + 1]);
      var w = Math.max(0, x1 - x0);
      zonesEls += '<rect x="' + x0.toFixed(2) + '" y="' + zoneTop.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + (zoneBottom - zoneTop).toFixed(2) + '" style="fill:' + softFill(pos) + ';"></rect>' +
        '<rect x="' + x0.toFixed(2) + '" y="' + (zoneBottom - 3).toFixed(2) + '" width="' + w.toFixed(2) + '" height="3" style="fill:' + colorVar(pos) + ';"></rect>';
      var midX = (x0 + x1) / 2;
      var fs = 13;
      zonesEls += '<text x="' + midX.toFixed(2) + '" y="' + (zoneTop + (zoneBottom - zoneTop) / 2 + 4.5).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:' + fs + 'px;font-weight:600;fill:' + colorVar(pos) + ';">' + formulaSVGTspans(specs[pos], fs) + "</text>";
    }

    var axisLine = '<line x1="' + sx(xMin).toFixed(2) + '" y1="' + axisY.toFixed(2) + '" x2="' + sx(xMax).toFixed(2) + '" y2="' + axisY.toFixed(2) + '" style="stroke:var(--border-strong);stroke-width:1;"></line>';

    var ticks = "";
    for (var pHt = 0; pHt <= 14; pHt += 2) {
      var xt = sx(pHt);
      ticks += '<line x1="' + xt.toFixed(2) + '" y1="' + axisY.toFixed(2) + '" x2="' + xt.toFixed(2) + '" y2="' + (axisY + 4).toFixed(2) + '" style="stroke:var(--border-strong);stroke-width:1;"></line>' +
        '<text x="' + xt.toFixed(2) + '" y="' + (axisY + 15).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-muted);">' + pHt + "</text>";
    }
    ticks += '<text x="' + (width - 2).toFixed(2) + '" y="' + (axisY + 15).toFixed(2) + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-muted);">pH</text>';

    var boundaryEls = boundaryInfo.map(function (e) {
      var labelX = Math.max(e.halfW + 2, Math.min(width - e.halfW - 2, e.x));
      var labelY = (zoneTop - 8) - e.level * levelStep;
      return '<line x1="' + e.x.toFixed(2) + '" y1="' + zoneTop.toFixed(2) + '" x2="' + e.x.toFixed(2) + '" y2="' + axisY.toFixed(2) + '" style="stroke:var(--border-strong);stroke-width:1.3;"></line>' +
        '<text x="' + labelX.toFixed(2) + '" y="' + labelY.toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-secondary);">' +
        'pK<tspan dy="2.2" style="font-size:7.5px;">' + esc(e.sub) + '</tspan><tspan dy="-2.2"> = ' + esc(e.val) + "</tspan></text>";
    }).join("");

    var phX = sx(Math.max(xMin, Math.min(xMax, ph)));
    var phLabel = "pH = " + fmt(ph, 2);
    var phHalfW = visLen(phLabel) * 3.2 + 5;
    var phLabelX = Math.max(phHalfW + 2, Math.min(width - phHalfW - 2, phX));
    var phMarker = '<line x1="' + phX.toFixed(2) + '" y1="' + (zoneTop - 4).toFixed(2) + '" x2="' + phX.toFixed(2) + '" y2="' + (axisY + 4).toFixed(2) + '" style="stroke:var(--critical);stroke-width:2;stroke-dasharray:4 3;"></line>' +
      '<text x="' + phLabelX.toFixed(2) + '" y="' + (height - 5).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10.5px;font-weight:600;fill:var(--critical-ink);">' + esc(phLabel) + "</text>";

    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="' + t("ariaZone") + '" style="min-width:560px;">' +
      zonesEls + axisLine + ticks + boundaryEls + phMarker +
      "</svg>";
  }

  /* ============================================================
     8. DIAGRAMA DE DISTRIBUCIÓN (δ o concentración) vs pH (SVG)
     ============================================================ */

  function distLayout(mode, C) {
    var width = 880, height = 300;
    var pad = { l: 46, r: 44, t: 26, b: 34 };
    var innerW = width - pad.l - pad.r;
    var innerH = height - pad.t - pad.b;
    var maxY = mode === "conc" ? C : 1;
    return {
      width: width, height: height, pad: pad, maxY: maxY,
      sx: function (v) { return pad.l + (v / 14) * innerW; },
      sy: function (v) { return pad.t + innerH - (v / maxY) * innerH; },
      xToPh: function (xVB) { return Math.max(0, Math.min(14, (xVB - pad.l) / innerW * 14)); }
    };
  }

  function buildDistSVG(n, KaArr, ph, mode, C) {
    var L = distLayout(mode, C);
    var width = L.width, height = L.height, pad = L.pad, maxY = L.maxY, sx = L.sx, sy = L.sy;

    var gridVals = [0, 0.25, 0.5, 0.75, 1].map(function (f) { return f * maxY; });
    var gridEls = "";
    gridVals.forEach(function (v) {
      var y = sy(v);
      var label = mode === "conc" ? (Math.abs(v) < 1e-3 && v !== 0 ? fmtSci(v) : v.toFixed(3)) : v.toFixed(2);
      gridEls += '<line x1="' + pad.l + '" y1="' + y.toFixed(2) + '" x2="' + (width - pad.r).toFixed(2) + '" y2="' + y.toFixed(2) + '" style="stroke:var(--border);stroke-width:1;"></line>' +
        '<text x="' + (pad.l - 8).toFixed(2) + '" y="' + (y + 4).toFixed(2) + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10.5px;fill:var(--ink-muted);">' + label + "</text>";
    });
    for (var pHg = 0; pHg <= 14; pHg += 2) {
      var xg = sx(pHg);
      gridEls += '<line x1="' + xg.toFixed(2) + '" y1="' + pad.t + '" x2="' + xg.toFixed(2) + '" y2="' + (height - pad.b).toFixed(2) + '" style="stroke:var(--border);stroke-width:1;"></line>' +
        '<text x="' + xg.toFixed(2) + '" y="' + (height - pad.b + 17).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10.5px;fill:var(--ink-muted);">' + pHg + "</text>";
    }
    gridEls += '<text x="' + (width - 2).toFixed(2) + '" y="' + (height - pad.b + 17).toFixed(2) + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10.5px;fill:var(--ink-muted);">pH</text>';
    gridEls += '<text x="' + pad.l.toFixed(2) + '" y="' + (pad.t - 10).toFixed(2) + '" text-anchor="start" style="font-family:var(--font-mono);font-size:11px;fill:var(--ink-secondary);">' + (mode === "conc" ? "c (M)" : "δ") + "</text>";

    /* Líneas verticales discontinuas en cada pKa: marcan las fronteras entre
       zonas de predominio, donde se cruzan las curvas de las dos especies
       implicadas (δ = 0.5 si los pKa están suficientemente separados). */
    var pkaEls = "";
    for (var ik = 0; ik < KaArr.length; ik++) {
      var pKaV = -Math.log10(KaArr[ik]);
      if (!isFinite(pKaV) || pKaV < 0 || pKaV > 14) continue;
      var xk = sx(pKaV);
      pkaEls += '<line x1="' + xk.toFixed(2) + '" y1="' + pad.t + '" x2="' + xk.toFixed(2) + '" y2="' + (height - pad.b).toFixed(2) + '" style="stroke:var(--ink-muted);stroke-width:1.2;stroke-dasharray:5 4;opacity:0.75;"></line>' +
        '<text x="' + (xk + 4).toFixed(2) + '" y="' + (pad.t + 11).toFixed(2) + '" text-anchor="start" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-muted);">pK<tspan dy="2" style="font-size:8px;">a' + (ik + 1) + "</tspan></text>";
    }

    var steps = 140;
    var curveEls = "";
    for (var pos = 0; pos <= n; pos++) {
      var j = n - pos;
      var pts = [];
      for (var i = 0; i <= steps; i++) {
        var pHv = 14 * i / steps;
        var H = Math.pow(10, -pHv);
        var deltas = computeDeltas(KaArr, H);
        var val = mode === "conc" ? deltas[j] * C : deltas[j];
        pts.push([pHv, val]);
      }
      var d = pts.map(function (p, idx) { return (idx === 0 ? "M" : "L") + sx(p[0]).toFixed(2) + "," + sy(Math.min(p[1], maxY)).toFixed(2); }).join(" ");
      var baseline = sy(0);
      var fillD = "M" + sx(pts[0][0]).toFixed(2) + "," + baseline.toFixed(2) + " " +
        pts.map(function (p) { return "L" + sx(p[0]).toFixed(2) + "," + sy(Math.min(p[1], maxY)).toFixed(2); }).join(" ") +
        " L" + sx(pts[pts.length - 1][0]).toFixed(2) + "," + baseline.toFixed(2) + " Z";
      curveEls += '<path d="' + fillD + '" style="fill:' + colorVar(pos) + ';opacity:0.10;stroke:none;"></path>' +
        '<path d="' + d + '" style="fill:none;stroke:' + colorVar(pos) + ';stroke-width:2.6;stroke-linejoin:round;"></path>';
    }

    var phX = sx(Math.max(0, Math.min(14, ph)));
    var markerEls = '<line x1="' + phX.toFixed(2) + '" y1="' + pad.t + '" x2="' + phX.toFixed(2) + '" y2="' + (height - pad.b).toFixed(2) + '" style="stroke:var(--critical);stroke-width:1.6;stroke-dasharray:4 3;"></line>';
    var H0 = Math.pow(10, -ph);
    var deltasAtPh = computeDeltas(KaArr, H0);
    for (var pp = 0; pp <= n; pp++) {
      var jj = n - pp;
      var val0 = mode === "conc" ? deltasAtPh[jj] * C : deltasAtPh[jj];
      var cy = sy(Math.min(val0, maxY));
      markerEls += '<circle cx="' + phX.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="4.5" style="fill:' + colorVar(pp) + ';stroke:var(--surface);stroke-width:1.5;"></circle>';
    }

    var innerW2 = width - pad.l - pad.r, innerH2 = height - pad.t - pad.b;
    var captureEl = '<rect id="distHoverCapture" x="' + pad.l + '" y="' + pad.t + '" width="' + innerW2 + '" height="' + innerH2 + '" style="fill:transparent;cursor:crosshair;pointer-events:all;"></rect>';
    var hoverLayerEl = '<g id="distHoverLayer" style="pointer-events:none;"></g>';

    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="' + t("ariaDist") + '" style="min-width:560px;">' +
      gridEls + pkaEls + curveEls + markerEls + captureEl + hoverLayerEl +
      "</svg>";
  }

  function clientToSvgPoint(svg, clientX, clientY) {
    var pt = svg.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    var ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }

  function renderDistHover(svg, layout, pH, n, KaArr, mode, C, specs) {
    var layer = svg.querySelector("#distHoverLayer");
    if (!layer) return;
    var H = Math.pow(10, -pH);
    var deltas = computeDeltas(KaArr, H);
    var pad = layout.pad, width = layout.width, height = layout.height;
    var x = layout.sx(pH);

    var lineEl = '<line x1="' + x.toFixed(2) + '" y1="' + pad.t + '" x2="' + x.toFixed(2) + '" y2="' + (height - pad.b).toFixed(2) + '" style="stroke:var(--ink-secondary);stroke-width:1.2;stroke-dasharray:3 3;"></line>';

    var dotsEl = "";
    var rows = [];
    for (var pos = 0; pos <= n; pos++) {
      var j = n - pos;
      var val = mode === "conc" ? deltas[j] * C : deltas[j];
      var cy = layout.sy(Math.min(val, layout.maxY));
      dotsEl += '<circle cx="' + x.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="4.5" style="fill:' + colorVar(pos) + ';stroke:var(--surface);stroke-width:1.5;"></circle>';
      rows.push({ pos: pos, spec: specs[pos], val: val });
    }

    var rowsHTML = rows.map(function (r) {
      var valStr = mode === "conc" ? fmtConcVal(r.val) : fmt(r.val, 3);
      return '<div class="hovrow"><span class="hovkey" style="background:' + colorVar(r.pos) + ';"></span>' +
        '<span class="hovformula">' + formulaHTML(r.spec) + "</span>" +
        '<span class="hovval">' + esc(valStr) + "</span></div>";
    }).join("");

    // el contenedor .chartwrap puede tener overflow-x:auto (móvil): el tooltip
    // debe caber en la franja realmente visible, no en el viewBox completo.
    var visMinX = 0, visMaxX = width;
    var wrapEl = svg.parentElement;
    if (wrapEl) {
      var wrapRect = wrapEl.getBoundingClientRect();
      var leftPt = clientToSvgPoint(svg, wrapRect.left, wrapRect.top);
      var rightPt = clientToSvgPoint(svg, wrapRect.right, wrapRect.top);
      if (leftPt && rightPt) { visMinX = Math.max(0, leftPt.x); visMaxX = Math.min(width, rightPt.x); }
    }

    var boxW = 176;
    var boxH = 30 + rows.length * 20;
    var bx = x + 14;
    if (bx + boxW > visMaxX - 4) bx = x - boxW - 14;
    if (bx < visMinX + 4) bx = visMinX + 4;
    if (bx + boxW > visMaxX - 4) bx = visMaxX - 4 - boxW;
    var by = pad.t + 2;
    if (by + boxH > height - 4) by = Math.max(4, height - 4 - boxH);

    var fo = '<foreignObject x="' + bx.toFixed(2) + '" y="' + by.toFixed(2) + '" width="' + boxW + '" height="' + boxH + '" style="overflow:visible;">' +
      '<div xmlns="http://www.w3.org/1999/xhtml" class="disttooltip">' +
      '<div class="hovph">pH = ' + fmt(pH, 2) + "</div>" + rowsHTML +
      "</div></foreignObject>";

    layer.innerHTML = lineEl + dotsEl + fo;
  }

  function attachDistHoverHandlers(svg, layout, n, KaArr, mode, C, specs) {
    var capture = svg.querySelector("#distHoverCapture");
    if (!capture) return;

    function fromEvent(evt) {
      var pt = clientToSvgPoint(svg, evt.clientX, evt.clientY);
      if (!pt) return;
      var pH = layout.xToPh(pt.x);
      renderDistHover(svg, layout, pH, n, KaArr, mode, C, specs);
    }
    function clear() {
      var layer = svg.querySelector("#distHoverLayer");
      if (layer) layer.innerHTML = "";
    }

    capture.addEventListener("pointermove", fromEvent);
    capture.addEventListener("pointerdown", fromEvent);
    capture.addEventListener("pointerleave", clear);
    capture.addEventListener("pointercancel", clear);
  }

  function buildDistLegend(n, specs) {
    var items = [];
    for (var pos = 0; pos <= n; pos++) {
      var j = n - pos;
      items.push('<span class="lg"><span class="sw" style="background:' + colorVar(pos) + ';"></span><span class="fx">δ<sub>' + j + "</sub> = " + formulaHTML(specs[pos]) + "</span></span>");
    }
    return items.join("");
  }

  /* ============================================================
     9. PANEL DE FÓRMULAS GENERALES
     ============================================================ */

  function buildFormulaBlock(n, specs) {
    function termHTML(j) {
      var m = n - j;
      var kaPart = "";
      for (var k = m; k >= 1; k--) { kaPart += kaLabel(k); }
      var hPart = "";
      if (j === 1) hPart = "[H<sup>+</sup>]";
      else if (j > 1) hPart = "[H<sup>+</sup>]<sup>" + j + "</sup>";
      if (kaPart === "" && hPart === "") return "1";
      return kaPart + hPart;
    }

    var denomHTML = [];
    for (var j = 0; j <= n; j++) denomHTML.push(termHTML(j));
    var D = '<div class="formula"><span class="tag">' + t("lbl_denominator") + "</span>" +
      '<div class="line">D = ' + denomHTML.join(" + ") + "</div></div>";

    function betaTermHTML(i) {
      if (i === 0) return "1";
      var hPart = i === 1 ? "[H<sup>+</sup>]" : "[H<sup>+</sup>]<sup>" + i + "</sup>";
      return "β<sub>" + i + "</sub>" + hPart;
    }
    var denomBetaHTML = [];
    for (var jb = 0; jb <= n; jb++) denomBetaHTML.push(betaTermHTML(jb));
    var Dbeta = '<div class="formula"><span class="tag">' + t("lbl_denominator_beta") + "</span>" +
      '<div class="line">D<sub>β</sub> = ' + denomBetaHTML.join(" + ") + "</div></div>";

    var rows = "";
    for (var i = 0; i <= n; i++) {
      var pos = n - i;
      rows += '<div class="hyp-card" style="border-left:3px solid ' + colorVar(pos) + ';">' +
        '<div class="tag">δ<sub>' + i + "</sub> — " + t("lbl_fracof") + " " + formulaHTML(specs[pos]) + "</div>" +
        '<div class="expr"><span class="frac"><span class="num">' + termHTML(i) + '</span><span class="den">D</span></span>' +
        '<span class="eq-sign">=</span><span class="frac"><span class="num">' + betaTermHTML(i) + '</span><span class="den">D<sub>β</sub></span></span></div>' +
        "</div>";
    }

    return D + Dbeta + '<div class="hyp-block">' + rows + "</div>" +
      '<p class="notice"><span>ℹ</span><span>' + esc(t("hint_axis")) + "</span></p>";
  }

  /* ============================================================
     10. RENDER
     ============================================================ */

  function applyStaticI18n() {
    document.documentElement.setAttribute("lang", LOC_LANG[LANG] || LANG);
    var elE = document.getElementById("eyebrow"); if (elE) elE.textContent = t("eyebrow");
    var elH = document.getElementById("mastH1"); if (elH) elH.textContent = t("h1");
    var elS = document.getElementById("mastSub"); if (elS) elS.textContent = t("sub");
    var elF = document.getElementById("footer"); if (elF) elF.innerHTML = "<span>" + esc(t("footer1")) + "</span>";
    var ls = document.getElementById("langSeg");
    if (ls) {
      ls.setAttribute("aria-label", t("ariaLang"));
      Array.prototype.forEach.call(ls.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === LANG));
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    var slider = document.getElementById("phSlider");
    if (slider) slider.setAttribute("aria-label", t("ariaPhSlider"));
  }

  function renderSystemSelect() {
    var sel = document.getElementById("systemSelect");
    if (!sel) return;
    var groups = [
      { n: 1, key: "grp_mono" }, { n: 2, key: "grp_di" },
      { n: 3, key: "grp_tri" }, { n: 4, key: "grp_tetra" }
    ];
    var html = "";
    groups.forEach(function (g) {
      var opts = COMPOUNDS.filter(function (c) { return c.n === g.n; });
      if (!opts.length) return;
      html += '<optgroup label="' + esc(t(g.key)) + '">';
      opts.forEach(function (c) {
        html += '<option value="' + c.key + '">' + esc(t(c.nameKey)) + " — " + esc(formulaUnicode(c.selFormula || c.species[0])) + "</option>";
      });
      html += "</optgroup>";
    });
    html += '<option value="custom">' + esc(t("opt_custom")) + "</option>";
    sel.innerHTML = html;
    sel.value = S.compoundKey;
  }

  function renderPkaGrid() {
    var grid = document.getElementById("pkaGrid");
    if (!grid) return;
    var html = "";
    for (var i = 0; i < S.n; i++) {
      var val = S.pKa[i] !== undefined ? S.pKa[i] : "";
      html += '<div class="pka-field">' +
        '<label class="field-label" for="pka' + i + '">pK<sub>a' + (i + 1) + "</sub></label>" +
        '<input class="textinput" type="number" step="0.01" id="pka' + i + '" data-action="pkainput" data-idx="' + i + '" value="' + fmt(val, 2) + '">' +
        "</div>";
    }
    grid.innerHTML = html;
  }

  function updateCustomNVisibility() {
    var wrap = document.getElementById("customNWrap");
    if (wrap) wrap.hidden = S.compoundKey !== "custom";
  }

  /* Tres bloques de constantes para el mismo sistema:
     (a) acidez        HjL ⇌ H(j-1)L + H+            Ka_k
     (b) protonación   H(i-1)L + H+ ⇌ HiL            K_i = 1/Ka_(n-i+1)
     (c) acumulados    L + j H+ ⇌ HjL                β_j = K1·K2···Kj
     Las especies se recorren desde specs[0] (más protonada) hasta specs[n]
     (totalmente desprotonada); la especie con j protones es specs[n-j]. */
  function constTableHTML(capKey, hintKey, headCells, rows) {
    return '<div class="constblock">' +
      '<div class="tablecap"><span class="cap-t">' + esc(t(capKey)) + "</span>" +
      '<span class="cap-h">' + esc(t(hintKey)) + "</span></div>" +
      '<div class="tablewrap"><table class="datatable"><thead><tr><th>' +
      headCells.join("</th><th>") + "</th></tr></thead><tbody>" + rows +
      "</tbody></table></div></div>";
  }

  function updateDerivedTable() {
    var host = document.getElementById("constTables");
    if (!host) return;
    var n = S.n;
    var specs = currentSpecs();
    var Ka = computeKa(S.pKa);
    var betas = computeBetas(Ka);
    var k, i, j, m;

    // (a) Equilibrios de acidez
    var rowsA = "";
    for (k = 1; k <= n; k++) {
      rowsA += "<tr><td>" + k + "</td>" +
        '<td class="tabular eqcell">' + formulaHTML(specs[k - 1]) + " ⇌ " + formulaHTML(specs[k]) + " + H<sup>+</sup></td>" +
        '<td class="tabular">' + fmt(S.pKa[k - 1], 2) + "</td>" +
        '<td class="tabular">' + fmtSci(Ka[k - 1]) + "</td></tr>";
    }
    var blockA = constTableHTML("cap_acid", "cap_acid_hint",
      [esc(t("th_step")), esc(t("th_equilibrium")), "pK<sub>a k</sub>", "K<sub>a k</sub>"], rowsA);

    // (b) Equilibrios de protonación consecutivos
    var rowsB = "";
    for (i = 1; i <= n; i++) {
      m = n - i + 1;                       // Ka correspondiente
      var Ki = 1 / Ka[m - 1];
      rowsB += "<tr><td>" + i + "</td>" +
        '<td class="tabular eqcell">' + formulaHTML(specs[n - i + 1]) + " + H<sup>+</sup> ⇌ " + formulaHTML(specs[n - i]) + "</td>" +
        '<td class="tabular">' + fmtSci(Ki) + "</td>" +
        '<td class="tabular">' + fmt(S.pKa[m - 1], 2) + "</td>" +
        '<td class="tabular relcell">K<sub>' + i + "</sub> = 1 / " + kaLabel(m) + "</td>" +
        '<td class="tabular relcell">log K<sub>' + i + "</sub> = " + pkaLabel(m) + "</td></tr>";
    }
    var blockB = constTableHTML("cap_prot", "cap_prot_hint",
      [esc(t("th_step_i")), esc(t("th_equilibrium")), "K<sub>i</sub>", "log K<sub>i</sub>",
       esc(t("th_direct")), esc(t("th_log"))], rowsB);

    // (c) Equilibrios de protonación acumulados
    var rowsC = "";
    for (j = 1; j <= n; j++) {
      var hCoef = j === 1 ? "" : j + " ";
      rowsC += "<tr><td>" + j + "</td>" +
        '<td class="tabular eqcell">' + formulaHTML(specs[n]) + " + " + hCoef + "H<sup>+</sup> ⇌ " + formulaHTML(specs[n - j]) + "</td>" +
        '<td class="tabular">' + fmtSci(betas[j]) + "</td>" +
        '<td class="tabular">' + fmt(Math.log10(betas[j]), 2) + "</td>" +
        '<td class="tabular relcell">β<sub>' + j + "</sub> = " + kSeqProductHTML(j) + " = 1 / (" + betaKaProductHTML(j, n) + ")</td>" +
        '<td class="tabular relcell">log β<sub>' + j + "</sub> = " + logKSeqSumHTML(j) + " = " + betaPKaSumHTML(j, n) + "</td></tr>";
    }
    var blockC = constTableHTML("cap_beta", "cap_beta_hint",
      [esc(t("th_step_j")), esc(t("th_equilibrium")), "β<sub>j</sub>", "log β<sub>j</sub>",
       esc(t("th_direct")), esc(t("th_log"))], rowsC);

    host.innerHTML = blockA + blockB + blockC +
      '<p class="notice"><span>ℹ</span><span>' + esc(t("note_knumbering")) + "</span></p>";
  }

  function updateStatRow() {
    var specs = currentSpecs();
    var Ka = computeKa(S.pKa);
    var H = Math.pow(10, -S.ph);
    var deltas = computeDeltas(Ka, H);
    var maxJ = 0;
    for (var j = 1; j <= S.n; j++) { if (deltas[j] > deltas[maxJ]) maxJ = j; }
    var row = document.getElementById("statRow");
    if (!row) return;
    var html = "";
    for (var jj = S.n; jj >= 0; jj--) {
      var pos = S.n - jj;
      var isPredom = jj === maxJ;
      var val = S.mode === "conc" ? fmtConcVal(deltas[jj] * S.C) : fmt(deltas[jj], 3);
      html += '<div class="statitem' + (isPredom ? " is-predom" : "") + '" style="border-left:3px solid ' + colorVar(pos) + ';padding-left:8px;">' +
        '<div class="k">δ<sub>' + jj + "</sub> · " + formulaHTML(specs[pos]) + "</div>" +
        '<div class="v tabular">' + val + (isPredom ? '<span class="predom-flag">' + esc(t("predom_flag")) + "</span>" : "") + "</div>" +
        "</div>";
    }
    row.innerHTML = html;
  }

  function updateCharts() {
    var specs = currentSpecs();
    var Ka = computeKa(S.pKa);
    var zoneWrap = document.getElementById("zoneChartWrap");
    if (zoneWrap) zoneWrap.innerHTML = buildZoneSVG(S.n, S.pKa, S.ph, currentZoneSpecs());
    var distWrap = document.getElementById("distChartWrap");
    if (distWrap) {
      distWrap.innerHTML = buildDistSVG(S.n, Ka, S.ph, S.mode, S.C);
      var distSvg = distWrap.querySelector("svg");
      if (distSvg) attachDistHoverHandlers(distSvg, distLayout(S.mode, S.C), S.n, Ka, S.mode, S.C, specs);
    }
    var legend = document.getElementById("distLegend");
    if (legend) legend.innerHTML = buildDistLegend(S.n, specs);
    var note = document.getElementById("distNote");
    if (note) note.hidden = S.mode !== "conc";
    alignPhSlider();
  }

  /* Mismos valores de pad.l / pad.r / width usados por distLayout() y
     buildZoneSVG(), y mismo inset (borde 1px + padding 6px) de .chartwrap,
     para que el recorrido de la barra de pH coincida con el eje de los
     diagramas. Si esos valores cambian arriba, actualízalos también aquí. */
  var CHART_PAD_L = 46, CHART_PAD_R = 44, CHART_VBW = 880, CHART_WRAP_INSET = 7;

  function alignPhSlider() {
    var track = document.getElementById("phSliderTrack");
    if (!track) return;
    var totalW = track.parentElement ? track.parentElement.clientWidth : track.clientWidth;
    if (!totalW) return;
    var svgW = Math.max(0, totalW - 2 * CHART_WRAP_INSET);
    var insetL = CHART_WRAP_INSET + (CHART_PAD_L / CHART_VBW) * svgW;
    var insetR = CHART_WRAP_INSET + (CHART_PAD_R / CHART_VBW) * svgW;
    track.style.paddingLeft = insetL.toFixed(1) + "px";
    track.style.paddingRight = insetR.toFixed(1) + "px";
  }

  var alignResizeRaf = null;
  window.addEventListener("resize", function () {
    if (alignResizeRaf) return;
    alignResizeRaf = requestAnimationFrame(function () { alignResizeRaf = null; alignPhSlider(); });
  });

  function updateFormulas() {
    var fb = document.getElementById("formulaBlock");
    if (fb) fb.innerHTML = buildFormulaBlock(S.n, currentSpecs());
  }

  function updatePhReadout() {
    var v = document.getElementById("phReadoutVal");
    if (v) v.textContent = fmt(S.ph, 2);
    var slider = document.getElementById("phSlider");
    if (slider && Math.abs(parseFloat(slider.value) - S.ph) > 0.001) slider.value = S.ph;
  }

  function updateModeUI() {
    var seg = document.getElementById("modeSeg");
    if (seg) Array.prototype.forEach.call(seg.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-value") === S.mode));
    });
    var cInput = document.getElementById("concInput");
    if (cInput && Math.abs(parseFloat(cInput.value) - S.C) > 1e-9) cInput.value = S.C;
  }

  function recompute() {
    updateDerivedTable();
    updateStatRow();
    updateCharts();
    updatePhReadout();
  }

  function renderAll() {
    applyStaticI18n();
    renderSystemSelect();
    updateCustomNVisibility();
    var nSeg = document.getElementById("nSeg");
    if (nSeg) {
      Array.prototype.forEach.call(nSeg.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(parseInt(b.getAttribute("data-value"), 10) === S.n));
      });
    }
    updateModeUI();
    renderPkaGrid();
    updateFormulas();
    recompute();
  }

  /* ============================================================
     11. EVENTOS
     ============================================================ */

  function readPKaFromInputs() {
    var arr = [];
    for (var i = 0; i < S.n; i++) {
      var el = document.getElementById("pka" + i);
      var v = el ? parseFloat(el.value) : NaN;
      arr.push(isFinite(v) ? v : (S.pKa[i] !== undefined ? S.pKa[i] : 7));
    }
    return arr;
  }

  function commitPKa(arr) {
    var sorted = sortedPKa(arr);
    var wasResorted = JSON.stringify(sorted) !== JSON.stringify(arr);
    S.pKa = sorted;
    var note = document.getElementById("resortNote");
    if (note) note.hidden = !wasResorted;
    if (wasResorted) renderPkaGrid();
    updateFormulas();
    recompute();
  }

  function selectCompound(key) {
    S.compoundKey = key;
    if (key === "custom") {
      S.n = S.n || 3;
      S.pKa = defaultPKaFor(S.n, S.pKa);
    } else {
      var c = COMPOUNDS_BY_KEY[key];
      if (c) { S.n = c.n; S.pKa = c.pKa.slice(); }
    }
    var note = document.getElementById("resortNote"); if (note) note.hidden = true;
    updateCustomNVisibility();
    var nSeg = document.getElementById("nSeg");
    if (nSeg) Array.prototype.forEach.call(nSeg.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", String(parseInt(b.getAttribute("data-value"), 10) === S.n));
    });
    renderPkaGrid();
    updateFormulas();
    recompute();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");

    if (action === "setlang") {
      LANG = btn.getAttribute("data-lang");
      renderAll();
      return;
    }
    if (action === "setn") {
      var n = parseInt(btn.getAttribute("data-value"), 10);
      if (n === S.n) return;
      S.pKa = defaultPKaFor(n, S.pKa);
      S.n = n;
      var note2 = document.getElementById("resortNote"); if (note2) note2.hidden = true;
      var nSeg2 = document.getElementById("nSeg");
      if (nSeg2) Array.prototype.forEach.call(nSeg2.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(parseInt(b.getAttribute("data-value"), 10) === S.n));
      });
      renderPkaGrid();
      updateFormulas();
      recompute();
      return;
    }
    if (action === "setmode") {
      S.mode = btn.getAttribute("data-value");
      updateModeUI();
      updateStatRow();
      updateCharts();
      return;
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "systemSelect") {
      selectCompound(e.target.value);
    }
  });

  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "phSlider") {
      // El slider avanza de 0,01 en 0,01: se redondea para evitar arrastrar
      // decimales espurios del punto flotante (7.130000000000001).
      var v = Math.round(parseFloat(el.value) * 100) / 100;
      if (isFinite(v)) { S.ph = v; updatePhReadout(); updateStatRow(); updateCharts(); }
      return;
    }
    if (el.id === "concInput") {
      var cv = parseFloat(el.value);
      if (isFinite(cv) && cv > 0) { S.C = cv; updateStatRow(); updateCharts(); }
      return;
    }
    if (el.getAttribute && el.getAttribute("data-action") === "pkainput") {
      commitPKa(readPKaFromInputs());
      return;
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    renderAll();
  });

  if (document.readyState === "complete" || document.readyState === "interactive") {
    renderAll();
  }
})();
