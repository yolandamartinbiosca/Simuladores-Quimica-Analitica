(function () {
  "use strict";

  var LANG = "es";
  var LOC_LANG = { es: "es-ES", va: "ca-ES", en: "en-GB" };
  try { var saved = localStorage.getItem("qa1-portada-lang"); if (saved && LOC_LANG[saved]) LANG = saved; } catch (e) {}

  var URL = "../";

  // Grupos y simuladores (solo versiones del alumnado). c1/c2 = colores del propio simulador.
  var GROUPS = [
    { id: "ab", sims: [
      { id: "ph",   url: URL + "calculo-ph/", glyph: "pH",  c1: "#1A5A8A", c2: "#3B9AC8",
        videos: [{ key: "tutph", src: "videos/tutorial_calculo_ph_uso_simulador.mp4", poster: "videos/tutorial_calculo_ph_uso_simulador.jpg" }] },
      { id: "zab",  url: URL + "zonas-predominio-acido-base/", glyph: "δ",   c1: "#094F55", c2: "#1A8A8F" }
    ]},
    { id: "cond", sims: [
      { id: "zcx",  url: URL + "zonas-predominio-complejos/", glyph: "β<sub>n</sub>", c1: "#3E1636", c2: "#7A3A6E" },
      { id: "kmy",  url: URL + "constante-condicional-m-edta/", glyph: "K′<sub>MY</sub>", c1: "#0B5A61", c2: "#2A8F95" },
      { id: "sol",  url: URL + "solubilidad-condicional/", glyph: "K′<sub>ps</sub>", c1: "#0E2F55", c2: "#2E7BC4" },
      { id: "pot",  url: URL + "potencial-normal-condicional/", glyph: "E°′", c1: "#1B1A4D", c2: "#5E5CC4" }
    ]},
    { id: "vol", sims: [
      { id: "vab",  url: URL + "valoracion-acido-base/", glyph: "pH·V", c1: "#0A4F57", c2: "#2B8C8A",
        videos: [{ key: "tut", src: "videos/tutorial_valoracion_acido_base.mp4", poster: "videos/tutorial_valoracion_acido_base.jpg" }] },
      { id: "vcx",  url: URL + "valoraciones-complejos/", glyph: "pM′", c1: "#5E1530", c2: "#B04468" },
      { id: "vpp",  url: URL + "volumetrias-precipitacion/", glyph: "pAg′", c1: "#6E2414", c2: "#A63D26" },
      { id: "vrx",  url: URL + "valoraciones-redox/", glyph: "E·V", c1: "#2C3B7A", c2: "#4A60B8" }
    ]},
    { id: "est", sims: [
      { id: "sig",  url: URL + "ensayos-significacion/", glyph: "t·F", c1: "#123F4E", c2: "#3B6FA0" }
    ]}
  ];

  var T = {
    es: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Simuladores de Química Analítica I",
      sub: "Herramientas interactivas para explorar los equilibrios en disolución, las volumetrías y el tratamiento de datos analíticos.",
      intro: "Elige un simulador para abrirlo en una pestaña nueva. Cambia los datos, observa cómo responde el sistema y comprueba el razonamiento paso a paso.",
      count: "{n} simuladores",
      open: "Abrir",
      g_ab: "Equilibrios ácido-base", gd_ab: "pH, fracciones molares y zonas de predominio",
      g_cond: "Reacciones laterales y equilibrio condicional", gd_cond: "Complejos, precipitación y redox",
      g_vol: "Volumetrías", gd_vol: "Curvas de valoración, indicadores y error",
      g_est: "Tratamiento de datos", gd_est: "Estadística aplicada al análisis químico",
      s_ph: "Cálculo de pH", d_ph: "Ácidos, bases, amortiguadoras, sales, sistemas polipróticos y mezclas, a partir de los balances de masas y de cargas.",
      s_zab: "Zonas de predominio ácido-base", d_zab: "Fracciones molares frente al pH y diagrama lineal de predominio de cualquier sistema ácido-base.",
      s_zcx: "Zonas de predominio de complejos", d_zcx: "Distribución de las especies M–L en función de pL y diagrama de zonas de predominio de los complejos sucesivos.",
      s_kmy: "Constante condicional M–EDTA", d_kmy: "Cómo el pH, el tampón y los ligandos auxiliares modifican log K′ a través de los coeficientes de reacción lateral.",
      s_sol: "Solubilidad condicional", d_sol: "Efecto del pH, la hidrólisis del catión y un ligando auxiliar sobre K′<sub>ps</sub> y la solubilidad real de un precipitado.",
      s_pot: "Potencial normal condicional", d_pot: "Cómo el pH, la formación de complejos o la precipitación cambian E°′ y el poder oxidante o reductor de un par redox.",
      s_vab: "Valoración ácido-base", d_vab: "Curvas de valoración de ácidos y bases, polipróticos y mezclas, con viraje del indicador y error de valoración.",
      s_vcx: "Valoraciones de formación de complejos", d_vcx: "Valoraciones con EDTA de uno o dos metales, curvas en pM′ y pY′, indicadores metalocrómicos y error.",
      s_vpp: "Volumetrías de precipitación", d_vpp: "Argentimetrías: curvas en pAg′ y pX′, efecto del pH, mezclas de dos aniones y detección del punto final por Mohr, Volhard y Fajans.",
      s_vrx: "Valoraciones redox", d_vrx: "Curvas de valoración de reductores y oxidantes, mezclas y especies con varios estados de oxidación, con indicadores redox y error de valoración.",
      s_sig: "Ensayos de significación", d_sig: "Pruebas t, F, ANOVA y rechazo de valores anómalos aplicadas a resultados analíticos.",
      note: "<b>Consejo:</b> guarda esta página en marcadores; desde aquí tendrás siempre acceso a todos los simuladores de la asignatura, también a los que se vayan incorporando durante el curso.",
      footer1: "Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma", newtab: "(se abre en una pestaña nueva)",
      v_tut: "Vídeo tutorial", vt_tut: "Tutorial del simulador de valoración ácido-base", v_tutph: "Vídeo tutorial", vt_tutph: "Tutorial del simulador de cálculo de pH: uso del simulador y «Practica tú»", vclose: "Cerrar", vplay: "Reproducir"
    },
    va: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Simuladors de Química Analítica I",
      sub: "Eines interactives per a explorar els equilibris en dissolució, les volumetries i el tractament de dades analítiques.",
      intro: "Tria un simulador per a obrir-lo en una pestanya nova. Canvia les dades, observa com respon el sistema i comprova el raonament pas a pas.",
      count: "{n} simuladors",
      open: "Obrir",
      g_ab: "Equilibris àcid-base", gd_ab: "pH, fraccions molars i zones de predomini",
      g_cond: "Reaccions laterals i equilibri condicional", gd_cond: "Complexos, precipitació i redox",
      g_vol: "Volumetries", gd_vol: "Corbes de valoració, indicadors i error",
      g_est: "Tractament de dades", gd_est: "Estadística aplicada a l'anàlisi química",
      s_ph: "Càlcul de pH", d_ph: "Àcids, bases, amortidores, sals, sistemes polipròtics i mescles, a partir dels balanços de masses i de càrregues.",
      s_zab: "Zones de predomini àcid-base", d_zab: "Fraccions molars enfront del pH i diagrama lineal de predomini de qualsevol sistema àcid-base.",
      s_zcx: "Zones de predomini de complexos", d_zcx: "Distribució de les espècies M–L en funció de pL i diagrama de zones de predomini dels complexos successius.",
      s_kmy: "Constant condicional M–EDTA", d_kmy: "Com el pH, el tampó i els lligands auxiliars modifiquen log K′ a través dels coeficients de reacció lateral.",
      s_sol: "Solubilitat condicional", d_sol: "Efecte del pH, la hidròlisi del catió i un lligand auxiliar sobre K′<sub>ps</sub> i la solubilitat real d'un precipitat.",
      s_pot: "Potencial normal condicional", d_pot: "Com el pH, la formació de complexos o la precipitació canvien E°′ i el poder oxidant o reductor d'un parell redox.",
      s_vab: "Valoració àcid-base", d_vab: "Corbes de valoració d'àcids i bases, polipròtics i mescles, amb viratge de l'indicador i error de valoració.",
      s_vcx: "Valoracions de formació de complexos", d_vcx: "Valoracions amb EDTA d'un o dos metalls, corbes en pM′ i pY′, indicadors metal·locròmics i error.",
      s_vpp: "Volumetries de precipitació", d_vpp: "Argentimetries: corbes en pAg′ i pX′, efecte del pH, mescles de dos anions i detecció del punt final per Mohr, Volhard i Fajans.",
      s_vrx: "Valoracions redox", d_vrx: "Corbes de valoració de reductors i oxidants, mescles i espècies amb diversos estats d'oxidació, amb indicadors redox i error de valoració.",
      s_sig: "Assajos de significació", d_sig: "Proves t, F, ANOVA i rebuig de valors anòmals aplicades a resultats analítics.",
      note: "<b>Consell:</b> guarda aquesta pàgina en els marcadors; des d'ací tindràs sempre accés a tots els simuladors de l'assignatura, també als que s'hi vagen incorporant durant el curs.",
      footer1: "Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma", newtab: "(s'obri en una pestanya nova)",
      v_tut: "Vídeo tutorial (en castellà)", vt_tut: "Tutorial del simulador de valoració àcid-base (en castellà)", v_tutph: "Vídeo tutorial (en castellà)", vt_tutph: "Tutorial del simulador de càlcul de pH: ús del simulador i «Practica tu» (en castellà)", vclose: "Tancar", vplay: "Reproduir"
    },
    en: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Analytical Chemistry I Simulators",
      sub: "Interactive tools to explore equilibria in solution, titrations and the treatment of analytical data.",
      intro: "Choose a simulator to open it in a new tab. Change the data, watch how the system responds and check the reasoning step by step.",
      count: "{n} simulators",
      open: "Open",
      g_ab: "Acid–base equilibria", gd_ab: "pH, mole fractions and predominance zones",
      g_cond: "Side reactions and conditional equilibria", gd_cond: "Complexes, precipitation and redox",
      g_vol: "Titrations", gd_vol: "Titration curves, indicators and error",
      g_est: "Data treatment", gd_est: "Statistics applied to chemical analysis",
      s_ph: "pH calculation", d_ph: "Acids, bases, buffers, salts, polyprotic systems and mixtures, from mass and charge balances.",
      s_zab: "Acid–base predominance zones", d_zab: "Mole fractions versus pH and linear predominance diagram for any acid–base system.",
      s_zcx: "Complex predominance zones", d_zcx: "Distribution of M–L species as a function of pL and predominance diagram of successive complexes.",
      s_kmy: "Conditional constant M–EDTA", d_kmy: "How pH, buffer and auxiliary ligands change log K′ through side-reaction coefficients.",
      s_sol: "Conditional solubility", d_sol: "Effect of pH, cation hydrolysis and an auxiliary ligand on K′<sub>sp</sub> and the actual solubility of a precipitate.",
      s_pot: "Conditional standard potential", d_pot: "How pH, complex formation or precipitation change E°′ and the oxidising or reducing power of a redox couple.",
      s_vab: "Acid–base titration", d_vab: "Titration curves for acids and bases, polyprotic systems and mixtures, with indicator colour change and titration error.",
      s_vcx: "Complexometric titrations", d_vcx: "EDTA titrations of one or two metals, curves in pM′ and pY′, metallochromic indicators and error.",
      s_vpp: "Precipitation titrations", d_vpp: "Argentometry: curves in pAg′ and pX′, effect of pH, mixtures of two anions and end-point detection by the Mohr, Volhard and Fajans methods.",
      s_vrx: "Redox titrations", d_vrx: "Titration curves for reducing and oxidising agents, mixtures and species with several oxidation states, with redox indicators and titration error.",
      s_sig: "Significance tests", d_sig: "t-tests, F-test, ANOVA and outlier rejection applied to analytical results.",
      note: "<b>Tip:</b> bookmark this page; from here you will always have access to every simulator in the course, including those added during the term.",
      footer1: "Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",
      ariaLang: "Language", newtab: "(opens in a new tab)",
      v_tut: "Video tutorial (in Spanish)", vt_tut: "Acid–base titration simulator tutorial (in Spanish)", v_tutph: "Video tutorial (in Spanish)", vt_tutph: "pH calculation simulator tutorial: using the simulator and “Practice” (in Spanish)", vclose: "Close", vplay: "Play"
    }
  };

  function t(key, vars) {
    var dict = T[LANG] || T.es;
    var s = dict[key] !== undefined ? dict[key] : (T.es[key] !== undefined ? T.es[key] : key);
    if (vars) { for (var k in vars) { s = s.split("{" + k + "}").join(vars[k]); } }
    return s;
  }
  function stripTags(s) { return s.replace(/<[^>]+>/g, ""); }

  function applyStaticI18n() {
    document.documentElement.setAttribute("lang", LOC_LANG[LANG] || LANG);
    document.title = t("h1");
    document.getElementById("eyebrow").textContent = t("eyebrow");
    document.getElementById("mastH1").textContent = t("h1");
    document.getElementById("mastSub").textContent = t("sub");
    document.getElementById("intro").textContent = t("intro");
    document.getElementById("note").innerHTML = t("note");
    document.getElementById("footer").innerHTML = "<span>" + t("footer1") + "</span>";
    var ls = document.getElementById("langSeg");
    ls.setAttribute("aria-label", t("ariaLang"));
    Array.prototype.forEach.call(ls.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === LANG));
    });
  }

  function renderGroups() {
    var total = 0, html = "";
    GROUPS.forEach(function (g, gi) {
      html += '<section class="group" aria-labelledby="g-' + g.id + '">' +
        '<div class="group-head"><span class="gnum">0' + (gi + 1) + '</span>' +
        '<h2 id="g-' + g.id + '">' + t("g_" + g.id) + '</h2>' +
        '<span class="gdesc">' + t("gd_" + g.id) + '</span></div><div class="cards">';
      g.sims.forEach(function (s) {
        total++;
        html += '<div class="simitem" style="--c1:' + s.c1 + ';--c2:' + s.c2 + '">' +
          '<a class="simcard" href="' + s.url + '" target="_blank" rel="noopener" ' +
          'aria-label="' + stripTags(t("s_" + s.id)) + ' ' + t("newtab") + '">' +
          '<div class="band" aria-hidden="true"><span class="glyph">' + s.glyph + '</span>' +
          '<span class="open">' + t("open") + ' ↗</span></div>' +
          '<div class="cbody"><h3>' + t("s_" + s.id) + '</h3><p>' + t("d_" + s.id) + '</p></div></a>';
        if (s.videos && s.videos.length) {
          html += '<div class="vids">';
          s.videos.forEach(function (v) {
            html += '<button type="button" class="vidbtn" data-action="playvideo" data-sim="' + s.id + '" data-video="' + v.key + '">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' +
              '<span>' + t("v_" + v.key) + '</span></button>';
          });
          html += '</div>';
        }
        html += '</div>';
      });
      html += "</div></section>";
    });
    document.getElementById("groups").innerHTML = html;
    document.getElementById("count").innerHTML = t("count", { n: "<b>" + total + "</b>" });
  }

  function render() { applyStaticI18n(); renderGroups(); }

  // ---- Ventana de vídeo ----
  var dlg = null, lastBtn = null;
  function findVideo(simId, key) {
    for (var i = 0; i < GROUPS.length; i++) for (var j = 0; j < GROUPS[i].sims.length; j++) {
      var s = GROUPS[i].sims[j];
      if (s.id === simId && s.videos) for (var k = 0; k < s.videos.length; k++) if (s.videos[k].key === key) return s.videos[k];
    }
    return null;
  }
  function closeVideo() {
    if (!dlg) return;
    var v = dlg.querySelector("video");
    try { v.pause(); } catch (e) {}
    v.removeAttribute("src"); v.removeAttribute("poster"); try { v.load(); } catch (e) {}
    if (dlg.open) dlg.close();
    if (lastBtn) { try { lastBtn.focus(); } catch (e) {} }
  }
  function openVideo(btn) {
    var info = findVideo(btn.getAttribute("data-sim"), btn.getAttribute("data-video"));
    if (!info) return;
    lastBtn = btn;
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "vdlg";
      dlg.innerHTML = '<div class="vdlg-head"><h2 class="vdlg-title"></h2>' +
        '<button type="button" class="vdlg-close" data-action="closevideo"></button></div>' +
        '<video controls playsinline preload="metadata"></video>';
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) closeVideo(); });   // clic en el fondo
      dlg.addEventListener("cancel", function () { setTimeout(closeVideo, 0); });            // tecla Esc
    }
    var title = stripTags(t("vt_" + info.key));
    dlg.setAttribute("aria-label", title);
    dlg.querySelector(".vdlg-title").textContent = title;
    var cb = dlg.querySelector(".vdlg-close");
    cb.textContent = t("vclose") + " ✕"; cb.setAttribute("aria-label", t("vclose"));
    var v = dlg.querySelector("video");
    v.setAttribute("poster", info.poster || "");
    v.setAttribute("src", info.src);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  document.addEventListener("click", function (ev) {
    var vb = ev.target.closest("[data-action='playvideo']");
    if (vb) { openVideo(vb); return; }
    if (ev.target.closest("[data-action='closevideo']")) { closeVideo(); return; }
    var btn = ev.target.closest("[data-action='setlang']");
    if (!btn) return;
    LANG = btn.getAttribute("data-lang");
    try { localStorage.setItem("qa1-portada-lang", LANG); } catch (e) {}
    render();
  });

  render();
})();
