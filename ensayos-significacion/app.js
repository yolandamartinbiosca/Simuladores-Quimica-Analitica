(function () {
  "use strict";

  /* ============================================================
     0. INTERNACIONALIZACIÓN (ES / VA / EN)
     ============================================================ */

  var LANG = "es";
  var LOC_LANG = { es: "es-ES", va: "ca-ES", en: "en-GB" };

  var T = {
    es: {
      eyebrow: "Química Analítica I · Grado en Química",
      h1: "Simulador de ensayos de significación",
      sub: "Plantea la hipótesis, calcula el estadístico y decide, paso a paso, con tus propios datos o con un ejemplo generado al vuelo.",
      ariaLang: "Idioma",
      ariaTabs: "Ensayos de hipótesis",
      footer1: "Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",

      stepDatos: "Datos", stepHipotesis: "Hipótesis", stepCalculo: "Cálculo", stepDecision: "Decisión",
      wordPaso: "Paso", ariaPasos: "Pasos",

      tabDixon: "Resultados anómalos", tabFvar: "Comparación de varianzas", tabTmean: "Media vs. referencia",
      tabTmeans2: "Comparación de dos medias", tabPaired: "Datos pareados", tabAnova: "ANOVA de un factor",

      btnBack: "← Atrás", btnNext: "Siguiente →", btnFinish: "Fin del ensayo",
      btnAddRow: "+ añadir fila", btnAddPair: "+ añadir par",
      btnClearData: "🗑 Borrar datos", confirmClearData: "¿Seguro? Se borrarán todos los datos introducidos.",
      btnConfirmClear: "✓ Sí, borrar", btnCancelClear: "Cancelar",
      btnMark: "marcar", btnMarked: "✓ sospechoso",
      ariaMark: "Marcar como sospechoso", ariaDelRow: "Eliminar fila",
      thSospechoso: "Sospechoso", thValor: "Valor",
      lblN: "n = {n}", lblNPares: "n pares = {n}",
      thSerieA: "Serie A", thSerieB: "Serie B", thDiff: "dᵢ = A−B",
      lblSerie1: "Serie 1", lblSerie2: "Serie 2",
      ariaEnsayoColas: "Cola del ensayo", btn2colas: "2 colas", btn1cola: "1 cola",
      btnPersonalizado: "Personalizado",
      lblNivelConfianzaP: "Nivel de confianza (P)", lblNivelConfianza: "Nivel de confianza",
      lblTipoEnsayo: "Tipo de ensayo",
      lblNota: "Nota:", lblAviso: "Aviso:",

      verdictRejectTitle: "Se rechaza H₀", verdictAcceptTitle: "Se acepta H₀",
      verdictRejectSub: ": sí hay diferencias significativas", verdictAcceptSub: ": no hay diferencias significativas",
      verdictSigTrue: "{a} ({av}) > {b} ({bv}): la diferencia es significativa.",
      verdictSigFalse: "{a} ({av}) ≤ {b} ({bv}): la diferencia no es significativa.",
      verdictContext: "En el contexto de Química Analítica:",

      lblTodosDatos: "Todos los datos", lblSerieResultados: "Serie de resultados", lblDiferenciasDi: "Diferencias dᵢ",

      curveLabelMean: "Distribución de la media", curveLabelT: "Distribución t", curveLabelF: "Distribución F",
      ariaTrackCompare: "Comparación con el valor crítico", ariaNumberLine: "Datos en una recta numérica",
      lblDensidadCalc: "Valor calculado", lblZonaRechazo: "Zona de rechazo",
      lblDensidadT: "Densidad t (gl={df})", lblDensidadF: "Densidad F({a}, {b})",
      lblTCalculado: "t calculado", lblFCalculado: "F calculado",
      wordDentro: "dentro", wordFuera: "fuera",

      dixonDataDesc: "Introduce tu serie de resultados o genera un ejemplo. Señala el valor sospechoso o deja que el simulador lo detecte automáticamente (el más alejado de la media).",
      dixonGenNoSig: "Generar ejemplo (sin anómalo)", dixonGenSig: "Generar ejemplo (con anómalo)",
      dixonNumlineNote: "el punto en color se marca automáticamente como sospechoso (el más alejado de la media) salvo que elijas otro pulsando «marcar» en la tabla.",
      dixonHypDesc: "Elige el ensayo (Dixon o Grubbs) y el nivel de confianza.",
      ariaEnsayo: "Ensayo", btnQDixon: "Q de Dixon", btnGGrubbs: "G de Grubbs",
      dixonH0expr: "x* pertenece a la población",
      dixonH0meaning: "El valor sospechoso no es un resultado anómalo: procede del mismo proceso de medida que el resto.",
      dixonH1expr: "x* no pertenece a la población",
      dixonH1meaning: "El valor sospechoso es un resultado anómalo y debe rechazarse del conjunto de datos.",
      dixonCalcTagVals: "Valores relevantes (x* = sospechoso)", dixonCalcTagQ: "Estadístico Q",
      dixonNotExtreme: "el valor marcado como sospechoso no es el máximo ni el mínimo del conjunto; el test de Dixon, en su forma simple, se aplica a valores extremos. Revisa tu selección.",
      dixonCalcTagMeanSd: "Media y desviación estándar (con todos los valores)", dixonCalcTagG: "Estadístico G",
      dixonVerdictAccept: "el valor no debe descartarse: forma parte de la misma población que el resto de resultados.",
      dixonVerdictReject: "el valor debe descartarse como resultado anómalo antes de calcular la media o la desviación estándar del conjunto.",

      fvarDataDesc: "Introduce las dos series a comparar (dos métodos, analistas o instrumentos) o genera un ejemplo.",
      fvarGenSimilar: "Ejemplo: varianzas similares", fvarGenDistinct: "Ejemplo: varianzas distintas",
      fvarHypDesc: "Comparas la dispersión (varianza) de las dos series.",
      fvarH0meaning: "Ambas series tienen la misma precisión (varianzas homogéneas).",
      fvarH1meaning2col: "Las varianzas son distintas (no se presupone qué serie es más dispersa).",
      fvarH1meaning1col: "La serie con mayor varianza muestral es realmente más dispersa que la otra.",
      fvarCalcTagVar: "Varianzas muestrales", fvarCalcTagF: "Estadístico F (varianza mayor en el numerador)",
      lblGlNum: "gl numerador", lblGlDen: "gl denominador",
      fvarVerdictAccept: "las varianzas son comparables: puedes asumir precisión equivalente entre ambas series (varianzas homogéneas).",
      fvarVerdictReject: "las varianzas difieren significativamente: una de las series es menos precisa (mayor dispersión) que la otra.",

      tmeanDataDesc: "Introduce tu serie de resultados y el valor de referencia μ (por ejemplo, el valor certificado de un material de referencia).",
      tmeanGenNoSig: "Ejemplo: sin error sistemático", tmeanGenSig: "Ejemplo: con error sistemático",
      lblValorRefMu: "Valor de referencia μ",
      tmeanMuNote: "<b>μ</b> es el valor verdadero o certificado con el que comparas la media de tus resultados x̄.",
      tmeanHypDesc: "Comparas la media de tu serie con el valor de referencia μ = {mu}.",
      tmeanH0meaning: "No hay error sistemático: la media obtenida es compatible con el valor de referencia.",
      tmeanH1meaning: "Existe un error sistemático: la media difiere del valor de referencia.",
      tmeanCalcTagMeanSd: "Media y desviación estándar", tmeanCalcTagT: "Estadístico t",
      tmeanMeanDistTitle: "Distribución de la media, en las unidades de tus datos",
      tmeanLegendDist: "Distribución de x̄ (x̄ ± t<sub>tab</sub>·s/√n)",
      tmeanLegendZoneMu: "Zona donde μ sería incompatible con x̄",
      tmeanVerdictAccept: "el método está exento de errores sistemáticos: la media obtenida no difiere significativamente del valor de referencia.",
      tmeanVerdictReject: "el método presenta un error sistemático: la media obtenida difiere significativamente del valor de referencia.",

      tmeans2DataDesc: "Introduce las dos series de resultados a comparar (por ejemplo, dos métodos analíticos aplicados a la misma muestra).",
      tmeans2GenNoSig: "Ejemplo: medias equivalentes", tmeans2GenSig: "Ejemplo: medias distintas",
      tmeans2HypDesc: "Comparas las medias de dos series independientes.",
      tmeans2H0meaning: "Ambas series proceden de poblaciones con la misma media: no hay sesgo entre ellas.",
      tmeans2H1meaning: "Las medias difieren: existe un sesgo entre las dos series.",
      tmeans2NoteF: "antes de calcular t, el simulador aplica automáticamente el ensayo F para decidir si las varianzas son homogéneas (lo verás en el paso 3).",
      tmeans2CalcTagVarComb: "Varianza combinada", tmeans2CalcTagT: "Estadístico t",
      tmeans2CalcTagT_welch: "Estadístico t (varianzas no homogéneas)",
      tmeans2CalcTagWelchDf: "Grados de libertad (Welch–Satterthwaite)",
      tmeans2CalcTagStats: "Estadísticos de las series",
      tmeans2CalcTagFprevio: "Paso previo — ensayo F de homogeneidad de varianzas (2 colas, mismo nivel de confianza)",
      tmeans2HomogYes: "Varianzas homogéneas", tmeans2HomogNo: "Varianzas NO homogéneas",
      tmeans2FormulaPooled: "varianza combinada (pooled)", tmeans2FormulaWelch: "Welch–Satterthwaite",
      tmeans2UseFormula: "→ se usa la fórmula de {formula}.",
      tmeans2LegendDiffTitle: "Distribución de la diferencia x̄₁−x̄₂, en las unidades de tus datos",
      tmeans2LegendDist: "Distribución de x̄₁−x̄₂", tmeans2LegendZone0: "Zona donde 0 sería incompatible",
      tmeans2SeparateTitle: "Distribuciones de cada media por separado",
      tmeans2LegendSerie1: "Serie 1 (x̄₁, s₁, n₁)", tmeans2LegendSerie2: "Serie 2 (x̄₂, s₂, n₂)",
      tmeans2WidthNote: "a igualdad de n, un s mayor da una curva más ancha y baja. Cuanto más se solapen las dos curvas, menos probable es que la diferencia entre las medias sea significativa.",
      tmeans2VerdictAccept: "ambas series proporcionan resultados equivalentes: no hay evidencia de un sesgo entre ellas.",
      tmeans2VerdictReject: "las dos series difieren significativamente: existe un sesgo entre ellas.",

      pairedDataDesc: "Introduce los pares de resultados obtenidos con dos métodos u operadores distintos sobre las mismas muestras.",
      pairedGenNoSig: "Ejemplo: sin diferencia sistemática", pairedGenSig: "Ejemplo: con diferencia sistemática",
      pairedHypDesc: "Comparas las diferencias dᵢ entre pares de resultados obtenidos sobre las mismas muestras.",
      pairedH0meaning: "No hay diferencia sistemática entre ambos métodos u operadores.",
      pairedH1meaning: "Existe una diferencia sistemática entre ambos métodos u operadores.",
      pairedCalcTagMeanSd: "Media y desviación estándar de las diferencias", pairedCalcTagT: "Estadístico t",
      pairedMeanDistTitle: "Distribución de la media de las diferencias, en las unidades de tus datos",
      pairedLegendDist: "Distribución de x̄<sub>d</sub> (x̄<sub>d</sub> ± t<sub>tab</sub>·s<sub>d</sub>/√n)",
      pairedVerdictAccept: "no hay evidencia de una diferencia sistemática entre ambas series de resultados pareados.",
      pairedVerdictReject: "existe una diferencia sistemática significativa entre ambas series de resultados pareados.",

      anovaDataDesc: "Introduce los resultados de cada grupo (laboratorios, analistas o instrumentos) o genera un ejemplo.",
      anovaBtnNoSig: "Ejemplo: sin diferencias", anovaBtnSig: "Ejemplo: con diferencias", anovaBtnAddGroup: "+ añadir grupo",
      anovaNote: "el ejemplo de 5 laboratorios es un caso representativo para ilustrar el procedimiento; sustitúyelo por los datos reales de tu clase editando las celdas.",
      anovaHypDesc: "Comparas simultáneamente las medias de los {n} grupos.",
      anovaH0meaning: "Todos los grupos proceden de poblaciones con la misma media.",
      anovaH1expr: "al menos una x̄ⱼ difiere",
      anovaH1meaning: "Al menos un grupo tiene una media distinta de los demás (variación asignable, no solo aleatoria).",
      anovaNoteHartley: "antes del ANOVA, el simulador aplica el test de Hartley para comprobar la homocedasticidad entre grupos (paso 3).",
      anovaHartleyTag: "Paso previo — Test de Hartley (homocedasticidad, 2 colas)",
      anovaHomogYes: "Homocedasticidad aceptable", anovaHomogNo: "Posible heterocedasticidad",
      anovaProcede: "Procede aplicar ANOVA.",
      anovaCaution: "El ANOVA clásico asume varianzas homogéneas; interpreta el resultado con cautela.",
      anovaHartleyApprox: "(valor aproximado por corrección de Bonferroni sobre F de Fisher, ya que la distribución exacta de Hartley no tiene forma cerrada.)",
      anovaThOrigen: "Origen de las variaciones", anovaThSC: "Suma de cuadrados",
      anovaThGl: "Grados de libertad", anovaThCM: "Promedio de los cuadrados", anovaThFcrit: "Valor crítico para F",
      anovaRowEntre: "Entre grupos", anovaRowDentro: "Dentro de los grupos", anovaRowTotal: "Total",
      anovaVerdictAccept: "no hay evidencia de diferencias significativas entre los grupos: la variabilidad observada es atribuible al azar.",
      anovaVerdictReject: "al menos un grupo difiere significativamente de los demás: existe una fuente de variación asignable, no solo aleatoria.",
      lblGrupoN: "Grupo {n}", lblLaboratorioN: "Laboratorio {n}", ariaDelGroup: "Eliminar grupo"
    },

    va: {
      eyebrow: "Química Analítica I · Grau en Química",
      h1: "Simulador d'assajos de significació",
      sub: "Planteja la hipòtesi, calcula l'estadístic i decidix, pas a pas, amb les teues pròpies dades o amb un exemple generat a l'instant.",
      ariaLang: "Idioma",
      ariaTabs: "Assajos d'hipòtesi",
      footer1: "Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",

      stepDatos: "Dades", stepHipotesis: "Hipòtesi", stepCalculo: "Càlcul", stepDecision: "Decisió",
      wordPaso: "Pas", ariaPasos: "Passos",

      tabDixon: "Resultats anòmals", tabFvar: "Comparació de variàncies", tabTmean: "Mitjana vs. referència",
      tabTmeans2: "Comparació de dos mitjanes", tabPaired: "Dades aparellades", tabAnova: "ANOVA d'un factor",

      btnBack: "← Arrere", btnNext: "Següent →", btnFinish: "Fi de l'assaig",
      btnAddRow: "+ afegir fila", btnAddPair: "+ afegir parell",
      btnClearData: "🗑 Esborrar dades", confirmClearData: "Segur? S'esborraran totes les dades introduïdes.",
      btnConfirmClear: "✓ Sí, esborra", btnCancelClear: "Cancel·la",
      btnMark: "marcar", btnMarked: "✓ sospitós",
      ariaMark: "Marcar com a sospitós", ariaDelRow: "Eliminar fila",
      thSospechoso: "Sospitós", thValor: "Valor",
      lblN: "n = {n}", lblNPares: "n parells = {n}",
      thSerieA: "Sèrie A", thSerieB: "Sèrie B", thDiff: "dᵢ = A−B",
      lblSerie1: "Sèrie 1", lblSerie2: "Sèrie 2",
      ariaEnsayoColas: "Cua de l'assaig", btn2colas: "2 cues", btn1cola: "1 cua",
      btnPersonalizado: "Personalitzat",
      lblNivelConfianzaP: "Nivell de confiança (P)", lblNivelConfianza: "Nivell de confiança",
      lblTipoEnsayo: "Tipus d'assaig",
      lblNota: "Nota:", lblAviso: "Avís:",

      verdictRejectTitle: "Es rebutja H₀", verdictAcceptTitle: "S'accepta H₀",
      verdictRejectSub: ": sí que hi ha diferències significatives", verdictAcceptSub: ": no hi ha diferències significatives",
      verdictSigTrue: "{a} ({av}) > {b} ({bv}): la diferència és significativa.",
      verdictSigFalse: "{a} ({av}) ≤ {b} ({bv}): la diferència no és significativa.",
      verdictContext: "En el context de Química Analítica:",

      lblTodosDatos: "Totes les dades", lblSerieResultados: "Sèrie de resultats", lblDiferenciasDi: "Diferències dᵢ",

      curveLabelMean: "Distribució de la mitjana", curveLabelT: "Distribució t", curveLabelF: "Distribució F",
      ariaTrackCompare: "Comparació amb el valor crític", ariaNumberLine: "Dades en una recta numèrica",
      lblDensidadCalc: "Valor calculat", lblZonaRechazo: "Zona de rebuig",
      lblDensidadT: "Densitat t (gl={df})", lblDensidadF: "Densitat F({a}, {b})",
      lblTCalculado: "t calculat", lblFCalculado: "F calculat",
      wordDentro: "dins", wordFuera: "fora",

      dixonDataDesc: "Introduïx la teua sèrie de resultats o genera un exemple. Assenyala el valor sospitós o deixa que el simulador el detecte automàticament (el més allunyat de la mitjana).",
      dixonGenNoSig: "Generar exemple (sense anòmal)", dixonGenSig: "Generar exemple (amb anòmal)",
      dixonNumlineNote: "el punt en color es marca automàticament com a sospitós (el més allunyat de la mitjana) llevat que en trie un altre polsant «marcar» en la taula.",
      dixonHypDesc: "Tria l'assaig (Dixon o Grubbs) i el nivell de confiança.",
      ariaEnsayo: "Assaig", btnQDixon: "Q de Dixon", btnGGrubbs: "G de Grubbs",
      dixonH0expr: "x* pertany a la població",
      dixonH0meaning: "El valor sospitós no és un resultat anòmal: prové del mateix procés de mesura que la resta.",
      dixonH1expr: "x* no pertany a la població",
      dixonH1meaning: "El valor sospitós és un resultat anòmal i s'ha de rebutjar del conjunt de dades.",
      dixonCalcTagVals: "Valors rellevants (x* = sospitós)", dixonCalcTagQ: "Estadístic Q",
      dixonNotExtreme: "el valor marcat com a sospitós no és el màxim ni el mínim del conjunt; el test de Dixon, en la seua forma simple, s'aplica a valors extrems. Revisa la teua selecció.",
      dixonCalcTagMeanSd: "Mitjana i desviació estàndard (amb tots els valors)", dixonCalcTagG: "Estadístic G",
      dixonVerdictAccept: "el valor no s'ha de descartar: forma part de la mateixa població que la resta de resultats.",
      dixonVerdictReject: "el valor s'ha de descartar com a resultat anòmal abans de calcular la mitjana o la desviació estàndard del conjunt.",

      fvarDataDesc: "Introduïx les dos sèries a comparar (dos mètodes, analistes o instruments) o genera un exemple.",
      fvarGenSimilar: "Exemple: variàncies semblants", fvarGenDistinct: "Exemple: variàncies distintes",
      fvarHypDesc: "Compares la dispersió (variància) de les dos sèries.",
      fvarH0meaning: "Ambdues sèries tenen la mateixa precisió (variàncies homogènies).",
      fvarH1meaning2col: "Les variàncies són distintes (no es prejutja quina sèrie és més dispersa).",
      fvarH1meaning1col: "La sèrie amb major variància mostral és realment més dispersa que l'altra.",
      fvarCalcTagVar: "Variàncies mostrals", fvarCalcTagF: "Estadístic F (variància major en el numerador)",
      lblGlNum: "gl numerador", lblGlDen: "gl denominador",
      fvarVerdictAccept: "les variàncies són comparables: pots assumir precisió equivalent entre ambdues sèries (variàncies homogènies).",
      fvarVerdictReject: "les variàncies difereixen significativament: una de les sèries és menys precisa (major dispersió) que l'altra.",

      tmeanDataDesc: "Introduïx la teua sèrie de resultats i el valor de referència μ (per exemple, el valor certificat d'un material de referència).",
      tmeanGenNoSig: "Exemple: sense error sistemàtic", tmeanGenSig: "Exemple: amb error sistemàtic",
      lblValorRefMu: "Valor de referència μ",
      tmeanMuNote: "<b>μ</b> és el valor vertader o certificat amb el qual compares la mitjana dels teus resultats x̄.",
      tmeanHypDesc: "Compares la mitjana de la teua sèrie amb el valor de referència μ = {mu}.",
      tmeanH0meaning: "No hi ha error sistemàtic: la mitjana obtinguda és compatible amb el valor de referència.",
      tmeanH1meaning: "Hi ha un error sistemàtic: la mitjana difereix del valor de referència.",
      tmeanCalcTagMeanSd: "Mitjana i desviació estàndard", tmeanCalcTagT: "Estadístic t",
      tmeanMeanDistTitle: "Distribució de la mitjana, en les unitats de les teues dades",
      tmeanLegendDist: "Distribució de x̄ (x̄ ± t<sub>tab</sub>·s/√n)",
      tmeanLegendZoneMu: "Zona on μ seria incompatible amb x̄",
      tmeanVerdictAccept: "el mètode està exempt d'errors sistemàtics: la mitjana obtinguda no difereix significativament del valor de referència.",
      tmeanVerdictReject: "el mètode presenta un error sistemàtic: la mitjana obtinguda difereix significativament del valor de referència.",

      tmeans2DataDesc: "Introduïx les dos sèries de resultats a comparar (per exemple, dos mètodes analítics aplicats a la mateixa mostra).",
      tmeans2GenNoSig: "Exemple: mitjanes equivalents", tmeans2GenSig: "Exemple: mitjanes distintes",
      tmeans2HypDesc: "Compares les mitjanes de dos sèries independents.",
      tmeans2H0meaning: "Ambdues sèries provenen de poblacions amb la mateixa mitjana: no hi ha biaix entre elles.",
      tmeans2H1meaning: "Les mitjanes difereixen: hi ha un biaix entre les dos sèries.",
      tmeans2NoteF: "abans de calcular t, el simulador aplica automàticament l'assaig F per a decidir si les variàncies són homogènies (ho veuràs en el pas 3).",
      tmeans2CalcTagVarComb: "Variància combinada", tmeans2CalcTagT: "Estadístic t",
      tmeans2CalcTagT_welch: "Estadístic t (variàncies no homogènies)",
      tmeans2CalcTagWelchDf: "Graus de llibertat (Welch–Satterthwaite)",
      tmeans2CalcTagStats: "Estadístics de les sèries",
      tmeans2CalcTagFprevio: "Pas previ — assaig F d'homogeneïtat de variàncies (2 cues, el mateix nivell de confiança)",
      tmeans2HomogYes: "Variàncies homogènies", tmeans2HomogNo: "Variàncies NO homogènies",
      tmeans2FormulaPooled: "variància combinada (pooled)", tmeans2FormulaWelch: "Welch–Satterthwaite",
      tmeans2UseFormula: "→ s'usa la fórmula de {formula}.",
      tmeans2LegendDiffTitle: "Distribució de la diferència x̄₁−x̄₂, en les unitats de les teues dades",
      tmeans2LegendDist: "Distribució de x̄₁−x̄₂", tmeans2LegendZone0: "Zona on 0 seria incompatible",
      tmeans2SeparateTitle: "Distribucions de cada mitjana per separat",
      tmeans2LegendSerie1: "Sèrie 1 (x̄₁, s₁, n₁)", tmeans2LegendSerie2: "Sèrie 2 (x̄₂, s₂, n₂)",
      tmeans2WidthNote: "amb igual n, un s major dona una corba més ampla i baixa. Com més se superposen les dos corbes, menys probable és que la diferència entre les mitjanes siga significativa.",
      tmeans2VerdictAccept: "ambdues sèries proporcionen resultats equivalents: no hi ha evidència d'un biaix entre elles.",
      tmeans2VerdictReject: "les dos sèries difereixen significativament: hi ha un biaix entre elles.",

      pairedDataDesc: "Introduïx els parells de resultats obtinguts amb dos mètodes o operadors distints sobre les mateixes mostres.",
      pairedGenNoSig: "Exemple: sense diferència sistemàtica", pairedGenSig: "Exemple: amb diferència sistemàtica",
      pairedHypDesc: "Compares les diferències dᵢ entre parells de resultats obtinguts sobre les mateixes mostres.",
      pairedH0meaning: "No hi ha diferència sistemàtica entre ambdós mètodes o operadors.",
      pairedH1meaning: "Hi ha una diferència sistemàtica entre ambdós mètodes o operadors.",
      pairedCalcTagMeanSd: "Mitjana i desviació estàndard de les diferències", pairedCalcTagT: "Estadístic t",
      pairedMeanDistTitle: "Distribució de la mitjana de les diferències, en les unitats de les teues dades",
      pairedLegendDist: "Distribució de x̄<sub>d</sub> (x̄<sub>d</sub> ± t<sub>tab</sub>·s<sub>d</sub>/√n)",
      pairedVerdictAccept: "no hi ha evidència d'una diferència sistemàtica entre ambdues sèries de resultats aparellats.",
      pairedVerdictReject: "hi ha una diferència sistemàtica significativa entre ambdues sèries de resultats aparellats.",

      anovaDataDesc: "Introduïx els resultats de cada grup (laboratoris, analistes o instruments) o genera un exemple.",
      anovaBtnNoSig: "Exemple: sense diferències", anovaBtnSig: "Exemple: amb diferències", anovaBtnAddGroup: "+ afegir grup",
      anovaNote: "l'exemple de 5 laboratoris és un cas representatiu per a il·lustrar el procediment; substituïx-lo per les dades reals de la teua classe editant les cel·les.",
      anovaHypDesc: "Compares simultàniament les mitjanes dels {n} grups.",
      anovaH0meaning: "Tots els grups provenen de poblacions amb la mateixa mitjana.",
      anovaH1expr: "almenys una x̄ⱼ difereix",
      anovaH1meaning: "Almenys un grup té una mitjana distinta de la resta (variació assignable, no només aleatòria).",
      anovaNoteHartley: "abans de l'ANOVA, el simulador aplica el test de Hartley per a comprovar l'homocedasticitat entre grups (pas 3).",
      anovaHartleyTag: "Pas previ — Test de Hartley (homocedasticitat, 2 cues)",
      anovaHomogYes: "Homocedasticitat acceptable", anovaHomogNo: "Possible heterocedasticitat",
      anovaProcede: "Procedix aplicar l'ANOVA.",
      anovaCaution: "L'ANOVA clàssica assumix variàncies homogènies; interpreta el resultat amb cautela.",
      anovaHartleyApprox: "(valor aproximat per correcció de Bonferroni sobre F de Fisher, ja que la distribució exacta de Hartley no té forma tancada.)",
      anovaThOrigen: "Origen de les variacions", anovaThSC: "Suma de quadrats",
      anovaThGl: "Graus de llibertat", anovaThCM: "Mitjana dels quadrats", anovaThFcrit: "Valor crític per a F",
      anovaRowEntre: "Entre grups", anovaRowDentro: "Dins dels grups", anovaRowTotal: "Total",
      anovaVerdictAccept: "no hi ha evidència de diferències significatives entre els grups: la variabilitat observada és atribuïble a l'atzar.",
      anovaVerdictReject: "almenys un grup difereix significativament de la resta: hi ha una font de variació assignable, no només aleatòria.",
      lblGrupoN: "Grup {n}", lblLaboratorioN: "Laboratori {n}", ariaDelGroup: "Eliminar grup"
    },
    en: {
      eyebrow: "Analytical Chemistry I · Chemistry Degree",
      h1: "Significance Testing Simulator",
      sub: "State the hypothesis, calculate the statistic and decide, step by step, with your own data or with an example generated on the fly.",
      ariaLang: "Language",
      ariaTabs: "Hypothesis tests",
      footer1: "Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",

      stepDatos: "Data", stepHipotesis: "Hypothesis", stepCalculo: "Calculation", stepDecision: "Decision",
      wordPaso: "Step", ariaPasos: "Steps",

      tabDixon: "Outlier results", tabFvar: "Comparison of variances", tabTmean: "Mean vs. reference",
      tabTmeans2: "Comparison of two means", tabPaired: "Paired data", tabAnova: "One-way ANOVA",

      btnBack: "← Back", btnNext: "Next →", btnFinish: "End of test",
      btnAddRow: "+ add row", btnAddPair: "+ add pair",
      btnClearData: "🗑 Clear data", confirmClearData: "Are you sure? All entered data will be cleared.",
      btnConfirmClear: "✓ Yes, clear", btnCancelClear: "Cancel",
      btnMark: "mark", btnMarked: "✓ suspect",
      ariaMark: "Mark as suspect", ariaDelRow: "Delete row",
      thSospechoso: "Suspect", thValor: "Value",
      lblN: "n = {n}", lblNPares: "n pairs = {n}",
      thSerieA: "Series A", thSerieB: "Series B", thDiff: "dᵢ = A−B",
      lblSerie1: "Series 1", lblSerie2: "Series 2",
      ariaEnsayoColas: "Test tail", btn2colas: "2-tailed", btn1cola: "1-tailed",
      btnPersonalizado: "Custom",
      lblNivelConfianzaP: "Confidence level (P)", lblNivelConfianza: "Confidence level",
      lblTipoEnsayo: "Test type",
      lblNota: "Note:", lblAviso: "Warning:",

      verdictRejectTitle: "H₀ is rejected", verdictAcceptTitle: "H₀ is accepted",
      verdictRejectSub: ": there are significant differences", verdictAcceptSub: ": there are no significant differences",
      verdictSigTrue: "{a} ({av}) > {b} ({bv}): the difference is significant.",
      verdictSigFalse: "{a} ({av}) ≤ {b} ({bv}): the difference is not significant.",
      verdictContext: "In the context of Analytical Chemistry:",

      lblTodosDatos: "All data", lblSerieResultados: "Series of results", lblDiferenciasDi: "Differences dᵢ",

      curveLabelMean: "Distribution of the mean", curveLabelT: "t distribution", curveLabelF: "F distribution",
      ariaTrackCompare: "Comparison with the critical value", ariaNumberLine: "Data on a number line",
      lblDensidadCalc: "Calculated value", lblZonaRechazo: "Rejection region",
      lblDensidadT: "t density (df={df})", lblDensidadF: "F density({a}, {b})",
      lblTCalculado: "Calculated t", lblFCalculado: "Calculated F",
      wordDentro: "inside", wordFuera: "outside",

      dixonDataDesc: "Enter your series of results or generate an example. Mark the suspect value or let the simulator detect it automatically (the one furthest from the mean).",
      dixonGenNoSig: "Generate example (no outlier)", dixonGenSig: "Generate example (with outlier)",
      dixonNumlineNote: "the coloured point is automatically marked as the suspect (the one furthest from the mean) unless you pick another one by pressing “mark” in the table.",
      dixonHypDesc: "Choose the test (Dixon or Grubbs) and the confidence level.",
      ariaEnsayo: "Test", btnQDixon: "Dixon's Q", btnGGrubbs: "Grubbs' G",
      dixonH0expr: "x* belongs to the population",
      dixonH0meaning: "The suspect value is not an outlier: it comes from the same measurement process as the rest.",
      dixonH1expr: "x* does not belong to the population",
      dixonH1meaning: "The suspect value is an outlier and must be rejected from the data set.",
      dixonCalcTagVals: "Relevant values (x* = suspect)", dixonCalcTagQ: "Q statistic",
      dixonNotExtreme: "the value marked as the suspect is neither the maximum nor the minimum of the set; Dixon's test, in its simple form, applies to extreme values. Review your selection.",
      dixonCalcTagMeanSd: "Mean and standard deviation (with all values)", dixonCalcTagG: "G statistic",
      dixonVerdictAccept: "the value should not be discarded: it belongs to the same population as the rest of the results.",
      dixonVerdictReject: "the value must be discarded as an outlier before calculating the set's mean or standard deviation.",

      fvarDataDesc: "Enter the two series to compare (two methods, analysts or instruments) or generate an example.",
      fvarGenSimilar: "Example: similar variances", fvarGenDistinct: "Example: different variances",
      fvarHypDesc: "You are comparing the spread (variance) of the two series.",
      fvarH0meaning: "Both series have the same precision (homogeneous variances).",
      fvarH1meaning2col: "The variances are different (it is not assumed which series is more spread out).",
      fvarH1meaning1col: "The series with the larger sample variance is genuinely more spread out than the other.",
      fvarCalcTagVar: "Sample variances", fvarCalcTagF: "F statistic (larger variance in the numerator)",
      lblGlNum: "numerator df", lblGlDen: "denominator df",
      fvarVerdictAccept: "the variances are comparable: you can assume equivalent precision between both series (homogeneous variances).",
      fvarVerdictReject: "the variances differ significantly: one of the series is less precise (more spread out) than the other.",

      tmeanDataDesc: "Enter your series of results and the reference value μ (for example, the certified value of a reference material).",
      tmeanGenNoSig: "Example: no systematic error", tmeanGenSig: "Example: with systematic error",
      lblValorRefMu: "Reference value μ",
      tmeanMuNote: "<b>μ</b> is the true or certified value against which you compare the mean of your results x̄.",
      tmeanHypDesc: "You are comparing the mean of your series with the reference value μ = {mu}.",
      tmeanH0meaning: "There is no systematic error: the obtained mean is compatible with the reference value.",
      tmeanH1meaning: "There is a systematic error: the mean differs from the reference value.",
      tmeanCalcTagMeanSd: "Mean and standard deviation", tmeanCalcTagT: "t statistic",
      tmeanMeanDistTitle: "Distribution of the mean, in your data's units",
      tmeanLegendDist: "Distribution of x̄ (x̄ ± t<sub>tab</sub>·s/√n)",
      tmeanLegendZoneMu: "Zone where μ would be incompatible with x̄",
      tmeanVerdictAccept: "the method is free of systematic errors: the obtained mean does not differ significantly from the reference value.",
      tmeanVerdictReject: "the method shows a systematic error: the obtained mean differs significantly from the reference value.",

      tmeans2DataDesc: "Enter the two series of results to compare (for example, two analytical methods applied to the same sample).",
      tmeans2GenNoSig: "Example: equivalent means", tmeans2GenSig: "Example: different means",
      tmeans2HypDesc: "You are comparing the means of two independent series.",
      tmeans2H0meaning: "Both series come from populations with the same mean: there is no bias between them.",
      tmeans2H1meaning: "The means differ: there is a bias between the two series.",
      tmeans2NoteF: "before calculating t, the simulator automatically applies the F test to decide whether the variances are homogeneous (you'll see it in step 3).",
      tmeans2CalcTagVarComb: "Pooled variance", tmeans2CalcTagT: "t statistic",
      tmeans2CalcTagT_welch: "t statistic (non-homogeneous variances)",
      tmeans2CalcTagWelchDf: "Degrees of freedom (Welch–Satterthwaite)",
      tmeans2CalcTagStats: "Series statistics",
      tmeans2CalcTagFprevio: "Previous step — F test for homogeneity of variances (2-tailed, same confidence level)",
      tmeans2HomogYes: "Homogeneous variances", tmeans2HomogNo: "NON-homogeneous variances",
      tmeans2FormulaPooled: "pooled variance", tmeans2FormulaWelch: "Welch–Satterthwaite",
      tmeans2UseFormula: "→ the {formula} formula is used.",
      tmeans2LegendDiffTitle: "Distribution of the difference x̄₁−x̄₂, in your data's units",
      tmeans2LegendDist: "Distribution of x̄₁−x̄₂", tmeans2LegendZone0: "Zone where 0 would be incompatible",
      tmeans2SeparateTitle: "Distributions of each mean separately",
      tmeans2LegendSerie1: "Series 1 (x̄₁, s₁, n₁)", tmeans2LegendSerie2: "Series 2 (x̄₂, s₂, n₂)",
      tmeans2WidthNote: "for the same n, a larger s gives a wider, flatter curve. The more the two curves overlap, the less likely it is that the difference between the means is significant.",
      tmeans2VerdictAccept: "both series give equivalent results: there is no evidence of a bias between them.",
      tmeans2VerdictReject: "the two series differ significantly: there is a bias between them.",

      pairedDataDesc: "Enter the pairs of results obtained with two different methods or operators on the same samples.",
      pairedGenNoSig: "Example: no systematic difference", pairedGenSig: "Example: with systematic difference",
      pairedHypDesc: "You are comparing the differences dᵢ between pairs of results obtained on the same samples.",
      pairedH0meaning: "There is no systematic difference between the two methods or operators.",
      pairedH1meaning: "There is a systematic difference between the two methods or operators.",
      pairedCalcTagMeanSd: "Mean and standard deviation of the differences", pairedCalcTagT: "t statistic",
      pairedMeanDistTitle: "Distribution of the mean of the differences, in your data's units",
      pairedLegendDist: "Distribution of x̄<sub>d</sub> (x̄<sub>d</sub> ± t<sub>tab</sub>·s<sub>d</sub>/√n)",
      pairedVerdictAccept: "there is no evidence of a systematic difference between the two series of paired results.",
      pairedVerdictReject: "there is a significant systematic difference between the two series of paired results.",

      anovaDataDesc: "Enter the results for each group (laboratories, analysts or instruments) or generate an example.",
      anovaBtnNoSig: "Example: no differences", anovaBtnSig: "Example: with differences", anovaBtnAddGroup: "+ add group",
      anovaNote: "the 5-laboratory example is a representative case to illustrate the procedure; replace it with your class's real data by editing the cells.",
      anovaHypDesc: "You are simultaneously comparing the means of the {n} groups.",
      anovaH0meaning: "All groups come from populations with the same mean.",
      anovaH1expr: "at least one x̄ⱼ differs",
      anovaH1meaning: "At least one group has a mean different from the others (assignable variation, not only random).",
      anovaNoteHartley: "before the ANOVA, the simulator applies Hartley's test to check homoscedasticity between groups (step 3).",
      anovaHartleyTag: "Previous step — Hartley's test (homoscedasticity, 2-tailed)",
      anovaHomogYes: "Acceptable homoscedasticity", anovaHomogNo: "Possible heteroscedasticity",
      anovaProcede: "It is appropriate to apply ANOVA.",
      anovaCaution: "Classic ANOVA assumes homogeneous variances; interpret the result with caution.",
      anovaHartleyApprox: "(value approximated via a Bonferroni correction on Fisher's F, since Hartley's exact distribution has no closed form.)",
      anovaThOrigen: "Source of variation", anovaThSC: "Sum of squares",
      anovaThGl: "Degrees of freedom", anovaThCM: "Mean square", anovaThFcrit: "Critical value for F",
      anovaRowEntre: "Between groups", anovaRowDentro: "Within groups", anovaRowTotal: "Total",
      anovaVerdictAccept: "there is no evidence of significant differences between the groups: the observed variability is attributable to chance.",
      anovaVerdictReject: "at least one group differs significantly from the others: there is a source of assignable variation, not only random.",
      lblGrupoN: "Group {n}", lblLaboratorioN: "Laboratory {n}", ariaDelGroup: "Delete group"
    }
  };

  function t(key, vars) {
    var dict = T[LANG] || T.es;
    var s = dict[key] !== undefined ? dict[key] : (T.es[key] !== undefined ? T.es[key] : key);
    if (vars) { for (var k in vars) { s = s.split("{" + k + "}").join(vars[k]); } }
    return s;
  }

  function applyStaticI18n() {
    document.documentElement.setAttribute("lang", LOC_LANG[LANG] || LANG);
    var elE = document.getElementById("eyebrow"); if (elE) elE.textContent = t("eyebrow");
    var elH = document.getElementById("mastH1"); if (elH) elH.textContent = t("h1");
    var elS = document.getElementById("mastSub"); if (elS) elS.textContent = t("sub");
    var elF = document.getElementById("footer"); if (elF) elF.innerHTML = "<span>" + t("footer1") + "</span>";
    var tb = document.getElementById("tabbar"); if (tb) tb.setAttribute("aria-label", t("ariaTabs"));
    var ls = document.getElementById("langSeg");
    if (ls) {
      ls.setAttribute("aria-label", t("ariaLang"));
      Array.prototype.forEach.call(ls.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === LANG));
      });
    }
  }

  /* ============================================================
     1. NÚCLEO MATEMÁTICO
     ============================================================ */

  function logGamma(x) {
    var g = 7;
    var c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
    x -= 1;
    var a = c[0];
    var t = x + g + 0.5;
    for (var i = 1; i < g + 2; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }

  function betacf(x, a, b) {
    var MAXIT = 200, EPS = 3e-9, FPMIN = 1e-30;
    var qab = a + b, qap = a + 1, qam = a - 1;
    var c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    var h = d;
    for (var m = 1; m <= MAXIT; m++) {
      var m2 = 2 * m;
      var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      var del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }

  function betai(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(x, a, b) / a;
    return 1 - bt * betacf(1 - x, b, a) / b;
  }

  function tCDF(t, df) {
    var x = df / (df + t * t);
    var p = betai(x, df / 2, 0.5);
    return t > 0 ? 1 - 0.5 * p : 0.5 * p;
  }

  function tQuantile(p, df) {
    var lo = -1000, hi = 1000;
    for (var i = 0; i < 200; i++) {
      var mid = (lo + hi) / 2;
      if (tCDF(mid, df) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function tCritical(df, confidence, tails) {
    var alpha = 1 - confidence;
    var p = tails === 2 ? 1 - alpha / 2 : 1 - alpha;
    return tQuantile(p, df);
  }

  function tPDF(x, df) {
    var logf = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (x * x) / df);
    return Math.exp(logf);
  }

  function FCDF(f, d1, d2) {
    if (f <= 0) return 0;
    var x = d1 * f / (d1 * f + d2);
    return betai(x, d1 / 2, d2 / 2);
  }

  function FQuantile(p, d1, d2) {
    var lo = 0, hi = 100000;
    for (var i = 0; i < 200; i++) {
      var mid = (lo + hi) / 2;
      if (FCDF(mid, d1, d2) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function fCritical(d1, d2, confidence, tails) {
    var alpha = 1 - confidence;
    var p = tails === 2 ? 1 - alpha / 2 : 1 - alpha;
    return FQuantile(p, d1, d2);
  }

  function FPDF(x, d1, d2) {
    if (x <= 0) return 0;
    var logB = logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2);
    var logf = (d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(x) - ((d1 + d2) / 2) * Math.log(1 + (d1 * x) / d2) - logB;
    return Math.exp(logf);
  }

  function grubbsCritical(n, confidence) {
    var alpha = 1 - confidence;
    var t = tCritical(n - 2, 1 - alpha / n, 2);
    return ((n - 1) / Math.sqrt(n)) * Math.sqrt((t * t) / (n - 2 + t * t));
  }

  function hartleyFmaxApprox(k, dfPerGroup, confidence) {
    if (k < 2) return NaN;
    var m = k * (k - 1) / 2;
    var alpha = 1 - confidence;
    var alphaAdj = Math.min(0.499, alpha / m);
    return fCritical(dfPerGroup, dfPerGroup, 1 - alphaAdj, 1);
  }

  function welchDF(v1, n1, v2, n2) {
    var a = v1 / n1, b = v2 / n2;
    return Math.round(Math.pow(a + b, 2) / (Math.pow(a, 2) / (n1 - 1) + Math.pow(b, 2) / (n2 - 1)));
  }

  /* ============================================================
     2. UTILIDADES ESTADÍSTICAS Y NUMÉRICAS
     ============================================================ */

  function mean(arr) { return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length; }
  function variance(arr) {
    var n = arr.length;
    if (n < 2) return 0;
    var m = mean(arr);
    return arr.reduce(function (a, x) { return a + (x - m) * (x - m); }, 0) / (n - 1);
  }
  function stdev(arr) { return Math.sqrt(variance(arr)); }
  function round(x, d) { var f = Math.pow(10, d); return Math.round((x + Number.EPSILON) * f) / f; }
  var SUP_DIGITS = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  function sciFmt(x, sig) {
    var s = x.toExponential(sig === undefined ? 2 : sig);
    var parts = s.split("e");
    var expNum = parseInt(parts[1], 10);
    var expStr = String(expNum).split("").map(function (c) { return SUP_DIGITS[c] || c; }).join("");
    return parts[0] + "×10" + expStr;
  }
  function fmt(x, d) {
    if (x === null || x === undefined || !isFinite(x)) return "—";
    d = d === undefined ? 4 : d;
    if (x === 0) return (0).toFixed(d);
    var fixed = x.toFixed(d);
    // si al redondear a d decimales el valor se ve como cero (p.ej. "0.0000") pero no lo es,
    // se muestra en notación científica para no perder la magnitud real.
    if (parseFloat(fixed) === 0) return sciFmt(x, 2);
    return fixed;
  }
  function randn() {
    var u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function randNormal(m, sd) { return m + sd * randn(); }

  /* ============================================================
     3. TABLAS DE VALORES CRÍTICOS DE REFERENCIA
     ============================================================ */

  // Valores exactos de las tablas de clase de la profesora (n = 3-10).
  var DIXON_Q_CLASS = {
    90: { 3: 0.94, 4: 0.76, 5: 0.64, 6: 0.56, 7: 0.51, 8: 0.47, 9: 0.44, 10: 0.41 },
    95: { 3: 0.96, 4: 0.83, 5: 0.72, 6: 0.62, 7: 0.57, 8: 0.52, 9: 0.49, 10: 0.46 },
    99: { 3: 0.99, 4: 0.93, 5: 0.82, 6: 0.74, 7: 0.68, 8: 0.63, 9: 0.60, 10: 0.57 }
  };
  // Tabla ampliada (Rorabacher, 1991) para n = 11-30, fuera del alcance de la tabla de clase.
  var DIXON_Q_EXT = {
    90: { 11: 0.392, 12: 0.376, 13: 0.361, 14: 0.349, 15: 0.338, 16: 0.329, 17: 0.320, 18: 0.313, 19: 0.306, 20: 0.300, 21: 0.295, 22: 0.290, 23: 0.285, 24: 0.281, 25: 0.277, 26: 0.273, 27: 0.269, 28: 0.266, 29: 0.263, 30: 0.260 },
    95: { 11: 0.444, 12: 0.426, 13: 0.410, 14: 0.396, 15: 0.384, 16: 0.374, 17: 0.365, 18: 0.356, 19: 0.349, 20: 0.342, 21: 0.337, 22: 0.331, 23: 0.326, 24: 0.321, 25: 0.317, 26: 0.312, 27: 0.308, 28: 0.305, 29: 0.301, 30: 0.298 },
    99: { 11: 0.542, 12: 0.522, 13: 0.503, 14: 0.488, 15: 0.475, 16: 0.463, 17: 0.452, 18: 0.442, 19: 0.433, 20: 0.425, 21: 0.418, 22: 0.411, 23: 0.404, 24: 0.399, 25: 0.393, 26: 0.388, 27: 0.384, 28: 0.380, 29: 0.376, 30: 0.372 }
  };

  function dixonQCritical(n, Ppercent) {
    n = Math.max(3, Math.min(30, Math.round(n)));
    var classTable = DIXON_Q_CLASS[Ppercent] || DIXON_Q_CLASS[95];
    var extTable = DIXON_Q_EXT[Ppercent] || DIXON_Q_EXT[95];
    if (n <= 10) return { value: classTable[n], fromClass: true };
    return { value: extTable[n], fromClass: false };
  }

  /* ============================================================
     4. GENERADORES DE DATOS DE EJEMPLO
     ============================================================ */

  function genDixonExample(mode) {
    var n = 8, base = 25.00, sd = 0.35;
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(round(randNormal(base, sd), 2));
    if (mode === "sig") {
      var idx = Math.floor(Math.random() * n);
      arr[idx] = round(base + sd * 6.2 * (Math.random() < 0.5 ? -1 : 1), 2);
    }
    return arr;
  }

  function genFExample(mode) {
    var n1 = 6, n2 = 6, base = 12.00, sd1 = 0.30;
    var sd2 = mode === "sig" ? 1.05 : 0.34;
    var s1 = [], s2 = [];
    for (var i = 0; i < n1; i++) s1.push(round(randNormal(base, sd1), 2));
    for (var j = 0; j < n2; j++) s2.push(round(randNormal(base, sd2), 2));
    return { s1: s1, s2: s2 };
  }

  function genTMeanExample(mode) {
    var mu = 20.00, n = 6, sd = 0.18;
    var offset = mode === "sig" ? sd * 3.6 : sd * 0.4;
    var sign = Math.random() < 0.5 ? -1 : 1;
    var data = [];
    for (var i = 0; i < n; i++) data.push(round(randNormal(mu + sign * offset, sd), 3));
    return { data: data, mu: mu };
  }

  function genTwoMeansExample(mode) {
    var n1 = 6, n2 = 6, base = 15.00, sd = 0.22;
    var offset = mode === "sig" ? sd * 4.2 : sd * 0.5;
    var s1 = [], s2 = [];
    for (var i = 0; i < n1; i++) s1.push(round(randNormal(base, sd), 3));
    for (var j = 0; j < n2; j++) s2.push(round(randNormal(base + offset, sd), 3));
    return { s1: s1, s2: s2 };
  }

  function genPairedExample(mode) {
    var n = 7;
    var a = [];
    for (var i = 0; i < n; i++) a.push(round(10 + Math.random() * 15, 2));
    var offsetMean = mode === "sig" ? 1.4 : 0.05;
    var b = a.map(function (v) { return round(v - offsetMean + randNormal(0, 0.18), 2); });
    return { a: a, b: b };
  }

  function genAnovaExample(mode) {
    var k = 5, n = 4, base = 2.000;
    var spread = mode === "sig" ? 0.22 : 0.03;
    var groups = [];
    for (var j = 0; j < k; j++) {
      var gm = base + (j - 2) * spread;
      var data = [];
      for (var i = 0; i < n; i++) data.push(round(randNormal(gm, 0.045), 3));
      groups.push({ name: t("lblLaboratorioN", { n: j + 1 }), data: data });
    }
    return groups;
  }

  /* ============================================================
     5. AYUDANTES DE FÓRMULAS (HTML)
     ============================================================ */

  function frac(numHtml, denHtml) {
    return '<span class="frac"><span class="num">' + numHtml + '</span><span class="den">' + denHtml + '</span></span>';
  }
  function sqrtHtml(innerHtml) {
    return '<span class="sqrt"><span class="rad">√</span><span class="inner">' + innerHtml + '</span></span>';
  }

  /* ============================================================
     6. GRÁFICOS SVG
     ============================================================ */

  function subT(base, subtext) {
    return base + '<tspan baseline-shift="sub" font-size="72%">' + subtext + "</tspan>";
  }
  function visLen(s) {
    return String(s).replace(/<[^>]+>/g, "").length;
  }

  function buildCurveSVG(opts) {
    var xMin = opts.xMin, xMax = opts.xMax;
    // Una única curva (opts.pdf) o varias superpuestas (opts.curves = [{pdf,color,fillOpacity,label}]).
    var curves = opts.curves || [{ pdf: opts.pdf, color: "var(--accent)" }];
    var shadeRanges = opts.shadeRanges || [];
    var markers = opts.markers || [];
    var ticks = opts.ticks || [];
    var width = opts.width || 640, height = opts.height || 230;
    var curveLabel = opts.curveLabel || "";
    var pad = { l: 16, r: 16, t: 26, b: 34 };
    var N = 220;
    var yMax = 0;
    // Solo las curvas que arrancan en 0 (F) tienen una posible singularidad ahí;
    // las curvas centradas en su media (t, o la distribución de una media) tienen
    // precisamente su pico ahí y no deben tocarse.
    var singularityAtZero = Math.abs(xMin) < 1e-9;
    var safePdf = function (pdf, x) {
      if (singularityAtZero && x <= 1e-6) return 0;
      var y = pdf(x);
      return (!isFinite(y) || y < 0) ? 0 : y;
    };
    curves.forEach(function (c) {
      c.pts = [];
      for (var i = 0; i <= N; i++) {
        var x = xMin + (xMax - xMin) * i / N;
        var y = safePdf(c.pdf, x);
        c.pts.push([x, y]);
        if (y > yMax) yMax = y;
      }
    });
    yMax = yMax * 1.18 || 1;
    var innerW = width - pad.l - pad.r;
    var sx = function (v) { return pad.l + (v - xMin) / (xMax - xMin) * innerW; };

    // Reparte las etiquetas de los marcadores en dos alturas cuando quedarían
    // demasiado cerca (p. ej. t_cal y t_tab próximos en un ensayo de 1 cola),
    // para que nunca se solapen.
    var markerLayout = markers.map(function (m) {
      var px = sx(Math.max(xMin, Math.min(xMax, m.x)));
      var halfW = (visLen(m.label) * 3.6) + 5;
      return { m: m, px: px, halfW: halfW, level: 0 };
    }).sort(function (a, b) { return a.px - b.px; });
    var lastRightByLevel = [-Infinity, -Infinity];
    var maxLevel = 0;
    markerLayout.forEach(function (entry) {
      var level = (entry.px - entry.halfW > lastRightByLevel[0] + 6) ? 0 : 1;
      entry.level = level;
      lastRightByLevel[level] = entry.px + entry.halfW;
      if (level > maxLevel) maxLevel = level;
    });
    pad.t = 26 + maxLevel * 15;

    var innerH = height - pad.t - pad.b;
    var sy = function (v) { return pad.t + innerH - (v / yMax) * innerH; };
    var baseline = pad.t + innerH;

    var curveEls = curves.map(function (c) {
      var linePath = c.pts.map(function (p, i) {
        return (i === 0 ? "M" : "L") + sx(p[0]).toFixed(2) + "," + sy(p[1]).toFixed(2);
      }).join(" ");
      var color = c.color || "var(--accent)";
      var fillPath = "";
      if (c.fillOpacity) {
        var fd = "M" + sx(c.pts[0][0]).toFixed(2) + "," + baseline.toFixed(2);
        c.pts.forEach(function (p) { fd += " L" + sx(p[0]).toFixed(2) + "," + sy(p[1]).toFixed(2); });
        fd += " L" + sx(c.pts[c.pts.length - 1][0]).toFixed(2) + "," + baseline.toFixed(2) + " Z";
        fillPath = '<path d="' + fd + '" style="fill:' + color + ";opacity:" + c.fillOpacity + ';stroke:none;"></path>';
      }
      return fillPath + '<path d="' + linePath + '" style="fill:none;stroke:' + color + ';stroke-width:2.2;stroke-linejoin:round;"></path>';
    }).join("");

    var shadeSourcePdf = curves[0].pdf;
    var shadePaths = shadeRanges.map(function (range) {
      var a = range[0], b = range[1];
      var lo = Math.max(a, xMin), hi = Math.min(b, xMax);
      if (hi <= lo) return "";
      var steps = 50;
      var d = "M" + sx(lo).toFixed(2) + "," + baseline.toFixed(2);
      for (var i = 0; i <= steps; i++) {
        var x = lo + (hi - lo) * i / steps;
        var y = safePdf(shadeSourcePdf, x);
        d += " L" + sx(x).toFixed(2) + "," + sy(y).toFixed(2);
      }
      d += " L" + sx(hi).toFixed(2) + "," + baseline.toFixed(2) + " Z";
      return '<path d="' + d + '" style="fill:var(--critical);opacity:0.22;stroke:none;"></path>';
    }).join("");

    var axisLine = '<line x1="' + sx(xMin).toFixed(2) + '" y1="' + baseline.toFixed(2) + '" x2="' + sx(xMax).toFixed(2) + '" y2="' + baseline.toFixed(2) + '" style="stroke:var(--border-strong);stroke-width:1;"></line>';

    var tickEls = ticks.map(function (t) {
      var x = sx(t.x);
      var halfW = (visLen(t.label) * 3.4) + 4;
      var labelX = Math.max(halfW + 1, Math.min(width - halfW - 1, x));
      return '<line x1="' + x.toFixed(2) + '" y1="' + baseline.toFixed(2) + '" x2="' + x.toFixed(2) + '" y2="' + (baseline + 4).toFixed(2) + '" style="stroke:var(--border-strong);stroke-width:1;"></line>' +
        '<text x="' + labelX.toFixed(2) + '" y="' + (baseline + 17).toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:11px;fill:var(--ink-muted);">' + t.label + '</text>';
    }).join("");

    var markerEls = markerLayout.map(function (entry) {
      var m = entry.m;
      var x = entry.px;
      var labelX = Math.max(entry.halfW + 2, Math.min(width - entry.halfW - 2, x));
      var color = m.color || (m.kind === "stat" ? "var(--accent-2)" : "var(--critical)");
      var dashAttr = m.kind === "crit" ? 'stroke-dasharray="4 3"' : "";
      var lineWidth = m.kind === "stat" ? 2 : (m.kind === "center" ? 1.6 : 1.4);
      var labelY = pad.t - 8 - entry.level * 15;
      return '<line x1="' + x.toFixed(2) + '" y1="' + baseline.toFixed(2) + '" x2="' + x.toFixed(2) + '" y2="' + pad.t.toFixed(2) + '" style="stroke:' + color + ';stroke-width:' + lineWidth + ';" ' + dashAttr + '></line>' +
        '<text x="' + labelX.toFixed(2) + '" y="' + labelY.toFixed(2) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:11.5px;font-weight:600;fill:' + color + ';">' + m.label + '</text>';
    }).join("");

    return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + curveLabel + '">' +
      shadePaths + curveEls +
      axisLine + tickEls + markerEls +
      '</svg>';
  }

  function buildTrackSVG(opts) {
    var statValue = opts.statValue, criticalValue = opts.criticalValue;
    var statLabel = opts.statLabel, criticalLabel = opts.criticalLabel;
    var width = opts.width || 640, height = opts.height || 118;
    var maxVal = Math.max(statValue, criticalValue) * 1.35 || 1;
    var pad = { l: 20, r: 20 };
    var innerW = width - pad.l - pad.r;
    var sx = function (v) { return pad.l + Math.max(0, Math.min(1, v / maxVal)) * innerW; };
    var y = 58;
    var critX = sx(criticalValue);
    var statX = sx(statValue);
    var critHalfW = (visLen(criticalLabel) * 3.6) + 5;
    var statHalfW = (visLen(statLabel) * 3.6) + 5;
    var critLabelX = Math.max(critHalfW + 2, Math.min(width - critHalfW - 2, critX));
    var statLabelX = Math.max(statHalfW + 2, Math.min(width - statHalfW - 2, statX));
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + t("ariaTrackCompare") + '">' +
      '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (width - pad.r) + '" y2="' + y + '" style="stroke:var(--border-strong);stroke-width:3;stroke-linecap:round;"></line>' +
      '<rect x="' + critX.toFixed(2) + '" y="' + (y - 3) + '" width="' + (width - pad.r - critX).toFixed(2) + '" height="6" rx="3" style="fill:var(--critical);opacity:0.35;"></rect>' +
      '<line x1="' + critX.toFixed(2) + '" y1="' + (y - 18) + '" x2="' + critX.toFixed(2) + '" y2="' + (y + 18) + '" style="stroke:var(--critical);stroke-width:1.6;stroke-dasharray:4 3;"></line>' +
      '<text x="' + critLabelX.toFixed(2) + '" y="' + (y - 25) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:11.5px;font-weight:600;fill:var(--critical);">' + criticalLabel + '</text>' +
      '<circle cx="' + statX.toFixed(2) + '" cy="' + y + '" r="7.5" style="fill:var(--accent-2);stroke:var(--surface);stroke-width:2;"></circle>' +
      '<text x="' + statLabelX.toFixed(2) + '" y="' + (y + 34) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:11.5px;font-weight:600;fill:var(--accent-2);">' + statLabel + '</text>' +
      '</svg>';
  }

  function buildNumberLineSVG(values, suspectIdx, width, height) {
    width = width || 640; height = height || 118;
    if (!values.length) return "";
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var span = (max - min) || 1;
    var pad = { l: 28, r: 28 };
    var innerW = width - pad.l - pad.r;
    var sx = function (v) { return pad.l + ((v - min) / span) * innerW; };
    var y = 56;
    var pts = values.map(function (v, i) {
      var x = sx(v);
      var isSusp = i === suspectIdx;
      var label = String(round(v, 3));
      var halfW = (visLen(label) * 3.2) + 4;
      var labelX = Math.max(halfW + 1, Math.min(width - halfW - 1, x));
      return '<circle cx="' + x.toFixed(2) + '" cy="' + y + '" r="' + (isSusp ? 7.5 : 5.5) + '" style="fill:' + (isSusp ? "var(--critical)" : "var(--accent)") + ';stroke:var(--surface);stroke-width:1.5;"></circle>' +
        '<text x="' + labelX.toFixed(2) + '" y="' + (y - 15) + '" text-anchor="middle" style="font-family:var(--font-mono);font-size:10.5px;font-weight:' + (isSusp ? 600 : 400) + ';fill:' + (isSusp ? "var(--critical)" : "var(--ink-secondary)") + ';">' + label + '</text>';
    }).join("");
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + t("ariaNumberLine") + '">' +
      '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (width - pad.r) + '" y2="' + y + '" style="stroke:var(--border-strong);stroke-width:1.5;"></line>' +
      pts +
      '</svg>';
  }

  /* ============================================================
     7. ESTADO
     ============================================================ */

  function stepNames() { return [t("stepDatos"), t("stepHipotesis"), t("stepCalculo"), t("stepDecision")]; }
  var TESTS = [
    { key: "dixon", num: 1, tkey: "tabDixon" },
    { key: "fvar", num: 2, tkey: "tabFvar" },
    { key: "tmean", num: 3, tkey: "tabTmean" },
    { key: "tmeans2", num: 4, tkey: "tabTmeans2" },
    { key: "paired", num: 5, tkey: "tabPaired" },
    { key: "anova", num: 6, tkey: "tabAnova" }
  ];

  var S = null;

  function initState() {
    var dx = genDixonExample("sig");
    var fv = genFExample("nosig");
    var tm = genTMeanExample("nosig");
    var t2 = genTwoMeansExample("sig");
    var pr = genPairedExample("sig");
    var an = genAnovaExample("sig");
    return {
      activeTab: "dixon",
      dixon: { step: 1, data: dx, suspectIdx: null, method: "dixon", confidence: 0.95 },
      fvar: { step: 1, s1: fv.s1, s2: fv.s2, tails: 2, confidence: 0.95 },
      tmean: { step: 1, data: tm.data, mu: tm.mu, tails: 2, confidence: 0.95 },
      tmeans2: { step: 1, s1: t2.s1, s2: t2.s2, tails: 2, confidence: 0.95 },
      paired: { step: 1, a: pr.a, b: pr.b, tails: 2, confidence: 0.95 },
      anova: { step: 1, groups: an, confidence: 0.95 }
    };
  }

  /* ============================================================
     8. FUNCIONES DE CÁLCULO POR ENSAYO
     ============================================================ */

  function computeDixon(st) {
    var data = st.data.slice();
    var n = data.length;
    var m = mean(data);
    var sd = n > 1 ? stdev(data) : 0;
    var sorted = data.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return a.v - b.v; });
    var suspectIdx = st.suspectIdx;
    if (suspectIdx === null || suspectIdx === undefined || suspectIdx >= n) {
      var best = -1, bestDist = -1;
      data.forEach(function (v, i) { var d = Math.abs(v - m); if (d > bestDist) { bestDist = d; best = i; } });
      suspectIdx = best;
    }
    var suspectVal = data[suspectIdx];
    var result = { n: n, mean: m, sd: sd, suspectIdx: suspectIdx, suspectVal: suspectVal, data: data };
    if (n >= 3) {
      var posInSorted = sorted.map(function (o) { return o.i; }).indexOf(suspectIdx);
      var isLow = posInSorted === 0;
      var isHigh = posInSorted === sorted.length - 1;
      var xp, xl;
      if (isHigh) { xp = sorted[posInSorted - 1].v; xl = sorted[0].v; }
      else if (isLow) { xp = sorted[posInSorted + 1].v; xl = sorted[sorted.length - 1].v; }
      else { xp = sorted[Math.max(0, posInSorted - 1)].v; xl = sorted[sorted.length - 1].v; }
      result.xp = xp; result.xl = xl;
      result.notExtreme = !(isLow || isHigh);
      result.Qcal = Math.abs(suspectVal - xp) / (Math.abs(suspectVal - xl) || 1e-9);
      var qLookup = dixonQCritical(n, Math.round(st.confidence * 100));
      result.Qtab = qLookup.value;
      result.QtabFromClass = qLookup.fromClass;
    }
    result.Gcal = sd > 0 ? Math.abs(suspectVal - m) / sd : 0;
    result.Gtab = grubbsCritical(n, st.confidence);
    return result;
  }

  function computeFvar(st) {
    var s1 = st.s1, s2 = st.s2;
    var n1 = s1.length, n2 = s2.length;
    var m1 = mean(s1), m2 = mean(s2);
    var v1 = variance(s1), v2 = variance(s2);
    var sd1 = Math.sqrt(v1), sd2 = Math.sqrt(v2);
    var big = v1 >= v2 ? { v: v1, n: n1, which: 1 } : { v: v2, n: n2, which: 2 };
    var small = v1 >= v2 ? { v: v2, n: n2, which: 2 } : { v: v1, n: n1, which: 1 };
    var Fcal = big.v / (small.v || 1e-9);
    var dfBig = big.n - 1, dfSmall = small.n - 1;
    var Ftab = fCritical(dfBig, dfSmall, st.confidence, st.tails);
    var reject = Fcal > Ftab;
    return { n1: n1, n2: n2, m1: m1, m2: m2, v1: v1, v2: v2, sd1: sd1, sd2: sd2, big: big, small: small, Fcal: Fcal, dfBig: dfBig, dfSmall: dfSmall, Ftab: Ftab, reject: reject };
  }

  function computeTmean(st) {
    var data = st.data;
    var n = data.length;
    var m = mean(data), sd = stdev(data);
    var mu = st.mu;
    var tcal = sd > 0 ? Math.abs(m - mu) * Math.sqrt(n) / sd : 0;
    var df = n - 1;
    var ttab = tCritical(df, st.confidence, st.tails);
    var reject = tcal > ttab;
    var direction = m >= mu ? ">" : "<";
    return { n: n, m: m, sd: sd, mu: mu, tcal: tcal, df: df, ttab: ttab, reject: reject, direction: direction };
  }

  function computeTmeans2(st) {
    var s1 = st.s1, s2 = st.s2;
    var n1 = s1.length, n2 = s2.length;
    var m1 = mean(s1), m2 = mean(s2);
    var v1 = variance(s1), v2 = variance(s2);
    var sd1 = Math.sqrt(v1), sd2 = Math.sqrt(v2);
    var bigv = Math.max(v1, v2), smallv = Math.min(v1, v2) || 1e-9;
    var dfBig = v1 >= v2 ? n1 - 1 : n2 - 1, dfSmall = v1 >= v2 ? n2 - 1 : n1 - 1;
    var Fcal = bigv / smallv;
    var Ftab = fCritical(dfBig, dfSmall, st.confidence, 2);
    var homogeneous = Fcal <= Ftab;
    var tcal, df, formula, sp2 = null;
    if (homogeneous) {
      sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2);
      tcal = Math.abs(m1 - m2) / Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      df = n1 + n2 - 2;
      formula = "pooled";
    } else {
      tcal = Math.abs(m1 - m2) / Math.sqrt(v1 / n1 + v2 / n2);
      df = welchDF(v1, n1, v2, n2);
      formula = "welch";
    }
    var ttab = tCritical(df, st.confidence, st.tails);
    var reject = tcal > ttab;
    var direction = m1 >= m2 ? ">" : "<";
    return { n1: n1, n2: n2, m1: m1, m2: m2, v1: v1, v2: v2, sd1: sd1, sd2: sd2, Fcal: Fcal, Ftab: Ftab, homogeneous: homogeneous, dfBig: dfBig, dfSmall: dfSmall, tcal: tcal, df: df, formula: formula, ttab: ttab, reject: reject, direction: direction, sp2: sp2 };
  }

  function computePaired(st) {
    var a = st.a, b = st.b;
    var n = Math.min(a.length, b.length);
    var d = [];
    for (var i = 0; i < n; i++) d.push(round(a[i] - b[i], 6));
    var md = mean(d), sdd = stdev(d);
    var tcal = sdd > 0 ? Math.abs(md) * Math.sqrt(n) / sdd : 0;
    var df = n - 1;
    var ttab = tCritical(df, st.confidence, st.tails);
    var reject = tcal > ttab;
    var direction = md >= 0 ? ">" : "<";
    return { n: n, d: d, md: md, sdd: sdd, tcal: tcal, df: df, ttab: ttab, reject: reject, direction: direction };
  }

  function computeAnova(st) {
    var groups = st.groups.filter(function (g) { return g.data.length > 0; });
    var k = groups.length;
    var ns = groups.map(function (g) { return g.data.length; });
    var N = ns.reduce(function (a, b) { return a + b; }, 0);
    var means = groups.map(function (g) { return mean(g.data); });
    var vars = groups.map(function (g) { return g.data.length > 1 ? variance(g.data) : 0; });
    var allData = [];
    groups.forEach(function (g) { allData = allData.concat(g.data); });
    var grand = mean(allData);
    var SSB = 0, SSW = 0;
    groups.forEach(function (g, i) {
      SSB += g.data.length * Math.pow(means[i] - grand, 2);
      g.data.forEach(function (x) { SSW += Math.pow(x - means[i], 2); });
    });
    var dfB = k - 1, dfW = N - k;
    var MSB = SSB / dfB, MSW = SSW / dfW;
    var Fcal = MSB / MSW;
    var Ftab = fCritical(dfB, dfW, st.confidence, 1);
    var reject = Fcal > Ftab;
    var dfPerGroup = Math.max(1, Math.round(mean(ns.map(function (n) { return n - 1; }))));
    var maxV = Math.max.apply(null, vars);
    var positiveVars = vars.filter(function (v) { return v > 0; });
    var minV = positiveVars.length ? Math.min.apply(null, positiveVars) : 0;
    var FmaxCal = minV > 0 ? maxV / minV : Infinity;
    var FmaxTab = hartleyFmaxApprox(k, dfPerGroup, st.confidence);
    var homogeneous = FmaxCal <= FmaxTab;
    return { k: k, ns: ns, N: N, means: means, vars: vars, grand: grand, SSB: SSB, SSW: SSW, dfB: dfB, dfW: dfW, MSB: MSB, MSW: MSW, Fcal: Fcal, Ftab: Ftab, reject: reject, dfPerGroup: dfPerGroup, maxV: maxV, minV: minV, FmaxCal: FmaxCal, FmaxTab: FmaxTab, homogeneous: homogeneous, SST: SSB + SSW, dfT: N - 1 };
  }

  /* ============================================================
     9. COMPONENTES DE INTERFAZ REUTILIZABLES
     ============================================================ */

  function singleColumnTable(tabKey, groupKey, values, opts) {
    opts = opts || {};
    var rows = values.map(function (v, i) {
      var isSusp = opts.showSuspectPicker && i === opts.suspectIdx;
      return "<tr>" +
        '<td class="rowlabel">' + (i + 1) + "</td>" +
        (opts.showSuspectPicker ? '<td style="text-align:center;"><button type="button" class="btn sm ' + (isSusp ? "primary" : "ghost") + '" data-action="setsuspect" data-tab="' + tabKey + '" data-row="' + i + '" title="' + t("ariaMark") + '">' + (isSusp ? t("btnMarked") : t("btnMark")) + "</button></td>" : "") +
        '<td><input class="cell ' + (isSusp ? "flagged" : "") + '" type="text" inputmode="decimal" value="' + v + '" data-role="cell" data-tab="' + tabKey + '" data-group="' + groupKey + '" data-row="' + i + '"></td>' +
        '<td class="delcell"><button type="button" class="rowdel" data-action="delrow" data-tab="' + tabKey + '" data-group="' + groupKey + '" data-row="' + i + '" aria-label="' + t("ariaDelRow") + '">✕</button></td>' +
        "</tr>";
    }).join("");
    return '<div class="tablewrap"><table class="datatable">' +
      "<thead><tr><th>#</th>" + (opts.showSuspectPicker ? "<th>" + t("thSospechoso") + "</th>" : "") + "<th>" + t("thValor") + "</th><th></th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      '<div class="tablefoot"><span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-secondary);">' + t("lblN", { n: values.length }) + '</span>' +
      '<button type="button" class="btn sm" data-action="addrow" data-tab="' + tabKey + '" data-group="' + groupKey + '">' + t("btnAddRow") + '</button></div>' +
      "</div>";
  }

  function pairedTable(tabKey, a, b) {
    var n = Math.max(a.length, b.length);
    var rows = "";
    for (var i = 0; i < n; i++) {
      var va = a[i], vb = b[i];
      var d = (va !== undefined && vb !== undefined) ? round(va - vb, 4) : null;
      rows += "<tr>" +
        '<td class="rowlabel">' + (i + 1) + "</td>" +
        '<td><input class="cell" type="text" inputmode="decimal" value="' + (va !== undefined ? va : "") + '" data-role="cell" data-tab="' + tabKey + '" data-group="a" data-row="' + i + '"></td>' +
        '<td><input class="cell" type="text" inputmode="decimal" value="' + (vb !== undefined ? vb : "") + '" data-role="cell" data-tab="' + tabKey + '" data-group="b" data-row="' + i + '"></td>' +
        '<td class="rowlabel tabular" style="text-align:right;padding-right:14px;">' + (d === null ? "—" : d) + "</td>" +
        '<td class="delcell"><button type="button" class="rowdel" data-action="delrow" data-tab="' + tabKey + '" data-group="pair" data-row="' + i + '" aria-label="' + t("ariaDelRow") + '">✕</button></td>' +
        "</tr>";
    }
    return '<div class="tablewrap"><table class="datatable">' +
      "<thead><tr><th>#</th><th>" + t("thSerieA") + "</th><th>" + t("thSerieB") + "</th><th>" + t("thDiff") + "</th><th></th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      '<div class="tablefoot"><span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-secondary);">' + t("lblNPares", { n: n }) + '</span>' +
      '<button type="button" class="btn sm" data-action="addrow" data-tab="' + tabKey + '" data-group="pair">' + t("btnAddPair") + '</button></div>' +
      "</div>";
  }

  function confidenceSelector(tabKey, options) {
    options = options || {};
    var st = S[tabKey];
    var presets = options.presets || [0.90, 0.95, 0.99];
    var pills = presets.map(function (p) {
      var active = Math.abs(st.confidence - p) < 1e-9 && !st._customOpen;
      return '<button type="button" class="pill" data-action="setconf" data-tab="' + tabKey + '" data-value="' + p + '" aria-pressed="' + active + '">' + Math.round(p * 100) + "%</button>";
    }).join("");
    var customHtml = "";
    if (options.allowCustom) {
      var customActive = !!st._customOpen;
      customHtml = '<button type="button" class="pill" data-action="togglecustomconf" data-tab="' + tabKey + '" aria-pressed="' + customActive + '">' + t("btnPersonalizado") + '</button>';
      if (customActive) {
        customHtml += '<span class="custom-conf"><input type="text" inputmode="decimal" data-tab="' + tabKey + '" value="' + round(st.confidence * 100, 1) + '"><span style="font-size:12px;color:var(--ink-muted);">%</span></span>';
      }
    }
    return '<div class="pillrow">' + pills + customHtml + "</div>";
  }

  function tailsSelector(tabKey) {
    var st = S[tabKey];
    return '<div class="seg" role="group" aria-label="' + t("ariaEnsayoColas") + '">' +
      '<button type="button" data-action="settails" data-tab="' + tabKey + '" data-value="2" aria-pressed="' + (st.tails === 2) + '">' + t("btn2colas") + '</button>' +
      '<button type="button" data-action="settails" data-tab="' + tabKey + '" data-value="1" aria-pressed="' + (st.tails === 1) + '">' + t("btn1cola") + '</button>' +
      "</div>";
  }

  // Distribución de la media (o de la diferencia de medias) en las unidades originales
  // de los datos: ¿el valor de referencia (μ, la otra media, o 0) cae dentro o fuera
  // del intervalo de confianza de esa media?
  function meanDistroSVG(center, se, df, ttab, tails, direction, compareValue, compareLabel, centerLabel, reject, centerColor) {
    if (!(se > 0)) se = 1e-6;
    var loBound = center - ttab * se, hiBound = center + ttab * se;
    var domainHalf = Math.max(Math.abs(compareValue - center), ttab * se) * 1.3 + se * 0.8;
    var xMin = center - domainHalf, xMax = center + domainHalf;
    var shade;
    if (tails === 2) shade = [[xMin, loBound], [hiBound, xMax]];
    else if (direction === ">") shade = [[xMin, loBound]];
    else shade = [[hiBound, xMax]];
    var pdf = function (x) { return tPDF((x - center) / se, df) / se; };
    var markers = [
      { x: center, label: centerLabel + " = " + fmt(center, 3), kind: "center", color: centerColor || "var(--accent)" },
      { x: compareValue, label: compareLabel + " = " + fmt(compareValue, 3), kind: "stat", color: reject ? "var(--critical)" : "var(--good)" }
    ];
    return buildCurveSVG({ pdf: pdf, xMin: xMin, xMax: xMax, shadeRanges: shade, markers: markers, curveLabel: t("curveLabelMean") });
  }

  function verdictBlock(reject, statLabel, statVal, critLabel, critVal, interpAccept, interpReject) {
    var cls = reject ? "reject" : "accept";
    var title = reject ? t("verdictRejectTitle") : t("verdictAcceptTitle");
    var subtitle = reject ? t("verdictRejectSub") : t("verdictAcceptSub");
    var sub = t(reject ? "verdictSigTrue" : "verdictSigFalse", {
      a: statLabel, av: fmt(statVal, 3), b: critLabel, bv: fmt(critVal, 3)
    });
    var interp = reject ? interpReject : interpAccept;
    return '<div class="verdict ' + cls + '">' +
      '<span class="badge">' + (reject ? "✕" : "✓") + "</span>" +
      "<div><h3>" + title + subtitle + "</h3>" +
      "<p>" + sub + "</p>" +
      '<div class="interp"><b>' + t("verdictContext") + '</b> ' + interp + "</div>" +
      "</div></div>";
  }

  /* ============================================================
     10. CONTENIDO DE CADA PASO, POR PESTAÑA
     ============================================================ */

  function clearDataButtonHtml(tabKey) {
    var st = S[tabKey];
    if (st._confirmClear) {
      return '<span class="clear-confirm">' +
        '<span class="clear-confirm-label">' + t("confirmClearData") + '</span>' +
        '<button type="button" class="btn sm" style="border-color:var(--critical);color:var(--critical-ink);background:var(--critical-soft);" data-action="cleardataconfirm" data-tab="' + tabKey + '">' + t("btnConfirmClear") + '</button>' +
        '<button type="button" class="btn sm ghost" data-action="cleardatacancel" data-tab="' + tabKey + '">' + t("btnCancelClear") + '</button>' +
        '</span>';
    }
    return '<button type="button" class="btn sm ghost" data-action="cleardata" data-tab="' + tabKey + '">' + t("btnClearData") + '</button>';
  }

  function dataStepContent(tabKey) {
    var st = S[tabKey];
    if (tabKey === "dixon") {
      var rD = computeDixon(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("dixonDataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="dixon" data-value="nosig">' + t("dixonGenNoSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="dixon" data-value="sig">' + t("dixonGenSig") + '</button>' +
        clearDataButtonHtml("dixon") +
        "</div>" +
        singleColumnTable("dixon", "data", st.data, { showSuspectPicker: true, suspectIdx: rD.suspectIdx }) +
        '<div class="chartwrap" style="margin-top:16px;">' + buildNumberLineSVG(st.data, rD.suspectIdx) + "</div>" +
        '<div class="notice"><b>' + t("lblNota") + '</b> ' + t("dixonNumlineNote") + '</div>';
    }
    if (tabKey === "fvar") {
      var rF0 = computeFvar(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("fvarDataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="fvar" data-value="nosig">' + t("fvarGenSimilar") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="fvar" data-value="sig">' + t("fvarGenDistinct") + '</button>' +
        clearDataButtonHtml("fvar") +
        "</div>" +
        '<div class="grid-2"><div><label class="field-label">' + t("lblSerie1") + '</label>' + singleColumnTable("fvar", "s1", st.s1) +
        '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">s<sub>1</sub></div><div class="v">' + fmt(rF0.sd1, 4) + '</div></div></div></div>' +
        '<div><label class="field-label">' + t("lblSerie2") + '</label>' + singleColumnTable("fvar", "s2", st.s2) +
        '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">s<sub>2</sub></div><div class="v">' + fmt(rF0.sd2, 4) + '</div></div></div></div></div>';
    }
    if (tabKey === "tmean") {
      var rT0 = computeTmean(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("tmeanDataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="tmean" data-value="nosig">' + t("tmeanGenNoSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="tmean" data-value="sig">' + t("tmeanGenSig") + '</button>' +
        clearDataButtonHtml("tmean") +
        "</div>" +
        '<div class="grid-2 uneven"><div><label class="field-label">' + t("lblSerieResultados") + '</label>' + singleColumnTable("tmean", "data", st.data) +
        '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">x̄</div><div class="v">' + fmt(rT0.m, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">s</div><div class="v">' + fmt(rT0.sd, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">n</div><div class="v">' + rT0.n + '</div></div></div></div>' +
        '<div><label class="field-label">' + t("lblValorRefMu") + '</label>' +
        '<input class="textinput tabular" type="text" inputmode="decimal" data-role="mu" data-tab="tmean" value="' + st.mu + '">' +
        '<div class="notice" style="margin-top:12px;">' + t("tmeanMuNote") + '</div></div></div>';
    }
    if (tabKey === "tmeans2") {
      var r20 = computeTmeans2(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("tmeans2DataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="tmeans2" data-value="nosig">' + t("tmeans2GenNoSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="tmeans2" data-value="sig">' + t("tmeans2GenSig") + '</button>' +
        clearDataButtonHtml("tmeans2") +
        "</div>" +
        '<div class="grid-2"><div><label class="field-label">' + t("lblSerie1") + '</label>' + singleColumnTable("tmeans2", "s1", st.s1) +
        '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">x̄<sub>1</sub></div><div class="v">' + fmt(r20.m1, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">s<sub>1</sub></div><div class="v">' + fmt(r20.sd1, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">n<sub>1</sub></div><div class="v">' + r20.n1 + '</div></div></div></div>' +
        '<div><label class="field-label">' + t("lblSerie2") + '</label>' + singleColumnTable("tmeans2", "s2", st.s2) +
        '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">x̄<sub>2</sub></div><div class="v">' + fmt(r20.m2, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">s<sub>2</sub></div><div class="v">' + fmt(r20.sd2, 4) + '</div></div>' +
        '<div class="statitem"><div class="k">n<sub>2</sub></div><div class="v">' + r20.n2 + '</div></div></div></div></div>';
    }
    if (tabKey === "paired") {
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("pairedDataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="paired" data-value="nosig">' + t("pairedGenNoSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="paired" data-value="sig">' + t("pairedGenSig") + '</button>' +
        clearDataButtonHtml("paired") +
        "</div>" +
        pairedTable("paired", st.a, st.b);
    }
    if (tabKey === "anova") {
      var cards = st.groups.map(function (g, gi) {
        return '<div class="panel" style="padding:14px;">' +
          '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">' +
          '<input class="textinput" style="font-size:13px;padding:7px 9px;" type="text" data-role="groupname" data-group="' + gi + '" value="' + g.name + '">' +
          (st.groups.length > 2 ? '<button type="button" class="btn sm ghost" data-action="delgroup" data-group="g' + gi + '" data-tab="anova" title="' + t("ariaDelGroup") + '">✕</button>' : "") +
          "</div>" +
          singleColumnTable("anova", "g" + gi, g.data) +
          '<div class="statrow" style="margin-top:14px;"><div class="statitem"><div class="k">x̄</div><div class="v">' + fmt(mean(g.data), 4) + '</div></div>' +
          '<div class="statitem"><div class="k">s</div><div class="v">' + fmt(stdev(g.data), 4) + '</div></div></div>' +
          "</div>";
      }).join("");
      return '<div class="panel-head"><div><h2>' + stepTitle(1) + '</h2><p class="desc">' + t("anovaDataDesc") + '</p></div></div>' +
        '<div class="btnrow" style="margin-bottom:14px;">' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="anova" data-value="nosig">' + t("anovaBtnNoSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="genexample" data-tab="anova" data-value="sig">' + t("anovaBtnSig") + '</button>' +
        '<button type="button" class="btn sm" data-action="addgroup" data-tab="anova">' + t("anovaBtnAddGroup") + '</button>' +
        clearDataButtonHtml("anova") +
        "</div>" +
        '<div class="anova-grid">' + cards + "</div>" +
        '<div class="notice"><b>' + t("lblNota") + '</b> ' + t("anovaNote") + '</div>';
    }
    return "";
  }

  function hypothesisContent(tabKey) {
    var st = S[tabKey];
    if (tabKey === "dixon") {
      var method = st.method;
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("dixonHypDesc") + '</p></div></div>' +
        '<div class="seg" role="group" aria-label="' + t("ariaEnsayo") + '" style="margin-bottom:16px;">' +
        '<button type="button" data-action="setmethod" data-value="dixon" aria-pressed="' + (method === "dixon") + '">' + t("btnQDixon") + '</button>' +
        '<button type="button" data-action="setmethod" data-value="grubbs" aria-pressed="' + (method === "grubbs") + '">' + t("btnGGrubbs") + '</button>' +
        "</div>" +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">' + t("dixonH0expr") + '</div><div class="meaning">' + t("dixonH0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + t("dixonH1expr") + '</div><div class="meaning">' + t("dixonH1meaning") + '</div></div>' +
        "</div>" +
        '<label class="field-label" style="margin-top:18px;">' + t("lblNivelConfianzaP") + '</label>' +
        confidenceSelector("dixon", { allowCustom: method === "grubbs", presets: [0.90, 0.95, 0.99] });
    }
    if (tabKey === "fvar") {
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("fvarHypDesc") + '</p></div></div>' +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">s₁² = s₂²</div><div class="meaning">' + t("fvarH0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + (st.tails === 2 ? "s₁² ≠ s₂²" : "s₁² > s₂²") + '</div><div class="meaning">' + (st.tails === 2 ? t("fvarH1meaning2col") : t("fvarH1meaning1col")) + "</div></div>" +
        "</div>" +
        '<div class="grid-2" style="margin-top:18px;"><div><label class="field-label">' + t("lblTipoEnsayo") + '</label>' + tailsSelector("fvar") + '</div>' +
        '<div><label class="field-label">' + t("lblNivelConfianza") + '</label>' + confidenceSelector("fvar", { allowCustom: true }) + "</div></div>";
    }
    if (tabKey === "tmean") {
      var rT = computeTmean(st);
      var h1T = st.tails === 2 ? "x̄ ≠ μ" : (rT.direction === ">" ? "x̄ > μ" : "x̄ < μ");
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("tmeanHypDesc", { mu: fmt(st.mu, 3) }) + '</p></div></div>' +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">x̄ = μ</div><div class="meaning">' + t("tmeanH0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + h1T + '</div><div class="meaning">' + t("tmeanH1meaning") + '</div></div>' +
        "</div>" +
        '<div class="grid-2" style="margin-top:18px;"><div><label class="field-label">' + t("lblTipoEnsayo") + '</label>' + tailsSelector("tmean") + '</div>' +
        '<div><label class="field-label">' + t("lblNivelConfianza") + '</label>' + confidenceSelector("tmean", { allowCustom: true }) + "</div></div>";
    }
    if (tabKey === "tmeans2") {
      var r2 = computeTmeans2(st);
      var h1T2 = st.tails === 2 ? "x̄₁ ≠ x̄₂" : (r2.direction === ">" ? "x̄₁ > x̄₂" : "x̄₁ < x̄₂");
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("tmeans2HypDesc") + '</p></div></div>' +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">x̄₁ = x̄₂</div><div class="meaning">' + t("tmeans2H0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + h1T2 + '</div><div class="meaning">' + t("tmeans2H1meaning") + '</div></div>' +
        "</div>" +
        '<div class="grid-2" style="margin-top:18px;"><div><label class="field-label">' + t("lblTipoEnsayo") + '</label>' + tailsSelector("tmeans2") + '</div>' +
        '<div><label class="field-label">' + t("lblNivelConfianza") + '</label>' + confidenceSelector("tmeans2", { allowCustom: true }) + "</div></div>" +
        '<div class="notice"><b>' + t("lblNota") + '</b> ' + t("tmeans2NoteF") + '</div>';
    }
    if (tabKey === "paired") {
      var rP = computePaired(st);
      var h1P = st.tails === 2 ? "x̄<sub>d</sub> ≠ 0" : (rP.direction === ">" ? "x̄<sub>d</sub> > 0" : "x̄<sub>d</sub> < 0");
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("pairedHypDesc") + '</p></div></div>' +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">x̄<sub>d</sub> = 0</div><div class="meaning">' + t("pairedH0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + h1P + '</div><div class="meaning">' + t("pairedH1meaning") + '</div></div>' +
        "</div>" +
        '<div class="grid-2" style="margin-top:18px;"><div><label class="field-label">' + t("lblTipoEnsayo") + '</label>' + tailsSelector("paired") + '</div>' +
        '<div><label class="field-label">' + t("lblNivelConfianza") + '</label>' + confidenceSelector("paired", { allowCustom: true }) + "</div></div>";
    }
    if (tabKey === "anova") {
      return '<div class="panel-head"><div><h2>' + stepTitle(2) + '</h2><p class="desc">' + t("anovaHypDesc", { n: st.groups.length }) + '</p></div></div>' +
        '<div class="hyp-block">' +
        '<div class="hyp-card"><span class="tag">H₀</span><div class="expr">x̄₁ = x̄₂ = ... = x̄ⱼ</div><div class="meaning">' + t("anovaH0meaning") + '</div></div>' +
        '<div class="hyp-card"><span class="tag">H₁</span><div class="expr">' + t("anovaH1expr") + '</div><div class="meaning">' + t("anovaH1meaning") + '</div></div>' +
        "</div>" +
        '<label class="field-label" style="margin-top:18px;">' + t("lblNivelConfianza") + '</label>' +
        confidenceSelector("anova", { allowCustom: true }) +
        '<div class="notice"><b>' + t("lblNota") + '</b> ' + t("anovaNoteHartley") + '</div>';
    }
    return "";
  }

  function calcStepContent(tabKey) {
    var st = S[tabKey];
    if (tabKey === "dixon") {
      var rD = computeDixon(st);
      var method = st.method;
      var body;
      if (method === "dixon") {
        body = '<div class="formula"><span class="tag">' + t("dixonCalcTagVals") + '</span>' +
          '<div class="line">x* = ' + fmt(rD.suspectVal, 3) + " &nbsp;·&nbsp; x<sub>p</sub> (más próximo) = " + fmt(rD.xp, 3) + " &nbsp;·&nbsp; x<sub>l</sub> (más lejano) = " + fmt(rD.xl, 3) + "</div></div>" +
          '<div class="formula"><span class="tag">' + t("dixonCalcTagQ") + '</span>' +
          '<div class="line">Q = ' + frac("|x* − x<sub>p</sub>|", "|x* − x<sub>l</sub>|") + " = " + frac("|" + fmt(rD.suspectVal, 3) + " − " + fmt(rD.xp, 3) + "|", "|" + fmt(rD.suspectVal, 3) + " − " + fmt(rD.xl, 3) + "|") + " = <b>" + fmt(rD.Qcal, 3) + "</b></div></div>" +
          '<div class="statrow"><div class="statitem"><div class="k">Q<sub>tab</sub> (n=' + rD.n + ", P=" + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(rD.Qtab, 3) + "</div></div></div>" +
          (rD.notExtreme ? '<div class="notice"><b>' + t("lblAviso") + '</b> ' + t("dixonNotExtreme") + '</div>' : "");
      } else {
        body = '<div class="formula"><span class="tag">' + t("dixonCalcTagMeanSd") + '</span>' +
          '<div class="line">x̄ = ' + fmt(rD.mean, 4) + " &nbsp;·&nbsp; s = " + fmt(rD.sd, 4) + "</div></div>" +
          '<div class="formula"><span class="tag">' + t("dixonCalcTagG") + '</span>' +
          '<div class="line">G = ' + frac("|x* − x̄|", "s") + " = " + frac("|" + fmt(rD.suspectVal, 3) + " − " + fmt(rD.mean, 3) + "|", fmt(rD.sd, 3)) + " = <b>" + fmt(rD.Gcal, 3) + "</b></div></div>" +
          '<div class="statrow"><div class="statitem"><div class="k">G<sub>tab</sub> (n=' + rD.n + ", P=" + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(rD.Gtab, 3) + "</div></div></div>";
      }
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' + body;
    }
    if (tabKey === "fvar") {
      var rF = computeFvar(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' +
        '<div class="formula"><span class="tag">' + t("fvarCalcTagVar") + '</span><div class="line">s₁² = ' + fmt(rF.v1, 4) + " (n₁=" + rF.n1 + ") &nbsp;·&nbsp; s₂² = " + fmt(rF.v2, 4) + " (n₂=" + rF.n2 + ")</div></div>" +
        '<div class="formula"><span class="tag">' + t("fvarCalcTagF") + '</span>' +
        '<div class="line">F = ' + frac("s²<sub>mayor</sub>", "s²<sub>menor</sub>") + " = " + frac(fmt(rF.big.v, 4), fmt(rF.small.v, 4)) + " = <b>" + fmt(rF.Fcal, 3) + "</b></div></div>" +
        '<div class="statrow"><div class="statitem"><div class="k">' + t("lblGlNum") + '</div><div class="v">' + rF.dfBig + '</div></div>' +
        '<div class="statitem"><div class="k">' + t("lblGlDen") + '</div><div class="v">' + rF.dfSmall + '</div></div>' +
        '<div class="statitem"><div class="k">F<sub>tab</sub> (' + (st.tails === 2 ? t("btn2colas") : t("btn1cola")) + ", " + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(rF.Ftab, 3) + "</div></div></div>";
    }
    if (tabKey === "tmean") {
      var rT = computeTmean(st);
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' +
        '<div class="formula"><span class="tag">' + t("tmeanCalcTagMeanSd") + '</span><div class="line">x̄ = ' + fmt(rT.m, 4) + " &nbsp;·&nbsp; s = " + fmt(rT.sd, 4) + " &nbsp;·&nbsp; n = " + rT.n + "</div></div>" +
        '<div class="formula"><span class="tag">' + t("tmeanCalcTagT") + '</span>' +
        '<div class="line">t = ' + frac("|x̄ − μ|·√n", "s") + " = " + frac("|" + fmt(rT.m, 3) + " − " + fmt(rT.mu, 3) + "|·√" + rT.n, fmt(rT.sd, 3)) + " = <b>" + fmt(rT.tcal, 3) + "</b></div></div>" +
        '<div class="statrow"><div class="statitem"><div class="k">gl = n−1</div><div class="v">' + rT.df + '</div></div>' +
        '<div class="statitem"><div class="k">t<sub>tab</sub> (' + (st.tails === 2 ? t("btn2colas") : t("btn1cola")) + ", " + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(rT.ttab, 3) + "</div></div></div>";
    }
    if (tabKey === "tmeans2") {
      var r2 = computeTmeans2(st);
      var mid = r2.homogeneous
        ? '<div class="formula"><span class="tag">' + t("tmeans2CalcTagVarComb") + '</span><div class="line">s²<sub>p</sub> = ' + frac("(n₁−1)s₁² + (n₂−1)s₂²", "(n₁−1)+(n₂−1)") + " = <b>" + fmt(r2.sp2, 4) + "</b></div></div>" +
        '<div class="formula"><span class="tag">' + t("tmeans2CalcTagT") + '</span><div class="line">t = ' + frac("|x̄₁ − x̄₂|", sqrtHtml("s²<sub>p</sub>(1/n₁ + 1/n₂)")) + " = <b>" + fmt(r2.tcal, 3) + "</b></div></div>"
        : '<div class="formula"><span class="tag">' + t("tmeans2CalcTagT_welch") + '</span><div class="line">t = ' + frac("|x̄₁ − x̄₂|", sqrtHtml("s₁²/n₁ + s₂²/n₂")) + " = <b>" + fmt(r2.tcal, 3) + "</b></div></div>" +
        '<div class="formula"><span class="tag">' + t("tmeans2CalcTagWelchDf") + '</span><div class="line">gl = ' + frac("(s₁²/n₁ + s₂²/n₂)²", "(s₁²/n₁)²/(n₁−1) + (s₂²/n₂)²/(n₂−1)") + " ≈ <b>" + r2.df + "</b></div></div>";
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' +
        '<div class="formula"><span class="tag">' + t("tmeans2CalcTagStats") + '</span>' +
        '<div class="line">x̄<sub>1</sub> = ' + fmt(r2.m1, 4) + " · s<sub>1</sub> = " + fmt(r2.sd1, 4) + " · n<sub>1</sub> = " + r2.n1 + "</div>" +
        '<div class="line">x̄<sub>2</sub> = ' + fmt(r2.m2, 4) + " · s<sub>2</sub> = " + fmt(r2.sd2, 4) + " · n<sub>2</sub> = " + r2.n2 + "</div></div>" +
        '<h3 style="font-size:14px;margin:18px 0 8px;">' + t("tmeans2CalcTagFprevio") + '</h3>' +
        '<div class="formula"><span class="tag">' + t("fvarCalcTagVar") + '</span><div class="line">s<sub>1</sub>² = ' + fmt(r2.v1, 4) + " (n<sub>1</sub>=" + r2.n1 + ") &nbsp;·&nbsp; s<sub>2</sub>² = " + fmt(r2.v2, 4) + " (n<sub>2</sub>=" + r2.n2 + ")</div></div>" +
        '<div class="formula"><span class="tag">' + t("fvarCalcTagF") + '</span>' +
        '<div class="line">F = ' + frac("s²<sub>mayor</sub>", "s²<sub>menor</sub>") + " = " + frac(fmt(Math.max(r2.v1, r2.v2), 4), fmt(Math.min(r2.v1, r2.v2), 4)) + " = <b>" + fmt(r2.Fcal, 3) + "</b></div></div>" +
        '<div class="statrow"><div class="statitem"><div class="k">' + t("lblGlNum") + '</div><div class="v">' + r2.dfBig + '</div></div>' +
        '<div class="statitem"><div class="k">' + t("lblGlDen") + '</div><div class="v">' + r2.dfSmall + '</div></div>' +
        '<div class="statitem"><div class="k">F<sub>tab</sub> (' + t("btn2colas") + ", " + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(r2.Ftab, 3) + "</div></div></div>" +
        '<div class="notice"><b>' + (r2.homogeneous ? t("tmeans2HomogYes") : t("tmeans2HomogNo")) + '</b><span> (F<sub>cal</sub> ' + (r2.homogeneous ? "≤" : ">") + " F<sub>tab</sub>) " + t("tmeans2UseFormula", { formula: "<b>" + (r2.homogeneous ? t("tmeans2FormulaPooled") : t("tmeans2FormulaWelch")) + "</b>" }) + '</span></div>' +
        mid +
        '<div class="statrow"><div class="statitem"><div class="k">gl</div><div class="v">' + r2.df + '</div></div>' +
        '<div class="statitem"><div class="k">t<sub>tab</sub> (' + (st.tails === 2 ? t("btn2colas") : t("btn1cola")) + ", " + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(r2.ttab, 3) + "</div></div></div>";
    }
    if (tabKey === "paired") {
      var rP = computePaired(st);
      var diffRows = rP.d.map(function (v, i) {
        return '<tr><td class="rowlabel">' + (i + 1) + '</td><td style="padding:7px 10px;text-align:right;">' + fmt(v, 4) + "</td></tr>";
      }).join("");
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' +
        '<div class="tablewrap" style="margin-bottom:16px;"><table class="datatable"><thead><tr><th>#</th><th>' + t("thDiff") + '</th></tr></thead><tbody>' + diffRows + "</tbody></table></div>" +
        '<div class="formula"><span class="tag">' + t("pairedCalcTagMeanSd") + '</span><div class="line">x̄<sub>d</sub> = ' + fmt(rP.md, 4) + " &nbsp;·&nbsp; s<sub>d</sub> = " + fmt(rP.sdd, 4) + "</div></div>" +
        '<div class="formula"><span class="tag">' + t("pairedCalcTagT") + '</span><div class="line">t = ' + frac("|x̄<sub>d</sub>|·√n", "s<sub>d</sub>") + " = " + frac("|" + fmt(rP.md, 3) + "|·√" + rP.n, fmt(rP.sdd, 3)) + " = <b>" + fmt(rP.tcal, 3) + "</b></div></div>" +
        '<div class="statrow"><div class="statitem"><div class="k">gl = n−1</div><div class="v">' + rP.df + '</div></div>' +
        '<div class="statitem"><div class="k">t<sub>tab</sub> (' + (st.tails === 2 ? t("btn2colas") : t("btn1cola")) + ", " + Math.round(st.confidence * 100) + '%)</div><div class="v">' + fmt(rP.ttab, 3) + "</div></div></div>";
    }
    if (tabKey === "anova") {
      var rA = computeAnova(st);
      var tdRight = 'style="text-align:right;padding-right:10px;"';
      return '<div class="panel-head"><div><h2>' + stepTitle(3) + '</h2></div></div>' +
        '<div class="formula"><span class="tag">' + t("anovaHartleyTag") + '</span>' +
        '<div class="line">F<sub>max</sub> = ' + frac("s²<sub>máx</sub>", "s²<sub>mín</sub>") + " = " + frac(fmt(rA.maxV, 4), fmt(rA.minV, 4)) + " = <b>" + fmt(rA.FmaxCal, 3) + "</b> &nbsp;·&nbsp; F<sub>max,tab</sub> ≈ " + fmt(rA.FmaxTab, 3) + "</div></div>" +
        '<div class="notice"><b>' + (rA.homogeneous ? t("anovaHomogYes") : t("anovaHomogNo")) + '</b><span> (F<sub>max,cal</sub> ' + (rA.homogeneous ? "≤" : ">") + " F<sub>max,tab</sub>). " + (rA.homogeneous ? t("anovaProcede") : t("anovaCaution")) + ' <span style="opacity:.75;">' + t("anovaHartleyApprox") + '</span></span></div>' +
        '<div class="tablewrap" style="margin:14px 0;"><table class="datatable"><thead><tr><th>' + t("anovaThOrigen") + '</th><th>' + t("anovaThSC") + '</th><th>' + t("anovaThGl") + '</th><th>' + t("anovaThCM") + '</th><th>F</th><th>' + t("anovaThFcrit") + '</th></tr></thead><tbody>' +
        '<tr><td class="rowlabel">' + t("anovaRowEntre") + '</td><td class="tabular" ' + tdRight + '>' + fmt(rA.SSB, 4) + '</td><td class="tabular" ' + tdRight + '>' + rA.dfB + '</td><td class="tabular" ' + tdRight + '>' + fmt(rA.MSB, 4) + '</td><td class="tabular" ' + tdRight + '><b>' + fmt(rA.Fcal, 3) + '</b></td><td class="tabular" ' + tdRight + '>' + fmt(rA.Ftab, 3) + "</td></tr>" +
        '<tr><td class="rowlabel">' + t("anovaRowDentro") + '</td><td class="tabular" ' + tdRight + '>' + fmt(rA.SSW, 4) + '</td><td class="tabular" ' + tdRight + '>' + rA.dfW + "</td><td class=\"tabular\" " + tdRight + ">" + fmt(rA.MSW, 4) + "</td><td></td><td></td></tr>" +
        '<tr><td class="rowlabel">' + t("anovaRowTotal") + '</td><td class="tabular" ' + tdRight + '>' + fmt(rA.SST, 4) + '</td><td class="tabular" ' + tdRight + '>' + rA.dfT + "</td><td></td><td></td><td></td></tr>" +
        "</tbody></table></div>";
    }
    return "";
  }

  function decisionStepContent(tabKey) {
    var st = S[tabKey];
    if (tabKey === "dixon") {
      var rD = computeDixon(st);
      var method = st.method;
      var statVal = method === "dixon" ? rD.Qcal : rD.Gcal;
      var critVal = method === "dixon" ? rD.Qtab : rD.Gtab;
      var reject = statVal > critVal;
      var statBase = method === "dixon" ? "Q" : "G", statSub = method === "dixon" ? "cal" : "exp";
      var critBase = method === "dixon" ? "Q" : "G";
      var statLabelSvg = subT(statBase, statSub), critLabelSvg = subT(critBase, "tab");
      var statLabelHtml = statBase + "<sub>" + statSub + "</sub>", critLabelHtml = critBase + "<sub>tab</sub>";
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + buildTrackSVG({ statValue: statVal, criticalValue: critVal, statLabel: statLabelSvg + " = " + fmt(statVal, 3), criticalLabel: critLabelSvg + " = " + fmt(critVal, 3) }) + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblDensidadCalc") + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.5;"></span>' + t("lblZonaRechazo") + '</span></div>' +
        verdictBlock(reject, statLabelHtml, statVal, critLabelHtml, critVal, t("dixonVerdictAccept"), t("dixonVerdictReject"));
    }
    if (tabKey === "fvar") {
      var rF = computeFvar(st);
      var xMaxF = Math.max(rF.Ftab * 1.5, rF.Fcal * 1.25, 4);
      var svgF = buildCurveSVG({
        pdf: function (x) { return FPDF(x, rF.dfBig, rF.dfSmall); },
        xMin: 0, xMax: xMaxF,
        shadeRanges: [[rF.Ftab, xMaxF]],
        markers: [{ x: rF.Fcal, label: subT("F", "cal") + "=" + fmt(rF.Fcal, 3), kind: "stat" }, { x: rF.Ftab, label: subT("F", "tab") + "=" + fmt(rF.Ftab, 3), kind: "crit", anchor: "start" }],
        ticks: [{ x: 0, label: "0" }, { x: 1, label: "1" }],
        curveLabel: t("curveLabelF")
      });
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + svgF + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("lblDensidadF", { a: rF.dfBig, b: rF.dfSmall }) + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("lblZonaRechazo") + '</span><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblFCalculado") + '</span></div>' +
        verdictBlock(rF.reject, "F<sub>cal</sub>", rF.Fcal, "F<sub>tab</sub>", rF.Ftab, t("fvarVerdictAccept"), t("fvarVerdictReject"));
    }
    if (tabKey === "tmean") {
      var rT = computeTmean(st);
      var xMaxT = Math.max(Math.abs(rT.tcal), rT.ttab) * 1.4 + 1;
      var shadeT, markersT;
      if (st.tails === 2) {
        shadeT = [[rT.ttab, xMaxT], [-xMaxT, -rT.ttab]];
        markersT = [{ x: rT.direction === ">" ? rT.tcal : -rT.tcal, label: subT("t", "cal") + "=" + fmt(rT.tcal, 3), kind: "stat" }, { x: rT.ttab, label: subT("t", "tab"), kind: "crit", anchor: "start" }, { x: -rT.ttab, label: "−" + subT("t", "tab"), kind: "crit", anchor: "end" }];
      } else {
        shadeT = rT.direction === ">" ? [[rT.ttab, xMaxT]] : [[-xMaxT, -rT.ttab]];
        markersT = [{ x: rT.direction === ">" ? rT.tcal : -rT.tcal, label: subT("t", "cal") + "=" + fmt(rT.tcal, 3), kind: "stat" }, { x: rT.direction === ">" ? rT.ttab : -rT.ttab, label: subT("t", "tab"), kind: "crit" }];
      }
      var svgT = buildCurveSVG({ pdf: function (x) { return tPDF(x, rT.df); }, xMin: -xMaxT, xMax: xMaxT, shadeRanges: shadeT, markers: markersT, ticks: [{ x: 0, label: "0" }], curveLabel: t("curveLabelT") });
      var seT = rT.sd / Math.sqrt(rT.n);
      var svgMeanT = meanDistroSVG(rT.m, seT, rT.df, rT.ttab, st.tails, rT.direction, rT.mu, "μ", "x̄", rT.reject);
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + svgT + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("lblDensidadT", { df: rT.df }) + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("lblZonaRechazo") + '</span><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblTCalculado") + '</span></div>' +
        '<h3 style="font-size:14px;margin:18px 0 8px;">' + t("tmeanMeanDistTitle") + '</h3>' +
        '<div class="chartwrap">' + svgMeanT + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("tmeanLegendDist") + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("tmeanLegendZoneMu") + '</span><span class="lg"><span class="sw" style="background:' + (rT.reject ? "var(--critical)" : "var(--good)") + ';"></span>μ (' + (rT.reject ? t("wordFuera") : t("wordDentro")) + ")</span></div>" +
        verdictBlock(rT.reject, "t<sub>cal</sub>", rT.tcal, "t<sub>tab</sub>", rT.ttab, t("tmeanVerdictAccept"), t("tmeanVerdictReject"));
    }
    if (tabKey === "tmeans2") {
      var r2 = computeTmeans2(st);
      var xMax2 = Math.max(Math.abs(r2.tcal), r2.ttab) * 1.4 + 1;
      var shade2, markers2;
      if (st.tails === 2) {
        shade2 = [[r2.ttab, xMax2], [-xMax2, -r2.ttab]];
        markers2 = [{ x: r2.direction === ">" ? r2.tcal : -r2.tcal, label: subT("t", "cal") + "=" + fmt(r2.tcal, 3), kind: "stat" }, { x: r2.ttab, label: subT("t", "tab"), kind: "crit", anchor: "start" }, { x: -r2.ttab, label: "−" + subT("t", "tab"), kind: "crit", anchor: "end" }];
      } else {
        shade2 = r2.direction === ">" ? [[r2.ttab, xMax2]] : [[-xMax2, -r2.ttab]];
        markers2 = [{ x: r2.direction === ">" ? r2.tcal : -r2.tcal, label: subT("t", "cal") + "=" + fmt(r2.tcal, 3), kind: "stat" }, { x: r2.direction === ">" ? r2.ttab : -r2.ttab, label: subT("t", "tab"), kind: "crit" }];
      }
      var svg2 = buildCurveSVG({ pdf: function (x) { return tPDF(x, r2.df); }, xMin: -xMax2, xMax: xMax2, shadeRanges: shade2, markers: markers2, ticks: [{ x: 0, label: "0" }], curveLabel: t("curveLabelT") });
      var seDiff = r2.formula === "pooled" ? Math.sqrt(r2.sp2 * (1 / r2.n1 + 1 / r2.n2)) : Math.sqrt(r2.v1 / r2.n1 + r2.v2 / r2.n2);
      var svgMean2 = meanDistroSVG(r2.m1 - r2.m2, seDiff, r2.df, r2.ttab, st.tails, r2.direction, 0, "0 (H₀)", "x̄₁−x̄₂", r2.reject);
      var se1Pair = r2.sd1 / Math.sqrt(r2.n1) || 1e-6, se2Pair = r2.sd2 / Math.sqrt(r2.n2) || 1e-6;
      var svgPair2 = buildCurveSVG({
        curves: [
          { pdf: function (x) { return tPDF((x - r2.m1) / se1Pair, r2.n1 - 1) / se1Pair; }, color: "var(--accent)", fillOpacity: 0.16 },
          { pdf: function (x) { return tPDF((x - r2.m2) / se2Pair, r2.n2 - 1) / se2Pair; }, color: "var(--series-b)", fillOpacity: 0.16 }
        ],
        xMin: Math.min(r2.m1, r2.m2) - 4 * Math.max(se1Pair, se2Pair),
        xMax: Math.max(r2.m1, r2.m2) + 4 * Math.max(se1Pair, se2Pair),
        markers: [
          { x: r2.m1, label: "x̄₁=" + fmt(r2.m1, 3) + "  s₁=" + fmt(r2.sd1, 3) + "  n₁=" + r2.n1, kind: "center", color: "var(--accent)" },
          { x: r2.m2, label: "x̄₂=" + fmt(r2.m2, 3) + "  s₂=" + fmt(r2.sd2, 3) + "  n₂=" + r2.n2, kind: "center", color: "var(--series-b)" }
        ],
        curveLabel: t("curveLabelMean") + " x̄₁, x̄₂"
      });
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + svg2 + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("lblDensidadT", { df: r2.df }) + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("lblZonaRechazo") + '</span><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblTCalculado") + '</span></div>' +
        '<h3 style="font-size:14px;margin:18px 0 8px;">' + t("tmeans2LegendDiffTitle") + '</h3>' +
        '<div class="chartwrap">' + svgMean2 + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("tmeans2LegendDist") + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("tmeans2LegendZone0") + '</span><span class="lg"><span class="sw" style="background:' + (r2.reject ? "var(--critical)" : "var(--good)") + ';"></span>0 (' + (r2.reject ? t("wordFuera") : t("wordDentro")) + ")</span></div>" +
        '<h3 style="font-size:14px;margin:18px 0 8px;">' + t("tmeans2SeparateTitle") + '</h3>' +
        '<div class="chartwrap">' + svgPair2 + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("tmeans2LegendSerie1") + '</span><span class="lg"><span class="sw" style="background:var(--series-b);"></span>' + t("tmeans2LegendSerie2") + '</span></div>' +
        '<div class="notice"><b>' + t("lblNota") + '</b> ' + t("tmeans2WidthNote") + '</div>' +
        verdictBlock(r2.reject, "t<sub>cal</sub>", r2.tcal, "t<sub>tab</sub>", r2.ttab, t("tmeans2VerdictAccept"), t("tmeans2VerdictReject"));
    }
    if (tabKey === "paired") {
      var rP = computePaired(st);
      var xMaxP = Math.max(Math.abs(rP.tcal), rP.ttab) * 1.4 + 1;
      var shadeP, markersP;
      if (st.tails === 2) {
        shadeP = [[rP.ttab, xMaxP], [-xMaxP, -rP.ttab]];
        markersP = [{ x: rP.direction === ">" ? rP.tcal : -rP.tcal, label: subT("t", "cal") + "=" + fmt(rP.tcal, 3), kind: "stat" }, { x: rP.ttab, label: subT("t", "tab"), kind: "crit", anchor: "start" }, { x: -rP.ttab, label: "−" + subT("t", "tab"), kind: "crit", anchor: "end" }];
      } else {
        shadeP = rP.direction === ">" ? [[rP.ttab, xMaxP]] : [[-xMaxP, -rP.ttab]];
        markersP = [{ x: rP.direction === ">" ? rP.tcal : -rP.tcal, label: subT("t", "cal") + "=" + fmt(rP.tcal, 3), kind: "stat" }, { x: rP.direction === ">" ? rP.ttab : -rP.ttab, label: subT("t", "tab"), kind: "crit" }];
      }
      var svgP = buildCurveSVG({ pdf: function (x) { return tPDF(x, rP.df); }, xMin: -xMaxP, xMax: xMaxP, shadeRanges: shadeP, markers: markersP, ticks: [{ x: 0, label: "0" }], curveLabel: t("curveLabelT") });
      var seP = rP.sdd / Math.sqrt(rP.n);
      var svgMeanP = meanDistroSVG(rP.md, seP, rP.df, rP.ttab, st.tails, rP.direction, 0, "0 (H₀)", subT("x̄", "d"), rP.reject);
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + svgP + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("lblDensidadT", { df: rP.df }) + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("lblZonaRechazo") + '</span><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblTCalculado") + '</span></div>' +
        '<h3 style="font-size:14px;margin:18px 0 8px;">' + t("pairedMeanDistTitle") + '</h3>' +
        '<div class="chartwrap">' + svgMeanP + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("pairedLegendDist") + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("tmeans2LegendZone0") + '</span><span class="lg"><span class="sw" style="background:' + (rP.reject ? "var(--critical)" : "var(--good)") + ';"></span>0 (' + (rP.reject ? t("wordFuera") : t("wordDentro")) + ")</span></div>" +
        verdictBlock(rP.reject, "t<sub>cal</sub>", rP.tcal, "t<sub>tab</sub>", rP.ttab, t("pairedVerdictAccept"), t("pairedVerdictReject"));
    }
    if (tabKey === "anova") {
      var rA = computeAnova(st);
      var xMaxA = Math.max(rA.Ftab * 1.6, rA.Fcal * 1.2, 5);
      var svgA = buildCurveSVG({
        pdf: function (x) { return FPDF(x, rA.dfB, rA.dfW); },
        xMin: 0, xMax: xMaxA,
        shadeRanges: [[rA.Ftab, xMaxA]],
        markers: [{ x: rA.Fcal, label: subT("F", "cal") + "=" + fmt(rA.Fcal, 3), kind: "stat" }, { x: rA.Ftab, label: subT("F", "tab") + "=" + fmt(rA.Ftab, 3), kind: "crit", anchor: "start" }],
        ticks: [{ x: 0, label: "0" }, { x: 1, label: "1" }],
        curveLabel: t("curveLabelF")
      });
      return '<div class="panel-head"><div><h2>' + stepTitle(4) + '</h2></div></div>' +
        '<div class="chartwrap">' + svgA + "</div>" +
        '<div class="chart-legend"><span class="lg"><span class="sw" style="background:var(--accent);"></span>' + t("lblDensidadF", { a: rA.dfB, b: rA.dfW }) + '</span><span class="lg"><span class="sw" style="background:var(--critical);opacity:.4;"></span>' + t("lblZonaRechazo") + '</span><span class="lg"><span class="sw" style="background:var(--accent-2);"></span>' + t("lblFCalculado") + '</span></div>' +
        verdictBlock(rA.reject, "F<sub>cal</sub>", rA.Fcal, "F<sub>tab</sub>", rA.Ftab, t("anovaVerdictAccept"), t("anovaVerdictReject"));
    }
    return "";
  }

  /* ============================================================
     11. NAVEGACIÓN / RENDERIZADO PRINCIPAL
     ============================================================ */

  function stepTitle(n) { return t("wordPaso") + " " + n + " · " + stepNames()[n - 1]; }

  function buildStepper(tabKey, step) {
    return '<div class="stepper" role="tablist" aria-label="' + t("ariaPasos") + '">' +
      stepNames().map(function (name, i) {
        var n = i + 1;
        var cls = n === step ? "is-current" : (n < step ? "is-done" : "");
        return '<button type="button" class="step ' + cls + ' is-clickable" data-action="gotostep" data-tab="' + tabKey + '" data-value="' + n + '" role="tab" aria-selected="' + (n === step) + '">' +
          '<span class="dot">' + (n < step ? "✓" : n) + '</span><span class="label">' + name + "</span></button>";
      }).join("") +
      "</div>";
  }

  function buildStepNav(tabKey, step) {
    return '<div class="stepnav">' +
      '<button type="button" class="btn" data-action="prevstep" data-tab="' + tabKey + '" ' + (step === 1 ? "disabled" : "") + '>' + t("btnBack") + '</button>' +
      '<button type="button" class="btn primary" data-action="nextstep" data-tab="' + tabKey + '" ' + (step === 4 ? "disabled" : "") + '>' + (step === 4 ? t("btnFinish") : t("btnNext")) + "</button>" +
      "</div>";
  }

  function renderActiveTab() {
    var tabKey = S.activeTab;
    var step = S[tabKey].step;
    var body = "";
    if (step === 1) body = dataStepContent(tabKey);
    else if (step === 2) body = hypothesisContent(tabKey);
    else if (step === 3) body = calcStepContent(tabKey);
    else body = decisionStepContent(tabKey);
    var el = document.getElementById("tabContent");
    el.innerHTML = buildStepper(tabKey, step) + '<div class="panel">' + body + buildStepNav(tabKey, step) + "</div>";
    Array.prototype.forEach.call(document.querySelectorAll(".tabbtn"), function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-value") === tabKey));
    });
  }

  function renderApp() {
    applyStaticI18n();
    document.getElementById("tabbar").innerHTML = TESTS.map(function (tst) {
      return '<button type="button" class="tabbtn" role="tab" data-action="switchtab" data-value="' + tst.key + '" aria-selected="' + (S.activeTab === tst.key) + '">' +
        '<span class="num">' + tst.num + "</span>" + t(tst.tkey) + "</button>";
    }).join("");
    renderActiveTab();
  }

  /* ============================================================
     12. GESTIÓN DE ESTADO (añadir/eliminar filas, celdas...)
     ============================================================ */

  function setCellValue(tabKey, group, row, val) {
    var st = S[tabKey];
    if (tabKey === "dixon") { st.data[row] = val; }
    else if (tabKey === "fvar") { (group === "s1" ? st.s1 : st.s2)[row] = val; }
    else if (tabKey === "tmean") { st.data[row] = val; }
    else if (tabKey === "tmeans2") { (group === "s1" ? st.s1 : st.s2)[row] = val; }
    else if (tabKey === "paired") { (group === "a" ? st.a : st.b)[row] = val; }
    else if (tabKey === "anova") { var gi = parseInt(group.replace("g", ""), 10); st.groups[gi].data[row] = val; }
  }

  function addRow(tabKey, group) {
    var st = S[tabKey];
    var push = function (arr) { arr.push(arr.length ? arr[arr.length - 1] : 0); };
    if (tabKey === "dixon") push(st.data);
    else if (tabKey === "fvar") push(group === "s1" ? st.s1 : st.s2);
    else if (tabKey === "tmean") push(st.data);
    else if (tabKey === "tmeans2") push(group === "s1" ? st.s1 : st.s2);
    else if (tabKey === "paired") { st.a.push(st.a.length ? st.a[st.a.length - 1] : 0); st.b.push(st.b.length ? st.b[st.b.length - 1] : 0); }
    else if (tabKey === "anova") { var gi = parseInt(group.replace("g", ""), 10); push(st.groups[gi].data); }
  }

  function delRow(tabKey, group, row) {
    var st = S[tabKey];
    var splice = function (arr, min) { if (arr.length > min) arr.splice(row, 1); };
    if (tabKey === "dixon") splice(st.data, 3);
    else if (tabKey === "fvar") splice(group === "s1" ? st.s1 : st.s2, 2);
    else if (tabKey === "tmean") splice(st.data, 2);
    else if (tabKey === "tmeans2") splice(group === "s1" ? st.s1 : st.s2, 2);
    else if (tabKey === "paired") { if (st.a.length > 2) { st.a.splice(row, 1); st.b.splice(row, 1); } }
    else if (tabKey === "anova") { var gi = parseInt(group.replace("g", ""), 10); splice(st.groups[gi].data, 2); }
  }

  function clearData(tabKey) {
    var st = S[tabKey];
    if (tabKey === "dixon") { st.data = [0, 0, 0]; st.suspectIdx = null; }
    else if (tabKey === "fvar") { st.s1 = [0, 0]; st.s2 = [0, 0]; }
    else if (tabKey === "tmean") { st.data = [0, 0]; }
    else if (tabKey === "tmeans2") { st.s1 = [0, 0]; st.s2 = [0, 0]; }
    else if (tabKey === "paired") { st.a = [0, 0]; st.b = [0, 0]; }
    else if (tabKey === "anova") { st.groups.forEach(function (g) { g.data = [0]; }); }
  }

  function genExampleFor(tabKey, mode) {
    if (tabKey === "dixon") { S.dixon.data = genDixonExample(mode); S.dixon.suspectIdx = null; }
    else if (tabKey === "fvar") { var r1 = genFExample(mode); S.fvar.s1 = r1.s1; S.fvar.s2 = r1.s2; }
    else if (tabKey === "tmean") { var r2 = genTMeanExample(mode); S.tmean.data = r2.data; }
    else if (tabKey === "tmeans2") { var r3 = genTwoMeansExample(mode); S.tmeans2.s1 = r3.s1; S.tmeans2.s2 = r3.s2; }
    else if (tabKey === "paired") { var r4 = genPairedExample(mode); S.paired.a = r4.a; S.paired.b = r4.b; }
    else if (tabKey === "anova") { S.anova.groups = genAnovaExample(mode); }
  }

  /* ============================================================
     13. EVENTOS
     ============================================================ */

  function onClick(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    var tabKey = btn.getAttribute("data-tab");
    if (action === "switchtab") { S.activeTab = btn.getAttribute("data-value"); renderApp(); return; }
    if (action === "gotostep") { S[tabKey].step = parseInt(btn.getAttribute("data-value"), 10); renderActiveTab(); return; }
    if (action === "nextstep") { S[tabKey].step = Math.min(4, S[tabKey].step + 1); renderActiveTab(); return; }
    if (action === "prevstep") { S[tabKey].step = Math.max(1, S[tabKey].step - 1); renderActiveTab(); return; }
    if (action === "addrow") { addRow(tabKey, btn.getAttribute("data-group")); renderActiveTab(); return; }
    if (action === "delrow") { delRow(tabKey, btn.getAttribute("data-group"), parseInt(btn.getAttribute("data-row"), 10)); renderActiveTab(); return; }
    if (action === "genexample") { genExampleFor(tabKey, btn.getAttribute("data-value")); renderActiveTab(); return; }
    if (action === "cleardata") { S[tabKey]._confirmClear = true; renderActiveTab(); return; }
    if (action === "cleardataconfirm") { clearData(tabKey); S[tabKey]._confirmClear = false; renderActiveTab(); return; }
    if (action === "cleardatacancel") { S[tabKey]._confirmClear = false; renderActiveTab(); return; }
    if (action === "setconf") { S[tabKey].confidence = parseFloat(btn.getAttribute("data-value")); S[tabKey]._customOpen = false; renderActiveTab(); return; }
    if (action === "togglecustomconf") { S[tabKey]._customOpen = !S[tabKey]._customOpen; renderActiveTab(); return; }
    if (action === "settails") { S[tabKey].tails = parseInt(btn.getAttribute("data-value"), 10); renderActiveTab(); return; }
    if (action === "setmethod") { S.dixon.method = btn.getAttribute("data-value"); renderActiveTab(); return; }
    if (action === "setsuspect") { S.dixon.suspectIdx = parseInt(btn.getAttribute("data-row"), 10); renderActiveTab(); return; }
    if (action === "addgroup") { S.anova.groups.push({ name: t("lblGrupoN", { n: S.anova.groups.length + 1 }), data: [round(mean(S.anova.groups[0].data), 3)] }); renderActiveTab(); return; }
    if (action === "delgroup") { var gi = parseInt(btn.getAttribute("data-group").replace("g", ""), 10); if (S.anova.groups.length > 2) S.anova.groups.splice(gi, 1); renderActiveTab(); return; }
    if (action === "setlang") { LANG = btn.getAttribute("data-lang"); renderApp(); return; }
  }

  function onChange(e) {
    var tgt = e.target;
    if (tgt.matches("input.cell[data-role='cell']")) {
      var tabKey = tgt.getAttribute("data-tab"), group = tgt.getAttribute("data-group"), row = parseInt(tgt.getAttribute("data-row"), 10);
      var val = parseFloat(String(tgt.value).replace(",", "."));
      if (isNaN(val)) val = 0;
      setCellValue(tabKey, group, row, val);
      renderActiveTab();
    } else if (tgt.matches(".custom-conf input")) {
      var tk = tgt.getAttribute("data-tab");
      var pct = parseFloat(String(tgt.value).replace(",", "."));
      if (isNaN(pct)) pct = 95;
      pct = Math.min(99.9, Math.max(50.1, pct));
      S[tk].confidence = pct / 100;
      renderActiveTab();
    } else if (tgt.matches("input[data-role='mu']")) {
      var tk2 = tgt.getAttribute("data-tab");
      var val2 = parseFloat(String(tgt.value).replace(",", "."));
      if (isNaN(val2)) val2 = 0;
      S[tk2].mu = val2;
      renderActiveTab();
    } else if (tgt.matches("input[data-role='groupname']")) {
      var gi2 = parseInt(tgt.getAttribute("data-group"), 10);
      S.anova.groups[gi2].name = tgt.value || t("lblGrupoN", { n: gi2 + 1 });
      renderActiveTab();
    }
  }

  function onKeydown(e) {
    if (e.key === "Enter") {
      var t = e.target;
      if (t.matches("input.cell") || t.matches(".custom-conf input") || t.matches("input[data-role='mu']") || t.matches("input[data-role='groupname']")) {
        e.preventDefault();
        t.blur();
      }
    }
  }

  /* ============================================================
     14. INICIO
     ============================================================ */

  document.addEventListener("click", onClick);
  document.addEventListener("change", onChange);
  document.addEventListener("keydown", onKeydown);

  S = initState();
  renderApp();

})();
