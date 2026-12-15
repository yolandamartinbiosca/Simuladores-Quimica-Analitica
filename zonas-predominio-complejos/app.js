/* ===========================================================
   Diagramas de zonas de predominio de complejos — Química Analítica I
   Proyecto PIEE4422073 · Universitat de València
   =========================================================== */
(function () {
  "use strict";

  var LANG = "es";
  var LOC_LANG = { es: "es-ES", va: "ca-ES", en: "en-GB" };
  var PALETTE = ["--accent", "--accent-2", "--series-b", "--series-c", "--series-d", "--series-e", "--series-f"];

  /* ============================================================
     1. TEXTOS (ES / VA / EN)
     ============================================================ */

  var T = {
    es: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Diagramas de zonas de predominio de complejos",
      sub: "Elige un sistema metal–ligando de las tablas de constantes (o uno personalizado) y explora, en tiempo real, el diagrama lineal de zonas de predominio y la distribución de especies frente a pL.",
      footer1: "Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma",

      panelA_title: "Configura tu sistema metal–ligando",
      panelA_desc: "Elige el ion metálico y, después, uno de los ligandos con datos en las tablas (o un sistema personalizado). Si quieres, ajusta sus constantes de formación.",
      lbl_system: "Sistema metal–ligando",
      lbl_metal: "Ion metálico",
      lbl_ligand: "Ligando",
      opt_custom_m: "M (personalizado)",
      opt_custom_l: "L (ligando genérico)",
      lig_nodata: "sin datos",
      sys_hint: "Ligandos disponibles para {m} en las tablas: {n}. Los demás aparecen desactivados.",
      sys_hint_custom: "Sistema genérico M–L: introduce el número de ligandos y tus propias constantes.",
      lbl_nlig: "Número máximo de ligandos (n)",
      lbl_inmode: "Introducir las constantes como",
      inm_beta: "log β (acumuladas)",
      inm_k: "log K (sucesivas)",
      hint_inmode_gap: "Este sistema tiene constantes no tabuladas: solo pueden introducirse como log β acumuladas.",
      lbl_consts_beta: "Constantes de formación acumuladas (log β)",
      lbl_consts_k: "Constantes de formación sucesivas (log K)",
      hint_blank: "Deja una casilla en blanco si la constante no está tabulada: esa especie no se tiene en cuenta.",
      hint_k: "Las log β se calculan sumando las log K: log βj = log K1 + … + log Kj.",
      cap_step: "Equilibrios de formación sucesivos",
      cap_step_hint: "Adición de los ligandos uno a uno (K)",
      cap_cum: "Equilibrios de formación acumulados",
      cap_cum_hint: "Formación global de MLj a partir de M y j ligandos (β)",
      cap_hyd: "Constantes de hidrólisis de las tablas → constantes de formación con OH⁻",
      cap_hyd_hint: "log Kj = log Kh,j + pKw (pKw = 14, a 25 ºC)",
      th_hyd_eq: "Equilibrio de hidrólisis (tablas)",
      th_form_eq: "Equilibrio de formación con OH⁻",
      note_hyd: "Para este metal las tablas solo dan constantes de hidrólisis (Kh). Sumando a cada hidrólisis el equilibrio H⁺ + OH⁻ ⇄ H₂O (K = 1/Kw) se obtiene la formación del hidroxocomplejo con OH⁻: Kj = Kh,j / Kw, es decir, log Kj = log Kh,j + 14. Las log β son la suma acumulada de las log Kj.",
      sys_hint_hyd: "Los hidroxocomplejos de {m} se calculan a partir de sus constantes de hidrólisis.",
      th_j: "j",
      th_equilibrium: "Equilibrio",
      th_direct: "Forma directa",
      th_log: "Forma logarítmica",
      not_tab: "no tabulada",
      not_calc: "no calculable",
      note_relation: "βj = K1·K2···Kj, y por tanto log βj = log K1 + log K2 + … + log Kj. Las K sucesivas se obtienen como Kj = βj / βj−1. Si falta alguna β intermedia, no pueden calcularse las K que la implican.",
      lbl_viewmode: "Modo de visualización",
      mode_delta: "Fracción molar (δ)",
      mode_conc: "Concentración",
      note_conc: "En modo concentración, [MLj] = δj · CM (CM = concentración analítica del metal).",
      lbl_plwork: "Valor de trabajo de {p}",
      ariaPlSlider: "Selecciona el valor de trabajo de {p}",
      predom_flag: "predomina",

      panelC_title: "Diagrama de distribución de especies",
      distDesc: "Fracción molar (δ) o concentración de cada especie frente a {p} = −log[{l}]. Debajo, el diagrama lineal de zonas de predominio. Las líneas grises discontinuas marcan las fronteras entre zonas; la roja, el valor de trabajo.",
      ariaZone: "Diagrama lineal de zonas de predominio",
      ariaDist: "Diagrama de distribución de especies",
      note_axis_neg: "Un valor de {p} negativo corresponde a [{l}] > 1 M: se representa para completar el diagrama, aunque no siempre sea accesible experimentalmente.",
      note_oh: "En los hidroxocomplejos el ligando es OH⁻, de modo que el eje es el pOH (a 25 ºC, pH = 14 − pOH; la segunda escala muestra el pH). No se considera la precipitación del hidróxido: el diagrama solo incluye especies en disolución.",
      note_oh_mech: "¿Formación con OH⁻ o hidrólisis? Son descripciones termodinámicamente equivalentes: M + OH⁻ ⇄ MOH es la suma de la hidrólisis M + H₂O ⇄ MOH + H⁺ y de H⁺ + OH⁻ ⇄ H₂O, y como Kw se cumple siempre, ambas dan la misma distribución de especies a cualquier pH. Desde el punto de vista mecanístico, la hidrólisis describe mejor lo que ocurre (el acuocomplejo M(H₂O)ₙ cede un protón, como un ácido de Brønsted: log Kh = −pKa), pero la forma con OH⁻ es más cómoda para calcular: trata el OH⁻ como un ligando más y da directamente αM(OH). Limitaciones del modelo: no incluye la precipitación del hidróxido ni las especies polinucleares, y usa pKw = 14 (25 ºC, fuerza iónica ≈ 0).",
      note_al: "Las tablas escriben la especie con 4 OH⁻ como AlO₂⁻ (Al³⁺ + 4 OH⁻ ⇄ AlO₂⁻ + 2 H₂O), que es equivalente a Al(OH)₄⁻.",
      note_oxo: "Algunas especies aparecen en forma deshidratada (oxo), tal como las escriben las tablas de constantes (p. ej. ZnO₂²⁻ ≡ Zn(OH)₄²⁻).",
      axis_ph: "pH",

      panelB_title: "Fronteras del diagrama lineal",
      panelB_desc: "Cada frontera es el valor de pL en el que dos especies tienen la misma concentración. Si las log K sucesivas decrecen, la frontera entre MLj−1 y MLj coincide con log Kj.",
      th_boundary: "Frontera",
      th_between: "Entre",
      th_expr: "Expresión",
      th_value: "Valor",
      ok_normal: "Las log K sucesivas decrecen (log K1 > log K2 > …): todas las especies predominan en algún intervalo y cada frontera coincide con una log K.",
      warn_never: "{sp} no predomina en ningún intervalo de {p}.",
      warn_never_expl: "Ocurre cuando log Kj+1 ≥ log Kj: en cuanto se forma MLj, capta el siguiente ligando con más facilidad todavía, de modo que MLj se dismuta (2 MLj ⇄ MLj−1 + MLj+1). La frontera se sitúa entonces directamente entre las especies vecinas que sí predominan, en la media de sus log K.",
      note_gap: "Las especies con constante no tabulada no se incluyen: la frontera se calcula directamente entre las especies disponibles.",
      never_short: "nunca predomina",
      tab_label: "especies no consideradas (sin constante)",
      lbl_mean: "media de",

      panelD_title: "Fracciones molares: expresiones generales",
      panelD_desc: "Expresiones generales para un sistema M–L con n complejos sucesivos, a partir de las constantes de formación acumuladas.",
      lbl_mb: "Balance de masas del metal",
      lbl_denominator: "Denominador común (D)",
      lbl_fracof: "Fracción molar de",
      lbl_boundary_rule: "Frontera entre dos especies (δj = δk)",
      lbl_boundary_adj: "Especies consecutivas",

      grp_NH3: "Amoniaco (NH₃)",
      grp_CN: "Cianuro (CN⁻)",
      grp_SCN: "Tiocianato (SCN⁻)",
      grp_F: "Fluoruro (F⁻)",
      grp_Cl: "Cloruro (Cl⁻)",
      grp_Br: "Bromuro (Br⁻)",
      grp_I: "Yoduro (I⁻)",
      grp_Y: "EDTA (Y⁴⁻) — eje pY",
      grp_Ac: "Acetato (Ac⁻ = CH₃COO⁻)",
      note_edta: "El EDTA (H₄Y) forma con casi todos los iones metálicos complejos de estequiometría 1:1 (quelatos), por lo que el diagrama tiene una sola frontera, en pY = log K(MY). El eje se refiere al Y⁴⁻ libre (pY = −log[Y⁴⁻]); en la práctica, [Y⁴⁻] depende mucho del pH, porque el EDTA se protona (αY(H)). Las constantes MHY y MOHY de las tablas no intervienen en este diagrama: describen reacciones laterales del complejo y se tratan en el cálculo de la constante condicional.",
      grp_OH: "Hidróxido (OH⁻) — eje pOH",
      opt_custom: "Personalizado (M–L genérico, introduce tus propias constantes)"
    },

    va: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Diagrames de zones de predomini de complexos",
      sub: "Tria un sistema metall–lligand de les taules de constants (o un de personalitzat) i explora, en temps real, el diagrama lineal de zones de predomini i la distribució d'espècies enfront de pL.",
      footer1: "Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
      ariaLang: "Idioma",

      panelA_title: "Configura el teu sistema metall–lligand",
      panelA_desc: "Tria l'ió metàl·lic i, després, un dels lligands amb dades en les taules (o un sistema personalitzat). Si vols, ajusta les seues constants de formació.",
      lbl_system: "Sistema metall–lligand",
      lbl_metal: "Ió metàl·lic",
      lbl_ligand: "Lligand",
      opt_custom_m: "M (personalitzat)",
      opt_custom_l: "L (lligand genèric)",
      lig_nodata: "sense dades",
      sys_hint: "Lligands disponibles per a {m} en les taules: {n}. La resta apareixen desactivats.",
      sys_hint_custom: "Sistema genèric M–L: introdueix el nombre de lligands i les teues pròpies constants.",
      lbl_nlig: "Nombre màxim de lligands (n)",
      lbl_inmode: "Introduir les constants com a",
      inm_beta: "log β (acumulades)",
      inm_k: "log K (successives)",
      hint_inmode_gap: "Este sistema té constants no tabulades: només es poden introduir com a log β acumulades.",
      lbl_consts_beta: "Constants de formació acumulades (log β)",
      lbl_consts_k: "Constants de formació successives (log K)",
      hint_blank: "Deixa una casella en blanc si la constant no està tabulada: eixa espècie no es té en compte.",
      hint_k: "Les log β es calculen sumant les log K: log βj = log K1 + … + log Kj.",
      cap_step: "Equilibris de formació successius",
      cap_step_hint: "Addició dels lligands un a un (K)",
      cap_cum: "Equilibris de formació acumulats",
      cap_cum_hint: "Formació global de MLj a partir de M i j lligands (β)",
      cap_hyd: "Constants d'hidròlisi de les taules → constants de formació amb OH⁻",
      cap_hyd_hint: "log Kj = log Kh,j + pKw (pKw = 14, a 25 ºC)",
      th_hyd_eq: "Equilibri d'hidròlisi (taules)",
      th_form_eq: "Equilibri de formació amb OH⁻",
      note_hyd: "Per a este metall les taules només donen constants d'hidròlisi (Kh). Sumant a cada hidròlisi l'equilibri H⁺ + OH⁻ ⇄ H₂O (K = 1/Kw) s'obté la formació de l'hidroxocomplex amb OH⁻: Kj = Kh,j / Kw, és a dir, log Kj = log Kh,j + 14. Les log β són la suma acumulada de les log Kj.",
      sys_hint_hyd: "Els hidroxocomplexos de {m} es calculen a partir de les seues constants d'hidròlisi.",
      th_j: "j",
      th_equilibrium: "Equilibri",
      th_direct: "Forma directa",
      th_log: "Forma logarítmica",
      not_tab: "no tabulada",
      not_calc: "no calculable",
      note_relation: "βj = K1·K2···Kj i, per tant, log βj = log K1 + log K2 + … + log Kj. Les K successives s'obtenen com Kj = βj / βj−1. Si falta alguna β intermèdia, no es poden calcular les K que la impliquen.",
      lbl_viewmode: "Mode de visualització",
      mode_delta: "Fracció molar (δ)",
      mode_conc: "Concentració",
      note_conc: "En mode concentració, [MLj] = δj · CM (CM = concentració analítica del metall).",
      lbl_plwork: "Valor de treball de {p}",
      ariaPlSlider: "Selecciona el valor de treball de {p}",
      predom_flag: "predomina",

      panelC_title: "Diagrama de distribució d'espècies",
      distDesc: "Fracció molar (δ) o concentració de cada espècie enfront de {p} = −log[{l}]. A sota, el diagrama lineal de zones de predomini. Les línies grises discontínues marquen les fronteres entre zones; la roja, el valor de treball.",
      ariaZone: "Diagrama lineal de zones de predomini",
      ariaDist: "Diagrama de distribució d'espècies",
      note_axis_neg: "Un valor de {p} negatiu correspon a [{l}] > 1 M: es representa per a completar el diagrama, encara que no sempre siga accessible experimentalment.",
      note_oh: "En els hidroxocomplexos el lligand és OH⁻, de manera que l'eix és el pOH (a 25 ºC, pH = 14 − pOH; la segona escala mostra el pH). No es considera la precipitació de l'hidròxid: el diagrama només inclou espècies en dissolució.",
      note_oh_mech: "Formació amb OH⁻ o hidròlisi? Són descripcions termodinàmicament equivalents: M + OH⁻ ⇄ MOH és la suma de la hidròlisi M + H₂O ⇄ MOH + H⁺ i de H⁺ + OH⁻ ⇄ H₂O, i com que Kw es complix sempre, ambdues donen la mateixa distribució d'espècies a qualsevol pH. Des del punt de vista mecanístic, la hidròlisi descriu millor el que ocorre (l'aquocomplex M(H₂O)ₙ cedix un protó, com un àcid de Brønsted: log Kh = −pKa), però la forma amb OH⁻ és més còmoda per a calcular: tracta l'OH⁻ com un lligand més i dona directament αM(OH). Limitacions del model: no inclou la precipitació de l'hidròxid ni les espècies polinuclears, i usa pKw = 14 (25 ºC, força iònica ≈ 0).",
      note_al: "Les taules escriuen l'espècie amb 4 OH⁻ com a AlO₂⁻ (Al³⁺ + 4 OH⁻ ⇄ AlO₂⁻ + 2 H₂O), que és equivalent a Al(OH)₄⁻.",
      note_oxo: "Algunes espècies apareixen en forma deshidratada (oxo), tal com les escriuen les taules de constants (p. ex. ZnO₂²⁻ ≡ Zn(OH)₄²⁻).",
      axis_ph: "pH",

      panelB_title: "Fronteres del diagrama lineal",
      panelB_desc: "Cada frontera és el valor de pL en què dues espècies tenen la mateixa concentració. Si les log K successives decreixen, la frontera entre MLj−1 i MLj coincideix amb log Kj.",
      th_boundary: "Frontera",
      th_between: "Entre",
      th_expr: "Expressió",
      th_value: "Valor",
      ok_normal: "Les log K successives decreixen (log K1 > log K2 > …): totes les espècies predominen en algun interval i cada frontera coincideix amb una log K.",
      warn_never: "{sp} no predomina en cap interval de {p}.",
      warn_never_expl: "Passa quan log Kj+1 ≥ log Kj: tan prompte com es forma MLj, capta el següent lligand amb més facilitat encara, de manera que MLj es dismuta (2 MLj ⇄ MLj−1 + MLj+1). La frontera se situa aleshores directament entre les espècies veïnes que sí que predominen, en la mitjana de les seues log K.",
      note_gap: "Les espècies amb constant no tabulada no s'inclouen: la frontera es calcula directament entre les espècies disponibles.",
      never_short: "no predomina mai",
      tab_label: "espècies no considerades (sense constant)",
      lbl_mean: "mitjana de",

      panelD_title: "Fraccions molars: expressions generals",
      panelD_desc: "Expressions generals per a un sistema M–L amb n complexos successius, a partir de les constants de formació acumulades.",
      lbl_mb: "Balanç de masses del metall",
      lbl_denominator: "Denominador comú (D)",
      lbl_fracof: "Fracció molar de",
      lbl_boundary_rule: "Frontera entre dues espècies (δj = δk)",
      lbl_boundary_adj: "Espècies consecutives",

      grp_NH3: "Amoníac (NH₃)",
      grp_CN: "Cianur (CN⁻)",
      grp_SCN: "Tiocianat (SCN⁻)",
      grp_F: "Fluorur (F⁻)",
      grp_Cl: "Clorur (Cl⁻)",
      grp_Br: "Bromur (Br⁻)",
      grp_I: "Iodur (I⁻)",
      grp_Y: "EDTA (Y⁴⁻) — eix pY",
      grp_Ac: "Acetat (Ac⁻ = CH₃COO⁻)",
      note_edta: "L'EDTA (H₄Y) forma amb quasi tots els ions metàl·lics complexos d'estequiometria 1:1 (quelats), per la qual cosa el diagrama té una sola frontera, en pY = log K(MY). L'eix es referix al Y⁴⁻ lliure (pY = −log[Y⁴⁻]); en la pràctica, [Y⁴⁻] depén molt del pH, perquè l'EDTA es protona (αY(H)). Les constants MHY i MOHY de les taules no intervenen en este diagrama: descriuen reaccions laterals del complex i es tracten en el càlcul de la constant condicional.",
      grp_OH: "Hidròxid (OH⁻) — eix pOH",
      opt_custom: "Personalitzat (M–L genèric, introdueix les teues pròpies constants)"
    },

    en: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Predominance-zone diagrams of complexes",
      sub: "Choose a metal–ligand system from the tables of constants (or a custom one) and explore, in real time, the linear predominance-zone diagram and the species distribution versus pL.",
      footer1: "Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",
      ariaLang: "Language",

      panelA_title: "Set up your metal–ligand system",
      panelA_desc: "Choose the metal ion and then one of the ligands with data in the tables (or a custom system). If you like, adjust its formation constants.",
      lbl_system: "Metal–ligand system",
      lbl_metal: "Metal ion",
      lbl_ligand: "Ligand",
      opt_custom_m: "M (custom)",
      opt_custom_l: "L (generic ligand)",
      lig_nodata: "no data",
      sys_hint: "Ligands available for {m} in the tables: {n}. The others are shown disabled.",
      sys_hint_custom: "Generic M–L system: enter the number of ligands and your own constants.",
      lbl_nlig: "Maximum number of ligands (n)",
      lbl_inmode: "Enter the constants as",
      inm_beta: "log β (cumulative)",
      inm_k: "log K (stepwise)",
      hint_inmode_gap: "This system has untabulated constants: they can only be entered as cumulative log β.",
      lbl_consts_beta: "Cumulative formation constants (log β)",
      lbl_consts_k: "Stepwise formation constants (log K)",
      hint_blank: "Leave a box empty if the constant is not tabulated: that species is then not considered.",
      hint_k: "The log β values are obtained by adding the log K values: log βj = log K1 + … + log Kj.",
      cap_step: "Stepwise formation equilibria",
      cap_step_hint: "Ligands added one at a time (K)",
      cap_cum: "Cumulative formation equilibria",
      cap_cum_hint: "Overall formation of MLj from M and j ligands (β)",
      cap_hyd: "Hydrolysis constants from the tables → formation constants with OH⁻",
      cap_hyd_hint: "log Kj = log Kh,j + pKw (pKw = 14, at 25 ºC)",
      th_hyd_eq: "Hydrolysis equilibrium (tables)",
      th_form_eq: "Formation equilibrium with OH⁻",
      note_hyd: "For this metal the tables only give hydrolysis constants (Kh). Adding the equilibrium H⁺ + OH⁻ ⇄ H₂O (K = 1/Kw) to each hydrolysis step gives the formation of the hydroxo complex with OH⁻: Kj = Kh,j / Kw, i.e. log Kj = log Kh,j + 14. The log β values are the cumulative sums of the log Kj.",
      sys_hint_hyd: "The hydroxo complexes of {m} are calculated from its hydrolysis constants.",
      th_j: "j",
      th_equilibrium: "Equilibrium",
      th_direct: "Direct form",
      th_log: "Logarithmic form",
      not_tab: "not tabulated",
      not_calc: "cannot be calculated",
      note_relation: "βj = K1·K2···Kj, hence log βj = log K1 + log K2 + … + log Kj. The stepwise constants are obtained as Kj = βj / βj−1. If an intermediate β is missing, the K values involving it cannot be calculated.",
      lbl_viewmode: "Display mode",
      mode_delta: "Molar fraction (δ)",
      mode_conc: "Concentration",
      note_conc: "In concentration mode, [MLj] = δj · CM (CM = analytical concentration of the metal).",
      lbl_plwork: "Working value of {p}",
      ariaPlSlider: "Select the working value of {p}",
      predom_flag: "predominant",

      panelC_title: "Species distribution diagram",
      distDesc: "Molar fraction (δ) or concentration of each species versus {p} = −log[{l}]. Below, the linear predominance-zone diagram. The grey dashed lines mark the boundaries between zones; the red one, the working value.",
      ariaZone: "Linear predominance-zone diagram",
      ariaDist: "Species distribution diagram",
      note_axis_neg: "A negative {p} corresponds to [{l}] > 1 M: it is plotted to complete the diagram, although it is not always experimentally accessible.",
      note_oh: "For hydroxo complexes the ligand is OH⁻, so the axis is pOH (at 25 ºC, pH = 14 − pOH; the second scale shows the pH). Precipitation of the hydroxide is not considered: the diagram only includes dissolved species.",
      note_oh_mech: "Formation with OH⁻ or hydrolysis? The two descriptions are thermodynamically equivalent: M + OH⁻ ⇄ MOH is the sum of the hydrolysis M + H₂O ⇄ MOH + H⁺ and H⁺ + OH⁻ ⇄ H₂O, and since Kw always holds, both give the same species distribution at any pH. Mechanistically, hydrolysis better describes what actually happens (the aqua complex M(H₂O)ₙ releases a proton, like a Brønsted acid: log Kh = −pKa), but the OH⁻ form is more convenient for calculations: it treats OH⁻ as just another ligand and gives αM(OH) directly. Model limitations: it does not include precipitation of the hydroxide or polynuclear species, and it uses pKw = 14 (25 ºC, ionic strength ≈ 0).",
      note_al: "The tables write the species with 4 OH⁻ as AlO₂⁻ (Al³⁺ + 4 OH⁻ ⇄ AlO₂⁻ + 2 H₂O), which is equivalent to Al(OH)₄⁻.",
      note_oxo: "Some species are written in dehydrated (oxo) form, as in the tables of constants (e.g. ZnO₂²⁻ ≡ Zn(OH)₄²⁻).",
      axis_ph: "pH",

      panelB_title: "Boundaries of the linear diagram",
      panelB_desc: "Each boundary is the pL value at which two species have the same concentration. If the stepwise log K values decrease, the boundary between MLj−1 and MLj coincides with log Kj.",
      th_boundary: "Boundary",
      th_between: "Between",
      th_expr: "Expression",
      th_value: "Value",
      ok_normal: "The stepwise log K values decrease (log K1 > log K2 > …): every species predominates in some interval and each boundary coincides with a log K.",
      warn_never: "{sp} does not predominate in any {p} interval.",
      warn_never_expl: "This happens when log Kj+1 ≥ log Kj: as soon as MLj forms, it takes up the next ligand even more easily, so MLj disproportionates (2 MLj ⇄ MLj−1 + MLj+1). The boundary then lies directly between the neighbouring species that do predominate, at the mean of their log K values.",
      note_gap: "Species whose constant is not tabulated are not included: the boundary is calculated directly between the available species.",
      never_short: "never predominates",
      tab_label: "species not considered (no constant)",
      lbl_mean: "mean of",

      panelD_title: "Molar fractions: general expressions",
      panelD_desc: "General expressions for an M–L system with n successive complexes, in terms of the cumulative formation constants.",
      lbl_mb: "Mass balance of the metal",
      lbl_denominator: "Common denominator (D)",
      lbl_fracof: "Molar fraction of",
      lbl_boundary_rule: "Boundary between two species (δj = δk)",
      lbl_boundary_adj: "Consecutive species",

      grp_NH3: "Ammonia (NH₃)",
      grp_CN: "Cyanide (CN⁻)",
      grp_SCN: "Thiocyanate (SCN⁻)",
      grp_F: "Fluoride (F⁻)",
      grp_Cl: "Chloride (Cl⁻)",
      grp_Br: "Bromide (Br⁻)",
      grp_I: "Iodide (I⁻)",
      grp_Y: "EDTA (Y⁴⁻) — pY axis",
      grp_Ac: "Acetate (Ac⁻ = CH₃COO⁻)",
      note_edta: "EDTA (H₄Y) forms 1:1 complexes (chelates) with almost all metal ions, so the diagram has a single boundary, at pY = log K(MY). The axis refers to free Y⁴⁻ (pY = −log[Y⁴⁻]); in practice [Y⁴⁻] depends strongly on pH, because EDTA is protonated (αY(H)). The MHY and MOHY constants in the tables do not enter this diagram: they describe side reactions of the complex and are dealt with when calculating the conditional constant.",
      grp_OH: "Hydroxide (OH⁻) — pOH axis",
      opt_custom: "Custom (generic M–L, enter your own constants)"
    }
  };

  function t(key, vars) {
    var dict = T[LANG] || T.es;
    var s = dict[key] !== undefined ? dict[key] : (T.es[key] !== undefined ? T.es[key] : key);
    if (vars) { for (var k in vars) { s = s.split("{" + k + "}").join(vars[k]); } }
    return s;
  }

  /* ============================================================
     2. DATOS — tablas de constantes de formación (log β) aportadas
     por la profesora. null = constante no tabulada.
     ============================================================ */

  // Ligandos: f = fórmula compacta ("_" subíndice, "^" carga), q = carga,
  // mono = ligando monoatómico (se escribe sin paréntesis: CdCl_2).
  var LIG = {
    NH3: { f: "NH_3", q: 0, mono: false },
    CN:  { f: "CN", q: -1, mono: false },
    SCN: { f: "SCN", q: -1, mono: false },
    F:   { f: "F", q: -1, mono: true },
    Cl:  { f: "Cl", q: -1, mono: true },
    Br:  { f: "Br", q: -1, mono: true },
    I:   { f: "I", q: -1, mono: true },
    OH:  { f: "OH", q: -1, mono: false, oh: true },
    Y:   { f: "Y", q: -4, mono: true, edta: true },
    Ac:  { f: "Ac", q: -1, mono: false },
    L:   { f: "L", q: 0, mono: true }
  };
  var LIG_ORDER = ["Y", "NH3", "Ac", "CN", "SCN", "F", "Cl", "Br", "I", "OH"];

  // Hidroxocomplejos a partir de constantes de hidrólisis sucesivas de las
  // tablas: M(OH)j−1 + H2O ⇄ M(OH)j + H+  (log Kh,j).  Sumando
  // H+ + OH− ⇄ H2O (log 1/Kw = pKw = 14) se obtiene la de formación
  // M(OH)j−1 + OH− ⇄ M(OH)j, con log Kj = log Kh,j + pKw.
  var PKW = 14;
  function H_(m, z, hyd, extra) {
    var b = [], cum = 0;
    hyd.forEach(function (h) { cum += h + PKW; b.push(Math.round(cum * 100) / 100); });
    var o = S_(m, z, "OH", b, extra);
    o.hyd = hyd.slice();
    return o;
  }

  function S_(m, z, l, b, extra) {
    var o = { key: m + z + "_" + l, m: m, z: z, l: l, b: b };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var SYSTEMS = [
    // EDTA (Y⁴⁻): complejos 1:1, log K(MY) de las tablas
    S_("Ag", 1, "Y", [7.3]),
    S_("Al", 3, "Y", [16.1]),
    S_("Ba", 2, "Y", [7.8]),
    S_("Be", 2, "Y", [9.3]),
    S_("Bi", 3, "Y", [22.8]),
    S_("Ca", 2, "Y", [10.7]),
    S_("Cd", 2, "Y", [16.5]),
    S_("Co", 2, "Y", [16.3]),
    S_("Co", 3, "Y", [36]),
    S_("Cr", 3, "Y", [23]),
    S_("Cu", 2, "Y", [18.8]),
    S_("Fe", 2, "Y", [14.3]),
    S_("Fe", 3, "Y", [25.1]),
    S_("Hg", 2, "Y", [21.8]),
    S_("Mg", 2, "Y", [8.7]),
    S_("Mn", 2, "Y", [14.0]),
    S_("Ni", 2, "Y", [18.6]),
    S_("Pb", 2, "Y", [18.0]),
    S_("Zn", 2, "Y", [16.5]),
    // Amoniaco
    S_("Ag", 1, "NH3", [3.4, 7.4]),
    S_("Au", 1, "NH3", [null, 27]),
    S_("Au", 3, "NH3", [null, null, null, 30]),
    S_("Ca", 2, "NH3", [-0.2, -0.8, -1.6, -2.7]),
    S_("Cd", 2, "NH3", [2.60, 4.65, 6.04, 6.92, 6.6, 4.9]),
    S_("Co", 2, "NH3", [2.05, 3.62, 4.61, 5.31, 5.43, 4.75]),
    S_("Co", 3, "NH3", [7.3, 14.0, 20.1, 25.7, 30.8, 35.2]),
    S_("Cu", 1, "NH3", [5.90, 10.80]),
    S_("Cu", 2, "NH3", [4.13, 7.61, 10.48, 12.59]),
    S_("Fe", 2, "NH3", [1.4, 2.2, null, 3.7]),
    S_("Hg", 2, "NH3", [8.80, 17.50, 18.5, 19.4]),
    S_("Mg", 2, "NH3", [0.23, 0.08, -0.36, -1.1]),
    S_("Mn", 2, "NH3", [0.8, 1.3]),
    S_("Ni", 2, "NH3", [2.75, 4.95, 6.64, 7.79, 8.50, 8.49]),
    S_("Zn", 2, "NH3", [2.27, 4.61, 7.01, 9.06]),
    // Acetato (Ac⁻ = CH₃COO⁻)
    S_("Ba", 2, "Ac", [0.4]),
    S_("Ca", 2, "Ac", [0.5]),
    S_("Cd", 2, "Ac", [1.0, 1.9, 1.8, 1.3]),
    S_("Co", 2, "Ac", [1.1, 1.5]),
    S_("Cu", 2, "Ac", [1.7, 2.7, 3.1, 2.9]),
    S_("Fe", 3, "Ac", [3.4, 6.1, 8.7]),
    S_("Mg", 2, "Ac", [0.5]),
    S_("Mn", 2, "Ac", [0.5, 1.4]),
    S_("Ni", 2, "Ac", [0.7, 1.25]),
    S_("Pb", 2, "Ac", [1.9, 3.3]),
    S_("Tl", 3, "Ac", [null, null, null, 15.4]),
    S_("Zn", 2, "Ac", [1.3, 2.1]),
    // Cianuro
    S_("Ag", 1, "CN", [null, 21.1, 21.8, 20.7]),
    S_("Au", 1, "CN", [null, 38.3]),
    S_("Cd", 2, "CN", [5.5, 10.6, 15.3, 18.9]),
    S_("Cu", 1, "CN", [null, 24.0, 28.6, 30.3]),
    S_("Hg", 2, "CN", [18.0, 34.7, 38.5, 41.5]),
    S_("Ni", 2, "CN", [null, null, null, 31.3]),
    S_("Pb", 2, "CN", [null, null, null, 10]),
    S_("Zn", 2, "CN", [null, null, null, 16.7]),
    // Tiocianato
    S_("Ag", 1, "SCN", [7.6, 9.1, 10.1]),
    S_("Au", 1, "SCN", [null, 25]),
    S_("Bi", 3, "SCN", [0.8, 1.9, 2.7, 3.4]),
    S_("Cd", 2, "SCN", [1.4, 2.0, 2.6]),
    S_("Cu", 1, "SCN", [null, 11]),
    S_("Cu", 2, "SCN", [1.7, 2.5, 2.7, 3.0]),
    S_("Fe", 3, "SCN", [2.3, 4.2, 5.6, 6.4, 6.4]),
    S_("Hg", 2, "SCN", [null, 16.1, 19.0, 20.9]),
    S_("Ni", 2, "SCN", [1.2, 1.6, 1.8]),
    S_("Pb", 2, "SCN", [0.5, 0.9, -1, 0.9]),
    S_("Zn", 2, "SCN", [0.5, 0.8, 0, 1.3]),
    // Fluoruro
    S_("Al", 3, "F", [6.1, 11.15, 15.0, 17.7, 19.4, 19.7]),
    S_("Be", 2, "F", [5.1, 8.8, 11.8]),
    S_("Cr", 3, "F", [4.4, 7.7, 10.2]),
    S_("Fe", 3, "F", [5.2, 9.2, 11.9]),
    // Cloruro
    S_("Ag", 1, "Cl", [2.9, 4.7, 5.0, 5.9]),
    S_("Au", 3, "Cl", [null, null, null, 26]),
    S_("Bi", 3, "Cl", [2.4, 3.5, 5.4, 6.1, 6.7, 6.6]),
    S_("Cd", 2, "Cl", [1.6, 2.1, 1.5, 0.9]),
    S_("Cu", 1, "Cl", [null, null, 5.3]),
    S_("Cu", 2, "Cl", [0.1, -0.5]),
    S_("Fe", 3, "Cl", [0.6, 0.7, -0.7]),
    S_("Hg", 2, "Cl", [6.7, 13.2, 14.1, 15.1]),
    S_("Mn", 2, "Cl", [0.6, 0.8, 0.4]),
    S_("Pb", 2, "Cl", [1.2, 0.6, 1.2]),
    S_("Tl", 3, "Cl", [8.1, 13.6, 15.8, 18]),
    S_("Zn", 2, "Cl", [-0.2, -0.6, 0.15]),
    // Bromuro
    S_("Bi", 3, "Br", [2.3, 4.45, 6.3, 7.7, 9.3, 9.4]),
    S_("Cd", 2, "Br", [1.56, 2.10, 2.16, 2.53]),
    S_("Hg", 2, "Br", [9.05, 17.3, 19.7, 21.0]),
    S_("Pb", 2, "Br", [1.1, 1.4, 2.2]),
    S_("Tl", 3, "Br", [8.9, 16.4, 22.1, 26.1, 29.2, 31.6]),
    // Yoduro
    S_("Bi", 3, "I", [null, null, null, 15.0, 16.8, 18.8]),
    S_("Cd", 2, "I", [2.4, 3.4, 5.0, 6.15]),
    S_("Hg", 2, "I", [12.9, 23.8, 27.6, 29.8]),
    S_("Pb", 2, "I", [1.3, 2.8, 3.4, 3.9]),
    // Sistemas con un único complejo tabulado (o pocos)
    S_("Tl", 1, "NH3", [-0.9]),
    S_("Tl", 3, "NH3", [null, null, null, 17]),
    S_("Co", 2, "SCN", [1.0]),
    S_("Fe", 2, "SCN", [1.0]),
    S_("Mn", 2, "SCN", [1.2]),
    S_("Tl", 1, "SCN", [0.4]),
    S_("Cu", 2, "F", [0.7]),
    S_("Hg", 2, "F", [1.0]),
    S_("Mg", 2, "F", [1.3]),
    S_("Ni", 2, "F", [0.7]),
    S_("Zn", 2, "F", [0.7]),
    S_("Au", 1, "Cl", [null, 9.2]),
    S_("Fe", 2, "Cl", [0.4]),
    S_("Fe", 3, "Br", [-0.3]),
    S_("Zn", 2, "Br", [-0.6]),
    // Hidroxocomplejos (log β referidas a M + j OH⁻)
    S_("Al", 3, "OH", [9.0, 18.7, 27.0, 33.0], { species: ["Al^3+", "AlOH^2+", "Al(OH)_2^+", "Al(OH)_3", "AlO_2^-"], noteKey: "note_al" }),
    S_("Be", 2, "OH", [8.6, 14.5, 18.8, 18.6]),
    S_("Bi", 3, "OH", [12.0, 22.6, null, 28.6], { species: ["Bi^3+", "BiOH^2+", "BiO^+", "Bi(OH)_3", "BiO_2^-"], noteKey: "note_oxo" }),
    S_("Fe", 2, "OH", [4.5, 7.4, 10.0, 9.6], { species: ["Fe^2+", "FeOH^+", "Fe(OH)_2", "FeO_2H^-", "FeO_2^2-"], noteKey: "note_oxo" }),
    S_("Zn", 2, "OH", [5.0, 8.3, 13.7, 18.0], { species: ["Zn^2+", "ZnOH^+", "Zn(OH)_2", "ZnO_2H^-", "ZnO_2^2-"], noteKey: "note_oxo" }),
    // Hidroxocomplejos calculados a partir de constantes de hidrólisis (log Kh)
    H_("Ag", 1, [-11.7]),
    H_("Ba", 2, [-13.2]),
    H_("Ca", 2, [-12.7]),
    H_("Cd", 2, [-7.6]),
    H_("Co", 2, [-11.2]),
    H_("Co", 3, [-1.8]),
    H_("Cr", 3, [-3.95, -5.5]),
    H_("Cu", 2, [-7.3]),
    H_("Fe", 3, [-2.3, -3.4]),
    H_("Hg_2", 2, [-3.6]),
    H_("Hg", 2, [-2.7]),
    H_("Mg", 2, [-12.2]),
    H_("Mn", 2, [-10.6]),
    H_("Ni", 2, [-9.3]),
    H_("Pb", 2, [-7.8, -8.9, -11])
  ];
  var SYS_BY_KEY = {};
  SYSTEMS.forEach(function (s) { SYS_BY_KEY[s.key] = s; });

  /* ============================================================
     3. UTILIDADES NUMÉRICAS Y DE TEXTO
     ============================================================ */

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function round(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
  function fmt(x, d) { if (x === null || x === undefined || !isFinite(x)) return "—"; return x.toFixed(d == null ? 3 : d); }
  function fmtLog(x) { return fmt(x, 2); }
  var SUP_MAP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
  var SUB_MAP = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  function toSup(n) { return String(n).split("").map(function (c) { return SUP_MAP[c] || c; }).join(""); }
  function toSub(n) { return String(n).split("").map(function (c) { return SUB_MAP[c] || c; }).join(""); }
  function visLen(s) { return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]/g, "x").length; }

  function fmtSci(x) {
    if (x === 0 || !isFinite(x)) return "0";
    var exp = Math.floor(Math.log10(Math.abs(x)));
    var mant = x / Math.pow(10, exp);
    if (Math.abs(mant - 10) < 5e-3) { mant = 1; exp += 1; }
    return mant.toFixed(2) + "×10" + toSup(exp);
  }
  function fmtSciLog(logx) {
    // 10^logx en notación científica, sin desbordamientos para log grandes
    if (!isFinite(logx)) return "—";
    var exp = Math.floor(logx);
    var mant = Math.pow(10, logx - exp);
    if (mant >= 9.995) { mant = 1; exp += 1; }
    if (exp >= -2 && exp <= 2) return (Math.pow(10, logx)).toPrecision(3);
    return mant.toFixed(2) + "×10" + toSup(exp);
  }
  function fmtConcVal(x) {
    if (!isFinite(x)) return "—";
    if (x === 0) return "0 M";
    if (Math.abs(x) < 1e-3) return fmtSci(x) + " M";
    return x.toFixed(4) + " M";
  }

  /* ============================================================
     4. FÓRMULAS QUÍMICAS: "_" (subíndice) / "^" (superíndice)
     ============================================================ */

  function parseFormula(spec) {
    var tokens = [];
    var re = /_(\d+)|\^(\d*[+\-])|([^_^]+)/g;
    var m;
    while ((m = re.exec(spec))) {
      if (m[1] !== undefined) tokens.push({ t: "sub", text: m[1] });
      else if (m[2] !== undefined) tokens.push({ t: "sup", text: m[2].replace("-", "−") });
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
    var subPx = fontSize * 0.3;
    var subSize = (fontSize * 0.72).toFixed(1);
    var out = "";
    var shifted = 0;
    parts.forEach(function (p) {
      if (p.t === "n") {
        if (shifted) { out += '<tspan dy="' + (-shifted).toFixed(1) + '">' + esc(p.text) + "</tspan>"; shifted = 0; }
        else out += "<tspan>" + esc(p.text) + "</tspan>";
      } else if (p.t === "sub") {
        out += '<tspan dy="' + (subPx - shifted).toFixed(1) + '" font-size="' + subSize + '">' + esc(p.text) + "</tspan>";
        shifted = subPx;
      } else {
        out += '<tspan dy="' + (-subPx - shifted).toFixed(1) + '" font-size="' + subSize + '">' + esc(p.text) + "</tspan>";
        shifted = -subPx;
      }
    });
    if (shifted) out += '<tspan dy="' + (-shifted).toFixed(1) + '"></tspan>';
    return out;
  }

  function chargeSuffix(q) {
    if (q === 0) return "";
    if (q === 1) return "^+";
    if (q === -1) return "^-";
    return "^" + Math.abs(q) + (q > 0 ? "+" : "-");
  }

  function speciesSpec(sys, j) {
    if (sys.species && sys.species[j]) return sys.species[j];
    var lig = LIG[sys.l];
    var body;
    if (j === 0) body = sys.m;
    else if (j === 1) body = (lig.mono || lig.oh) ? sys.m + lig.f : sys.m + "(" + lig.f + ")";
    else body = lig.mono ? sys.m + lig.f + "_" + j : sys.m + "(" + lig.f + ")_" + j;
    return body + chargeSuffix(sys.z + j * lig.q);
  }

  function metalSpec(sys) { return sys.m + chargeSuffix(sys.z); }
  function ligandSpec(sys) { var lig = LIG[sys.l]; return lig.f + chargeSuffix(lig.q); }
  function pSpec(sys) { return "p" + LIG[sys.l].f; }

  function colorVar(idx) { return "var(" + PALETTE[idx % PALETTE.length] + ")"; }
  function softFill(idx) { return "color-mix(in srgb, " + colorVar(idx) + " 28%, var(--surface))"; }

  /* ============================================================
     5. ESTADO
     ============================================================ */

  var CUSTOM_SYS = { key: "custom", m: "M", z: 0, l: "L", b: [] };

  var S = { key: "Cu2_NH3", n: 4, logb: [4.13, 7.61, 10.48, 12.59], inMode: "beta", pL: 3.0, mode: "delta", C: 0.01 };

  function currentSys() {
    if (S.key === "custom") return CUSTOM_SYS;
    return SYS_BY_KEY[S.key] || CUSTOM_SYS;
  }
  function isOH() { return currentSys().l === "OH"; }
  function hasGaps() { return S.logb.some(function (v) { return v === null; }); }

  /* ============================================================
     6. QUÍMICA
     ============================================================ */

  // Especies consideradas (M siempre; MLj solo si βj está definida).
  // colorIdx se asigna por j, de modo que el color de cada complejo no
  // cambia al editar las constantes.
  function speciesList() {
    var sys = currentSys();
    var out = [{ j: 0, lb: 0, spec: speciesSpec(sys, 0) }];
    for (var j = 1; j <= S.n; j++) {
      var v = S.logb[j - 1];
      if (v !== null && v !== undefined && isFinite(v)) out.push({ j: j, lb: v, spec: speciesSpec(sys, j) });
    }
    out.forEach(function (sp) { sp.color = S.n - sp.j; });
    return out; // ordenadas por j creciente
  }

  // Fracciones molares y log α a un pL dado, trabajando en logaritmos para
  // evitar desbordamientos (p. ej. Hg–CN con log β4 = 41,5).
  function distAt(species, pL) {
    var lt = species.map(function (sp) { return sp.lb - sp.j * pL; });
    var mx = Math.max.apply(null, lt);
    var sum = 0;
    var e = lt.map(function (v) { var x = Math.pow(10, v - mx); sum += x; return x; });
    return { deltas: e.map(function (x) { return x / sum; }), logAlpha: mx + Math.log10(sum) };
  }

  // Envolvente superior de las rectas log(βj[L]^j) = log βj − j·pL.
  // Recorre el eje de izquierda (pL muy bajo: predomina el complejo con más
  // ligandos) a derecha (pL alto: predomina M libre).
  function envelope(species) {
    var byJ = species.slice().sort(function (a, b) { return b.j - a.j; });
    var cur = byJ[0];
    var seq = [cur];
    var bounds = [];
    var guard = 0;
    while (cur.j > 0 && guard++ < 20) {
      var best = null, bestX = Infinity;
      for (var i = 0; i < species.length; i++) {
        var k = species[i];
        if (k.j >= cur.j) continue;
        var x = (cur.lb - k.lb) / (cur.j - k.j);
        if (x < bestX - 1e-9 || (Math.abs(x - bestX) <= 1e-9 && best && k.j < best.j)) { bestX = x; best = k; }
      }
      if (!best) break;
      bounds.push({ x: bestX, hi: cur, lo: best });
      seq.push(best);
      cur = best;
    }
    var inSeq = {};
    seq.forEach(function (s) { inSeq[s.j] = true; });
    var never = species.filter(function (s) { return !inSeq[s.j]; });
    return { seq: seq, bounds: bounds, never: never };
  }

  function axisRange(env) {
    if (isOH()) return { lo: 0, hi: 14 };
    var xs = env.bounds.map(function (b) { return b.x; });
    if (!xs.length) return { lo: 0, hi: 10 };
    var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
    var lo = Math.min(0, Math.floor(mn - 2));
    var hi = Math.ceil(mx + 2);
    if (hi - lo < 8) hi = lo + 8;
    return { lo: lo, hi: hi };
  }

  function tickStep(span) { return span <= 10 ? 1 : span <= 20 ? 2 : span <= 50 ? 5 : 10; }

  /* ============================================================
     7. DIAGRAMA LINEAL DE ZONAS DE PREDOMINIO (SVG)
     ============================================================ */

  var CHART_PAD_L = 50, CHART_PAD_R = 44, CHART_VBW = 880, CHART_WRAP_INSET = 7;

  function boundaryLabelSpec(b) {
    var c = b.hi.j, k = b.lo.j;
    if (c - k === 1) return "log K_" + c;
    if (k === 0) return "log β_" + c + " / " + c;
    return "(log β_" + c + " − log β_" + k + ")/" + (c - k);
  }

  function buildZoneSVG(env, R, pL, sys) {
    var width = CHART_VBW;
    var pad = { l: CHART_PAD_L, r: CHART_PAD_R };
    var innerW = width - pad.l - pad.r;
    var sx = function (v) { return pad.l + (v - R.lo) / (R.hi - R.lo) * innerW; };
    var clampX = function (v) { return Math.max(R.lo, Math.min(R.hi, v)); };

    // etiquetas de frontera (arriba), escalonadas si se solapan
    var bInfo = env.bounds.map(function (b) {
      var spec = boundaryLabelSpec(b) + " = " + fmtLog(b.x);
      return { x: sx(clampX(b.x)), spec: spec, halfW: visLen(formulaUnicode(spec)) * 3.1 + 5, out: b.x < R.lo || b.x > R.hi };
    });
    var lastRight = [], maxLevel = 0;
    bInfo.forEach(function (e) {
      var level = 0;
      while (lastRight[level] !== undefined && (e.x - e.halfW) < lastRight[level] + 6) level++;
      e.level = level; lastRight[level] = e.x + e.halfW;
      if (level > maxLevel) maxLevel = level;
    });

    var levelStep = 14, band = 52;
    var zoneTop = 22 + maxLevel * levelStep;
    var zoneBottom = zoneTop + band;
    var axisY = zoneBottom;
    var yTicks = axisY + 15;
    var yPh = axisY + 29;
    var extStart = (isOH() ? yPh : yTicks) + 18;

    // zonas
    var edges = [R.lo].concat(env.bounds.map(function (b) { return clampX(b.x); })).concat([R.hi]);
    var zones = "", labels = "", ext = [];
    for (var i = 0; i < env.seq.length; i++) {
      var sp = env.seq[i];
      var x0 = sx(edges[i]), x1 = sx(edges[i + 1]);
      var w = x1 - x0;
      if (w < 0.5) continue;
      zones += '<rect x="' + x0.toFixed(2) + '" y="' + zoneTop + '" width="' + w.toFixed(2) + '" height="' + band + '" style="fill:' + softFill(sp.color) + ';"></rect>' +
        '<rect x="' + x0.toFixed(2) + '" y="' + (zoneBottom - 3) + '" width="' + w.toFixed(2) + '" height="3" style="fill:' + colorVar(sp.color) + ';"></rect>';
      var mid = (x0 + x1) / 2;
      var L = visLen(formulaUnicode(sp.spec));
      var fs = null;
      if (L * 13 * 0.62 + 8 <= w) fs = 13; else if (L * 10.5 * 0.62 + 6 <= w) fs = 10.5;
      if (fs) {
        labels += '<text x="' + mid.toFixed(2) + '" y="' + (zoneTop + band / 2 + fs * 0.35).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:' + fs + 'px;font-weight:600;fill:' + colorVar(sp.color) + ';">' + formulaSVGTspans(sp.spec, fs) + "</text>";
      } else {
        ext.push({ x: mid, sp: sp, halfW: L * 11 * 0.31 + 5 });
      }
    }

    // etiquetas externas (zonas demasiado estrechas): debajo del eje, con guía
    var extRight = [], extLevels = 0;
    ext.forEach(function (e) {
      var level = 0;
      var cx = Math.max(e.halfW + 2, Math.min(width - e.halfW - 2, e.x));
      e.cx = cx;
      while (extRight[level] !== undefined && (cx - e.halfW) < extRight[level] + 6) level++;
      e.level = level; extRight[level] = cx + e.halfW;
      extLevels = Math.max(extLevels, level + 1);
    });
    var extEls = ext.map(function (e) {
      var y = extStart + e.level * 15;
      return '<line x1="' + e.x.toFixed(2) + '" y1="' + (zoneBottom - 1) + '" x2="' + e.cx.toFixed(2) + '" y2="' + (y - 10).toFixed(2) + '" style="stroke:' + colorVar(e.sp.color) + ';stroke-width:1;stroke-dasharray:2 2;opacity:.8;"></line>' +
        '<text x="' + e.cx.toFixed(2) + '" y="' + y.toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:11px;font-weight:600;fill:' + colorVar(e.sp.color) + ';">' + formulaSVGTspans(e.sp.spec, 11) + "</text>";
    }).join("");

    var markerY = extStart + extLevels * 15 + (extLevels ? 2 : -4);
    var height = markerY + 8;

    // eje y marcas
    var axis = '<line x1="' + sx(R.lo).toFixed(2) + '" y1="' + axisY + '" x2="' + sx(R.hi).toFixed(2) + '" y2="' + axisY + '" style="stroke:var(--border-strong);stroke-width:1;"></line>';
    var step = tickStep(R.hi - R.lo);
    for (var v = Math.ceil(R.lo / step) * step; v <= R.hi + 1e-9; v += step) {
      var xt = sx(v);
      axis += '<line x1="' + xt.toFixed(2) + '" y1="' + axisY + '" x2="' + xt.toFixed(2) + '" y2="' + (axisY + 4) + '" style="stroke:var(--border-strong);"></line>' +
        '<text x="' + xt.toFixed(2) + '" y="' + yTicks + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-muted);">' + v + "</text>";
      if (isOH()) axis += '<text x="' + xt.toFixed(2) + '" y="' + yPh + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:9.5px;fill:var(--ink-muted);opacity:.8;">' + (14 - v) + "</text>";
    }
    axis += '<text x="' + (width - 2) + '" y="' + yTicks + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10px;font-weight:600;fill:var(--ink-secondary);">' + formulaSVGTspans(pSpec(sys), 10) + "</text>";
    if (isOH()) axis += '<text x="' + (width - 2) + '" y="' + yPh + '" text-anchor="end" style="font-family:var(--font-mono);font-size:9.5px;fill:var(--ink-muted);">pH</text>';

    var bEls = bInfo.map(function (e) {
      var lx = Math.max(e.halfW + 2, Math.min(width - e.halfW - 2, e.x));
      var ly = (zoneTop - 8) - e.level * levelStep;
      return (e.out ? "" : '<line x1="' + e.x.toFixed(2) + '" y1="' + zoneTop + '" x2="' + e.x.toFixed(2) + '" y2="' + axisY + '" style="stroke:var(--ink-secondary);stroke-width:1.3;"></line>') +
        '<text x="' + lx.toFixed(2) + '" y="' + ly.toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10px;fill:var(--ink-secondary);">' + formulaSVGTspans(e.spec, 10) + "</text>";
    }).join("");

    var px = sx(clampX(pL));
    var pLabel = formulaUnicode(pSpec(sys)) + " = " + fmt(pL, 2);
    var phw = visLen(pLabel) * 3.3 + 5;
    var plx = Math.max(phw + 2, Math.min(width - phw - 2, px));
    var marker = '<line x1="' + px.toFixed(2) + '" y1="' + (zoneTop - 4) + '" x2="' + px.toFixed(2) + '" y2="' + (axisY + 4) + '" style="stroke:var(--critical);stroke-width:2;stroke-dasharray:4 3;"></line>' +
      '<text x="' + plx.toFixed(2) + '" y="' + markerY.toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10.5px;font-weight:600;fill:var(--critical-ink);">' + formulaSVGTspans(pSpec(sys), 10.5) + "<tspan> = " + fmt(pL, 2) + "</tspan></text>";

    return '<svg viewBox="0 0 ' + width + " " + height.toFixed(0) + '" role="img" aria-label="' + esc(t("ariaZone")) + '" style="min-width:560px;">' +
      zones + labels + axis + bEls + extEls + marker + "</svg>";
  }

  /* ============================================================
     8. DISTRIBUCIÓN (δ o concentración) frente a pL
     ============================================================ */

  function xLayout(R, height, padT, padB) {
    var width = CHART_VBW;
    var pad = { l: CHART_PAD_L, r: CHART_PAD_R, t: padT, b: padB };
    var innerW = width - pad.l - pad.r;
    return {
      width: width, height: height, pad: pad, innerW: innerW, innerH: height - pad.t - pad.b,
      sx: function (v) { return pad.l + (v - R.lo) / (R.hi - R.lo) * innerW; },
      xToPL: function (x) { return Math.max(R.lo, Math.min(R.hi, R.lo + (x - pad.l) / innerW * (R.hi - R.lo))); }
    };
  }

  function xGrid(Lx, R, sys) {
    var out = "";
    var step = tickStep(R.hi - R.lo);
    for (var v = Math.ceil(R.lo / step) * step; v <= R.hi + 1e-9; v += step) {
      var x = Lx.sx(v);
      out += '<line x1="' + x.toFixed(2) + '" y1="' + Lx.pad.t + '" x2="' + x.toFixed(2) + '" y2="' + (Lx.height - Lx.pad.b) + '" style="stroke:var(--border);"></line>' +
        '<text x="' + x.toFixed(2) + '" y="' + (Lx.height - Lx.pad.b + 16) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10.5px;fill:var(--ink-muted);">' + v + "</text>";
    }
    out += '<text x="' + (Lx.width - 2) + '" y="' + (Lx.height - Lx.pad.b + 16) + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10.5px;font-weight:600;fill:var(--ink-secondary);">' + formulaSVGTspans(pSpec(sys), 10.5) + "</text>";
    return out;
  }

  function boundaryLines(Lx, env, R) {
    return env.bounds.map(function (b) {
      if (b.x < R.lo || b.x > R.hi) return "";
      var x = Lx.sx(b.x);
      return '<line x1="' + x.toFixed(2) + '" y1="' + Lx.pad.t + '" x2="' + x.toFixed(2) + '" y2="' + (Lx.height - Lx.pad.b) + '" style="stroke:var(--ink-muted);stroke-width:1.2;stroke-dasharray:5 4;opacity:.75;"></line>';
    }).join("");
  }

  function curvePath(Lx, R, fn, sy) {
    var steps = 280, d = "";
    for (var i = 0; i <= steps; i++) {
      var v = R.lo + (R.hi - R.lo) * i / steps;
      d += (i ? " L" : "M") + Lx.sx(v).toFixed(2) + "," + sy(fn(v)).toFixed(2);
    }
    return d;
  }

  function distLayoutFor(R) { return xLayout(R, 300, 26, 34); }

  function buildDistSVG(species, env, R, pL, mode, C, sys) {
    var Lx = distLayoutFor(R);
    var maxY = mode === "conc" ? C : 1;
    var sy = function (v) { return Lx.pad.t + Lx.innerH - Math.min(v, maxY) / maxY * Lx.innerH; };
    Lx.sy = sy; Lx.maxY = maxY;

    var grid = "";
    [0, 0.25, 0.5, 0.75, 1].forEach(function (f) {
      var v = f * maxY, y = sy(v);
      var lab = mode === "conc" ? (v !== 0 && v < 1e-3 ? fmtSci(v) : v.toFixed(4)) : v.toFixed(2);
      grid += '<line x1="' + Lx.pad.l + '" y1="' + y.toFixed(2) + '" x2="' + (Lx.width - Lx.pad.r) + '" y2="' + y.toFixed(2) + '" style="stroke:var(--border);"></line>' +
        '<text x="' + (Lx.pad.l - 8) + '" y="' + (y + 4).toFixed(2) + '" text-anchor="end" style="font-family:var(--font-mono);font-size:10.5px;fill:var(--ink-muted);">' + lab + "</text>";
    });
    grid += xGrid(Lx, R, sys);
    grid += '<text x="' + Lx.pad.l + '" y="' + (Lx.pad.t - 10) + '" style="font-family:var(--font-mono);font-size:11px;fill:var(--ink-secondary);">' + (mode === "conc" ? "c (M)" : "δ") + "</text>";

    var curves = "";
    species.forEach(function (sp, idx) {
      var fn = function (v) { var d = distAt(species, v).deltas[idx]; return mode === "conc" ? d * C : d; };
      var d = curvePath(Lx, R, fn, sy);
      var base = sy(0);
      var fill = d + " L" + Lx.sx(R.hi).toFixed(2) + "," + base.toFixed(2) + " L" + Lx.sx(R.lo).toFixed(2) + "," + base.toFixed(2) + " Z";
      curves += '<path d="' + fill + '" style="fill:' + colorVar(sp.color) + ';opacity:.09;stroke:none;"></path>' +
        '<path d="' + d + '" style="fill:none;stroke:' + colorVar(sp.color) + ';stroke-width:2.6;stroke-linejoin:round;"></path>';
    });

    var px = Lx.sx(Math.max(R.lo, Math.min(R.hi, pL)));
    var at = distAt(species, pL).deltas;
    var marker = '<line x1="' + px.toFixed(2) + '" y1="' + Lx.pad.t + '" x2="' + px.toFixed(2) + '" y2="' + (Lx.height - Lx.pad.b) + '" style="stroke:var(--critical);stroke-width:1.6;stroke-dasharray:4 3;"></line>';
    species.forEach(function (sp, idx) {
      var v = mode === "conc" ? at[idx] * C : at[idx];
      marker += '<circle cx="' + px.toFixed(2) + '" cy="' + sy(v).toFixed(2) + '" r="4.5" style="fill:' + colorVar(sp.color) + ';stroke:var(--surface);stroke-width:1.5;"></circle>';
    });

    var capture = '<rect class="hovcap" x="' + Lx.pad.l + '" y="' + Lx.pad.t + '" width="' + Lx.innerW + '" height="' + Lx.innerH + '" style="fill:transparent;cursor:crosshair;pointer-events:all;"></rect><g class="hovlayer" style="pointer-events:none;"></g>';

    return { svg: '<svg viewBox="0 0 ' + Lx.width + " " + Lx.height + '" role="img" aria-label="' + esc(t("ariaDist")) + '" style="min-width:560px;">' +
      grid + boundaryLines(Lx, env, R) + curves + marker + capture + "</svg>", layout: Lx };
  }

  /* ---------- tooltip de lectura (hover / toque) ---------- */

  function clientToSvgPoint(svg, cx, cy) {
    var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    var ctm = svg.getScreenCTM(); if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }

  function placeTooltip(svg, Lx, x, boxW, boxH, inner) {
    var visMin = 0, visMax = Lx.width;
    var wrap = svg.parentElement;
    if (wrap) {
      var r = wrap.getBoundingClientRect();
      var a = clientToSvgPoint(svg, r.left, r.top), b = clientToSvgPoint(svg, r.right, r.top);
      if (a && b) { visMin = Math.max(0, a.x); visMax = Math.min(Lx.width, b.x); }
    }
    var bx = x + 14;
    if (bx + boxW > visMax - 4) bx = x - boxW - 14;
    if (bx < visMin + 4) bx = visMin + 4;
    if (bx + boxW > visMax - 4) bx = visMax - 4 - boxW;
    var by = Lx.pad.t + 2;
    return '<foreignObject x="' + bx.toFixed(2) + '" y="' + by + '" width="' + boxW + '" height="' + boxH + '" style="overflow:visible;"><div xmlns="http://www.w3.org/1999/xhtml" class="disttooltip">' + inner + "</div></foreignObject>";
  }

  function attachHover(svg, Lx, render) {
    var cap = svg.querySelector(".hovcap"), layer = svg.querySelector(".hovlayer");
    if (!cap || !layer) return;
    function on(evt) {
      var pt = clientToSvgPoint(svg, evt.clientX, evt.clientY);
      if (!pt) return;
      layer.innerHTML = render(Lx.xToPL(pt.x));
    }
    function off() { layer.innerHTML = ""; }
    cap.addEventListener("pointermove", on);
    cap.addEventListener("pointerdown", on);
    cap.addEventListener("pointerleave", off);
    cap.addEventListener("pointercancel", off);
  }

  function hovHead(sys, v) {
    var s = formulaHTML(pSpec(sys)) + " = " + fmt(v, 2);
    if (isOH()) s += " · pH = " + fmt(14 - v, 2);
    return '<div class="hovph">' + s + "</div>";
  }

  /* ============================================================
     9. TABLAS, FRONTERAS Y FÓRMULAS
     ============================================================ */

  function constTableHTML(capKey, hintKey, head, rows) {
    return '<div class="constblock"><div class="tablecap"><span class="cap-t">' + esc(t(capKey)) + '</span><span class="cap-h">' + subK(t(hintKey)) + "</span></div>" +
      '<div class="tablewrap"><table class="datatable"><thead><tr><th>' + head.join("</th><th>") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>";
  }

  function logKj(j) {
    var bj = S.logb[j - 1];
    var bprev = j === 1 ? 0 : S.logb[j - 2];
    if (bj === null || bj === undefined || bprev === null || bprev === undefined) return null;
    return bj - bprev;
  }

  function updateConstTables() {
    var host = document.getElementById("constTables");
    if (!host) return;
    var sys = currentSys();
    var Lf = formulaHTML(ligandSpec(sys));
    var rowsK = "", rowsB = "";
    for (var j = 1; j <= S.n; j++) {
      var lk = logKj(j);
      var lb = S.logb[j - 1];
      var eqK = formulaHTML(speciesSpec(sys, j - 1)) + " + " + Lf + " ⇄ " + formulaHTML(speciesSpec(sys, j));
      var eqB = formulaHTML(speciesSpec(sys, 0)) + " + " + (j > 1 ? j + " " : "") + Lf + " ⇄ " + formulaHTML(speciesSpec(sys, j));
      var naK = lk === null ? (lb === null ? t("not_tab") : t("not_calc")) : null;
      rowsK += "<tr><td>" + j + '</td><td class="tabular eqcell">' + eqK + "</td>" +
        (naK ? '<td class="na" colspan="2">' + esc(naK) + "</td>" :
          '<td class="tabular">' + fmtSciLog(lk) + '</td><td class="tabular">' + fmtLog(lk) + "</td>") +
        '<td class="tabular relcell">K<sub>' + j + "</sub> = β<sub>" + j + "</sub>" + (j > 1 ? " / β<sub>" + (j - 1) + "</sub>" : "") + "</td>" +
        '<td class="tabular relcell">log K<sub>' + j + "</sub> = log β<sub>" + j + "</sub>" + (j > 1 ? " − log β<sub>" + (j - 1) + "</sub>" : "") + "</td></tr>";
      var prodK = "", sumK = [];
      for (var i = 1; i <= j; i++) { prodK += "K<sub>" + i + "</sub>"; sumK.push("log K<sub>" + i + "</sub>"); }
      rowsB += "<tr><td>" + j + '</td><td class="tabular eqcell">' + eqB + "</td>" +
        (lb === null ? '<td class="na" colspan="2">' + esc(t("not_tab")) + "</td>" :
          '<td class="tabular">' + fmtSciLog(lb) + '</td><td class="tabular">' + fmtLog(lb) + "</td>") +
        '<td class="tabular relcell">β<sub>' + j + "</sub> = " + prodK + "</td>" +
        '<td class="tabular relcell">log β<sub>' + j + "</sub> = " + sumK.join(" + ") + "</td></tr>";
    }
    var hydBlock = "";
    if (sys.hyd) {
      var rowsH = "", cumB = 0;
      sys.hyd.forEach(function (h, i) {
        var j = i + 1, lk = h + PKW;
        cumB += lk;
        rowsH += "<tr><td>" + j + '</td><td class="tabular eqcell">' + formulaHTML(speciesSpec(sys, j - 1)) + " + H<sub>2</sub>O ⇄ " + formulaHTML(speciesSpec(sys, j)) + " + H<sup>+</sup></td>" +
          '<td class="tabular">' + fmtLog(h) + "</td>" +
          '<td class="tabular eqcell">' + formulaHTML(speciesSpec(sys, j - 1)) + " + OH<sup>−</sup> ⇄ " + formulaHTML(speciesSpec(sys, j)) + "</td>" +
          '<td class="tabular relcell">log K<sub>' + j + "</sub> = " + fmtLog(h) + " + 14 = <b>" + fmtLog(lk) + "</b></td>" +
          '<td class="tabular">' + fmtLog(cumB) + "</td></tr>";
      });
      hydBlock = constTableHTML("cap_hyd", "cap_hyd_hint", [esc(t("th_j")), esc(t("th_hyd_eq")), "log K<sub>h,j</sub>", esc(t("th_form_eq")), "log K<sub>j</sub>", "log β<sub>j</sub>"], rowsH) +
        '<p class="notice info"><span>ℹ</span><span>' + subK(t("note_hyd")) + "</span></p>";
    }
    host.innerHTML = hydBlock +
      constTableHTML("cap_step", "cap_step_hint", [esc(t("th_j")), esc(t("th_equilibrium")), "K<sub>j</sub>", "log K<sub>j</sub>", esc(t("th_direct")), esc(t("th_log"))], rowsK) +
      constTableHTML("cap_cum", "cap_cum_hint", [esc(t("th_j")), esc(t("th_equilibrium")), "β<sub>j</sub>", "log β<sub>j</sub>", esc(t("th_direct")), esc(t("th_log"))], rowsB) +
      '<p class="notice"><span>ℹ</span><span>' + subify(t("note_relation")) + "</span></p>";
  }

  // Convierte "log Kj", "βj−1", "MLj+1", "CM"... de los textos traducidos en
  // subíndices HTML, para que las cadenas i18n sigan siendo texto plano.
  function subify(s) {
    return esc(s)
      .replace(/(^|[^A-Za-z])(K|β|δ)(\d|j|n)(−1|\+1)?(?![A-Za-z])/g, function (m, pre, a, b, c) { return pre + a + "<sub>" + b + (c || "") + "</sub>"; })
      .replace(/(^|[^A-Za-z])ML(j|n)(−1|\+1)?/g, function (m, pre, b, c) { return pre + "ML<sub>" + b + (c || "") + "</sub>"; })
      .replace(/(^|[^A-Za-z])CM(?![A-Za-z])/g, "$1C<sub>M</sub>")
      .replace(/&lt;(\/?)sub&gt;/g, "<$1sub>");
  }

  function subK(str) {
    return subify(str).replace(/Kh,j/g, "K<sub>h,j</sub>").replace(/Kh\b/g, "K<sub>h</sub>").replace(/pKw/g, "pK<sub>w</sub>").replace(/([^p])Kw/g, "$1K<sub>w</sub>");
  }

  function boundaryExprHTML(b) {
    var c = b.hi.j, k = b.lo.j;
    if (c - k === 1) return "log K<sub>" + c + "</sub> = log β<sub>" + c + "</sub>" + (k > 0 ? " − log β<sub>" + k + "</sub>" : "");
    var s = k === 0 ? "log β<sub>" + c + "</sub> / " + c : "(log β<sub>" + c + "</sub> − log β<sub>" + k + "</sub>) / " + (c - k);
    // si todas las especies intermedias tienen constante, es la media de sus log K
    var allK = true;
    for (var j = k + 1; j <= c; j++) if (logKj(j) === null) allK = false;
    if (allK) {
      var ks = [];
      for (var jj = k + 1; jj <= c; jj++) ks.push("log K<sub>" + jj + "</sub>");
      s += " = " + esc(t("lbl_mean")) + " " + ks.join(", ");
    }
    return s;
  }

  function updateBounds(species, env) {
    var host = document.getElementById("boundsBlock");
    if (!host) return;
    var sys = currentSys();
    var p = formulaHTML(pSpec(sys));
    var rows = env.bounds.map(function (b, i) {
      return "<tr><td>" + (i + 1) + '</td><td class="tabular eqcell">' + formulaHTML(b.hi.spec) + " / " + formulaHTML(b.lo.spec) + "</td>" +
        '<td class="tabular relcell">' + boundaryExprHTML(b) + '</td><td class="tabular"><b>' + p + " = " + fmtLog(b.x) + "</b></td></tr>";
    }).join("");
    var html = rows ? '<div class="tablewrap"><table class="datatable"><thead><tr><th>' + esc(t("th_boundary")) + "</th><th>" + esc(t("th_between")) + "</th><th>" + esc(t("th_expr")) + "</th><th>" + esc(t("th_value")) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" : "";

    if (env.never.length) {
      var list = env.never.map(function (s) { return formulaHTML(s.spec); }).join(", ");
      html += '<div class="notice warn"><span>⚠</span><span><b>' + t("warn_never", { sp: list, p: p }) + "</b> " + subify(t("warn_never_expl")) + "</span></div>";
    } else if (species.length > 2 && !hasGaps()) {
      html += '<p class="notice ok"><span>✓</span><span>' + subify(t("ok_normal")) + "</span></p>";
    }
    if (hasGaps()) {
      var miss = [];
      for (var j = 1; j <= S.n; j++) if (S.logb[j - 1] === null) miss.push(formulaHTML(speciesSpec(sys, j)));
      html += '<p class="notice info"><span>ℹ</span><span>' + esc(t("note_gap")) + " (" + miss.join(", ") + ")</span></p>";
    }
    host.innerHTML = html;
  }

  function buildFormulaBlock() {
    var sys = currentSys();
    var n = S.n;
    var Lb = "[" + formulaHTML(ligandSpec(sys)) + "]";
    var M = formulaHTML(metalSpec(sys));
    function term(j) {
      if (j === 0) return "1";
      return "β<sub>" + j + "</sub>" + Lb + (j > 1 ? "<sup>" + j + "</sup>" : "");
    }
    var mbParts = ["[" + M + "]"];
    for (var j = 1; j <= n; j++) mbParts.push("[" + formulaHTML(speciesSpec(sys, j)) + "]");
    var den = [];
    for (var k = 0; k <= n; k++) den.push(term(k));

    var out = '<div class="formula"><span class="tag">' + esc(t("lbl_mb")) + '</span><div class="line">C<sub>M</sub> = ' + mbParts.join(" + ") + "</div>" +
      '<div class="line alt">C<sub>M</sub> = [' + M + "] (" + den.join(" + ") + ")</div></div>";
    out += '<div class="formula"><span class="tag">' + t("lbl_denominator") + '</span><div class="line">D = ' + den.join(" + ") + "</div>" +
      '<div class="line alt">δ<sub>j</sub> = [ML<sub>j</sub>] / C<sub>M</sub> = β<sub>j</sub>' + Lb + "<sup>j</sup> / D</div></div>";

    var cards = "";
    for (var i = 0; i <= n; i++) {
      var sp = formulaHTML(speciesSpec(sys, i));
      var missing = i > 0 && S.logb[i - 1] === null;
      cards += '<div class="hyp-card" style="border-left:3px solid ' + colorVar(n - i) + ';' + (missing ? "opacity:.5;" : "") + '">' +
        '<div class="tag">δ<sub>' + i + "</sub> — " + esc(t("lbl_fracof")) + " " + sp + (missing ? " (" + esc(t("tab_label").split(" (")[0]) + ")" : "") + "</div>" +
        '<div class="expr"><span>δ<sub>' + i + '</sub> =</span><span class="frac"><span class="num">' + term(i) + '</span><span class="den">D</span></span></div></div>';
    }
    out += '<div class="hyp-block">' + cards + "</div>";

    out += '<div class="formula"><span class="tag">' + esc(t("lbl_boundary_rule")) + "</span>" +
      '<div class="line">β<sub>j</sub>' + Lb + "<sup>j</sup> = β<sub>k</sub>" + Lb + "<sup>k</sup>  ⇒  pL = (log β<sub>j</sub> − log β<sub>k</sub>) / (j − k)</div>" +
      '<div class="line alt">' + esc(t("lbl_boundary_adj")) + " (k = j − 1):  pL = log β<sub>j</sub> − log β<sub>j−1</sub> = log K<sub>j</sub></div></div>";
    return out;
  }

  /* ============================================================
     10. RENDER
     ============================================================ */

  function applyStaticI18n() {
    document.documentElement.setAttribute("lang", LOC_LANG[LANG] || LANG);
    document.getElementById("eyebrow").textContent = t("eyebrow");
    document.getElementById("mastH1").textContent = t("h1");
    document.getElementById("mastSub").textContent = t("sub");
    document.getElementById("footer").innerHTML = "<span>" + esc(t("footer1")) + "</span>";
    var ls = document.getElementById("langSeg");
    ls.setAttribute("aria-label", t("ariaLang"));
    Array.prototype.forEach.call(ls.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === LANG));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.innerHTML = subify(t(el.getAttribute("data-i18n")));
    });
  }

  function metalKeyOf(sys) { return sys.m + sys.z; }
  var METALS = [];
  (function () {
    var seen = {};
    SYSTEMS.forEach(function (s) {
      var k = metalKeyOf(s);
      if (!seen[k]) { seen[k] = true; METALS.push({ key: k, m: s.m, z: s.z }); }
    });
    METALS.sort(function (a, b) { return a.m === b.m ? a.z - b.z : (a.m < b.m ? -1 : 1); });
  })();
  function systemFor(metalKey, lig) {
    for (var i = 0; i < SYSTEMS.length; i++) if (metalKeyOf(SYSTEMS[i]) === metalKey && SYSTEMS[i].l === lig) return SYSTEMS[i];
    return null;
  }

  function renderSystemSelect() {
    var ms = document.getElementById("metalSelect");
    var ls = document.getElementById("ligandSelect");
    var cur = currentSys();
    var custom = S.key === "custom";
    var mk = custom ? "custom" : metalKeyOf(cur);
    var html = "";
    METALS.forEach(function (m) {
      html += '<option value="' + m.key + '">' + esc(formulaUnicode(m.m + chargeSuffix(m.z))) + "</option>";
    });
    html += '<option value="custom">' + esc(t("opt_custom_m")) + "</option>";
    ms.innerHTML = html;
    ms.value = mk;

    var lh = "", avail = [];
    if (custom) {
      lh = '<option value="L">' + esc(t("opt_custom_l")) + "</option>";
    } else {
      LIG_ORDER.forEach(function (l) {
        if (!systemFor(mk, l)) return;
        lh += '<option value="' + l + '">' + esc(t("grp_" + l)) + "</option>";
      });
    }
    ls.innerHTML = lh;
    ls.value = custom ? "L" : cur.l;
    ls.disabled = custom;
    var hint = custom ? t("sys_hint_custom") : (cur.hyd && cur.l === "OH" ? t("sys_hint_hyd", { m: formulaUnicode(metalSpec(cur)) }) : "");
    var hEl = document.getElementById("sysHint");
    hEl.textContent = hint;
    hEl.hidden = !hint;
  }

  function renderConstGrid() {
    var grid = document.getElementById("constGrid");
    var html = "";
    for (var j = 1; j <= S.n; j++) {
      var val = S.inMode === "beta" ? S.logb[j - 1] : logKj(j);
      var lab = (S.inMode === "beta" ? "log β<sub>" : "log K<sub>") + j + "</sub>";
      html += '<div class="pka-field"><label class="field-label" for="c' + j + '">' + lab + "</label>" +
        '<input class="textinput" type="number" step="0.01" id="c' + j + '" data-action="constinput" data-j="' + j + '" placeholder="—" value="' + (val === null || val === undefined ? "" : fmt(val, 2)) + '"></div>';
    }
    grid.innerHTML = html;
    document.getElementById("constsLabel").textContent = t(S.inMode === "beta" ? "lbl_consts_beta" : "lbl_consts_k");
    document.getElementById("blankHint").innerHTML = subify(t(S.inMode === "beta" ? "hint_blank" : "hint_k"));
    var gaps = hasGaps();
    var seg = document.getElementById("inModeSeg");
    Array.prototype.forEach.call(seg.querySelectorAll("button"), function (b) {
      var v = b.getAttribute("data-value");
      b.setAttribute("aria-pressed", String(v === S.inMode));
      b.disabled = (v === "k" && gaps);
    });
    document.getElementById("inModeHint").hidden = !gaps;
    document.getElementById("customNWrap").hidden = S.key !== "custom";
    Array.prototype.forEach.call(document.querySelectorAll("#nSeg button"), function (b) {
      b.setAttribute("aria-pressed", String(parseInt(b.getAttribute("data-value"), 10) === S.n));
    });
  }

  var CURRENT = null; // { species, env, R }

  function computeAll() {
    var species = speciesList();
    var env = envelope(species);
    var R = axisRange(env);
    CURRENT = { species: species, env: env, R: R };
    return CURRENT;
  }

  function updateSliderRange() {
    var R = CURRENT.R;
    var sl = document.getElementById("plSlider");
    sl.min = R.lo; sl.max = R.hi;
    if (S.pL < R.lo || S.pL > R.hi) S.pL = round((R.lo + R.hi) / 2, 2);
    sl.value = S.pL;
    var sys = currentSys();
    sl.setAttribute("aria-label", t("ariaPlSlider", { p: formulaUnicode(pSpec(sys)) }));
    document.getElementById("plWorkLabel").innerHTML = t("lbl_plwork", { p: formulaHTML(pSpec(sys)) });
  }

  function updateReadout() {
    var sys = currentSys();
    var p = formulaHTML(pSpec(sys));
    var html = p + " = <b>" + fmt(S.pL, 2) + '</b><span class="pl-sub">[' + formulaHTML(ligandSpec(sys)) + "] = " + fmtSciLog(-S.pL) + " M</span>";
    if (isOH()) html += '<span class="pl-sub">· pH = ' + fmt(14 - S.pL, 2) + "</span>";
    document.getElementById("plReadout").innerHTML = html;
  }

  function updateStatRow() {
    var sp = CURRENT.species;
    var at = distAt(sp, S.pL).deltas;
    var maxI = 0;
    at.forEach(function (d, i) { if (d > at[maxI]) maxI = i; });
    var html = "";
    for (var i = sp.length - 1; i >= 0; i--) {
      var s = sp[i], pre = i === maxI;
      var val = S.mode === "conc" ? fmtConcVal(at[i] * S.C) : fmt(at[i], 3);
      html += '<div class="statitem' + (pre ? " is-predom" : "") + '" style="border-left:3px solid ' + colorVar(s.color) + ';padding-left:8px;">' +
        '<div class="k">' + (S.mode === "conc" ? "" : "δ<sub>" + s.j + "</sub> · ") + formulaHTML(s.spec) + "</div>" +
        '<div class="v tabular">' + val + (pre ? '<span class="predom-flag">' + esc(t("predom_flag")) + "</span>" : "") + "</div></div>";
    }
    document.getElementById("statRow").innerHTML = html;
  }

  function updateCharts() {
    var c = CURRENT, sys = currentSys();
    document.getElementById("zoneChartWrap").innerHTML = buildZoneSVG(c.env, c.R, S.pL, sys);

    var dist = buildDistSVG(c.species, c.env, c.R, S.pL, S.mode, S.C, sys);
    var dw = document.getElementById("distChartWrap");
    dw.innerHTML = dist.svg;
    var dsvg = dw.querySelector("svg");
    attachHover(dsvg, dist.layout, function (v) {
      var at = distAt(c.species, v).deltas;
      var x = dist.layout.sx(v);
      var line = '<line x1="' + x.toFixed(2) + '" y1="' + dist.layout.pad.t + '" x2="' + x.toFixed(2) + '" y2="' + (dist.layout.height - dist.layout.pad.b) + '" style="stroke:var(--ink-secondary);stroke-width:1.2;stroke-dasharray:3 3;"></line>';
      var dots = "", rows = "";
      for (var i = c.species.length - 1; i >= 0; i--) {
        var s = c.species[i];
        var val = S.mode === "conc" ? at[i] * S.C : at[i];
        dots += '<circle cx="' + x.toFixed(2) + '" cy="' + dist.layout.sy(val).toFixed(2) + '" r="4.5" style="fill:' + colorVar(s.color) + ';stroke:var(--surface);stroke-width:1.5;"></circle>';
        rows += '<div class="hovrow"><span class="hovkey" style="background:' + colorVar(s.color) + ';"></span><span class="hovformula">' + formulaHTML(s.spec) + '</span><span class="hovval">' + esc(S.mode === "conc" ? fmtConcVal(val) : fmt(val, 3)) + "</span></div>";
      }
      return line + dots + placeTooltip(dsvg, dist.layout, x, 196, 30 + c.species.length * 20, hovHead(sys, v) + rows);
    });

    var legend = "";
    for (var i = c.species.length - 1; i >= 0; i--) {
      var s = c.species[i];
      legend += '<span class="lg"><span class="sw" style="background:' + colorVar(s.color) + ';"></span><span class="fx">δ<sub>' + s.j + "</sub> = " + formulaHTML(s.spec) + "</span></span>";
    }
    document.getElementById("distLegend").innerHTML = legend;
    document.getElementById("distNote").hidden = S.mode !== "conc";
    alignSlider();
  }

  function updateDistTexts() {
    var sys = currentSys();
    document.getElementById("distDesc").innerHTML = t("distDesc", { p: formulaHTML(pSpec(sys)), l: formulaHTML(ligandSpec(sys)) });
    var notes = "";
    if (sys.l === "Y") notes += '<p class="notice info"><span>ℹ</span><span>' + esc(t("note_edta")).replace(/αY\(H\)/g, "α<sub>Y(H)</sub>") + "</span></p>";
    if (isOH()) notes += '<p class="notice info"><span>ℹ</span><span>' + esc(t("note_oh")) + "</span></p>";
    if (isOH()) notes += '<p class="notice"><span>ℹ</span><span>' + subK(t("note_oh_mech")).replace(/αM\(OH\)/g, "α<sub>M(OH)</sub>").replace(/(¿[^?]+\?|[^.]+\?)/, "<b>$1</b>") + "</span></p>";
    if (sys.noteKey) notes += '<p class="notice"><span>ℹ</span><span>' + esc(t(sys.noteKey)) + "</span></p>";
    if (CURRENT.R.lo < 0) notes += '<p class="notice"><span>ℹ</span><span>' + t("note_axis_neg", { p: formulaHTML(pSpec(sys)), l: formulaHTML(ligandSpec(sys)) }) + "</span></p>";
    document.getElementById("axisNotes").innerHTML = notes;
  }

  function alignSlider() {
    var track = document.getElementById("plSliderTrack");
    var totalW = track.parentElement ? track.parentElement.clientWidth : track.clientWidth;
    if (!totalW) return;
    var svgW = Math.max(0, totalW - 2 * CHART_WRAP_INSET);
    track.style.paddingLeft = (CHART_WRAP_INSET + CHART_PAD_L / CHART_VBW * svgW).toFixed(1) + "px";
    track.style.paddingRight = (CHART_WRAP_INSET + CHART_PAD_R / CHART_VBW * svgW).toFixed(1) + "px";
  }
  var rafA = null;
  window.addEventListener("resize", function () {
    if (rafA) return;
    rafA = requestAnimationFrame(function () { rafA = null; alignSlider(); });
  });

  function updateModeUI() {
    Array.prototype.forEach.call(document.querySelectorAll("#modeSeg button"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-value") === S.mode));
    });
  }

  // Recalcula todo lo que depende de las constantes (no re-renderiza los inputs)
  function recompute() {
    computeAll();
    updateSliderRange();
    updateConstTables();
    updateBounds(CURRENT.species, CURRENT.env);
    updateDistTexts();
    document.getElementById("formulaBlock").innerHTML = buildFormulaBlock();
    refreshPL();
  }
  function refreshPL() {
    updateReadout();
    updateStatRow();
    updateCharts();
  }

  function renderAll() {
    applyStaticI18n();
    renderSystemSelect();
    updateModeUI();
    renderConstGrid();
    recompute();
  }

  /* ============================================================
     11. EVENTOS
     ============================================================ */

  function defaultPLFor() {
    computeAll();
    var xs = CURRENT.env.bounds.map(function (b) { return b.x; });
    if (!xs.length) return round((CURRENT.R.lo + CURRENT.R.hi) / 2, 2);
    var v = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
    return round(Math.max(CURRENT.R.lo, Math.min(CURRENT.R.hi, v)), 2);
  }

  function selectSystem(key) {
    S.key = key;
    if (key === "custom") {
      S.n = 4;
      S.logb = [4, 7, 9, 10];
    } else {
      var s = SYS_BY_KEY[key];
      S.n = s.b.length;
      S.logb = s.b.slice();
    }
    if (hasGaps()) S.inMode = "beta";
    S.pL = defaultPLFor();
    renderConstGrid();
    recompute();
  }

  function readConsts() {
    if (S.inMode === "beta") {
      var arr = [];
      for (var j = 1; j <= S.n; j++) {
        var el = document.getElementById("c" + j);
        var raw = el ? el.value.trim() : "";
        var v = raw === "" ? null : parseFloat(raw);
        arr.push(raw === "" ? null : (isFinite(v) ? v : S.logb[j - 1]));
      }
      S.logb = arr;
    } else {
      var cum = 0, out = [];
      for (var k = 1; k <= S.n; k++) {
        var e2 = document.getElementById("c" + k);
        var v2 = e2 ? parseFloat(e2.value) : NaN;
        if (!isFinite(v2)) v2 = logKj(k);
        if (v2 === null || !isFinite(v2)) v2 = 0;
        cum += v2;
        out.push(round(cum, 4));
      }
      S.logb = out;
    }
    // el botón «log K» se habilita o deshabilita según haya huecos
    var gaps = hasGaps();
    Array.prototype.forEach.call(document.querySelectorAll("#inModeSeg button"), function (b) {
      if (b.getAttribute("data-value") === "k") b.disabled = gaps;
    });
    document.getElementById("inModeHint").hidden = !gaps;
    recompute();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]");
    if (!btn || btn.disabled) return;
    var a = btn.getAttribute("data-action");
    if (a === "setlang") { LANG = btn.getAttribute("data-lang"); renderAll(); return; }
    if (a === "setn") {
      var n = parseInt(btn.getAttribute("data-value"), 10);
      if (n === S.n) return;
      var ks = [];
      for (var j = 1; j <= S.n; j++) ks.push(logKj(j));
      var next = [], cum = 0;
      for (var i = 1; i <= n; i++) {
        var k = ks[i - 1];
        if (k === null || k === undefined) k = Math.max(0.5, 5 - i);
        cum += k; next.push(round(cum, 4));
      }
      S.n = n; S.logb = next;
      renderConstGrid(); recompute();
      return;
    }
    if (a === "setinmode") {
      S.inMode = btn.getAttribute("data-value");
      renderConstGrid();
      return;
    }
    if (a === "setmode") {
      S.mode = btn.getAttribute("data-value");
      updateModeUI(); updateStatRow(); updateCharts();
      return;
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.id === "metalSelect") {
      var mk = e.target.value;
      if (mk === "custom") { selectSystem("custom"); renderSystemSelect(); return; }
      var keepL = S.key !== "custom" ? currentSys().l : null;
      var sys = (keepL && systemFor(mk, keepL)) || null;
      if (!sys) for (var i = 0; i < LIG_ORDER.length && !sys; i++) sys = systemFor(mk, LIG_ORDER[i]);
      selectSystem(sys.key); renderSystemSelect();
      return;
    }
    if (e.target.id === "ligandSelect") {
      var s2 = systemFor(document.getElementById("metalSelect").value, e.target.value);
      if (s2) { selectSystem(s2.key); renderSystemSelect(); }
    }
  });

  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "plSlider") {
      var v = Math.round(parseFloat(el.value) * 100) / 100;
      if (isFinite(v)) { S.pL = v; refreshPL(); }
      return;
    }
    if (el.id === "concInput") {
      var c = parseFloat(el.value);
      if (isFinite(c) && c > 0) { S.C = c; updateStatRow(); updateCharts(); }
      return;
    }
    if (el.getAttribute("data-action") === "constinput") readConsts();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderAll);
  else renderAll();
})();
