/* ===================================================================
   Cálculo de pH — Química Analítica I (PIEE4422073)
   Motor: balance de cargas general + fracciones molares (δ) + resolución
   numérica rigurosa, comparado con las simplificaciones habituales.
=================================================================== */
"use strict";
var KW = 1e-14;

/* ---------------------- 1. DATOS: compuestos ---------------------- */
/* z0 = carga de la especie totalmente desprotonada (j=0).
   pKa = [pKa1..pKan] de más ácido a menos ácido.
   states[j] = etiqueta de la especie con j protones (j=0..n).            */
var COMPOUNDS = [
  { id:"hcl",  kind:"strong-acid", formula:"HCl",
    name:{es:"Ácido clorhídrico",va:"Àcid clorhídric",en:"Hydrochloric acid"} },
  { id:"hno3", kind:"strong-acid", formula:"HNO₃",
    name:{es:"Ácido nítrico",va:"Àcid nítric",en:"Nitric acid"} },
  { id:"hclo4",kind:"strong-acid", formula:"HClO₄",
    name:{es:"Ácido perclórico",va:"Àcid perclòric",en:"Perchloric acid"} },
  { id:"naoh", kind:"strong-base", formula:"NaOH",
    name:{es:"Hidróxido de sodio",va:"Hidròxid de sodi",en:"Sodium hydroxide"} },
  { id:"koh",  kind:"strong-base", formula:"KOH",
    name:{es:"Hidróxido de potasio",va:"Hidròxid de potassi",en:"Potassium hydroxide"} },

  { id:"acetico", kind:"weak", n:1, z0:-1, pKa:[4.757], formula:"CH₃COOH",
    name:{es:"Ácido acético",va:"Àcid acètic",en:"Acetic acid"}, states:["CH₃COO⁻","CH₃COOH"] },
  { id:"formico", kind:"weak", n:1, z0:-1, pKa:[3.752], formula:"HCOOH",
    name:{es:"Ácido fórmico",va:"Àcid fòrmic",en:"Formic acid"}, states:["HCOO⁻","HCOOH"] },
  { id:"benzoico", kind:"weak", n:1, z0:-1, pKa:[4.212], formula:"C₆H₅COOH",
    name:{es:"Ácido benzoico",va:"Àcid benzoic",en:"Benzoic acid"}, states:["C₆H₅COO⁻","C₆H₅COOH"] },
  { id:"borico", kind:"weak", n:1, z0:-1, pKa:[9.234], formula:"H₃BO₃",
    name:{es:"Ácido bórico",va:"Àcid bòric",en:"Boric acid"}, states:["H₂BO₃⁻","H₃BO₃"] },
  { id:"cianhidrico", kind:"weak", n:1, z0:-1, pKa:[9.2], formula:"HCN",
    name:{es:"Cianuro de hidrógeno",va:"Cianur d'hidrogen",en:"Hydrogen cyanide"}, states:["CN⁻","HCN"] },
  { id:"fluorhidrico", kind:"weak", n:1, z0:-1, pKa:[3.20], formula:"HF",
    name:{es:"Fluoruro de hidrógeno",va:"Fluorur d'hidrogen",en:"Hydrogen fluoride"}, states:["F⁻","HF"] },
  { id:"sulfamico", kind:"weak", n:1, z0:-1, pKa:[0.998], formula:"H₂NSO₃H",
    name:{es:"Ácido sulfámico",va:"Àcid sulfàmic",en:"Sulfamic acid"}, states:["H₂NSO₃⁻","H₂NSO₃H"] },

  { id:"amonio", kind:"weak", n:1, z0:0, pKa:[9.245], formula:"NH₄⁺ / NH₃",
    name:{es:"Amoniaco / ion amonio",va:"Amoníac / ió amoni",en:"Ammonia / ammonium ion"}, states:["NH₃","NH₄⁺"] },
  { id:"bencilamonio", kind:"weak", n:1, z0:0, pKa:[9.35], formula:"C₆H₅CH₂NH₃⁺",
    name:{es:"Bencilamina / ion bencilamonio",va:"Bencilamina / ió bencilamoni",en:"Benzylamine / benzylammonium ion"}, states:["C₆H₅CH₂NH₂","C₆H₅CH₂NH₃⁺"] },

  { id:"carbonico", kind:"weak", n:2, z0:-2, pKa:[6.352,10.33], formula:"H₂CO₃",
    name:{es:"Ácido carbónico",va:"Àcid carbònic",en:"Carbonic acid"}, states:["CO₃²⁻","HCO₃⁻","H₂CO₃"] },
  { id:"oxalico", kind:"weak", n:2, z0:-2, pKa:[1.271,4.266], formula:"H₂C₂O₄",
    name:{es:"Ácido oxálico",va:"Àcid oxàlic",en:"Oxalic acid"}, states:["C₂O₄²⁻","HC₂O₄⁻","H₂C₂O₄"] },
  { id:"ftalico", kind:"weak", n:2, z0:-2, pKa:[2.95,5.408], formula:"H₂Ftal",
    name:{es:"Ácido o-ftálico",va:"Àcid o-ftàlic",en:"o-Phthalic acid"}, states:["Ftal²⁻","HFtal⁻","H₂Ftal"] },
  { id:"maleico", kind:"weak", n:2, z0:-2, pKa:[1.921,6.225], formula:"H₂Mal",
    name:{es:"Ácido maleico",va:"Àcid maleic",en:"Maleic acid"}, states:["Mal²⁻","HMal⁻","H₂Mal"] },
  { id:"tartarico", kind:"weak", n:2, z0:-2, pKa:[3.036,4.366], formula:"H₂Tart",
    name:{es:"Ácido tartárico",va:"Àcid tartàric",en:"Tartaric acid"}, states:["Tart²⁻","HTart⁻","H₂Tart"] },
  { id:"phidroxibenzoico", kind:"weak", n:2, z0:-2, pKa:[4.582,9.46], formula:"H₂Phb",
    name:{es:"Ácido p-hidroxibenzoico",va:"Àcid p-hidroxibenzoic",en:"p-Hydroxybenzoic acid"}, states:["Phb²⁻","HPhb⁻","H₂Phb"] },
  { id:"sulfuro", kind:"weak", n:2, z0:-2, pKa:[7.05,12.9], formula:"H₂S",
    name:{es:"Sulfuro de hidrógeno",va:"Sulfur d'hidrogen",en:"Hydrogen sulfide"}, states:["S²⁻","HS⁻","H₂S"] },

  { id:"fosforico", kind:"weak", n:3, z0:-3, pKa:[2.148,7.198,12.38], formula:"H₃PO₄",
    name:{es:"Ácido fosfórico",va:"Àcid fosfòric",en:"Phosphoric acid"}, states:["PO₄³⁻","HPO₄²⁻","H₂PO₄⁻","H₃PO₄"] },
  { id:"arsenico", kind:"weak", n:3, z0:-3, pKa:[2.2,6.9,11.5], formula:"H₃AsO₄",
    name:{es:"Ácido arsénico",va:"Àcid arsènic",en:"Arsenic acid"}, states:["AsO₄³⁻","HAsO₄²⁻","H₂AsO₄⁻","H₃AsO₄"] },
  { id:"arsenioso", kind:"weak", n:3, z0:-3, pKa:[9.2,12.1,13.4], formula:"H₃AsO₃",
    name:{es:"Ácido arsenioso",va:"Àcid arseniós",en:"Arsenous acid"}, states:["AsO₃³⁻","HAsO₃²⁻","H₂AsO₃⁻","H₃AsO₃"] },

  { id:"citrico", kind:"weak", n:3, z0:-3, pKa:[3.128,4.761,6.396], formula:"H₃Cit",
    name:{es:"Ácido cítrico",va:"Àcid cítric",en:"Citric acid"}, states:["Cit³⁻","HCit²⁻","H₂Cit⁻","H₃Cit"] }
];
function getCompound(id){ for(var i=0;i<COMPOUNDS.length;i++){ if(COMPOUNDS[i].id===id) return COMPOUNDS[i]; } return null; }

/* ------- catálogo de sales: se eligen por su nombre, no por el del ácido ------- */
var SALTS=[
  { id:"acetato-na",   compound:"acetico",       j:0, ion:"Na⁺", formula:"CH₃COONa",
    name:{es:"Acetato sódico", va:"Acetat sòdic", en:"Sodium acetate"} },
  { id:"formiato-na",  compound:"formico",       j:0, ion:"Na⁺", formula:"HCOONa",
    name:{es:"Formiato sódico", va:"Formiat sòdic", en:"Sodium formate"} },
  { id:"benzoato-na",  compound:"benzoico",      j:0, ion:"Na⁺", formula:"C₆H₅COONa",
    name:{es:"Benzoato sódico", va:"Benzoat sòdic", en:"Sodium benzoate"} },
  { id:"cianuro-na",   compound:"cianhidrico",   j:0, ion:"Na⁺", formula:"NaCN",
    name:{es:"Cianuro sódico", va:"Cianur sòdic", en:"Sodium cyanide"} },
  { id:"fluoruro-na",  compound:"fluorhidrico",  j:0, ion:"Na⁺", formula:"NaF",
    name:{es:"Fluoruro sódico", va:"Fluorur sòdic", en:"Sodium fluoride"} },
  { id:"sulfamato-na", compound:"sulfamico",     j:0, ion:"Na⁺", formula:"H₂NSO₃Na",
    name:{es:"Sulfamato sódico", va:"Sulfamat sòdic", en:"Sodium sulfamate"} },
  { id:"cloruro-amonico", compound:"amonio",     j:1, ion:"Cl⁻", formula:"NH₄Cl",
    name:{es:"Cloruro amónico", va:"Clorur amònic", en:"Ammonium chloride"} },
  { id:"cloruro-bencilamonio", compound:"bencilamonio", j:1, ion:"Cl⁻", formula:"C₆H₅CH₂NH₃Cl",
    name:{es:"Cloruro de bencilamonio", va:"Clorur de bencilamoni", en:"Benzylammonium chloride"} },

  { id:"hidrogenocarbonato-na", compound:"carbonico", j:1, ion:"Na⁺", formula:"NaHCO₃",
    name:{es:"Hidrogenocarbonato sódico", va:"Hidrogencarbonat sòdic", en:"Sodium hydrogencarbonate"} },
  { id:"carbonato-na", compound:"carbonico",     j:0, ion:"Na⁺", formula:"Na₂CO₃",
    name:{es:"Carbonato sódico", va:"Carbonat sòdic", en:"Sodium carbonate"} },
  { id:"hidrogenooxalato-na", compound:"oxalico", j:1, ion:"Na⁺", formula:"NaHC₂O₄",
    name:{es:"Hidrogenooxalato sódico", va:"Hidrogenoxalat sòdic", en:"Sodium hydrogenoxalate"} },
  { id:"oxalato-na",   compound:"oxalico",       j:0, ion:"Na⁺", formula:"Na₂C₂O₄",
    name:{es:"Oxalato sódico", va:"Oxalat sòdic", en:"Sodium oxalate"} },
  { id:"hidrogenoftalato-k", compound:"ftalico", j:1, ion:"K⁺", formula:"KHFtal",
    name:{es:"Hidrogenoftalato potásico", va:"Hidrogenftalat potàssic", en:"Potassium hydrogenphthalate"} },
  { id:"ftalato-na",   compound:"ftalico",       j:0, ion:"Na⁺", formula:"Na₂Ftal",
    name:{es:"Ftalato sódico", va:"Ftalat sòdic", en:"Sodium phthalate"} },
  { id:"hidrogenotartrato-k", compound:"tartarico", j:1, ion:"K⁺", formula:"KHTart",
    name:{es:"Hidrogenotartrato potásico", va:"Hidrogentartrat potàssic", en:"Potassium hydrogentartrate"} },
  { id:"tartrato-na",  compound:"tartarico",     j:0, ion:"Na⁺", formula:"Na₂Tart",
    name:{es:"Tartrato sódico", va:"Tartrat sòdic", en:"Sodium tartrate"} },
  { id:"hidrogenomaleato-na", compound:"maleico", j:1, ion:"Na⁺", formula:"NaHMal",
    name:{es:"Hidrogenomaleato sódico", va:"Hidrogenmaleat sòdic", en:"Sodium hydrogenmaleate"} },
  { id:"maleato-na",   compound:"maleico",       j:0, ion:"Na⁺", formula:"Na₂Mal",
    name:{es:"Maleato sódico", va:"Maleat sòdic", en:"Sodium maleate"} },
  { id:"hidrogenosulfuro-na", compound:"sulfuro", j:1, ion:"Na⁺", formula:"NaHS",
    name:{es:"Hidrogenosulfuro sódico", va:"Hidrogensulfur sòdic", en:"Sodium hydrogensulfide"} },
  { id:"sulfuro-na",   compound:"sulfuro",       j:0, ion:"Na⁺", formula:"Na₂S",
    name:{es:"Sulfuro sódico", va:"Sulfur sòdic", en:"Sodium sulfide"} },
  { id:"dihidrogenofosfato-na", compound:"fosforico", j:2, ion:"Na⁺", formula:"NaH₂PO₄",
    name:{es:"Dihidrogenofosfato sódico", va:"Dihidrogenfosfat sòdic", en:"Sodium dihydrogenphosphate"} },
  { id:"hidrogenofosfato-na", compound:"fosforico", j:1, ion:"Na⁺", formula:"Na₂HPO₄",
    name:{es:"Hidrogenofosfato disódico", va:"Hidrogenfosfat disòdic", en:"Disodium hydrogenphosphate"} },
  { id:"fosfato-na",   compound:"fosforico",     j:0, ion:"Na⁺", formula:"Na₃PO₄",
    name:{es:"Fosfato trisódico", va:"Fosfat trisòdic", en:"Trisodium phosphate"} }
];
function getSalt(id){ var i; for(i=0;i<SALTS.length;i++){ if(SALTS[i].id===id) return SALTS[i]; } return null; }
function saltName(s){ return s.name[LANG]||s.name.es; }
function saltNameLower(s){ var n=saltName(s); return n.charAt(0).toLowerCase()+n.slice(1); }
function saltLabel(s){ return saltName(s)+" ("+s.formula+")"; }
function saltsMono(){ return SALTS.filter(function(s){ var c=getCompound(s.compound); return c && c.n===1; }); }

/* ---------------------- 2. MOTOR NUMÉRICO GENERAL ---------------------- */
function fractions(h, KaArr){
  var n = KaArr.length, terms = new Array(n+1), j, i, prod, D=0;
  for(j=0;j<=n;j++){
    prod = 1;
    for(i=1;i<=n-j;i++){ prod *= KaArr[i-1]; }
    terms[j] = Math.pow(h,j)*prod;
  }
  for(j=0;j<=n;j++){ D+=terms[j]; }
  var out=new Array(n+1);
  for(j=0;j<=n;j++){ out[j]=terms[j]/D; }
  return out;
}
function prepSystem(sys){
  var n=sys.Ka.length, CT=0, spectCation=0, spectAnion=0, j, cj, q;
  for(j=0;j<=n;j++){
    cj = sys.c[j]||0; CT+=cj;
    q = sys.z0+j;
    if(q<0) spectCation += (-q)*cj;
    else if(q>0) spectAnion += q*cj;
  }
  return {Ka:sys.Ka, z0:sys.z0, CT:CT, spectCation:spectCation, spectAnion:spectAnion};
}
function solveExactPH(mix){
  var systems=[], i, s;
  (mix.systems||[]).forEach(function(sy){ var p=prepSystem(sy); if(p.CT>0) systems.push(p); });
  var fixedCation=(mix.strongBaseC||0), fixedAnion=(mix.strongAcidC||0);
  for(i=0;i<systems.length;i++){ fixedCation+=systems[i].spectCation; fixedAnion+=systems[i].spectAnion; }
  function F(pH){
    var h=Math.pow(10,-pH), cations=h+fixedCation, anions=KW/h+fixedAnion, k, d, j, q, conc;
    for(k=0;k<systems.length;k++){
      s=systems[k]; d=fractions(h,s.Ka);
      for(j=0;j<d.length;j++){
        q=s.z0+j; if(q===0) continue;
        conc=d[j]*s.CT;
        if(q>0) cations+=q*conc; else anions+=(-q)*conc;
      }
    }
    return cations-anions;
  }
  var lo=-3, hi=17, tries=0;
  while(F(lo)<=0 && tries<8){ lo-=3; tries++; }
  tries=0;
  while(F(hi)>=0 && tries<8){ hi+=3; tries++; }
  for(i=0;i<90;i++){ var mid=(lo+hi)/2; if(F(mid)>0) lo=mid; else hi=mid; }
  return (lo+hi)/2;
}

/* (las fórmulas simplificadas se han retirado: el pH se obtiene resolviendo
   la ecuación que queda del balance de cargas tras las suposiciones químicas) */

/* ---------------------- 4. FORMATO ---------------------- */
function fmtPH(x){ return isFinite(x)? x.toFixed(2) : "—"; }
function expStr(e){ return (e<0?"−":"")+Math.abs(e); }
function sci(x){
  if(!isFinite(x)||x<=0) return "—";
  var e=Math.floor(Math.log10(x)), m=x/Math.pow(10,e), mm=m.toFixed(2);
  if(parseFloat(mm)>=10){ mm=(parseFloat(mm)/10).toFixed(2); e+=1; }
  return mm+"×10<sup>"+expStr(e)+"</sup>";
}
function pctStr(x){ return (x*100).toFixed(1); }

/* ------- subíndices/superíndices, constantes y expresiones de δ ------- */
var SUBD={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
var SUPD={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
function subN(n){ return String(n).split("").map(function(d){ return SUBD[d]||d; }).join(""); }
function supN(n){ return String(n).split("").map(function(d){ return SUPD[d]||d; }).join(""); }
function fmtNum(x){
  if(!isFinite(x)) return "—";
  if(x>=0.001 && x<10000) return String(parseFloat(x.toPrecision(4)));
  return sci(x);
}
/* log β acumuladas a partir de los pKa: log β_k = suma de los k últimos pKa */
function logBetas(pKaArr){
  var n=pKaArr.length, out=[], acc=0, k;
  for(k=1;k<=n;k++){ acc+=pKaArr[n-k]; out.push(acc); }
  return out;
}
function hPowStr(j){ return j===0? "" : (j===1? "[H⁺]" : "[H⁺]"+supN(j)); }
function kaProdStr(m){
  if(m<=0) return "";
  var s="",i;
  for(i=m;i>=1;i--){ s+="K<sub>a"+subN(i)+"</sub>"; }
  return s;
}
function termStrKa(n,j){
  var p=kaProdStr(n-j), h=hPowStr(j);
  if(!p && !h) return "1";
  if(!p) return h;
  if(!h) return p;
  return p+h;
}
function termStrBeta(j){ return j===0? "1" : ("β"+subN(j)+hPowStr(j)); }
function denomStr(n, mode){
  var parts=[],j;
  for(j=0;j<=n;j++) parts.push((mode==="beta")? termStrBeta(j) : termStrKa(n,j));
  return parts.join(" + ");
}

/* ------- diagrama lineal de zonas de predominio ------- */
function predominanceDiagramSVG(sys, mode, markPH, title, region, arrowLabel){
  var marked=(markPH!==null && markPH!==undefined && isFinite(markPH));
  var hasArrow=!!(region && isFinite(region.ph));
  var arrowPH=hasArrow? region.ph : null;
  var n=sys.n, pKa=sys.pKa, W=720, x0=44, x1=664;
  var y = marked? 72 : 52, H = y + (hasArrow? 70 : 58);
  function X(p){ return x0 + (Math.max(0,Math.min(14,p))/14)*(x1-x0); }
  var s=[], j, m, labels=[];
  s.push('<svg class="pd" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+title+'">');

  /* referencia de neutralidad */
  var x7=X(7), nearPKa=false, q;
  for(q=0;q<pKa.length;q++){ if(Math.abs(pKa[q]-7)<0.6) nearPKa=true; }
  s.push('<line class="n7" x1="'+x7.toFixed(1)+'" y1="'+(y-12)+'" x2="'+x7.toFixed(1)+'" y2="'+(y+12)+'" stroke-width="1.5" stroke-dasharray="3 3"/>');
  s.push('<text class="n7t" x="'+(nearPKa? (x7-5):(x7+5)).toFixed(1)+'" y="'+(y-3)+'" text-anchor="'+(nearPKa? "end":"start")+'">pH 7</text>');

  if(hasArrow && isFinite(region.lo) && isFinite(region.hi)){
    var xs=X(region.lo), xe=X(region.hi);
    s.push('<rect class="spanb" x="'+xs.toFixed(1)+'" y="'+(y-6)+'" width="'+Math.max(4,(xe-xs)).toFixed(1)+'" height="12" rx="5"/>');
  }
  s.push('<line class="ax" x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke-width="2"/>');
  s.push('<polygon class="axf" points="'+x1+','+(y-5)+' '+(x1+11)+','+y+' '+x1+','+(y+5)+'"/>');
  s.push('<text class="axl" x="'+(x1+16)+'" y="'+(y+4)+'">pH</text>');

  for(j=n;j>=0;j--){
    var left=(j===n)? 0 : pKa[n-j-1];
    var right=(j===0)? 14 : pKa[n-j];
    var xl=X(left), xr=X(right), cx=(xl+xr)/2;
    var label=sys.states[j], wEst=label.length*7.4+8;
    var narrow=((xr-xl)<wEst);
    var yy = narrow? (y-36) : (y-18);
    var cxc=Math.max(x0+wEst/2, Math.min(x1-wEst/2, cx));
    if(narrow){
      s.push('<line class="lead" x1="'+cxc.toFixed(1)+'" y1="'+(yy+5)+'" x2="'+cx.toFixed(1)+'" y2="'+(y-6)+'" stroke-width="1" stroke-dasharray="2 2"/>');
    }
    labels.push('<text class="sp" x="'+cxc.toFixed(1)+'" y="'+yy+'" text-anchor="middle">'+label+'</text>');
  }
  var rowV = y + (hasArrow? 50 : 38), rowK = y + (hasArrow? 64 : 52);
  for(m=1;m<=n;m++){
    var xb=X(pKa[m-1]);
    s.push('<line class="bd" x1="'+xb.toFixed(1)+'" y1="'+(y-7)+'" x2="'+xb.toFixed(1)+'" y2="'+(y+7)+'" stroke-width="1.5"/>');
    s.push('<text class="bdv" x="'+xb.toFixed(1)+'" y="'+rowV+'" text-anchor="middle">'+pKa[m-1].toFixed(2)+'</text>');
    var lbl=(mode==="beta")? ("log K"+subN(n-m+1)) : ("pKa"+subN(m));
    s.push('<text class="bdk" x="'+xb.toFixed(1)+'" y="'+rowK+'" text-anchor="middle">'+lbl+'</text>');
  }
  /* flecha del pH supuesto (posición aproximada, sin dar ningún valor) */
  if(hasArrow){
    var xa=X(arrowPH);
    s.push('<polygon class="arrf" points="'+(xa-6).toFixed(1)+','+(y+17)+' '+(xa+6).toFixed(1)+','+(y+17)+' '+xa.toFixed(1)+','+(y+5)+'"/>');
    s.push('<line class="arr" x1="'+xa.toFixed(1)+'" y1="'+(y+17)+'" x2="'+xa.toFixed(1)+'" y2="'+(y+23)+'" stroke-width="2"/>');
    if(arrowLabel){
      var capW=arrowLabel.length*6.2+8;
      var cxt=Math.max(x0+capW/2, Math.min(x1-capW/2, xa));
      s.push('<text class="arrt" x="'+cxt.toFixed(1)+'" y="'+(y+35)+'" text-anchor="middle">'+arrowLabel+'</text>');
    }
  }
  if(marked){
    var xm=X(markPH);
    s.push('<line class="mk" x1="'+xm.toFixed(1)+'" y1="'+(y-50)+'" x2="'+xm.toFixed(1)+'" y2="'+(y-2)+'" stroke-width="1.5" stroke-dasharray="4 3"/>');
    s.push('<polygon class="mkf" points="'+(xm-5).toFixed(1)+','+(y-8)+' '+(xm+5).toFixed(1)+','+(y-8)+' '+xm.toFixed(1)+','+y+'"/>');
    var tx=Math.max(x0+34, Math.min(x1-34, xm));
    s.push('<text class="mkt" x="'+tx.toFixed(1)+'" y="'+(y-54)+'" text-anchor="middle">pH '+markPH.toFixed(2)+'</text>');
  }
  s.push(labels.join(""));
  s.push('</svg>');
  return s.join("");
}

/* ------- polinomios en [H⁺]: construcción y resolución de la ecuación ------- */
function polyTrim(p){
  var i=p.length-1;
  while(i>0 && !(Math.abs(p[i])>0)) i--;
  return p.slice(0,i+1);
}
function polyAdd(a,b){
  var n=Math.max(a.length,b.length), out=[], i;
  for(i=0;i<n;i++) out.push((a[i]||0)+(b[i]||0));
  return out;
}
function polyScale(a,k){ return a.map(function(x){ return x*k; }); }
function polyMul(a,b){
  var out=[], i, j;
  for(i=0;i<a.length+b.length-1;i++) out.push(0);
  for(i=0;i<a.length;i++) for(j=0;j<b.length;j++) out[i+j]+=a[i]*b[j];
  return out;
}
function polyShift(a,k){
  var out=[], i;
  for(i=0;i<k;i++) out.push(0);
  return out.concat(a);
}
function polyEval(a,h){
  var v=0, i;
  for(i=a.length-1;i>=0;i--) v=v*h+a[i];
  return v;
}
/* denominador D del sistema: Dⱼ = ∏ Ka  (mismo orden que fractions).
   Con la opción de denominador simplificado solo se conservan los términos
   de las especies presentes en la zona de pH supuesta. */
function denomPoly(s, simplified){
  var n=s.n, out=[], j, i, prod;
  for(j=0;j<=n;j++){
    prod=1;
    for(i=1;i<=n-j;i++) prod*=s.Ka[i-1];
    if(simplified && !(s.keep && s.keep[j])) prod=0;
    out.push(prod);
  }
  return out;
}
function denomSimplifies(s){
  var j;
  for(j=0;j<=s.n;j++){ if(!(s.keep && s.keep[j])) return true; }
  return false;
}
/* numerador (monomio) de δⱼ */
function termPoly(s,j){
  var n=s.n, prod=1, i, out=[], k;
  for(i=1;i<=n-j;i++) prod*=s.Ka[i-1];
  for(k=0;k<j;k++) out.push(0);
  out.push(prod);
  return out;
}

function dropsH(dw){ return dw==="h" || dw==="both"; }
function dropsOH(dw){ return dw==="oh" || dw==="both"; }

/* Ecuación que queda al aplicar las suposiciones al balance de cargas.
   Se multiplica por los denominadores D (y por [H⁺] si se conserva Kw/[H⁺]). */
function equationPoly(ctx){
  var systems=ctx.mix.systems, Dall=[1], i;
  var simpD=(STATE.denomMode==="simple");
  systems.forEach(function(s){ Dall=polyMul(Dall, denomPoly(s, simpD)); });
  var keepH  = !dropsH(ctx.assume.dropWater);
  var keepOH = !dropsOH(ctx.assume.dropWater);
  var mulH   = keepOH;
  function lift(p){ return mulH? polyShift(p,1) : p; }

  var P=[0];
  if(keepH)  P=polyAdd(P, lift(polyMul([0,1], Dall)));
  if(keepOH) P=polyAdd(P, polyScale(Dall, -KW));
  if(ctx.mix.strongBaseC>0) P=polyAdd(P, lift(polyScale(Dall,  ctx.mix.strongBaseC)));
  if(ctx.mix.strongAcidC>0) P=polyAdd(P, lift(polyScale(Dall, -ctx.mix.strongAcidC)));

  systems.forEach(function(s,idx){
    var others=[1];
    systems.forEach(function(s2,idx2){ if(idx2!==idx) others=polyMul(others, denomPoly(s2, simpD)); });
    var p=prepSystem(s), j, q;
    if(p.spectCation>0) P=polyAdd(P, lift(polyScale(Dall,  p.spectCation)));
    if(p.spectAnion>0)  P=polyAdd(P, lift(polyScale(Dall, -p.spectAnion)));
    for(j=0;j<=s.n;j++){
      q=s.z0+j;
      if(q===0) continue;
      if(!(s.keep && s.keep[j])) continue;
      P=polyAdd(P, lift(polyScale(polyMul(termPoly(s,j), others), q*p.CT)));
    }
  });
  P=polyTrim(P);
  /* si [H⁺] es factor común, se divide (raíz trivial h = 0 sin sentido químico) */
  var z=0;
  while(z<P.length-1 && P[z]===0) z++;
  if(z>0) P=P.slice(z);
  return P;
}

/* Raíz de la ecuación dentro de la ventana de pH supuesta */
function solvePolyPH(poly, win){
  function F(pH){ return polyEval(poly, Math.pow(10,-pH)); }
  var lo=-2, hi=16, step=0.02, roots=[], prev=F(lo), prevPH=lo, pH, v, a, b, fa, m, fm, i, k;
  for(pH=lo+step; pH<=hi+1e-9; pH+=step){
    v=F(pH);
    if(prev===0){ roots.push(prevPH); }
    else if((prev<0)!==(v<0)){
      a=prevPH; b=pH; fa=prev;
      for(i=0;i<60;i++){ m=(a+b)/2; fm=F(m); if((fm<0)===(fa<0)){ a=m; fa=fm; } else { b=m; } }
      roots.push((a+b)/2);
    }
    prev=v; prevPH=pH;
  }
  if(!roots.length) return null;
  if(win){
    for(k=0;k<roots.length;k++){ if(roots[k]>=win[0]-0.5 && roots[k]<=win[1]+0.5) return roots[k]; }
  }
  return roots[0];
}

/* Ecuación desarrollada con coeficientes numéricos (mónica) */
function polyToStringMonic(poly){
  var p=polyTrim(poly.slice()), lead=p[p.length-1], q, parts=[], i, c, abs, mono, sign, coefStr;
  if(!isFinite(lead) || Math.abs(lead)<1e-200) return null;
  q=p.map(function(x){ return x/lead; });
  for(i=q.length-1;i>=0;i--){
    c=q[i];
    if(!(Math.abs(c)>0)) continue;
    abs=Math.abs(c);
    mono = (i===0)? "" : ((i===1)? "[H⁺]" : "[H⁺]"+supN(i));
    coefStr = (Math.abs(abs-1)<1e-12 && i>0)? "" : sci(abs);
    sign = (parts.length===0)? (c<0? "−":"") : (c<0? " − ":" + ");
    parts.push(sign+(coefStr? coefStr+(mono? "·":"") : "")+mono);
  }
  if(!parts.length) return null;
  return parts.join("")+" = 0";
}

/* ---------------------- 5. i18n ---------------------- */
var LANG="es";
var LOC_LANG={es:"es-ES",va:"ca-ES",en:"en-GB"};
var T = {
  es:{
    eyebrow:"Química Analítica I · Grado en Química",
    h1:"Cálculo de pH",
    sub:"Plantea el balance de cargas y el de masas con fracciones molares, justifica las simplificaciones con el diagrama de zonas de predominio y compara el resultado con la resolución numérica rigurosa.",
    footer1:"Material desarrollado por la Prof. Yolanda Martín Biosca (Universitat de València) con el soporte de IA Claude. © 2026. Licencia CC BY-NC-SA 4.0. Este recurso se ha elaborado gracias al proyecto PIEE4422073, concedido por el Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
    ariaLang:"Idioma", ariaTabs:"Tipo de sistema",
    t5:"Practica tú", t5intro:"Aquí decides tú qué se desprecia y calculas el pH. El simulador resolverá la ecuación que salga de tus decisiones y la comparará con el balance completo.",
    exModeConfig:"Elegir el caso", exModeRandom:"Ejercicio al azar",
    exLevel:"Nivel", exLevel_facil:"Fácil", exLevel_medio:"Medio", exLevel_dificil:"Difícil",
    exGenerate:"Generar ejercicio",
    exKind:"Tipo de sistema", exKindAcid:"Ácido débil", exKindBase:"Base débil",
    exKindSalt:"Sal con hidrólisis", exKindPoly:"Poliprótico o anfótero", exKindBuffer:"Mezcla amortiguadora",
    exStatementTag:"Enunciado",
    exAsSodiumSalt:"(como sal sódica)", exAsChlorideSalt:"(como cloruro)",
    exStatementSpecies:"Calcula el pH de una disolución de {label} {c} M ({name}).",
    exStatementBuffer:"Calcula el pH de una disolución que contiene {base} {cb} M y {acid} {ca} M ({name}).",
    exData:"Datos de partida",
    exDecisions:"Tus decisiones",
    exQchar:"1. Antes de simplificar: ¿cómo será la disolución?",
    exCharAcid:"Ácida", exCharBase:"Básica", exCharNeutral:"Casi neutra",
    exQwater:"2. ¿Qué término del agua desprecias en el balance de cargas?",
    exNone:"Ninguno",
    exQspecies:"3. Marca las especies que desprecias en los balances:",
    exQspeciesHint:"Si marcas una especie cargada, se elimina del balance de cargas y del balance de masas. Si marcas una especie neutra, se elimina solo del balance de masas (denominador D). Lo que no marques se conserva.",
    exQph:"4. pH calculado",
    exCheck:"Comprobar", exReset:"Borrar respuestas", exNext:"Otro ejercicio", exAgain:"Reintentar",
    exResult:"Corrección",
    exYourEquation:"La ecuación que sale de tus decisiones",
    exYourPH:"Tu respuesta", exEqPH:"Da tu ecuación", exNoRoot:"sin raíz",
    exScore:"Aciertos",
    exMarkChar:"Carácter de la disolución",
    exMarkCharOk:"La previsión es correcta y justifica las simplificaciones siguientes.",
    exMarkCharBad:"La disolución resulta ser {real}: revisa qué especie reacciona con el agua y en qué medida.",
    exMarkWater:"Término del agua",
    exMarkWaterOk:"Correcto: {term} es despreciable frente a los demás términos del balance.",
    exMarkWaterBad:"{term} no se podía despreciar aquí: es comparable a los demás términos y al quitarlo cambia el resultado.",
    exMarkWaterNoneRight:"Bien visto: aquí ninguno de los dos términos del agua se podía eliminar.",
    exMarkWaterNoneCould:"Es válido no simplificar, aunque {term} sí era despreciable y la ecuación habría quedado más corta.",
    exBoth:"Los dos",
    exMarkWaterBothOk:"Correcto: en este caso los dos términos del agua son despreciables frente a los demás del balance.",
    exMarkWaterBothBad:"Aquí no se podían eliminar los dos términos del agua a la vez: al quitarlos cambia el resultado.",
    exMarkWaterCouldBoth:"Válido, aunque {term} también era despreciable: eliminando los dos la ecuación habría quedado más corta.",
    exMarkWaterNoneCouldBoth:"Es válido no simplificar, aunque aquí los dos términos del agua eran despreciables y la ecuación habría quedado mucho más corta.",
    exMarkSpecies:"Término de {term}",
    exMarkSpeciesOk:"Bien despreciado: supone el {pct} de su lado del balance.",
    exMarkSpeciesBad:"No se podía despreciar: supone el {pct} de su lado, y sin él la ecuación deja de dar el resultado correcto.",
    exMarkSpeciesCould:"Lo has conservado, lo cual es válido, pero era despreciable ({pct} de su lado).",
    exMarkSpeciesKeptOk:"Bien conservado: supone el {pct} de su lado del balance.",
    exMarkSpeciesOkMB:"Bien despreciado en el balance de masas: su fracción molar es {pct}.",
    exMarkSpeciesBadMB:"No se podía despreciar en el balance de masas: su fracción molar es {pct}, demasiado grande.",
    exMarkSpeciesCouldMB:"Lo has conservado, lo cual es válido, pero era despreciable en el balance de masas ({pct}).",
    exMarkSpeciesKeptOkMB:"Bien conservado en el balance de masas: su fracción molar es {pct}.",
    exMarkDenom:"Denominador de las fracciones molares",
    exMarkDenomOk:"La simplificación es válida: baja el grado de la ecuación sin cambiar el resultado.",
    exMarkDenomBad:"Aquí no se podía truncar el denominador: los términos eliminados sí cuentan a ese pH.",
    exMarkDenomCould:"Es válido no simplificarlo, aunque podías haberlo hecho y la ecuación habría bajado de grado.",
    exMarkDenomKeptOk:"Bien: en este caso el denominador completo es necesario.",
    exMarkDenomNothing:"En este sistema no hay nada que truncar: todas las especies intervienen, así que el denominador es el mismo de las dos formas.",
    exMarkPH:"Valor del pH",
    exMarkPHOk:"Coincide con el del balance completo.",
    exMarkPHOwnEq:"Has resuelto bien tu ecuación, pero las simplificaciones de partida la desviaron del resultado correcto.",
    exMarkPHBad:"El balance completo da pH = {real}. Revisa la resolución de la ecuación.",
    exVerdictOk:"Ejercicio correcto",
    exVerdictOkBody:"Las simplificaciones que has hecho son admisibles y el pH coincide con el del balance completo.",
    exVerdictBad:"Revisa el planteamiento",
    exVerdictBadBody:"Compara las tres columnas: si tu ecuación da un pH distinto del balance completo, el problema está en las simplificaciones; si coinciden y tu respuesta no, el problema está en resolver la ecuación.",
    exCalcByQ:"¿Quién calcula el pH?",
    exCalcByStudent:"Lo calculo yo", exCalcBySim:"Lo calcula el simulador",
    exCalcByStudentHint:"Haces tus simplificaciones, resuelves la ecuación y escribes el pH. El simulador corrige las dos cosas.",
    exCalcBySimHint:"Solo decides las simplificaciones: el simulador resuelve la ecuación que resulta y la compara con el balance completo, para que compruebes si tus simplificaciones son correctas.",
    exCheckSim:"Calcular el pH con mis simplificaciones",
    exSimResult:"Resultado de tus simplificaciones",
    exSimPH:"pH con tus simplificaciones",
    exSimGood:"<b>Tus simplificaciones son correctas:</b> la ecuación simplificada reproduce el pH del balance completo (ΔpH = {d}).",
    exSimAcceptable:"<b>Tus simplificaciones son aceptables:</b> el pH se desvía solo {d} unidades del balance completo, dentro del margen admitido (0,1).",
    exSimBad:"<b>Tus simplificaciones desvían el pH {d} unidades</b> respecto al balance completo. Debajo tienes qué decisión lo provoca y por qué.",
    exSimNoRoot:"<b>Con estas simplificaciones la ecuación no tiene solución con sentido químico:</b> has eliminado algún término imprescindible del balance. Debajo tienes cuál y por qué.",
    exSimCharWhy:"Para anticiparlo, sitúa la especie de partida en el diagrama de zonas de predominio: si es la forma ácida de un par (cede protones al agua), la disolución será ácida; si es la forma básica (los capta), básica; si es anfótera, depende de a qué lado de pH 7 queda el punto medio de sus dos pK<sub>a</sub>.",
    exSimCharWindow:"Además, el carácter previsto influye en el cálculo: el simulador busca la solución de tu ecuación en la zona de pH que has anticipado.",
    exSimWhyHAcid:"La disolución es ácida (pH ≈ {ph}): [H⁺] es el ion del agua que abunda y con él se equilibra el balance de cargas. En medio ácido el que se desprecia es [OH⁻].",
    exSimWhyOHBase:"La disolución es básica (pH ≈ {ph}): [OH⁻] es el ion del agua que abunda y con él se equilibra el balance de cargas. En medio básico el que se desprecia es [H⁺].",
    exSimWhyNear:"La disolución queda tan cerca de la neutralidad (pH ≈ {ph}) que [H⁺] y [OH⁻] son del mismo orden: {term}, aunque sea el minoritario, no es despreciable (la autoprotólisis del agua cuenta).",
    exSimWhyMinority:"{term} es el ion minoritario del agua (pH ≈ {ph}), pero aquí los demás términos de su lado del balance son todavía más pequeños, así que no puede despreciarse frente a ellos.",
    exSimWhyBothAcid:"La disolución es ácida (pH ≈ {ph}): [H⁺] tiene que conservarse. Despreciar los dos términos del agua solo es posible cuando el pH lo fijan especies mucho más concentradas que [H⁺] y [OH⁻] (por ejemplo, en un tampón o en un anfótero concentrado).",
    exSimWhyBothBase:"La disolución es básica (pH ≈ {ph}): [OH⁻] tiene que conservarse. Despreciar los dos términos del agua solo es posible cuando el pH lo fijan especies mucho más concentradas que [H⁺] y [OH⁻] (por ejemplo, en un tampón o en un anfótero concentrado).",
    exSimWhySpPred:"A pH ≈ {ph}, {sp} es precisamente la especie <b>predominante</b> (su zona va de pH {lo} a {hi} en el diagrama): nunca puede despreciarse.",
    exSimWhySpNear:"El pH (≈ {ph}) queda solo a {d} unidades del pK<sub>a</sub> = {pk} que separa {sp} de {adj}. Una especie solo es despreciable cuando el pH queda al menos a 2 unidades de los pK<sub>a</sub> que limitan su zona en el diagrama (a esa distancia su fracción ya es menor del 1 %); aquí está demasiado cerca y supone el {pct}.",
    exSimImpact:"Solo por este error, el pH saldría {bad} en lugar de {ok}.",
    exSimImpactNoRoot:"Solo con este error, la ecuación ya no tendría solución con sentido químico.",
    exSimCombined:"Cada simplificación por separado es admisible, pero <b>juntas acumulan un error de ΔpH = {d}</b>. Conviene conservar alguno de los términos que estaban en el límite.",
    exSimLucky:"<b>El pH sale parecido al del balance completo (ΔpH = {d}), pero alguna simplificación no está justificada.</b> En este caso el error numérico es pequeño, pero el planteamiento no es correcto: revisa las decisiones marcadas en rojo.",
    exSimSpeciesBad:"No se podía despreciar: supone el {pct} de su lado del balance de cargas (para despreciar un término debe quedar por debajo de un 1 %).",
    exSimSpeciesBadMB:"No se podía despreciar en el balance de masas: su fracción molar es {pct}, por encima del 1 %.",
    exSimVerdictOk:"Simplificaciones correctas",
    exSimVerdictOkBody:"Las simplificaciones que has propuesto son admisibles: la ecuación simplificada da el mismo pH que el balance completo.",
    exSimVerdictBadBody:"Revisa las decisiones marcadas en rojo: cada una indica por qué no era válida y cuánto cambia el pH por sí sola.",
    t1:"Ácidos y bases fuertes y débiles", t2:"Sistemas polipróticos y anfóteros",
    t3:"Mezclas amortiguadoras", t4:"Sales y mezclas de dos ácidos/bases",
    t1intro:"Disolución de un único ácido o base, fuerte o débil, monoprótico.",
    t2intro:"Disolución de un ácido/base poliprótico o de una de sus especies (incluidas las sales con hidrólisis y las especies anfóteras).",
    t3intro:"Mezcla de un ácido débil y su base conjugada (o una base débil y su ácido conjugado) en cualquier proporción.",
    t4intro:"Sal sencilla con hidrólisis, o mezcla de dos ácidos (o dos bases) de distinta fuerza.",
    modeGuided:"Guiado paso a paso", modeReveal:"Calculadora directa",
    lblCompound:"Compuesto", lblAcidBase:"Sistema ácido-base", lblConcentration:"Concentración, C (M)",
    lblState:"Especie añadida", lblPair:"Par conjugado (amortiguador)",
    lblConcBase:"Concentración de la base, C<sub>b</sub> (M)", lblConcAcid:"Concentración del ácido, C<sub>a</sub> (M)",
    optCustomAcid:"Otro: ácido débil (Ka libre)", optCustomBase:"Otro: base débil (Kb libre)", optCustomPoly:"Otro: ácido poliprótico (Ka libres)",
    lblPka:"pK<sub>a</sub>", lblPkb:"pK<sub>b</sub>", lblNumProtons:"Nº de protones ácidos",
    grpStrongAcid:"Ácidos fuertes", grpStrongBase:"Bases fuertes", grpWeakAcid:"Ácidos débiles", grpWeakBase:"Bases débiles", grpPoly:"Sistemas polipróticos", grpOther:"Otro / entrada libre",
    grpSaltOfAcid:"Sales de ácido débil y base fuerte", grpSaltOfBase:"Sales de base débil y ácido fuerte",
    lblSalt:"Sal",
    exStatementSalt:"Calcula el pH de una disolución de {name} ({formula}) {c} M.",
    lblSaltMode:"Tipo de caso", optSalt:"Sal con hidrólisis", optMix:"Mezcla de dos ácidos o dos bases",
    lblMixType:"Mezcla de…", optMixAcids:"dos ácidos", optMixBases:"dos bases",
    lblCompoundA:"Componente A", lblCompoundB:"Componente B", lblConcA:"C<sub>A</sub> (M)", lblConcB:"C<sub>B</sub> (M)",
    denomLabel:"Denominador de las fracciones molares",
    denomFull:"Completo", denomSimple:"Simplificado",
    tagMassMarked:"Simplificación sobre el balance de masas",
    tagMassSimplified:"Balance de masas simplificado",
    tagDenomMarked:"Simplificación del denominador",
    tagDenomSimplified:"Denominador simplificado",
    denomNote:"Si solo se cuentan las especies de la zona de pH supuesta, el balance de masas y el denominador de las fracciones molares pierden términos, y la ecuación final baja de grado.",
    denomNothing:"En este sistema no hay nada que simplificar en el denominador: todas las especies intervienen en el equilibrio.",
    degreeLabel:"Grado de la ecuación",
    stepAssume:"4. Suposiciones químicas y simplificación",
    stepEquation:"5. Ecuación resultante y resolución",
    tagCBMarked:"Simplificación sobre el balance de cargas",
    tagCBSimplified:"Balance de cargas simplificado",
    tagSubstituted:"Sustitución de las fracciones molares",
    tagDeveloped:"Ecuación desarrollada",
    tagPolyNum:"Ecuación final con los valores numéricos",
    tagEqFinalBoth:"Ecuación desarrollada (con constantes y con valores numéricos)",
    waterKeepHAcid:"Como se espera un pH ácido, <b>[H⁺] no puede despreciarse</b>: se conserva en el balance de cargas.",
    waterKeepOHBase:"Como se espera un pH básico, <b>[OH⁻] no puede despreciarse</b>: se conserva en el balance de cargas.",
    dropWaterOH:"Como la disolución es ácida, [OH⁻] ≪ [H⁺]: el término <b>[OH⁻]</b> procedente del agua se desprecia frente al resto del balance de cargas.",
    dropWaterH:"Como la disolución es básica, [H⁺] ≪ [OH⁻]: el término <b>[H⁺]</b> procedente del agua se desprecia frente al resto del balance de cargas.",
    dropWaterBoth:"En una disolución amortiguadora el pH queda próximo al pK<sub>a</sub> del par y tanto [H⁺] como [OH⁻] son mucho menores que C<sub>a</sub> y C<sub>b</sub>: los términos <b>[H⁺]</b> y <b>[OH⁻]</b> del agua se desprecian frente a los demás en el balance de cargas.",
    dropWaterBothAmphoteric:"El pH de una especie anfótera queda fijado por sus dos equilibrios adyacentes y, salvo que la disolución esté muy diluida, es prácticamente independiente de C: tanto <b>[H⁺]</b> como <b>[OH⁻]</b> del agua resultan despreciables frente al resto del balance de cargas, y el resultado se aproxima a pH ≈ ½(pK<sub>a</sub> + pK<sub>a</sub>′) de los dos equilibrios que la limitan.",
    dropFar:"Las especies alejadas de la zona de pH supuesta ({dropped}) tienen δ ≈ 0: sus términos se desprecian tanto en el balance de cargas como en el balance de masas.",
    keepNearExtensive:"Se conservan {kept}: a esta concentración coexisten en cantidad apreciable el par ácido-base conjugado, así que ninguno de los dos puede despreciarse en ninguno de los dos balances.",
    keepNear:"Se conservan {kept}: la especie mayoritaria en esa zona y las adyacentes, que son las que intervienen en el equilibrio y aparecen tanto en el balance de cargas como en el balance de masas.",
    bandLabel:"pH supuesto",
    tblReason:"Motivo",
    reasonPredominant:"predomina en la zona supuesta",
    reasonAdjacent:"adyacente: se forma al reaccionar con el agua",
    reasonAddedCheck:"no adyacente, pero el pH queda cerca de su pK<sub>a</sub>: su fracción molar no es despreciable a esta concentración",
    noteSpeciesAdded:"<b>Comprobación de la simplificación:</b> a esta concentración el pH al que se llega queda lo bastante cerca del pK<sub>a</sub> que separa {added} de la especie adyacente como para que su peso en el balance supere el 1 %. Por eso <b>no puede despreciarse</b> y se conserva en ambos balances, aunque no sea adyacente a la especie de partida.",
    reasonFar:"lejos de la zona supuesta: δ ≈ 0",
    reasonNeutral:"sin carga: no aparece en el balance de cargas",
    noFractions:"El electrolito es fuerte: está totalmente disociado y no hay fracciones molares que plantear.",
    noRoot:"Con estas suposiciones la ecuación no tiene solución en el intervalo de pH estudiado: hay que revisar el planteamiento.",
    checkTitle:"Comprobación a posteriori. Concentraciones de todas las especies a pH = {ph}",
    checkBodyNone:"Con el pH calculado: [H⁺] = {h} M y [OH⁻] = {oh} M. No se despreciaron especies del sistema.",
    checkDroppedTitle:"Concentraciones de todas las especies a pH = {ph}",
    checkDroppedOk:"Las especies despreciadas tienen concentraciones ≪ C: la simplificación está justificada.",
    checkDroppedWarn:"Alguna especie despreciada tiene concentración apreciable: la simplificación puede no ser válida.",
    checkAllKept:"No se ha despreciado ninguna especie.",
    tblStatus:"Estado", keptLabel:"conservada", droppedLabel:"despreciada",
    stepSpecies:"1. Especies en disolución", stepCharge:"2. Balance de cargas y de masas", stepMass:"3. Fracciones molares", stepSimplify:"5. Ecuación simplificada y resolución", stepResult:"6. Resultado y comparación",
    speciesPresent:"Especies presentes en el equilibrio:",
    saltOriginNote:"La sal <b>{formula}</b> se disuelve en agua disociándose completamente. El ion <b>{ion}</b> no participa en ningún equilibrio ácido-base: es un ion espectador que aparece en el balance de cargas con concentración igual a la de la sal.",
    chargeBalanceTag:"Balance de cargas", massBalanceTag:"Balance de masas", substitutionTag:"Ecuación en [H⁺] tras sustituir",
    simplifiedTag:"Simplificación aplicada", exactTag:"Resolución rigurosa (numérica)",
    simpWeakAttempt1:"Se supone que la disociación es pequeña frente a C (x ≪ C): [H⁺] = √(Ka·C).",
    simpBaseAttempt1:"Se supone que la disociación es pequeña frente a C (x ≪ C): [OH⁻] = √(Kb·C).",
    simpEscalateAcid:"x representa el {pct}% de C: la aproximación x ≪ C no es válida. Se resuelve la ecuación de 2º grado [H⁺]² + Ka[H⁺] − KaC = 0 sin esa simplificación (se sigue despreciando la autoprotólisis del agua).",
    simpEscalateBase:"x representa el {pct}% de C: la aproximación x ≪ C no es válida. Se resuelve la ecuación de 2º grado [OH⁻]² + Kb[OH⁻] − KbC = 0 sin esa simplificación (se sigue despreciando la autoprotólisis del agua).",
    simpPolyFirst:"En un ácido poliprótico, si pKa₁ ≪ pKa₂ (y siguientes), la primera disociación domina el equilibrio: se trata como un ácido monoprótico con Ka₁.",
    simpPolyLastBase:"La especie totalmente desprotonada se comporta como una base débil frente al agua; se usa Kb = Kw/Ka del último equilibrio.",
    simpAmphoteric:"Para una especie anfótera el pH no depende (dentro de los límites de validez) de la concentración: pH ≈ ½(pKa_ant + pKa_sig), la media de los dos pKa que la rodean.",
    simpBuffer:"Ecuación de Henderson–Hasselbalch: pH = pKa + log([base]/[ácido]), despreciando la disociación/hidrólisis adicional de ambas formas.",
    simpStrong:"Se supone disociación completa del electrolito fuerte y se desprecia la autoprotólisis del agua.",
    simpMixDominant:"El componente con mayor Ka·C (o el fuerte, si lo hay) domina el equilibrio; se calcula el pH como si el otro componente no estuviera presente.",
    validOkTitle:"Suposiciones válidas", validOkBody:"El pH obtenido del balance simplificado coincide con el del balance completo: las especies despreciadas lo eran realmente y el término del agua podía eliminarse.",
    validBadTitle:"Suposiciones no válidas", validBadBody:"El pH obtenido se aparta del que da el balance completo: alguna especie despreciada no lo era, o el término del agua no podía eliminarse. Hay que rehacer el planteamiento conservando esos términos.",
    cardSimpTitle:"pH del balance simplificado", cardExactTitle:"pH del balance completo",
    errorLabel:"Diferencia", speciesOf:"Especie:", concOf:"C =",
    btnPrev:"◂ Anterior", btnNext:"Siguiente ▸", btnRestart:"Reiniciar", btnRevealAll:"Ver toda la resolución",
    stepOf:"Paso {n} de {total}",
    lblStrongAcidExtra:"Ácido fuerte adicional (opcional)", lblStrongBaseExtra:"Base fuerte adicional (opcional)",
    noneOpt:"— ninguno —",
    dominantLabel:"Componente dominante", otherLabel:"Componente minoritario", checkLabel:"Comprobación",
    checkOk:"Su contribución a [H⁺] (o [OH⁻]) es despreciable frente a la del componente dominante: la simplificación es razonable.",
    checkBad:"Su contribución no es despreciable: revisa la resolución rigurosa, que sí tiene en cuenta ambos equilibrios simultáneamente.",
    exampleBadge:"Ejemplo de partida — cambia los datos para calcular tu propio caso.",
    unitM:"mol/L",
    noteWeakAcidCB:"(con [OH⁻] despreciable frente a [H⁺])",
    noteWeakBaseCB:"(con [H⁺] despreciable frente a [OH⁻])",
    mbPolyText:"Fracciones molares δᵢ del sistema (según la Tabla 2); Σδᵢ = 1, [especieᵢ] = δᵢ·C",
    subPolyText:"Ecuación en [H⁺] obtenida al sustituir cada δᵢ·C en el balance de cargas anterior",
    saltMbText:"[Na⁺] o [X⁻] = C = {c}  (contraión espectador de la sal, no participa en el equilibrio)",
    saltSubOH:"[OH⁻] ≈ √(Kb·C), con Kb = Kw/Ka",
    saltSubH:"[H⁺] ≈ √(Ka·C)",
    subMixText:"Se resuelve primero suponiendo que solo existe el componente dominante, y después se comprueba la contribución del componente minoritario.",
    constLabel:"Tipo de constantes",
    constKa:"Acidez (Ka)", constBeta:"Protonación (K, β)",
    stepJustify:"4. Justificación de las simplificaciones",
    diagramTag:"Diagrama de zonas de predominio",
    deltaDefTag:"Definición de las fracciones molares",
    deltaExprTag:"Expresiones de las fracciones molares",
    deltaBothTag:"Fracciones molares: definición y expresiones",
    tagHenderson:"Ecuación de Henderson-Hasselbalch",
    hendersonNote:"Con estas simplificaciones el balance se reduce a [H⁺] = K<sub>a</sub>·C<sub>a</sub>/C<sub>b</sub>, que tomando logaritmos es la ecuación de Henderson-Hasselbalch.",
    hendersonNotApplicable:"La ecuación de Henderson-Hasselbalch <b>no es aplicable</b> en estas condiciones.",
    hendersonNotApplicableRatio:"La razón C<sub>b</sub>/C<sub>a</sub> = {ratio} está fuera del intervalo [0.1, 10] (equivale a |pH − pK<sub>a</sub>| > 1): el error de la aproximación es apreciable. Se muestra la ecuación exacta obtenida del balance de cargas.",
    hendersonNotApplicableDilute:"La solución está tan diluida que la contribución del agua al balance de cargas no es despreciable. Se muestra la ecuación exacta obtenida del balance de cargas.",
    waterKeepHAmph:"<b>No puede despreciarse [H⁺]</b>: al pH al que se llega, [H⁺] es comparable a [{vs}], la especie adyacente con la que compite en el balance de cargas. La causa es que C no es mucho mayor que el K<sub>a</sub> del par {vs}/{sp} (C/K<sub>a</sub> = {r}): ese par es lo bastante ácido como para que, a esta concentración, {vs} apenas se forme, y los H⁺ que cede {sp} no quedan compensados por él.",
    waterKeepOHAmph:"<b>No puede despreciarse [OH⁻]</b>: al pH al que se llega, [OH⁻] es comparable a [{vs}], la especie adyacente con la que compite en el balance de cargas. Ocurre porque C·K<sub>a</sub> del par {sp}/{vs} no es mucho mayor que K<sub>w</sub> (C·K<sub>a</sub>/K<sub>w</sub> = {r}): la acidez de {sp} es tan débil, o la disolución tan diluida, que la autoprotólisis del agua compite con ella.",
    waterDropAmph:"Se desprecia <b>[{term}]</b>: al pH al que se llega es mucho menor que [{vs}], la especie adyacente con la que compite en el balance de cargas.",
    waterKeepHBuf:"<b>No puede despreciarse [H⁺]</b>: al pH al que se llega no es mucho menor que C<sub>a</sub> y C<sub>b</sub> (el pH queda demasiado ácido para esas concentraciones), así que modifica apreciablemente las concentraciones del par conjugado.",
    waterKeepOHBuf:"<b>No puede despreciarse [OH⁻]</b>: al pH al que se llega no es mucho menor que C<sub>a</sub> y C<sub>b</sub> (el pH queda demasiado básico para esas concentraciones), así que modifica apreciablemente las concentraciones del par conjugado.",
    waterKeepBothBuf:"<b>No pueden despreciarse ni [H⁺] ni [OH⁻]</b>: C<sub>a</sub> y C<sub>b</sub> son tan bajas que ninguno de los dos términos del agua es mucho menor que ellas. La causa es la dilución: la autoprotólisis del agua compite con el par conjugado.",
    waterDropBuf:"Se desprecia <b>[{term}]</b>: al pH al que se llega es mucho menor que C<sub>a</sub> y C<sub>b</sub>.",
    strongDiluteWarning:"La disolución está tan diluida que <b>la contribución del agua al balance de cargas no es despreciable</b>: ni [H⁺] ni [OH⁻] procedentes de la autoprotólisis del agua pueden descartarse frente al resto de términos. Se conservan ambos y se resuelve el balance de cargas completo (equivalente a la ecuación exacta).",
    constantsTag:"Constantes del sistema",
    equationTag:"Ecuación simplificada",
    expectExtensiveAcid:"Sigue siendo un ácido débil (su Ka no cambia), pero a esta concentración el cociente C/Ka no es grande: una fracción apreciable se disocia y no puede suponerse que la forma protonada siga predominando casi por completo. El pH se acercará al que daría la disociación completa y puede quedar más allá del pKa.",
    expectExtensiveBase:"Sigue siendo una base débil (su Kb no cambia), pero a esta concentración el cociente C/Kb no es grande: una fracción apreciable reacciona con el agua y no puede suponerse que la forma sin protonar siga predominando casi por completo. El pH se acercará al que daría la reacción completa y puede quedar más allá del pKa.",
    noteExtensiveAcid:"C/K<sub>a</sub> = {ratio} (criterio: si C/K<sub>a</sub> ≫ 100, la fracción disociada α ≈ √(K<sub>a</sub>/C) ≪ 1 y puede suponerse que todo el ácido permanece sin disociar; aquí ese cociente es pequeño, lo que indica que la disociación es extensa y no puede despreciarse).",
    noteExtensiveBase:"C/K<sub>b</sub> = {ratio} (criterio: si C/K<sub>b</sub> ≫ 100, la fracción que reacciona con el agua α ≈ √(K<sub>b</sub>/C) ≪ 1 y puede suponerse que la base permanece intacta; aquí ese cociente es pequeño, lo que indica que la reacción con el agua es extensa y no puede despreciarse).",
    reasonMainDissociated:"se disocia en buena parte a esta concentración",
    reasonMainHydrolysed:"reacciona con el agua en buena parte a esta concentración",
    reasonConjugateSignificant:"se forma en cantidad apreciable",
    expectStrongAcid:"Ácido fuerte totalmente disociado: el pH será ácido y lo fija directamente C, salvo que la disolución sea muy diluida.",
    expectStrongBase:"Base fuerte totalmente disociada: el pH será básico y lo fija directamente C, salvo que la disolución sea muy diluida.",
    expectWeakAcid:"Disolución de un ácido débil: el pH será ácido, en la zona de predominio de la forma protonada del sistema.",
    expectWeakBase:"Disolución de una base débil: el pH será básico, en la zona de predominio de la forma no protonada del sistema.",
    expectPolyAcid:"Ácido poliprótico sin neutralizar: el pH será ácido y quedará en la zona de predominio de la forma totalmente protonada, donde solo la primera disociación es relevante.",
    expectPolyBase:"Especie totalmente desprotonada: capta protones del agua, así que el pH será básico, en la zona de predominio de esa especie o de la adyacente.",
    expectAmphoteric:"Especie anfótera: el pH quedará entre los dos pKa que delimitan su zona de predominio, aproximadamente en su punto medio.",
    expectBuffer:"Mezcla amortiguadora: el pH quedará dentro de la zona de predominio del par conjugado, próximo a su pKa.",
    expectSaltAcid:"Sal de base débil y ácido fuerte: el catión cede protones al agua, así que el pH será ácido.",
    expectSaltBase:"Sal de ácido débil y base fuerte: el anión capta protones del agua, así que el pH será básico.",
    expectMixAcids:"Mezcla de dos ácidos: la disolución será ácida, con las dos formas protonadas en su zona de predominio; en el balance se conservan ambos sistemas y es el ácido más fuerte el que acaba fijando el pH.",
    expectMixBases:"Mezcla de dos bases: la disolución será básica, con las dos formas no protonadas en su zona de predominio; en el balance se conservan ambos sistemas y es la base más fuerte la que acaba fijando el pH.",
    predominantAt:"A pH = {ph} la especie predominante es {sp} (δ = {d}).",
    tblSpecies:"Especie", tblDelta:"δ", tblConc:"Concentración (M)", tblVerdict:"En el balance de cargas", tblVerdictMass:"En el balance de masas", tblDroppedOk:"¿Despreciable?",
    droppedInBoth:"BC y BM", droppedInMassOnly:"solo BM", droppedInCBOnly:"solo BC",
    negligible:"despreciable", notNegligible:"se conserva", neutralSpecies:"no tiene carga",
    waterJustAcid:"A ese pH, [OH⁻] = {oh} M frente a [H⁺] = {h} M: el término del agua es despreciable y se elimina del balance de cargas.",
    waterJustBase:"A ese pH, [H⁺] = {h} M frente a [OH⁻] = {oh} M: el término [H⁺] es despreciable frente al del agua y se elimina del balance de cargas.",
    waterJustBoth:"A ese pH, [H⁺] = {h} M y [OH⁻] = {oh} M son despreciables frente a las concentraciones analíticas del sistema: ambos términos se eliminan del balance de cargas.",
    waterJustNo:"A ese pH, [H⁺] = {h} M y [OH⁻] = {oh} M son del mismo orden: la autoprotólisis del agua no puede despreciarse y hay que resolver la ecuación completa.",
    concludeKeep:"Se conservan los términos de {kept} en el balance de cargas y en el balance de masas.",
    concludeDrop:"Se desprecian los de {dropped}: quedan fuera de su zona de predominio a ese pH y su fracción molar es insignificante; sus términos desaparecen del balance de cargas y del balance de masas.",
    checkPosteriori:"Comprobación a posteriori: el pH obtenido cae en la zona que justifica estas simplificaciones; si no fuera así, habría que rehacer el planteamiento sin ellas.",
    concludeCancel:"Ojo: al sustituir el contraión de la sal ([Na⁺] o [X⁻]), su término se cancela con el de la especie mayoritaria añadida. La ecuación queda determinada por las especies adyacentes, que por eso se conservan aunque su concentración sea pequeña.",
    tblNote:"La columna δ está evaluada al pH obtenido; el veredicto indica qué términos se mantienen en el balance de cargas una vez hechas las cancelaciones."
  }
};
/* --- Valenciano --- */
T.va = Object.assign({}, T.es, {
  h1:"Càlcul de pH",
  sub:"Planteja el balanç de càrregues i el de masses amb fraccions molars, justifica les simplificacions amb el diagrama de zones de predomini i compara el resultat amb la resolució numèrica rigorosa.",
  footer1:"Material desenvolupat per la Prof. Yolanda Martín Biosca (Universitat de València) amb el suport de la IA Claude. © 2026. Llicència CC BY-NC-SA 4.0. Este recurs s'ha elaborat gràcies al projecte PIEE4422073, concedit pel Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent de la Universitat de València.",
  ariaLang:"Idioma", ariaTabs:"Tipus de sistema",
  t5:"Practica tu", t5intro:"Ací decidixes tu què es menysprea i calcules el pH. El simulador resoldrà l'equació que isca de les teues decisions i la compararà amb el balanç complet.",
  exModeConfig:"Triar el cas", exModeRandom:"Exercici a l'atzar",
  exLevel:"Nivell", exLevel_facil:"Fàcil", exLevel_medio:"Mitjà", exLevel_dificil:"Difícil",
  exGenerate:"Generar exercici",
  exKind:"Tipus de sistema", exKindAcid:"Àcid feble", exKindBase:"Base feble",
  exKindSalt:"Sal amb hidròlisi", exKindPoly:"Poliprótic o amfòter", exKindBuffer:"Mescla amortidora",
  exStatementTag:"Enunciat",
  exAsSodiumSalt:"(com a sal sòdica)", exAsChlorideSalt:"(com a clorur)",
  exStatementSpecies:"Calcula el pH d'una dissolució de {label} {c} M ({name}).",
  exStatementBuffer:"Calcula el pH d'una dissolució que conté {base} {cb} M i {acid} {ca} M ({name}).",
  exData:"Dades de partida",
  exDecisions:"Les teues decisions",
  exQchar:"1. Abans de simplificar: com serà la dissolució?",
  exCharAcid:"Àcida", exCharBase:"Bàsica", exCharNeutral:"Quasi neutra",
  exQwater:"2. Quin terme de l'aigua menysprees en el balanç de càrregues?",
  exNone:"Cap",
  exQspecies:"3. Marca les espècies que menysprees en els balanços:",
  exQspeciesHint:"Si marques una espècie carregada, s'elimina del balanç de càrregues i del de masses. Si marques una espècie neutra, s'elimina només del balanç de masses (denominador D). El que no marques es conserva.",
  exQph:"4. pH calculat",
  exCheck:"Comprovar", exReset:"Esborrar respostes", exNext:"Un altre exercici", exAgain:"Reintentar",
  exResult:"Correcció",
  exYourEquation:"L'equació que ix de les teues decisions",
  exYourPH:"La teua resposta", exEqPH:"Dóna la teua equació", exNoRoot:"sense arrel",
  exScore:"Encerts",
  exMarkChar:"Caràcter de la dissolució",
  exMarkCharOk:"La previsió és correcta i justifica les simplificacions següents.",
  exMarkCharBad:"La dissolució resulta ser {real}: revisa quina espècie reacciona amb l'aigua i en quina mesura.",
  exMarkWater:"Terme de l'aigua",
  exMarkWaterOk:"Correcte: {term} és menyspreable davant dels altres termes del balanç.",
  exMarkWaterBad:"{term} no es podia menysprear ací: és comparable als altres termes i en llevar-lo canvia el resultat.",
  exMarkWaterNoneRight:"Ben vist: ací cap dels dos termes de l'aigua es podia eliminar.",
  exMarkWaterNoneCould:"És vàlid no simplificar, encara que {term} sí que era menyspreable i l'equació hauria quedat més curta.",
  exBoth:"Tots dos",
  exMarkWaterBothOk:"Correcte: en este cas els dos termes de l'aigua són menyspreables davant dels altres del balanç.",
  exMarkWaterBothBad:"Ací no es podien eliminar els dos termes de l'aigua alhora: en llevar-los canvia el resultat.",
  exMarkWaterCouldBoth:"Vàlid, encara que {term} també era menyspreable: eliminant-los tots dos l'equació hauria quedat més curta.",
  exMarkWaterNoneCouldBoth:"És vàlid no simplificar, encara que ací els dos termes de l'aigua eren menyspreables i l'equació hauria quedat molt més curta.",
  exMarkSpecies:"Terme de {term}",
  exMarkSpeciesOk:"Ben menyspreat: suposa el {pct} del seu costat del balanç.",
  exMarkSpeciesBad:"No es podia menysprear: suposa el {pct} del seu costat, i sense ell l'equació deixa de donar el resultat correcte.",
  exMarkSpeciesCould:"L'has conservat, cosa que és vàlida, però era menyspreable ({pct} del seu costat).",
  exMarkSpeciesKeptOk:"Ben conservat: suposa el {pct} del seu costat del balanç.",
  exMarkSpeciesOkMB:"Ben menyspreat en el balanç de masses: la seua fracció molar és {pct}.",
  exMarkSpeciesBadMB:"No es podia menysprear en el balanç de masses: la seua fracció molar és {pct}, massa gran.",
  exMarkSpeciesCouldMB:"L'has conservat, cosa que és vàlida, però era menyspreable en el balanç de masses ({pct}).",
  exMarkSpeciesKeptOkMB:"Ben conservat en el balanç de masses: la seua fracció molar és {pct}.",
  exMarkDenom:"Denominador de les fraccions molars",
  exMarkDenomOk:"La simplificació és vàlida: baixa el grau de l'equació sense canviar el resultat.",
  exMarkDenomBad:"Ací no es podia truncar el denominador: els termes eliminats sí que compten a eixe pH.",
  exMarkDenomCould:"És vàlid no simplificar-lo, encara que podies haver-ho fet i l'equació hauria baixat de grau.",
  exMarkDenomKeptOk:"Bé: en este cas el denominador complet és necessari.",
  exMarkDenomNothing:"En este sistema no hi ha res a truncar: totes les espècies intervenen, així que el denominador és el mateix de les dues formes.",
  exMarkPH:"Valor del pH",
  exMarkPHOk:"Coincidix amb el del balanç complet.",
  exMarkPHOwnEq:"Has resolt bé la teua equació, però les simplificacions de partida la van desviar del resultat correcte.",
  exMarkPHBad:"El balanç complet dóna pH = {real}. Revisa la resolució de l'equació.",
  exVerdictOk:"Exercici correcte",
  exVerdictOkBody:"Les simplificacions que has fet són admissibles i el pH coincidix amb el del balanç complet.",
  exVerdictBad:"Revisa el plantejament",
  exVerdictBadBody:"Compara les tres columnes: si la teua equació dóna un pH distint del balanç complet, el problema està en les simplificacions; si coincidixen i la teua resposta no, el problema està en resoldre l'equació.",
  exCalcByQ:"Qui calcula el pH?",
  exCalcByStudent:"El calcule jo", exCalcBySim:"El calcula el simulador",
  exCalcByStudentHint:"Fas les teues simplificacions, resols l'equació i escrius el pH. El simulador corregeix les dues coses.",
  exCalcBySimHint:"Només decideixes les simplificacions: el simulador resol l'equació que en resulta i la compara amb el balanç complet, perquè comproves si les teues simplificacions són correctes.",
  exCheckSim:"Calcular el pH amb les meues simplificacions",
  exSimResult:"Resultat de les teues simplificacions",
  exSimPH:"pH amb les teues simplificacions",
  exSimGood:"<b>Les teues simplificacions són correctes:</b> l'equació simplificada reprodueix el pH del balanç complet (ΔpH = {d}).",
  exSimAcceptable:"<b>Les teues simplificacions són acceptables:</b> el pH es desvia només {d} unitats del balanç complet, dins del marge admés (0,1).",
  exSimBad:"<b>Les teues simplificacions desvien el pH {d} unitats</b> respecte del balanç complet. Davall tens quina decisió ho provoca i per què.",
  exSimNoRoot:"<b>Amb estes simplificacions l'equació no té solució amb sentit químic:</b> has eliminat algun terme imprescindible del balanç. Davall tens quin i per què.",
  exSimCharWhy:"Per a anticipar-ho, situa l'espècie de partida en el diagrama de zones de predomini: si és la forma àcida d'un parell (cedeix protons a l'aigua), la dissolució serà àcida; si és la forma bàsica (en capta), bàsica; si és amfòtera, depén de a quin costat de pH 7 queda el punt mitjà dels seus dos pK<sub>a</sub>.",
  exSimCharWindow:"A més, el caràcter previst influeix en el càlcul: el simulador busca la solució de la teua equació en la zona de pH que has anticipat.",
  exSimWhyHAcid:"La dissolució és àcida (pH ≈ {ph}): [H⁺] és l'ió de l'aigua que abunda i amb ell s'equilibra el balanç de càrregues. En medi àcid el que es menysprea és [OH⁻].",
  exSimWhyOHBase:"La dissolució és bàsica (pH ≈ {ph}): [OH⁻] és l'ió de l'aigua que abunda i amb ell s'equilibra el balanç de càrregues. En medi bàsic el que es menysprea és [H⁺].",
  exSimWhyNear:"La dissolució queda tan a prop de la neutralitat (pH ≈ {ph}) que [H⁺] i [OH⁻] són del mateix ordre: {term}, encara que siga el minoritari, no és menyspreable (l'autoprotòlisi de l'aigua compta).",
  exSimWhyMinority:"{term} és l'ió minoritari de l'aigua (pH ≈ {ph}), però ací els altres termes del seu costat del balanç són encara més menuts, així que no es pot menysprear davant d'ells.",
  exSimWhyBothAcid:"La dissolució és àcida (pH ≈ {ph}): [H⁺] s'ha de conservar. Menysprear els dos termes de l'aigua només és possible quan el pH el fixen espècies molt més concentrades que [H⁺] i [OH⁻] (per exemple, en un tampó o en un amfòter concentrat).",
  exSimWhyBothBase:"La dissolució és bàsica (pH ≈ {ph}): [OH⁻] s'ha de conservar. Menysprear els dos termes de l'aigua només és possible quan el pH el fixen espècies molt més concentrades que [H⁺] i [OH⁻] (per exemple, en un tampó o en un amfòter concentrat).",
  exSimWhySpPred:"A pH ≈ {ph}, {sp} és precisament l'espècie <b>predominant</b> (la seua zona va de pH {lo} a {hi} en el diagrama): mai no es pot menysprear.",
  exSimWhySpNear:"El pH (≈ {ph}) queda només a {d} unitats del pK<sub>a</sub> = {pk} que separa {sp} de {adj}. Una espècie només és menyspreable quan el pH queda almenys a 2 unitats dels pK<sub>a</sub> que limiten la seua zona en el diagrama (a eixa distància la seua fracció ja és menor de l'1 %); ací està massa a prop i suposa el {pct}.",
  exSimImpact:"Només per este error, el pH eixiria {bad} en lloc de {ok}.",
  exSimImpactNoRoot:"Només amb este error, l'equació ja no tindria solució amb sentit químic.",
  exSimCombined:"Cada simplificació per separat és admissible, però <b>juntes acumulen un error de ΔpH = {d}</b>. Convé conservar algun dels termes que estaven en el límit.",
  exSimLucky:"<b>El pH ix semblant al del balanç complet (ΔpH = {d}), però alguna simplificació no està justificada.</b> En este cas l'error numèric és menut, però el plantejament no és correcte: revisa les decisions marcades en roig.",
  exSimSpeciesBad:"No es podia menysprear: suposa el {pct} del seu costat del balanç de càrregues (per a menysprear un terme ha de quedar per davall d'un 1 %).",
  exSimSpeciesBadMB:"No es podia menysprear en el balanç de masses: la seua fracció molar és {pct}, per damunt de l'1 %.",
  exSimVerdictOk:"Simplificacions correctes",
  exSimVerdictOkBody:"Les simplificacions que has proposat són admissibles: l'equació simplificada dóna el mateix pH que el balanç complet.",
  exSimVerdictBadBody:"Revisa les decisions marcades en roig: cadascuna indica per què no era vàlida i quant canvia el pH per si sola.",
  t1:"Àcids i bases forts i febles", t2:"Sistemes poliprótics i amfòters",
  t3:"Mescles amortidores", t4:"Sals i mescles de dos àcids/bases",
  t1intro:"Dissolució d'un únic àcid o base, fort o feble, monoprótic.",
  t2intro:"Dissolució d'un àcid/base poliprótic o d'una de les seues espècies (incloses les sals amb hidròlisi i les espècies amfòteres).",
  t3intro:"Mescla d'un àcid feble i la seua base conjugada (o una base feble i el seu àcid conjugat) en qualsevol proporció.",
  t4intro:"Sal senzilla amb hidròlisi, o mescla de dos àcids (o dos bases) de distinta força.",
  modeGuided:"Guiat pas a pas", modeReveal:"Calculadora directa",
  lblCompound:"Compost", lblAcidBase:"Sistema àcid-base", lblConcentration:"Concentració, C (M)",
  lblState:"Espècie afegida", lblPair:"Parell conjugat (amortidor)",
  lblConcBase:"Concentració de la base, C<sub>b</sub> (M)", lblConcAcid:"Concentració de l'àcid, C<sub>a</sub> (M)",
  optCustomAcid:"Altre: àcid feble (Ka lliure)", optCustomBase:"Altre: base feble (Kb lliure)", optCustomPoly:"Altre: àcid poliprótic (Ka lliures)",
  lblPka:"pK<sub>a</sub>", lblPkb:"pK<sub>b</sub>", lblNumProtons:"Nre. de protons àcids",
  grpStrongAcid:"Àcids forts", grpStrongBase:"Bases fortes", grpWeakAcid:"Àcids febles", grpWeakBase:"Bases febles", grpPoly:"Sistemes poliprótics", grpOther:"Altre / entrada lliure",
  grpSaltOfAcid:"Sals d'àcid feble i base forta", grpSaltOfBase:"Sals de base feble i àcid fort",
  lblSalt:"Sal",
  exStatementSalt:"Calcula el pH d'una dissolució de {name} ({formula}) {c} M.",
  lblSaltMode:"Tipus de cas", optSalt:"Sal amb hidròlisi", optMix:"Mescla de dos àcids o dos bases",
  lblMixType:"Mescla de…", optMixAcids:"dos àcids", optMixBases:"dos bases",
  lblCompoundA:"Component A", lblCompoundB:"Component B", lblConcA:"C<sub>A</sub> (M)", lblConcB:"C<sub>B</sub> (M)",
  denomLabel:"Denominador de les fraccions molars",
  denomFull:"Complet", denomSimple:"Simplificat",
  tagMassMarked:"Simplificació sobre el balanç de masses",
  tagMassSimplified:"Balanç de masses simplificat",
  tagDenomMarked:"Simplificació del denominador",
  tagDenomSimplified:"Denominador simplificat",
  denomNote:"Si només es compten les espècies de la zona de pH suposada, el balanç de masses i el denominador de les fraccions molars perden termes, i l'equació final baixa de grau.",
  denomNothing:"En este sistema no hi ha res a simplificar en el denominador: totes les espècies intervenen en l'equilibri.",
  degreeLabel:"Grau de l'equació",
  stepAssume:"4. Suposicions químiques i simplificació",
  stepEquation:"5. Equació resultant i resolució",
  tagCBMarked:"Simplificació sobre el balanç de càrregues",
  tagCBSimplified:"Balanç de càrregues simplificat",
  tagSubstituted:"Substitució de les fraccions molars",
  tagDeveloped:"Equació desenvolupada",
  tagPolyNum:"Equació final amb els valors numèrics",
  tagEqFinalBoth:"Equació desenvolupada (amb constants i amb valors numèrics)",
  waterKeepHAcid:"Com que s'espera un pH àcid, <b>[H⁺] no es pot menysprear</b>: es conserva en el balanç de càrregues.",
  waterKeepOHBase:"Com que s'espera un pH bàsic, <b>[OH⁻] no es pot menysprear</b>: es conserva en el balanç de càrregues.",
  dropWaterOH:"Com que la dissolució és àcida, [OH⁻] ≪ [H⁺]: el terme <b>[OH⁻]</b> de l'aigua es menysprea davant de la resta del balanç de càrregues.",
  dropWaterH:"Com que la dissolució és bàsica, [H⁺] ≪ [OH⁻]: el terme <b>[H⁺]</b> de l'aigua es menysprea davant de la resta del balanç de càrregues.",
  dropWaterBoth:"En una dissolució amortidora el pH queda pròxim al pK<sub>a</sub> del parell i tant [H⁺] com [OH⁻] són molt menors que C<sub>a</sub> i C<sub>b</sub>: els termes <b>[H⁺]</b> i <b>[OH⁻]</b> de l'aigua es menyspreen davant dels altres en el balanç de càrregues.",
  dropWaterBothAmphoteric:"El pH d'una espècie amfòtera queda fixat pels seus dos equilibris adjacents i, llevat que la dissolució estiga molt diluïda, és pràcticament independent de C: tant <b>[H⁺]</b> com <b>[OH⁻]</b> de l'aigua resulten menyspreables davant de la resta del balanç de càrregues, i el resultat s'aproxima a pH ≈ ½(pK<sub>a</sub> + pK<sub>a</sub>′) dels dos equilibris que la limiten.",
  dropFar:"Les espècies allunyades de la zona de pH suposada ({dropped}) tenen δ ≈ 0: els seus termes es menyspreen tant en el balanç de càrregues com en el balanç de masses.",
  keepNearExtensive:"Es conserven {kept}: a esta concentració coexisteixen en quantitat apreciable el parell àcid-base conjugat, així que cap dels dos es pot menysprear en cap dels dos balanços.",
  keepNear:"Es conserven {kept}: l'espècie majoritària en eixa zona i les adjacents, que són les que intervenen en l'equilibri i apareixen tant en el balanç de càrregues com en el balanç de masses.",
  bandLabel:"pH suposat",
  tblReason:"Motiu",
  reasonPredominant:"predomina en la zona suposada",
  reasonAdjacent:"adjacent: es forma en reaccionar amb l'aigua",
  reasonAddedCheck:"no adjacent, però el pH queda a prop del seu pK<sub>a</sub>: la seua fracció molar no és menyspreable a esta concentració",
  noteSpeciesAdded:"<b>Comprovació de la simplificació:</b> a esta concentració el pH al qual s'arriba queda prou a prop del pK<sub>a</sub> que separa {added} de l'espècie adjacent perquè el seu pes en el balanç supere l'1 %. Per això <b>no es pot menysprear</b> i es conserva en els dos balanços, encara que no siga adjacent a l'espècie de partida.",
  reasonFar:"lluny de la zona suposada: δ ≈ 0",
  reasonNeutral:"sense càrrega: no apareix en el balanç de càrregues",
  noFractions:"L'electròlit és fort: està totalment dissociat i no hi ha fraccions molars a plantejar.",
  noRoot:"Amb estes suposicions l'equació no té solució en l'interval de pH estudiat: cal revisar el plantejament.",
  checkTitle:"Comprovació a posteriori. Concentracions de totes les espècies a pH = {ph}",
  checkBodyNone:"Amb el pH calculat: [H⁺] = {h} M i [OH⁻] = {oh} M. No s'han menyspreat espècies del sistema.",
  checkDroppedTitle:"Concentracions de totes les espècies a pH = {ph}",
  checkDroppedOk:"Les espècies menyspreades tenen concentracions ≪ C: la simplificació està justificada.",
  checkDroppedWarn:"Alguna espècie menyspreada té concentració apreciable: la simplificació pot no ser vàlida.",
  checkAllKept:"No s'ha menyspreat cap espècie.",
  tblStatus:"Estat", keptLabel:"conservada", droppedLabel:"menyspreada",
  stepSpecies:"1. Espècies en dissolució", stepCharge:"2. Balanç de càrregues i de masses", stepMass:"3. Fraccions molars", stepSimplify:"5. Equació simplificada i resolució", stepResult:"6. Resultat i comparació",
  speciesPresent:"Espècies presents en l'equilibri:",
  saltOriginNote:"La sal <b>{formula}</b> es dissol en aigua dissociant-se completament. L'ió <b>{ion}</b> no participa en cap equilibri àcid-base: és un ió espectador que apareix en el balanç de càrregues amb una concentració igual a la de la sal.",
  chargeBalanceTag:"Balanç de càrregues", massBalanceTag:"Balanç de masses", substitutionTag:"Equació en [H⁺] després de substituir",
  simplifiedTag:"Simplificació aplicada", exactTag:"Resolució rigorosa (numèrica)",
  simpWeakAttempt1:"Se suposa que la dissociació és petita davant de C (x ≪ C): [H⁺] = √(Ka·C).",
  simpBaseAttempt1:"Se suposa que la dissociació és petita davant de C (x ≪ C): [OH⁻] = √(Kb·C).",
  simpEscalateAcid:"x representa el {pct}% de C: l'aproximació x ≪ C no és vàlida. Es resol l'equació de 2n grau [H⁺]² + Ka[H⁺] − KaC = 0 sense eixa simplificació (encara es menysprea l'autoprotòlisi de l'aigua).",
  simpEscalateBase:"x representa el {pct}% de C: l'aproximació x ≪ C no és vàlida. Es resol l'equació de 2n grau [OH⁻]² + Kb[OH⁻] − KbC = 0 sense eixa simplificació (encara es menysprea l'autoprotòlisi de l'aigua).",
  simpPolyFirst:"En un àcid poliprótic, si pKa₁ ≪ pKa₂ (i següents), la primera dissociació domina l'equilibri: es tracta com un àcid monoprótic amb Ka₁.",
  simpPolyLastBase:"L'espècie totalment desprotonada es comporta com una base feble davant l'aigua; s'usa Kb = Kw/Ka de l'últim equilibri.",
  simpAmphoteric:"Per a una espècie amfòtera el pH no depén (dins dels límits de validesa) de la concentració: pH ≈ ½(pKa_ant + pKa_seg), la mitjana dels dos pKa que l'envolten.",
  simpBuffer:"Equació de Henderson–Hasselbalch: pH = pKa + log([base]/[àcid]), menyspreant la dissociació/hidròlisi addicional d'ambdues formes.",
  simpStrong:"Se suposa dissociació completa de l'electròlit fort i es menysprea l'autoprotòlisi de l'aigua.",
  simpMixDominant:"El component amb major Ka·C (o el fort, si n'hi ha) domina l'equilibri; es calcula el pH com si l'altre component no hi fóra present.",
  validOkTitle:"Suposicions vàlides", validOkBody:"El pH obtingut del balanç simplificat coincideix amb el del balanç complet: les espècies menyspreades ho eren realment i el terme de l'aigua es podia eliminar.",
  validBadTitle:"Suposicions no vàlides", validBadBody:"El pH obtingut s'aparta del que dóna el balanç complet: alguna espècie menyspreada no ho era, o el terme de l'aigua no es podia eliminar. Cal refer el plantejament conservant eixos termes.",
  cardSimpTitle:"pH del balanç simplificat", cardExactTitle:"pH del balanç complet",
  errorLabel:"Diferència", speciesOf:"Espècie:", concOf:"C =",
  btnPrev:"◂ Anterior", btnNext:"Següent ▸", btnRestart:"Reiniciar", btnRevealAll:"Veure tota la resolució",
  stepOf:"Pas {n} de {total}",
  lblStrongAcidExtra:"Àcid fort addicional (opcional)", lblStrongBaseExtra:"Base forta addicional (opcional)",
  noneOpt:"— cap —",
  dominantLabel:"Component dominant", otherLabel:"Component minoritari", checkLabel:"Comprovació",
  checkOk:"La seua contribució a [H⁺] (o [OH⁻]) és menyspreable davant de la del component dominant: la simplificació és raonable.",
  checkBad:"La seua contribució no és menyspreable: revisa la resolució rigorosa, que sí que té en compte ambdós equilibris simultàniament.",
  exampleBadge:"Exemple de partida — canvia les dades per a calcular el teu propi cas.",
  unitM:"mol/L",
  noteWeakAcidCB:"(amb [OH⁻] menyspreable davant de [H⁺])",
  noteWeakBaseCB:"(amb [H⁺] menyspreable davant de [OH⁻])",
  mbPolyText:"Fraccions molars δᵢ del sistema (segons la Taula 2); Σδᵢ = 1, [espècieᵢ] = δᵢ·C",
  subPolyText:"Equació en [H⁺] obtinguda en substituir cada δᵢ·C al balanç de càrregues anterior",
  saltMbText:"[Na⁺] o [X⁻] = C = {c}  (contraió espectador de la sal, no participa en l'equilibri)",
  saltSubOH:"[OH⁻] ≈ √(Kb·C), amb Kb = Kw/Ka",
  saltSubH:"[H⁺] ≈ √(Ka·C)",
  subMixText:"Es resol primer suposant que només existeix el component dominant, i després es comprova la contribució del component minoritari.",
  constLabel:"Tipus de constants",
  constKa:"Acidesa (Ka)", constBeta:"Protonació (K, β)",
  stepJustify:"4. Justificació de les simplificacions",
  diagramTag:"Diagrama de zones de predomini",
  deltaDefTag:"Definició de les fraccions molars",
  deltaExprTag:"Expressions de les fraccions molars",
  deltaBothTag:"Fraccions molars: definició i expressions",
  tagHenderson:"Equació de Henderson-Hasselbalch",
  hendersonNote:"Amb aquestes simplificacions el balanç es redueix a [H⁺] = K<sub>a</sub>·C<sub>a</sub>/C<sub>b</sub>, que prenent logaritmes és l'equació de Henderson-Hasselbalch.",
  hendersonNotApplicable:"L'equació de Henderson-Hasselbalch <b>no és aplicable</b> en estes condicions.",
  hendersonNotApplicableRatio:"La raó C<sub>b</sub>/C<sub>a</sub> = {ratio} està fora de l'interval [0,1 ; 10] (equival a |pH − pK<sub>a</sub>| > 1): l'error de l'aproximació és apreciable. Es mostra l'equació exacta obtinguda del balanç de càrregues.",
  hendersonNotApplicableDilute:"La dissolució és tan diluïda que la contribució de l'aigua al balanç de càrregues no és menyspreable. Es mostra l'equació exacta obtinguda del balanç de càrregues.",
  waterKeepHAmph:"<b>No es pot menysprear [H⁺]</b>: al pH al qual s'arriba, [H⁺] és comparable a [{vs}], l'espècie adjacent amb la qual competeix en el balanç de càrregues. La causa és que C no és molt major que la K<sub>a</sub> del parell {vs}/{sp} (C/K<sub>a</sub> = {r}): eixe parell és prou àcid perquè, a esta concentració, {vs} quasi no es forme, i els H⁺ que cedeix {sp} no queden compensats per ell.",
  waterKeepOHAmph:"<b>No es pot menysprear [OH⁻]</b>: al pH al qual s'arriba, [OH⁻] és comparable a [{vs}], l'espècie adjacent amb la qual competeix en el balanç de càrregues. Ocorre perquè C·K<sub>a</sub> del parell {sp}/{vs} no és molt major que K<sub>w</sub> (C·K<sub>a</sub>/K<sub>w</sub> = {r}): l'acidesa de {sp} és tan feble, o la dissolució tan diluïda, que l'autoprotòlisi de l'aigua hi competeix.",
  waterDropAmph:"Es menysprea <b>[{term}]</b>: al pH al qual s'arriba és molt menor que [{vs}], l'espècie adjacent amb la qual competeix en el balanç de càrregues.",
  waterKeepHBuf:"<b>No es pot menysprear [H⁺]</b>: al pH al qual s'arriba no és molt menor que C<sub>a</sub> i C<sub>b</sub> (el medi és massa àcid per a eixes concentracions), així que modifica apreciablement les concentracions del parell conjugat.",
  waterKeepOHBuf:"<b>No es pot menysprear [OH⁻]</b>: al pH al qual s'arriba no és molt menor que C<sub>a</sub> i C<sub>b</sub> (el medi és massa bàsic per a eixes concentracions), així que modifica apreciablement les concentracions del parell conjugat.",
  waterKeepBothBuf:"<b>No es poden menysprear ni [H⁺] ni [OH⁻]</b>: C<sub>a</sub> i C<sub>b</sub> són tan baixes que cap dels dos termes de l'aigua és molt menor que elles. La causa és la dilució: l'autoprotòlisi de l'aigua competeix amb el parell conjugat.",
  waterDropBuf:"Es menysprea <b>[{term}]</b>: al pH al qual s'arriba és molt menor que C<sub>a</sub> i C<sub>b</sub>.",
  strongDiluteWarning:"La dissolució és tan diluïda que <b>la contribució de l'aigua al balanç de càrregues no és menyspreable</b>: ni [H⁺] ni [OH⁻] procedents de l'autoprotòlisi de l'aigua es poden descartar davant de la resta de termes. Es conserven tots dos i es resol el balanç de càrregues complet (equivalent a l'equació exacta).",
  constantsTag:"Constants del sistema",
  equationTag:"Equació simplificada",
  expectExtensiveAcid:"Continua sent un àcid feble (la seua Ka no canvia), però a esta concentració el quocient C/Ka no és gran: una fracció apreciable es dissocia i no es pot suposar que la forma protonada continue predominant gairebé per complet. El pH s'acostarà al que donaria la dissociació completa i pot quedar més enllà del pKa.",
  expectExtensiveBase:"Continua sent una base feble (la seua Kb no canvia), però a esta concentració el quocient C/Kb no és gran: una fracció apreciable reacciona amb l'aigua i no es pot suposar que la forma sense protonar continue predominant gairebé per complet. El pH s'acostarà al que donaria la reacció completa i pot quedar més enllà del pKa.",
  noteExtensiveAcid:"C/K<sub>a</sub> = {ratio} (criteri: si C/K<sub>a</sub> ≫ 100, la fracció dissociada α ≈ √(K<sub>a</sub>/C) ≪ 1 i pot suposar-se que tot l'àcid roman sense dissoldre's; ací eixe quocient és menut, la qual cosa indica que la dissociació és extensa i no pot menysprear-se).",
  noteExtensiveBase:"C/K<sub>b</sub> = {ratio} (criteri: si C/K<sub>b</sub> ≫ 100, la fracció que reacciona amb l'aigua α ≈ √(K<sub>b</sub>/C) ≪ 1 i pot suposar-se que la base roman intacta; ací eixe quocient és menut, la qual cosa indica que la reacció amb l'aigua és extensa i no pot menysprear-se).",
  reasonMainDissociated:"es dissocia en bona part a esta concentració",
  reasonMainHydrolysed:"reacciona amb l'aigua en bona part a esta concentració",
  reasonConjugateSignificant:"es forma en quantitat apreciable",
  expectStrongAcid:"Àcid fort totalment dissociat: el pH serà àcid i el fixa directament C, llevat que la dissolució siga molt diluïda.",
  expectStrongBase:"Base forta totalment dissociada: el pH serà bàsic i el fixa directament C, llevat que la dissolució siga molt diluïda.",
  expectWeakAcid:"Dissolució d'un àcid feble: el pH serà àcid, en la zona de predomini de la forma protonada del sistema.",
  expectWeakBase:"Dissolució d'una base feble: el pH serà bàsic, en la zona de predomini de la forma no protonada del sistema.",
  expectPolyAcid:"Àcid poliprótic sense neutralitzar: el pH serà àcid i quedarà en la zona de predomini de la forma totalment protonada, on només la primera dissociació és rellevant.",
  expectPolyBase:"Espècie totalment desprotonada: capta protons de l'aigua, així que el pH serà bàsic, en la zona de predomini d'eixa espècie o de l'adjacent.",
  expectAmphoteric:"Espècie amfòtera: el pH quedarà entre els dos pKa que delimiten la seua zona de predomini, aproximadament en el punt mitjà.",
  expectBuffer:"Mescla amortidora: el pH quedarà dins de la zona de predomini del parell conjugat, pròxim al seu pKa.",
  expectSaltAcid:"Sal de base feble i àcid fort: el catió cedeix protons a l'aigua, així que el pH serà àcid.",
  expectSaltBase:"Sal d'àcid feble i base forta: l'anió capta protons de l'aigua, així que el pH serà bàsic.",
  expectMixAcids:"Mescla de dos àcids: la dissolució serà àcida, amb les dues formes protonades en la seua zona de predomini; en el balanç es conserven ambdós sistemes i és l'àcid més fort el que acaba fixant el pH.",
  expectMixBases:"Mescla de dos bases: la dissolució serà bàsica, amb les dues formes no protonades en la seua zona de predomini; en el balanç es conserven ambdós sistemes i és la base més forta la que acaba fixant el pH.",
  predominantAt:"A pH = {ph} l'espècie predominant és {sp} (δ = {d}).",
  tblSpecies:"Espècie", tblDelta:"δ", tblConc:"Concentració (M)", tblVerdict:"En el balanç de càrregues", tblVerdictMass:"En el balanç de masses", tblDroppedOk:"¿Menyspreable?",
  droppedInBoth:"BC i BM", droppedInMassOnly:"només BM", droppedInCBOnly:"només BC",
  negligible:"menyspreable", notNegligible:"es conserva", neutralSpecies:"no té càrrega",
  waterJustAcid:"A eixe pH, [OH⁻] = {oh} M davant de [H⁺] = {h} M: el terme de l'aigua és menyspreable i s'elimina del balanç de càrregues.",
  waterJustBase:"A eixe pH, [H⁺] = {h} M davant de [OH⁻] = {oh} M: el terme [H⁺] és menyspreable davant del de l'aigua i s'elimina del balanç de càrregues.",
  waterJustBoth:"A eixe pH, [H⁺] = {h} M i [OH⁻] = {oh} M són menyspreables davant de les concentracions analítiques del sistema: ambdós termes s'eliminen del balanç de càrregues.",
  waterJustNo:"A eixe pH, [H⁺] = {h} M i [OH⁻] = {oh} M són del mateix ordre: l'autoprotòlisi de l'aigua no es pot menysprear i cal resoldre l'equació completa.",
  concludeKeep:"Es conserven els termes de {kept} en el balanç de càrregues i en el balanç de masses.",
  concludeDrop:"Es menyspreen els de {dropped}: queden fora de la seua zona de predomini a eixe pH i la seua fracció molar és insignificant; els seus termes desapareixen del balanç de càrregues i del balanç de masses.",
  checkPosteriori:"Comprovació a posteriori: el pH obtingut cau en la zona que justifica estes simplificacions; si no fóra així, caldria refer el plantejament sense elles.",
  concludeCancel:"Compte: en substituir el contraió de la sal ([Na⁺] o [X⁻]), el seu terme es cancel·la amb el de l'espècie majoritària afegida. L'equació queda determinada per les espècies adjacents, que per això es conserven encara que la seua concentració siga petita.",
  tblNote:"La columna δ està avaluada al pH obtingut; el veredicte indica quins termes es mantenen en el balanç de càrregues una vegada fetes les cancel·lacions."
});
/* --- English --- */
T.en = Object.assign({}, T.es, {
  h1:"pH calculation",
  sub:"Set up the charge balance and the mass balance with mole fractions, justify the simplifications with the predominance-zone diagram, and compare the result with the rigorous numerical solution.",
  footer1:"Material developed by Prof. Yolanda Martín Biosca (Universitat de València) with the support of the AI Claude. © 2026. Licensed under CC BY-NC-SA 4.0. This resource was produced thanks to project PIEE4422073, awarded by the Vicerectorat d'Estudiantat, Transformació Educativa i Formació Permanent (Vice-Rectorate for Student Affairs, Educational Transformation and Continuing Education) of the Universitat de València.",
  ariaLang:"Language", ariaTabs:"System type",
  t5:"Your turn", t5intro:"Here you decide what to drop and you work out the pH. The simulator will solve the equation your decisions lead to and compare it with the complete balance.",
  exModeConfig:"Choose the case", exModeRandom:"Random exercise",
  exLevel:"Level", exLevel_facil:"Easy", exLevel_medio:"Medium", exLevel_dificil:"Hard",
  exGenerate:"New exercise",
  exKind:"System type", exKindAcid:"Weak acid", exKindBase:"Weak base",
  exKindSalt:"Hydrolysing salt", exKindPoly:"Polyprotic or amphoteric", exKindBuffer:"Buffer mixture",
  exStatementTag:"Problem",
  exAsSodiumSalt:"(as its sodium salt)", exAsChlorideSalt:"(as the chloride)",
  exStatementSpecies:"Calculate the pH of a {c} M solution of {label} ({name}).",
  exStatementBuffer:"Calculate the pH of a solution containing {base} {cb} M and {acid} {ca} M ({name}).",
  exData:"Given data",
  exDecisions:"Your decisions",
  exQchar:"1. Before simplifying: what will the solution be like?",
  exCharAcid:"Acidic", exCharBase:"Basic", exCharNeutral:"Nearly neutral",
  exQwater:"2. Which water term do you drop from the charge balance?",
  exNone:"Neither",
  exQspecies:"3. Tick the species you drop from the balances:",
  exQspeciesHint:"Dropping a charged species removes it from both the charge balance and the mass balance. Dropping an uncharged species removes it from the mass balance only (denominator D). Anything you leave unticked is kept.",
  exQph:"4. Calculated pH",
  exCheck:"Check", exReset:"Clear answers", exNext:"Another exercise", exAgain:"Try again",
  exResult:"Marking",
  exYourEquation:"The equation your decisions lead to",
  exYourPH:"Your answer", exEqPH:"Your equation gives", exNoRoot:"no root",
  exScore:"Correct",
  exMarkChar:"Character of the solution",
  exMarkCharOk:"The prediction is right and it justifies the simplifications that follow.",
  exMarkCharBad:"The solution turns out to be {real}: check which species reacts with water, and how far.",
  exMarkWater:"Water term",
  exMarkWaterOk:"Correct: {term} is negligible against the other terms of the balance.",
  exMarkWaterBad:"{term} could not be dropped here: it is comparable to the other terms and removing it changes the result.",
  exMarkWaterNoneRight:"Well spotted: neither water term could be removed here.",
  exMarkWaterNoneCould:"Not simplifying is valid, although {term} was negligible and the equation would have been shorter.",
  exBoth:"Both",
  exMarkWaterBothOk:"Correct: here both water terms are negligible against the rest of the balance.",
  exMarkWaterBothBad:"Both water terms could not be removed at once here: dropping them changes the result.",
  exMarkWaterCouldBoth:"Valid, although {term} was negligible too: dropping both would have given a shorter equation.",
  exMarkWaterNoneCouldBoth:"Not simplifying is valid, although both water terms were negligible here and the equation would have been much shorter.",
  exMarkSpecies:"Term for {term}",
  exMarkSpeciesOk:"Correctly dropped: it accounts for {pct} of its side of the balance.",
  exMarkSpeciesBad:"It could not be dropped: it accounts for {pct} of its side, and without it the equation no longer gives the right result.",
  exMarkSpeciesCould:"You kept it, which is valid, but it was negligible ({pct} of its side).",
  exMarkSpeciesKeptOk:"Correctly kept: it accounts for {pct} of its side of the balance.",
  exMarkSpeciesOkMB:"Correctly dropped from the mass balance: its mole fraction is {pct}.",
  exMarkSpeciesBadMB:"It could not be dropped from the mass balance: its mole fraction is {pct}, too large.",
  exMarkSpeciesCouldMB:"You kept it, which is valid, but it was negligible in the mass balance ({pct}).",
  exMarkSpeciesKeptOkMB:"Correctly kept in the mass balance: its mole fraction is {pct}.",
  exMarkDenom:"Denominator of the mole fractions",
  exMarkDenomOk:"The simplification is valid: it lowers the degree of the equation without changing the result.",
  exMarkDenomBad:"The denominator could not be truncated here: the removed terms do count at that pH.",
  exMarkDenomCould:"Not simplifying it is valid, although you could have, and the equation would have dropped in degree.",
  exMarkDenomKeptOk:"Good: the complete denominator is needed in this case.",
  exMarkDenomNothing:"There is nothing to truncate in this system: every species takes part, so the denominator is the same either way.",
  exMarkPH:"pH value",
  exMarkPHOk:"It matches the complete balance.",
  exMarkPHOwnEq:"You solved your own equation correctly, but the initial simplifications took it away from the right answer.",
  exMarkPHBad:"The complete balance gives pH = {real}. Check how you solved the equation.",
  exVerdictOk:"Exercise correct",
  exVerdictOkBody:"The simplifications you made are acceptable and the pH matches the complete balance.",
  exVerdictBad:"Check the approach",
  exVerdictBadBody:"Compare the three columns: if your equation gives a different pH from the complete balance, the problem is in the simplifications; if they agree and your answer does not, the problem is in solving the equation.",
  exCalcByQ:"Who calculates the pH?",
  exCalcByStudent:"I calculate it", exCalcBySim:"The simulator calculates it",
  exCalcByStudentHint:"You make your simplifications, solve the equation and enter the pH. The simulator marks both.",
  exCalcBySimHint:"You only choose the simplifications: the simulator solves the resulting equation and compares it with the full balance, so you can check whether your simplifications are right.",
  exCheckSim:"Calculate the pH with my simplifications",
  exSimResult:"Result of your simplifications",
  exSimPH:"pH with your simplifications",
  exSimGood:"<b>Your simplifications are correct:</b> the simplified equation reproduces the pH of the full balance (ΔpH = {d}).",
  exSimAcceptable:"<b>Your simplifications are acceptable:</b> the pH deviates only {d} units from the full balance, within the accepted margin (0.1).",
  exSimBad:"<b>Your simplifications shift the pH by {d} units</b> from the full balance. Below you can see which decision causes it and why.",
  exSimNoRoot:"<b>With these simplifications the equation has no chemically meaningful solution:</b> you have removed an essential term from the balance. Below you can see which one and why.",
  exSimCharWhy:"To anticipate it, place the starting species on the predominance diagram: if it is the acidic form of a pair (it gives protons to water) the solution will be acidic; if it is the basic form (it takes them), basic; if it is amphoteric, it depends on which side of pH 7 the midpoint of its two pK<sub>a</sub> values lies.",
  exSimCharWindow:"The predicted character also affects the calculation: the simulator looks for the solution of your equation in the pH region you anticipated.",
  exSimWhyHAcid:"The solution is acidic (pH ≈ {ph}): [H⁺] is the abundant water ion and it is what balances the charge balance. In acidic medium it is [OH⁻] that is neglected.",
  exSimWhyOHBase:"The solution is basic (pH ≈ {ph}): [OH⁻] is the abundant water ion and it is what balances the charge balance. In basic medium it is [H⁺] that is neglected.",
  exSimWhyNear:"The solution is so close to neutrality (pH ≈ {ph}) that [H⁺] and [OH⁻] are of the same order: {term}, although it is the minor one, is not negligible (water autoprotolysis matters).",
  exSimWhyMinority:"{term} is the minor water ion (pH ≈ {ph}), but here the other terms on its side of the balance are even smaller, so it cannot be neglected against them.",
  exSimWhyBothAcid:"The solution is acidic (pH ≈ {ph}): [H⁺] must be kept. Neglecting both water terms is only possible when the pH is set by species much more concentrated than [H⁺] and [OH⁻] (for example, in a buffer or a concentrated amphoteric species).",
  exSimWhyBothBase:"The solution is basic (pH ≈ {ph}): [OH⁻] must be kept. Neglecting both water terms is only possible when the pH is set by species much more concentrated than [H⁺] and [OH⁻] (for example, in a buffer or a concentrated amphoteric species).",
  exSimWhySpPred:"At pH ≈ {ph}, {sp} is precisely the <b>predominant</b> species (its region runs from pH {lo} to {hi} on the diagram): it can never be neglected.",
  exSimWhySpNear:"The pH (≈ {ph}) is only {d} units from the pK<sub>a</sub> = {pk} separating {sp} from {adj}. A species is only negligible when the pH lies at least 2 units from the pK<sub>a</sub> values bounding its region on the diagram (at that distance its fraction is already below 1 %); here it is too close and accounts for {pct}.",
  exSimImpact:"This error alone would give pH {bad} instead of {ok}.",
  exSimImpactNoRoot:"With this error alone, the equation would have no chemically meaningful solution.",
  exSimCombined:"Each simplification is acceptable on its own, but <b>together they add up to an error of ΔpH = {d}</b>. It is advisable to keep one of the borderline terms.",
  exSimLucky:"<b>The pH comes out close to the full balance (ΔpH = {d}), but some simplification is not justified.</b> Here the numerical error happens to be small, but the approach is not correct: check the decisions marked in red.",
  exSimSpeciesBad:"It could not be neglected: it accounts for {pct} of its side of the charge balance (to neglect a term it must stay below 1 %).",
  exSimSpeciesBadMB:"It could not be neglected in the mass balance: its mole fraction is {pct}, above 1 %.",
  exSimVerdictOk:"Correct simplifications",
  exSimVerdictOkBody:"The simplifications you proposed are acceptable: the simplified equation gives the same pH as the full balance.",
  exSimVerdictBadBody:"Check the decisions marked in red: each one explains why it was not valid and how much it changes the pH on its own.",
  t1:"Strong and weak acids/bases", t2:"Polyprotic and amphoteric systems",
  t3:"Buffer mixtures", t4:"Salts and mixtures of two acids/bases",
  t1intro:"Solution of a single strong or weak, monoprotic acid or base.",
  t2intro:"Solution of a polyprotic acid/base or one of its species (including hydrolysing salts and amphoteric species).",
  t3intro:"Mixture of a weak acid and its conjugate base (or a weak base and its conjugate acid) in any ratio.",
  t4intro:"A simple hydrolysing salt, or a mixture of two acids (or two bases) of different strength.",
  modeGuided:"Guided, step by step", modeReveal:"Direct calculator",
  lblCompound:"Compound", lblAcidBase:"Acid-base system", lblConcentration:"Concentration, C (M)",
  lblState:"Species added", lblPair:"Conjugate pair (buffer)",
  lblConcBase:"Base concentration, C<sub>b</sub> (M)", lblConcAcid:"Acid concentration, C<sub>a</sub> (M)",
  optCustomAcid:"Other: weak acid (free Ka)", optCustomBase:"Other: weak base (free Kb)", optCustomPoly:"Other: polyprotic acid (free Ka's)",
  lblPka:"pK<sub>a</sub>", lblPkb:"pK<sub>b</sub>", lblNumProtons:"No. of acidic protons",
  grpStrongAcid:"Strong acids", grpStrongBase:"Strong bases", grpWeakAcid:"Weak acids", grpWeakBase:"Weak bases", grpPoly:"Polyprotic systems", grpOther:"Other / free entry",
  grpSaltOfAcid:"Salts of a weak acid and a strong base", grpSaltOfBase:"Salts of a weak base and a strong acid",
  lblSalt:"Salt",
  exStatementSalt:"Calculate the pH of a {c} M solution of {name} ({formula}).",
  lblSaltMode:"Case type", optSalt:"Hydrolysing salt", optMix:"Mixture of two acids or two bases",
  lblMixType:"Mixture of…", optMixAcids:"two acids", optMixBases:"two bases",
  lblCompoundA:"Component A", lblCompoundB:"Component B", lblConcA:"C<sub>A</sub> (M)", lblConcB:"C<sub>B</sub> (M)",
  denomLabel:"Denominator of the mole fractions",
  denomFull:"Complete", denomSimple:"Simplified",
  tagMassMarked:"Simplification on the mass balance",
  tagMassSimplified:"Simplified mass balance",
  tagDenomMarked:"Simplification of the denominator",
  tagDenomSimplified:"Simplified denominator",
  denomNote:"If only the species in the assumed pH region are counted, the mass balance and the denominator of the mole fractions lose terms, and the final equation drops in degree.",
  denomNothing:"There is nothing to simplify in the denominator of this system: every species takes part in the equilibrium.",
  degreeLabel:"Degree of the equation",
  stepAssume:"4. Chemical assumptions and simplification",
  stepEquation:"5. Resulting equation and solution",
  tagCBMarked:"Simplification on the charge balance",
  tagCBSimplified:"Simplified charge balance",
  tagSubstituted:"Substituting the mole fractions",
  tagDeveloped:"Developed equation",
  tagPolyNum:"Final equation with numerical values",
  tagEqFinalBoth:"Developed equation (with constants and with numerical values)",
  waterKeepHAcid:"Since an acidic pH is expected, <b>[H⁺] cannot be neglected</b>: it is kept in the charge balance.",
  waterKeepOHBase:"Since a basic pH is expected, <b>[OH⁻] cannot be neglected</b>: it is kept in the charge balance.",
  dropWaterOH:"Since the solution is acidic, [OH⁻] ≪ [H⁺]: the <b>[OH⁻]</b> term from water is negligible against the rest of the charge balance.",
  dropWaterH:"Since the solution is basic, [H⁺] ≪ [OH⁻]: the <b>[H⁺]</b> term from water is negligible against the rest of the charge balance.",
  dropWaterBoth:"In a buffer the pH stays close to the pK<sub>a</sub> of the pair and both [H⁺] and [OH⁻] are far smaller than C<sub>a</sub> and C<sub>b</sub>: the <b>[H⁺]</b> and <b>[OH⁻]</b> terms from water are negligible against the rest in the charge balance.",
  dropWaterBothAmphoteric:"The pH of an amphoteric species is set by its two neighbouring equilibria and, unless the solution is very dilute, is practically independent of C: both <b>[H⁺]</b> and <b>[OH⁻]</b> from water are negligible against the rest of the charge balance, and the result is close to pH ≈ ½(pK<sub>a</sub> + pK<sub>a</sub>′) of the two equilibria bounding it.",
  dropFar:"Species far from the assumed pH region ({dropped}) have δ ≈ 0: their terms are dropped from both the charge balance and the mass balance.",
  keepNearExtensive:"{kept} are kept: at this concentration the conjugate acid-base pair coexist in appreciable amounts, so neither can be dropped from either balance.",
  keepNear:"{kept} are kept: the species predominating in that region and its neighbours, which take part in the equilibrium and appear in both the charge balance and the mass balance.",
  bandLabel:"assumed pH",
  tblReason:"Reason",
  reasonPredominant:"predominates in the assumed region",
  reasonAdjacent:"adjacent: formed on reacting with water",
  reasonAddedCheck:"not adjacent, but the pH lies close to its pK<sub>a</sub>: its mole fraction is not negligible at this concentration",
  noteSpeciesAdded:"<b>Checking the simplification:</b> at this concentration the resulting pH lies close enough to the pK<sub>a</sub> separating {added} from the adjacent species for its weight in the balance to exceed 1 %. It therefore <b>cannot be neglected</b> and is kept in both balances, even though it is not adjacent to the starting species.",
  reasonFar:"far from the assumed region: δ ≈ 0",
  reasonNeutral:"uncharged: does not appear in the charge balance",
  noFractions:"The electrolyte is strong: it is fully dissociated, so there are no mole fractions to set up.",
  noRoot:"With these assumptions the equation has no solution in the pH range studied: the approach needs revising.",
  checkTitle:"A posteriori check. Concentrations of all species at pH = {ph}",
  checkBodyNone:"At the calculated pH: [H⁺] = {h} M and [OH⁻] = {oh} M. No species of the system were dropped.",
  checkDroppedTitle:"Concentrations of all species at pH = {ph}",
  checkDroppedOk:"Dropped species have concentrations ≪ C: the simplification is justified.",
  checkDroppedWarn:"At least one dropped species has an appreciable concentration: the simplification may not be valid.",
  checkAllKept:"No species were dropped.",
  tblStatus:"Status", keptLabel:"kept", droppedLabel:"dropped",
  stepSpecies:"1. Species in solution", stepCharge:"2. Charge and mass balances", stepMass:"3. Mole fractions", stepSimplify:"5. Simplified equation and solution", stepResult:"6. Result and comparison",
  speciesPresent:"Species present at equilibrium:",
  saltOriginNote:"The salt <b>{formula}</b> dissolves in water with complete dissociation. The ion <b>{ion}</b> does not take part in any acid-base equilibrium: it is a spectator ion that appears in the charge balance with a concentration equal to that of the salt.",
  chargeBalanceTag:"Charge balance", massBalanceTag:"Mass balance", substitutionTag:"Equation in [H⁺] after substitution",
  simplifiedTag:"Simplification applied", exactTag:"Rigorous (numerical) solution",
  simpWeakAttempt1:"Dissociation is assumed small compared with C (x ≪ C): [H⁺] = √(Ka·C).",
  simpBaseAttempt1:"Dissociation is assumed small compared with C (x ≪ C): [OH⁻] = √(Kb·C).",
  simpEscalateAcid:"x is {pct}% of C: the x ≪ C approximation is not valid. The quadratic [H⁺]² + Ka[H⁺] − KaC = 0 is solved instead, without that simplification (water autoprotolysis is still neglected).",
  simpEscalateBase:"x is {pct}% of C: the x ≪ C approximation is not valid. The quadratic [OH⁻]² + Kb[OH⁻] − KbC = 0 is solved instead, without that simplification (water autoprotolysis is still neglected).",
  simpPolyFirst:"In a polyprotic acid, if pKa₁ ≪ pKa₂ (and beyond), the first dissociation dominates the equilibrium: it is treated as a monoprotic acid with Ka₁.",
  simpPolyLastBase:"The fully deprotonated species behaves as a weak base towards water; Kb = Kw/Ka of the last equilibrium is used.",
  simpAmphoteric:"For an amphoteric species, pH does not depend (within the limits of validity) on concentration: pH ≈ ½(pKa_before + pKa_after), the average of the two surrounding pKa values.",
  simpBuffer:"Henderson–Hasselbalch equation: pH = pKa + log([base]/[acid]), neglecting further dissociation/hydrolysis of either form.",
  simpStrong:"Complete dissociation of the strong electrolyte is assumed and water autoprotolysis is neglected.",
  simpMixDominant:"The component with the largest Ka·C (or the strong one, if present) dominates the equilibrium; pH is computed as if the other component were absent.",
  validOkTitle:"Valid assumptions", validOkBody:"The pH from the simplified balance matches the one from the complete balance: the dropped species really were negligible and the water term could be removed.",
  validBadTitle:"Invalid assumptions", validBadBody:"The pH obtained differs from the one given by the complete balance: some dropped species was not negligible, or the water term could not be removed. The approach must be redone keeping those terms.",
  cardSimpTitle:"pH from the simplified balance", cardExactTitle:"pH from the complete balance",
  errorLabel:"Difference", speciesOf:"Species:", concOf:"C =",
  btnPrev:"◂ Previous", btnNext:"Next ▸", btnRestart:"Restart", btnRevealAll:"Show full solution",
  stepOf:"Step {n} of {total}",
  lblStrongAcidExtra:"Additional strong acid (optional)", lblStrongBaseExtra:"Additional strong base (optional)",
  noneOpt:"— none —",
  dominantLabel:"Dominant component", otherLabel:"Minor component", checkLabel:"Check",
  checkOk:"Its contribution to [H⁺] (or [OH⁻]) is negligible next to the dominant component: the simplification is reasonable.",
  checkBad:"Its contribution is not negligible: check the rigorous solution, which does take both equilibria into account simultaneously.",
  exampleBadge:"Starting example — change the data to calculate your own case.",
  unitM:"mol/L",
  noteWeakAcidCB:"(with [OH⁻] negligible next to [H⁺])",
  noteWeakBaseCB:"(with [H⁺] negligible next to [OH⁻])",
  mbPolyText:"Mole fractions δᵢ of the system (per Table 2); Σδᵢ = 1, [speciesᵢ] = δᵢ·C",
  subPolyText:"Equation in [H⁺] obtained by substituting each δᵢ·C into the charge balance above",
  saltMbText:"[Na⁺] or [X⁻] = C = {c}  (spectator counter-ion of the salt, does not take part in the equilibrium)",
  saltSubOH:"[OH⁻] ≈ √(Kb·C), with Kb = Kw/Ka",
  saltSubH:"[H⁺] ≈ √(Ka·C)",
  subMixText:"It is solved first assuming only the dominant component is present, then the minor component's contribution is checked.",
  constLabel:"Type of constants",
  constKa:"Acidity (Ka)", constBeta:"Protonation (K, β)",
  stepJustify:"4. Justification of the simplifications",
  diagramTag:"Predominance-zone diagram",
  deltaDefTag:"Definition of the mole fractions",
  deltaExprTag:"Expressions for the mole fractions",
  deltaBothTag:"Mole fractions: definition and expressions",
  tagHenderson:"Henderson-Hasselbalch equation",
  hendersonNote:"With these simplifications the balance reduces to [H⁺] = K<sub>a</sub>·C<sub>a</sub>/C<sub>b</sub>, which in logarithmic form is the Henderson-Hasselbalch equation.",
  hendersonNotApplicable:"The Henderson-Hasselbalch equation is <b>not applicable</b> under these conditions.",
  hendersonNotApplicableRatio:"The ratio C<sub>b</sub>/C<sub>a</sub> = {ratio} is outside the range [0.1, 10] (equivalent to |pH − pK<sub>a</sub>| > 1): the approximation error is significant. The exact equation from the charge balance is shown instead.",
  hendersonNotApplicableDilute:"The solution is so dilute that the water contribution to the charge balance is not negligible. The exact equation from the charge balance is shown instead.",
  waterKeepHAmph:"<b>[H⁺] cannot be neglected</b>: at the resulting pH, [H⁺] is comparable to [{vs}], the neighbouring species it competes with in the charge balance. The reason is that C is not much larger than the K<sub>a</sub> of the {vs}/{sp} pair (C/K<sub>a</sub> = {r}): that pair is acidic enough that, at this concentration, {vs} hardly forms, so the H⁺ released by {sp} is not balanced by it.",
  waterKeepOHAmph:"<b>[OH⁻] cannot be neglected</b>: at the resulting pH, [OH⁻] is comparable to [{vs}], the neighbouring species it competes with in the charge balance. This happens because C·K<sub>a</sub> of the {sp}/{vs} pair is not much larger than K<sub>w</sub> (C·K<sub>a</sub>/K<sub>w</sub> = {r}): the acidity of {sp} is so weak, or the solution so dilute, that water autoprotolysis competes with it.",
  waterDropAmph:"<b>[{term}]</b> is neglected: at the resulting pH it is much smaller than [{vs}], the neighbouring species it competes with in the charge balance.",
  waterKeepHBuf:"<b>[H⁺] cannot be neglected</b>: at the resulting pH it is not much smaller than C<sub>a</sub> and C<sub>b</sub> (the medium is too acidic for these concentrations), so it appreciably changes the concentrations of the conjugate pair.",
  waterKeepOHBuf:"<b>[OH⁻] cannot be neglected</b>: at the resulting pH it is not much smaller than C<sub>a</sub> and C<sub>b</sub> (the medium is too basic for these concentrations), so it appreciably changes the concentrations of the conjugate pair.",
  waterKeepBothBuf:"<b>Neither [H⁺] nor [OH⁻] can be neglected</b>: C<sub>a</sub> and C<sub>b</sub> are so low that neither water term is much smaller than them. The cause is dilution: water autoprotolysis competes with the conjugate pair.",
  waterDropBuf:"<b>[{term}]</b> is neglected: at the resulting pH it is much smaller than C<sub>a</sub> and C<sub>b</sub>.",
  strongDiluteWarning:"The solution is so dilute that <b>the water contribution to the charge balance is not negligible</b>: neither [H⁺] nor [OH⁻] from water autoprotolysis can be dropped against the remaining terms. Both are kept and the full charge balance is solved (equivalent to the exact equation).",
  constantsTag:"Constants of the system",
  equationTag:"Simplified equation",
  expectExtensiveAcid:"Still a weak acid (its Ka does not change), but at this concentration the ratio C/Ka is not large: an appreciable fraction dissociates, so the protonated form can no longer be assumed to almost fully predominate. The pH will approach the complete-dissociation limit and may fall beyond the pKa.",
  expectExtensiveBase:"Still a weak base (its Kb does not change), but at this concentration the ratio C/Kb is not large: an appreciable fraction reacts with water, so the unprotonated form can no longer be assumed to almost fully predominate. The pH will approach the complete-reaction limit and may fall beyond the pKa.",
  noteExtensiveAcid:"C/K<sub>a</sub> = {ratio} (criterion: when C/K<sub>a</sub> ≫ 100, the dissociated fraction α ≈ √(K<sub>a</sub>/C) ≪ 1 and the acid can be assumed undissociated; here the ratio is small, indicating that dissociation is extensive and cannot be ignored).",
  noteExtensiveBase:"C/K<sub>b</sub> = {ratio} (criterion: when C/K<sub>b</sub> ≫ 100, the fraction reacting with water α ≈ √(K<sub>b</sub>/C) ≪ 1 and the base can be assumed intact; here the ratio is small, indicating that the reaction with water is extensive and cannot be ignored).",
  reasonMainDissociated:"largely dissociated at this concentration",
  reasonMainHydrolysed:"largely reacted with water at this concentration",
  reasonConjugateSignificant:"formed in appreciable amount",
  expectStrongAcid:"Fully dissociated strong acid: the pH will be acidic and is set directly by C, unless the solution is very dilute.",
  expectStrongBase:"Fully dissociated strong base: the pH will be basic and is set directly by C, unless the solution is very dilute.",
  expectWeakAcid:"Solution of a weak acid: the pH will be acidic, within the predominance zone of the protonated form of the system.",
  expectWeakBase:"Solution of a weak base: the pH will be basic, within the predominance zone of the unprotonated form of the system.",
  expectPolyAcid:"Un-neutralised polyprotic acid: the pH will be acidic and will fall in the predominance zone of the fully protonated form, where only the first dissociation matters.",
  expectPolyBase:"Fully deprotonated species: it takes protons from water, so the pH will be basic, in the predominance zone of that species or the adjacent one.",
  expectAmphoteric:"Amphoteric species: the pH will lie between the two pKa values bounding its predominance zone, roughly at their midpoint.",
  expectBuffer:"Buffer mixture: the pH will lie inside the predominance zone of the conjugate pair, close to its pKa.",
  expectSaltAcid:"Salt of a weak base and a strong acid: the cation gives protons to water, so the pH will be acidic.",
  expectSaltBase:"Salt of a weak acid and a strong base: the anion takes protons from water, so the pH will be basic.",
  expectMixAcids:"Mixture of two acids: the solution will be acidic, with both protonated forms in their predominance zone; both systems are kept in the balance and the stronger acid ends up setting the pH.",
  expectMixBases:"Mixture of two bases: the solution will be basic, with both unprotonated forms in their predominance zone; both systems are kept in the balance and the stronger base ends up setting the pH.",
  predominantAt:"At pH = {ph} the predominant species is {sp} (δ = {d}).",
  tblSpecies:"Species", tblDelta:"δ", tblConc:"Concentration (M)", tblVerdict:"In the charge balance", tblVerdictMass:"In the mass balance", tblDroppedOk:"Negligible?",
  droppedInBoth:"CB & MB", droppedInMassOnly:"MB only", droppedInCBOnly:"CB only",
  negligible:"negligible", notNegligible:"kept", neutralSpecies:"uncharged",
  waterJustAcid:"At that pH, [OH⁻] = {oh} M against [H⁺] = {h} M: the water term is negligible and is dropped from the charge balance.",
  waterJustBase:"At that pH, [H⁺] = {h} M against [OH⁻] = {oh} M: the [H⁺] term is negligible against the water term and is dropped from the charge balance.",
  waterJustBoth:"At that pH, [H⁺] = {h} M and [OH⁻] = {oh} M are negligible against the analytical concentrations of the system: both terms are dropped from the charge balance.",
  waterJustNo:"At that pH, [H⁺] = {h} M and [OH⁻] = {oh} M are of the same order: water autoprotolysis cannot be neglected and the full equation must be solved.",
  concludeKeep:"The terms for {kept} are kept in the charge balance and in the mass balance.",
  concludeDrop:"Those for {dropped} are dropped: at that pH they lie outside their predominance zone and their mole fraction is insignificant; their terms vanish from both the charge balance and the mass balance.",
  checkPosteriori:"Check afterwards: the pH obtained falls in the zone that justified these simplifications; if it did not, the approach would have to be redone without them.",
  concludeCancel:"Note: when the salt's counter-ion ([Na⁺] or [X⁻]) is substituted, its term cancels against that of the major species added. The equation is then set by the adjacent species, which is why they are kept even though their concentration is small.",
  tblNote:"The δ column is evaluated at the pH obtained; the verdict says which terms survive in the charge balance once the cancellations are made."
});
function t(key,vars){
  var dict=T[LANG]||T.es, s=(dict[key]!==undefined)?dict[key]:(T.es[key]!==undefined?T.es[key]:key);
  if(vars){ for(var k in vars){ s=s.split("{"+k+"}").join(vars[k]); } }
  return s;
}
function compoundName(c){ return c.name ? (c.name[LANG]||c.name.es) : c.formula; }

function applyStaticI18n(){
  document.documentElement.setAttribute("lang", LOC_LANG[LANG]||LANG);
  var elE=document.getElementById("eyebrow"); if(elE) elE.textContent=t("eyebrow");
  var elH=document.getElementById("mastH1"); if(elH) elH.textContent=t("h1");
  var elS=document.getElementById("mastSub"); if(elS) elS.textContent=t("sub");
  var elF=document.getElementById("footer"); if(elF) elF.innerHTML="<span>"+t("footer1")+"</span>";
  var ls=document.getElementById("langSeg");
  if(ls){
    ls.setAttribute("aria-label", t("ariaLang"));
    Array.prototype.forEach.call(ls.querySelectorAll("button"), function(b){
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang")===LANG));
    });
  }
}

/* ---------------------- 6. ESTADO ---------------------- */
var TABS=["t1","t2","t3","t4","t5"];
var STATE = {
  activeTab:"t1", mode:"guided", constMode:"ka", denomMode:"simple",
  step:{t1:0,t2:0,t3:0,t4:0,t5:0},
  form:{
    t1:{ compound:"acetico", C:0.10, customPka:5.0, customType:"acid" },
    t2:{ compound:"fosforico", j:2, C:0.05, customN:2, customPka:[7.0,10.0,12.0] },
    t3:{ compound:"acetico", p:0, Cbase:0.05, Cacid:0.10, customN:1, customPka:[5.0,8.0,11.0] },
    t4:{ mode:"salt", saltCompound:"salt:cloruro-amonico", saltC:0.10, saltCustomPka:5.0, saltCustomType:"base",
         mixType:"acids", compA:"hcl", CA:0.010, compB:"acetico", CB:0.10,
         customPkaA:5.0, customPkaB:5.0 },
    t5:{ mode:"config", level:"facil", kind:"weak-acid", compound:"acetico", salt:"acetato-na",
         j:1, p:0, C:0.10, Cbase:0.05, Cacid:0.10,
         ans:{ character:null, water:null, drop:{}, pH:"" },
         calcBy:"student",
         submitted:false, score:{done:0, ok:0} }
  }
};

/* ---------------------- 7. AYUDANTES DE SELECCIÓN ---------------------- */
function weakMono(z0filter){ return COMPOUNDS.filter(function(c){ return c.kind==="weak" && c.n===1 && (z0filter===undefined || c.z0===z0filter); }); }
function polyCompounds(){ return COMPOUNDS.filter(function(c){ return c.kind==="weak" && c.n>=2; }); }
function allWeak(){ return COMPOUNDS.filter(function(c){ return c.kind==="weak"; }); }
function strongAcids(){ return COMPOUNDS.filter(function(c){ return c.kind==="strong-acid"; }); }
function strongBases(){ return COMPOUNDS.filter(function(c){ return c.kind==="strong-base"; }); }

/* Construye un "sistema" {n,z0,pKa[],states[]} a partir de compoundId + estado custom */
function systemFor(compoundId, custom){
  if(compoundId==="custom-acid"){
    return {n:1, z0:-1, pKa:[custom.pka1], states:["A⁻","HA"]};
  }
  if(compoundId==="custom-base"){
    var Ka = KW/Math.pow(10,-custom.pkb1);
    return {n:1, z0:0, pKa:[-Math.log10(Ka)], states:["B","BH⁺"]};
  }
  if(compoundId==="custom-poly"){
    var pkas = custom.pkas.slice(0,custom.n);
    return {n:custom.n, z0:-custom.n, pKa:pkas, states:genericStates(custom.n)};
  }
  var c=getCompound(compoundId);
  return {n:c.n, z0:c.z0, pKa:c.pKa.slice(), states:c.states.slice()};
}
function genericStates(n){
  var out=[];
  for(var j=0;j<=n;j++){
    var protons=j, charge=-n+j;
    var lbl = (protons>0? "H"+(protons>1?protons:"") : "") + "A" + (charge!==0? (Math.abs(charge)>1? (Math.abs(charge)+(charge<0?"⁻":"⁺")) : (charge<0?"⁻":"⁺")) : "");
    out.push(lbl);
  }
  return out;
}

/* ---------------------- 8. RENDER: layout general ---------------------- */
function el(tag, attrs, children){
  var e=document.createElement(tag);
  if(attrs){ for(var k in attrs){ if(k==="html"){ e.innerHTML=attrs[k]; } else { e.setAttribute(k,attrs[k]); } } }
  if(children){ children.forEach(function(c){ if(c) e.appendChild(c); }); }
  return e;
}
function renderApp(){
  applyStaticI18n();
  renderTabbar();
  renderTabContent();
}
function renderTabbar(){
  var bar=document.getElementById("tabbar");
  bar.setAttribute("aria-label", t("ariaTabs"));
  bar.innerHTML="";
  TABS.forEach(function(tab){
    var b=document.createElement("button");
    b.className="tabbtn"; b.type="button"; b.setAttribute("role","tab");
    b.setAttribute("data-action","settab"); b.setAttribute("data-tab",tab);
    b.setAttribute("aria-selected", String(STATE.activeTab===tab));
    b.textContent=t(tab);
    bar.appendChild(b);
  });
}

function renderTabContent(){
  var host=document.getElementById("tabContent");
  host.innerHTML="";
  var tab=STATE.activeTab;
  if(tab==="t5"){ host.appendChild(renderExerciseTab()); return; }
  var config = buildConfig(tab);
  host.appendChild(renderInputsPanel(tab, config));
  if(config.error){
    var p=el("div",{class:"panel"});
    p.appendChild(el("div",{class:"notice warn", html:config.error}));
    host.appendChild(p);
    return;
  }
  host.appendChild(renderModeToggle(tab));
  var steps = buildSteps(tab, config);
  if(STATE.mode==="guided") host.appendChild(renderGuided(tab, steps));
  else host.appendChild(renderRevealAll(steps));
}

function renderModeToggle(tab){
  var wrap=el("div",{class:"btnrow", style:"margin-bottom:6px"});
  var seg=el("div",{class:"seg", role:"group","aria-label":"modo"});
  var b1=el("button",{type:"button","data-action":"setmode","data-mode":"guided","aria-pressed":String(STATE.mode==="guided")},[]); b1.textContent=t("modeGuided");
  var b2=el("button",{type:"button","data-action":"setmode","data-mode":"reveal","aria-pressed":String(STATE.mode==="reveal")},[]); b2.textContent=t("modeReveal");
  seg.appendChild(b1); seg.appendChild(b2);
  wrap.appendChild(seg);
  return wrap;
}

/* ---------------------- 9. PANEL DE ENTRADAS por pestaña ---------------------- */
function optionEl(value,label,selected){ var o=document.createElement("option"); o.value=value; o.textContent=label; if(selected) o.selected=true; return o; }
function compoundLabel(c){
  var pkaStr = c.pKa? c.pKa.map(function(p,i){ return "pKa"+((c.pKa.length>1)? subN(i+1):"")+" "+p.toFixed(2); }).join(", ") : "";
  return compoundName(c)+(pkaStr? " ("+pkaStr+")":"");
}

function renderInputsPanel(tab, config){
  var f=STATE.form[tab];
  var panel=el("div",{class:"panel"});
  var head=el("div",{class:"panel-head"},[el("h2",{},[document.createTextNode(t(tab))])]);
  panel.appendChild(head);
  panel.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t(tab+"intro"))]));
  var grid=el("div",{class:"grid-2"});

  if(tab==="t1"){
    grid.appendChild(fieldSelect("t1","compound",t("lblCompound"), buildCompoundOptionsTab1(), f.compound));
    if(f.compound==="custom-acid"){
      grid.appendChild(fieldNumber("t1","customPka",t("lblPka"),f.customPka,0.01));
    } else if(f.compound==="custom-base"){
      grid.appendChild(fieldNumber("t1","customPka",t("lblPkb"),f.customPka,0.01));
    }
    grid.appendChild(fieldNumber("t1","C",t("lblConcentration"),f.C,0.001));
  }
  if(tab==="t2"){
    grid.appendChild(fieldSelect("t2","compound",t("lblAcidBase"), buildCompoundOptionsTab2(), f.compound));
    if(f.compound==="custom-poly"){
      grid.appendChild(fieldSelectNums("t2","customN",t("lblNumProtons"),[2,3],f.customN));
      for(var i=0;i<f.customN;i++){
        grid.appendChild(fieldNumberArr("t2","customPka",i,"pK<sub>a"+(i+1)+"</sub>",f.customPka[i],0.01));
      }
    }
    var sys2 = systemFor(f.compound==="custom-poly"?"custom-poly":f.compound, {n:f.customN,pkas:f.customPka});
    grid.appendChild(fieldSelectStates("t2","j",t("lblState"), sys2, f.j));
    grid.appendChild(fieldNumber("t2","C",t("lblConcentration"),f.C,0.001));
  }
  if(tab==="t3"){
    grid.appendChild(fieldSelect("t3","compound",t("lblAcidBase"), buildCompoundOptionsTab3(), f.compound));
    if(f.compound==="custom-poly"){
      grid.appendChild(fieldSelectNums("t3","customN",t("lblNumProtons"),[1,2,3],f.customN));
      for(var i3=0;i3<f.customN;i3++){
        grid.appendChild(fieldNumberArr("t3","customPka",i3,"pK<sub>a"+(i3+1)+"</sub>",f.customPka[i3],0.01));
      }
    }
    var sys3 = systemFor(f.compound, {n:f.customN,pkas:f.customPka});
    grid.appendChild(fieldSelectPairs("t3","p",t("lblPair"), sys3, f.p));
    grid.appendChild(fieldNumber("t3","Cbase",t("lblConcBase"),f.Cbase,0.001));
    grid.appendChild(fieldNumber("t3","Cacid",t("lblConcAcid"),f.Cacid,0.001));
  }
  if(tab==="t4"){
    grid.appendChild(fieldSegSalt(f.mode));
    if(f.mode==="salt"){
      grid.appendChild(fieldSelect("t4","saltCompound",t("lblCompound"), buildCompoundOptionsTab4Salt(), f.saltCompound));
      if(f.saltCompound==="custom-acid"||f.saltCompound==="custom-base"){
        grid.appendChild(fieldNumber("t4","saltCustomPka", f.saltCompound==="custom-acid"?t("lblPka"):t("lblPkb"), f.saltCustomPka,0.01));
      }
      grid.appendChild(fieldNumber("t4","saltC",t("lblConcentration"),f.saltC,0.001));
    } else {
      grid.appendChild(fieldSegMixType(f.mixType));
      var optsMix = f.mixType==="acids" ? buildMixOptions("acid") : buildMixOptions("base");
      grid.appendChild(fieldSelect("t4","compA",t("lblCompoundA"), optsMix, f.compA));
      if(f.compA==="custom-acid"||f.compA==="custom-base"){
        grid.appendChild(fieldNumber("t4","customPkaA", f.compA==="custom-base"?t("lblPkb"):t("lblPka"), f.customPkaA,0.01));
      }
      grid.appendChild(fieldNumber("t4","CA",t("lblConcA"),f.CA,0.001));
      grid.appendChild(fieldSelect("t4","compB",t("lblCompoundB"), optsMix, f.compB));
      if(f.compB==="custom-acid"||f.compB==="custom-base"){
        grid.appendChild(fieldNumber("t4","customPkaB", f.compB==="custom-base"?t("lblPkb"):t("lblPka"), f.customPkaB,0.01));
      }
      grid.appendChild(fieldNumber("t4","CB",t("lblConcB"),f.CB,0.001));
    }
  }
  if(config && (config.sys || config.kind==="mix")) grid.appendChild(fieldSegConst());
  panel.appendChild(grid);
  return panel;
}

function fieldSegConst(){
  var w=el("div",{class:"field", style:"grid-column:1/-1"});
  var lab=el("label",{},[]); lab.textContent=t("constLabel"); w.appendChild(lab);
  var seg=el("div",{class:"seg equal"});
  var b1=el("button",{type:"button","data-action":"setconst","data-val":"ka","aria-pressed":String(STATE.constMode==="ka")},[]);
  b1.textContent=t("constKa");
  var b2=el("button",{type:"button","data-action":"setconst","data-val":"beta","aria-pressed":String(STATE.constMode==="beta")},[]);
  b2.textContent=t("constBeta");
  seg.appendChild(b1); seg.appendChild(b2); w.appendChild(seg);
  return w;
}

function fieldWrap(labelText, controlEl, idFor){
  var w=el("div",{class:"field"});
  var lab=el("label",{for:idFor},[]); lab.innerHTML=labelText;
  w.appendChild(lab); w.appendChild(controlEl);
  return w;
}
function fieldSelect(tab,key,labelText,options,selectedVal){
  var id=tab+"-"+key;
  var sel=el("select",{class:"input", id:id, "data-tab":tab, "data-field":key, "data-action":"field"});
  var lastGroup=null, groupEl=null;
  options.forEach(function(o){
    if(o.group!==lastGroup){ groupEl=el("optgroup",{label:o.group}); sel.appendChild(groupEl); lastGroup=o.group; }
    groupEl.appendChild(optionEl(o.value,o.label,o.value===selectedVal));
  });
  return fieldWrap(labelText, sel, id);
}
function fieldSelectNums(tab,key,labelText,nums,selectedVal){
  var id=tab+"-"+key;
  var sel=el("select",{class:"input", id:id, "data-tab":tab, "data-field":key, "data-action":"field"});
  nums.forEach(function(n){ sel.appendChild(optionEl(String(n),String(n),n===selectedVal)); });
  return fieldWrap(labelText, sel, id);
}
function fieldSelectStates(tab,key,labelText,sys,selectedJ){
  var id=tab+"-"+key;
  var sel=el("select",{class:"input", id:id, "data-tab":tab, "data-field":key, "data-action":"field"});
  for(var j=0;j<=sys.n;j++){
    var q=sys.z0+j, sign=q>0?"+":(q<0?"−":"");
    var lbl=sys.states[j]+"  (q = "+ (q===0?"0":(Math.abs(q)+sign)) +")";
    sel.appendChild(optionEl(String(j), lbl, j===selectedJ));
  }
  return fieldWrap(labelText, sel, id);
}
function fieldSelectPairs(tab,key,labelText,sys,selectedP){
  var id=tab+"-"+key;
  var sel=el("select",{class:"input", id:id, "data-tab":tab, "data-field":key, "data-action":"field"});
  for(var p=0;p<sys.n;p++){
    var pKa=sys.pKa[sys.n-p-1];
    var lbl=sys.states[p]+" / "+sys.states[p+1]+"  (pKa"+((sys.n>1)? subN(sys.n-p):"")+" "+pKa.toFixed(2)+")";
    sel.appendChild(optionEl(String(p), lbl, p===selectedP));
  }
  return fieldWrap(labelText, sel, id);
}
function fieldNumber(tab,key,labelText,val,step){
  var id=tab+"-"+key;
  var inp=el("input",{class:"input", type:"number", id:id, step:String(step||0.001), min:"0",
    value:String(val), "data-tab":tab, "data-field":key, "data-action":"field"});
  return fieldWrap(labelText, inp, id);
}
function fieldNumberArr(tab,key,idx,labelText,val,step){
  var id=tab+"-"+key+"-"+idx;
  var v = (val===undefined||val===null||isNaN(val)) ? 1 : val;
  var inp=el("input",{class:"input", type:"number", id:id, step:String(step||0.01),
    value:String(v), "data-tab":tab, "data-field":key, "data-idx":String(idx), "data-action":"fieldarr"});
  return fieldWrap(labelText, inp, id);
}
function fieldSegSalt(current){
  var w=el("div",{class:"field", style:"grid-column:1/-1"});
  var lab=el("label",{},[]); lab.textContent=t("lblSaltMode"); w.appendChild(lab);
  var seg=el("div",{class:"seg"});
  var b1=el("button",{type:"button","data-action":"t4mode","data-val":"salt","aria-pressed":String(current==="salt")},[]); b1.textContent=t("optSalt");
  var b2=el("button",{type:"button","data-action":"t4mode","data-val":"mix","aria-pressed":String(current==="mix")},[]); b2.textContent=t("optMix");
  seg.appendChild(b1); seg.appendChild(b2);
  w.appendChild(seg);
  return w;
}
function fieldSegMixType(current){
  var w=el("div",{class:"field", style:"grid-column:1/-1"});
  var lab=el("label",{},[]); lab.textContent=t("lblMixType"); w.appendChild(lab);
  var seg=el("div",{class:"seg"});
  var b1=el("button",{type:"button","data-action":"t4mixtype","data-val":"acids","aria-pressed":String(current==="acids")},[]); b1.textContent=t("optMixAcids");
  var b2=el("button",{type:"button","data-action":"t4mixtype","data-val":"bases","aria-pressed":String(current==="bases")},[]); b2.textContent=t("optMixBases");
  seg.appendChild(b1); seg.appendChild(b2);
  w.appendChild(seg);
  return w;
}

function buildCompoundOptionsTab1(){
  var out=[];
  strongAcids().forEach(function(c){ out.push({group:t("grpStrongAcid"),value:c.id,label:compoundName(c)+" ("+c.formula+")"}); });
  strongBases().forEach(function(c){ out.push({group:t("grpStrongBase"),value:c.id,label:compoundName(c)+" ("+c.formula+")"}); });
  weakMono(-1).forEach(function(c){ out.push({group:t("grpWeakAcid"),value:c.id,label:compoundLabel(c)}); });
  weakMono(0).forEach(function(c){ out.push({group:t("grpWeakBase"),value:c.id,label:compoundLabel(c)}); });
  out.push({group:t("grpOther"),value:"custom-acid",label:t("optCustomAcid")});
  out.push({group:t("grpOther"),value:"custom-base",label:t("optCustomBase")});
  return out;
}
function buildCompoundOptionsTab2(){
  var out=[];
  polyCompounds().forEach(function(c){ out.push({group:t("grpPoly"),value:c.id,label:compoundLabel(c)}); });
  out.push({group:t("grpOther"),value:"custom-poly",label:t("optCustomPoly")});
  return out;
}
function buildCompoundOptionsTab3(){
  var out=[];
  weakMono(-1).forEach(function(c){ out.push({group:t("grpWeakAcid"),value:c.id,label:compoundLabel(c)}); });
  weakMono(0).forEach(function(c){ out.push({group:t("grpWeakBase"),value:c.id,label:compoundLabel(c)}); });
  polyCompounds().forEach(function(c){ out.push({group:t("grpPoly"),value:c.id,label:compoundLabel(c)}); });
  out.push({group:t("grpOther"),value:"custom-poly",label:t("optCustomPoly")});
  return out;
}
function buildCompoundOptionsTab4Salt(){
  var out=[];
  saltsMono().forEach(function(sa){
    var c=getCompound(sa.compound);
    var grp=(c.z0===0)? t("grpSaltOfBase") : t("grpSaltOfAcid");
    out.push({group:grp, value:"salt:"+sa.id, label:saltLabel(sa)});
  });
  out.push({group:t("grpOther"),value:"custom-acid",label:t("optCustomAcid")});
  out.push({group:t("grpOther"),value:"custom-base",label:t("optCustomBase")});
  return out;
}
function buildMixOptions(kind){
  var out=[];
  if(kind==="acid"){
    strongAcids().forEach(function(c){ out.push({group:t("grpStrongAcid"),value:c.id,label:compoundName(c)+" ("+c.formula+")"}); });
    weakMono(-1).forEach(function(c){ out.push({group:t("grpWeakAcid"),value:c.id,label:compoundLabel(c)}); });
    out.push({group:t("grpOther"),value:"custom-acid",label:t("optCustomAcid")});
  } else {
    strongBases().forEach(function(c){ out.push({group:t("grpStrongBase"),value:c.id,label:compoundName(c)+" ("+c.formula+")"}); });
    weakMono(0).forEach(function(c){ out.push({group:t("grpWeakBase"),value:c.id,label:compoundLabel(c)}); });
    out.push({group:t("grpOther"),value:"custom-base",label:t("optCustomBase")});
  }
  return out;
}

/* ---------------------- 10. CONFIG: arma el "caso" a partir del formulario ---------------------- */
function buildConfig(tab){
  var f=STATE.form[tab];
  if(tab==="t1"){
    if(f.compound==="custom-acid"){
      var sys=systemFor("custom-acid",{pka1:f.customPka});
      return {kind:"weak-acid", sys:sys, C:f.C, label:"HA (Ka libre)"};
    }
    if(f.compound==="custom-base"){
      var sysb=systemFor("custom-base",{pkb1:f.customPka});
      return {kind:"weak-base", sys:sysb, C:f.C, label:"B (Kb libre)"};
    }
    var c=getCompound(f.compound);
    if(!c) return {error:"—"};
    if(c.kind==="strong-acid") return {kind:"strong-acid", C:f.C, compound:c};
    if(c.kind==="strong-base") return {kind:"strong-base", C:f.C, compound:c};
    if(c.z0===0) return {kind:"weak-base", sys:systemFor(c.id,{}), C:f.C, compound:c};
    return {kind:"weak-acid", sys:systemFor(c.id,{}), C:f.C, compound:c};
  }
  if(tab==="t2"){
    var sys2 = f.compound==="custom-poly" ? systemFor("custom-poly",{n:f.customN,pkas:f.customPka}) : systemFor(f.compound,{});
    var compound2 = f.compound==="custom-poly"? null : getCompound(f.compound);
    var j=Math.min(f.j, sys2.n);
    return {kind:"poly", sys:sys2, j:j, C:f.C, compound:compound2};
  }
  if(tab==="t3"){
    var sys3 = f.compound==="custom-poly" ? systemFor("custom-poly",{n:f.customN,pkas:f.customPka}) : systemFor(f.compound,{});
    var compound3 = f.compound==="custom-poly"? null : getCompound(f.compound);
    var p=Math.min(f.p, sys3.n-1);
    return {kind:"buffer", sys:sys3, p:p, Cbase:f.Cbase, Cacid:f.Cacid, compound:compound3};
  }
  if(tab==="t4"){
    if(f.mode==="salt"){
      var sc = f.saltCompound;
      var sys4, compound4=null, jSalt, ion4=null;
      if(sc==="custom-acid"){ sys4=systemFor("custom-acid",{pka1:f.saltCustomPka}); jSalt=0; }
      else if(sc==="custom-base"){ sys4=systemFor("custom-base",{pkb1:f.saltCustomPka}); jSalt=1; }
      else {
        var sal=getSalt(sc.replace("salt:",""));
        if(!sal) sal=SALTS[0];
        compound4=getCompound(sal.compound);
        sys4=systemFor(sal.compound,{});
        jSalt=sal.j; ion4=sal.ion;
      }
      return {kind:"salt", sys:sys4, j:jSalt, C:f.saltC, compound:compound4, ion:ion4,
              saltFormula:(typeof sal!=="undefined"? sal.formula : null)};
    } else {
      var isAcid = f.mixType==="acids";
      var a = mixComponent(f.compA, f.CA, f.customPkaA, isAcid);
      var b = mixComponent(f.compB, f.CB, f.customPkaB, isAcid);
      return {kind:"mix", isAcid:isAcid, a:a, b:b};
    }
  }
  return {error:"—"};
}
function mixComponent(compId, C, customPka, isAcid){
  /* K = constante que rige la aproximación simplificada en la dirección de interés:
     Ka si se mezclan ácidos, Kb si se mezclan bases. */
  if(compId==="custom-acid"){
    var sysA=systemFor("custom-acid",{pka1:customPka});
    return {label:"HA", isStrong:false, K:Math.pow(10,-customPka), C:C, sys:sysA};
  }
  if(compId==="custom-base"){
    var sysB=systemFor("custom-base",{pkb1:customPka});
    var Kb=Math.pow(10,-customPka);
    return {label:"B", isStrong:false, K:Kb, C:C, sys:sysB};
  }
  var c=getCompound(compId);
  if(c.kind==="strong-acid"||c.kind==="strong-base"){ return {label:compoundName(c), isStrong:true, C:C, compound:c}; }
  var sys=systemFor(c.id,{});
  var K = isAcid ? Math.pow(10,-sys.pKa[0]) : (KW/Math.pow(10,-sys.pKa[0]));
  return {label:compoundName(c), isStrong:false, K:K, C:C, compound:c, sys:sys};
}

/* ---------------------- 11. PASOS DIDÁCTICOS ---------------------- */
function tag(text){ return el("span",{class:"tag"},[document.createTextNode(text)]); }
function formulaBlock(tagText, lineHtml){
  var d=el("div",{class:"formula"});
  d.appendChild(tag(tagText));
  d.appendChild(el("div",{class:"line", html:lineHtml}));
  return d;
}
function speciesChips(list){
  var w=el("div",{class:"chiprow"});
  list.forEach(function(s){ w.appendChild(el("span",{class:"chip", html:s})); });
  return w;
}
function statItem(k,v){
  var d=el("div",{class:"statitem"});
  d.appendChild(el("div",{class:"k", html:k}));
  d.appendChild(el("div",{class:"v", html:v}));
  return d;
}
/* ion espectador que aporta un ácido o base fuerte, según su fórmula */
function strongIonOf(c){
  var map={hcl:"Cl⁻", hno3:"NO₃⁻", hclo4:"ClO₄⁻", naoh:"Na⁺", koh:"K⁺"};
  if(c && map[c.id]) return map[c.id];
  return (c && c.kind==="strong-base")? "Na⁺" : "X⁻";
}
/* ion espectador que acompaña a la forma j añadida de un sistema:
   el de su sal (ions[j]), el de la sal única del caso (ion) o, si no se
   conoce, Na⁺ / X⁻ según el signo de la carga. */
function ionForForm(s, j){
  var q=s.z0+j;
  if(s.ions && s.ions[j]) return s.ions[j];
  if(s.ion && ((q<0 && s.ion.indexOf("⁺")>=0) || (q>0 && s.ion.indexOf("⁻")>=0))) return s.ion;
  return (q<0)? "Na⁺" : "X⁻";
}
/* lista de contraiones espectadores de un sistema: {ion, conc, terms[]} */
function spectatorIonsOf(s){
  var out=[], idx={}, j, q, cj, lab, e;
  for(j=0;j<=s.n;j++){
    cj=s.c[j]||0; if(!(cj>0)) continue;
    q=s.z0+j; if(q===0) continue;
    lab=ionForForm(s,j);
    if(idx[lab]===undefined){ idx[lab]=out.length; out.push({ion:lab, conc:0, terms:[], cation:(q<0)}); }
    e=out[idx[lab]];
    e.conc+=Math.abs(q)*cj;
    e.terms.push(((Math.abs(q)>1)? Math.abs(q):"")+(s.csym[j]||"C"));
  }
  return out;
}
function saltForForm(compId, j){
  if(!compId) return null;
  for(var si=0;si<SALTS.length;si++){ if(SALTS[si].compound===compId && SALTS[si].j===j) return SALTS[si]; }
  return null;
}
function zerosFor(n){ var a=[],i; for(i=0;i<=n;i++) a.push(0); return a; }
function nullsFor(n){ var a=[],i; for(i=0;i<=n;i++) a.push(null); return a; }
function sysObj(sys, c, csym, ctsym, keep, main, ion){
  return { Ka:sys.pKa.map(function(p){ return Math.pow(10,-p); }), z0:sys.z0, c:c,
           states:sys.states, pKa:sys.pKa, n:sys.n,
           csym:csym||nullsFor(sys.n), ctsym:ctsym||"C",
           keep:keep||{}, main:main||{}, ion:ion||null };
}
/* especies que se conservan: la añadida y sus adyacentes */
function keepAround(n, j){
  var k={}; k[j]=true;
  if(j-1>=0) k[j-1]=true;
  if(j+1<=n) k[j+1]=true;
  return k;
}
function clampWin(a,b){ return [Math.max(0,a), Math.min(14,b)]; }

/* --- validación a posteriori del agua; devuelve true si cambia la suposición.
   Cada término ([H⁺], [OH⁻]) se evalúa por separado frente a aquello con lo
   que compite en el balance, y se guarda el MOTIVO real en ctx.waterNotes:
   no siempre es la dilución (p. ej. H₂PO₄⁻ 0,02 M: [H⁺] no es despreciable
   frente a [H₃PO₄] porque Ka₁ es grande frente a C). --- */
function fmtR(x){ return (x>=100||x<0.01)? sci(x) : String(parseFloat(x.toPrecision(2))); }
function validateWater(ctx){
  if(ctx.pH===null || ctx.pH===undefined || !ctx.assume.dropWater) return false;
  var dw=ctx.assume.dropWater, h0=Math.pow(10,-ctx.pH), oh0=KW/h0;
  var dH=dropsH(dw), dOH=dropsOH(dw), needH=false, needOH=false;
  var notes=ctx.waterNotes||[], add=[], dropNotes=[];
  var amph=(ctx.assume.key==="expectAmphoteric" && ctx.mix.systems.length && ctx.j!==undefined);
  var buf=(ctx.assume.key==="expectBuffer");
  if(amph){
    /* especie anfótera: [H⁺] compite con la forma adyacente más protonada
       (j+1) y [OH⁻] con la menos protonada (j-1), no con C */
    var sA=ctx.mix.systems[0], pA=prepSystem(sA), dA=fractions(h0, sA.Ka), j=ctx.j, n=sA.n;
    var cHi=pA.CT*dA[j+1], cLo=pA.CT*dA[j-1], KaHi=sA.Ka[n-j-1], KaLo=sA.Ka[n-j];
    /* justificación sencilla, según el carácter del pH esperado: en medio
       ácido se conserva [H⁺] y se desprecia [OH⁻] (y al revés en medio
       básico); solo si hay que conservar el ion minoritario es por dilución */
    var acidSide=(ctx.pH<7);
    if(dH){  needH = !(cHi>0 && h0<=cHi*NEG_TOL);
             if(needH) add.push({term:"H", key:(acidSide? "waterKeepHAcid":"strongDiluteWarning")});
             else dropNotes.push({term:"H", key:"dropWaterH"}); }
    if(dOH){ needOH= !(cLo>0 && oh0<=cLo*NEG_TOL);
             if(needOH) add.push({term:"OH", key:(acidSide? "strongDiluteWarning":"waterKeepOHBase")});
             else dropNotes.push({term:"OH", key:"dropWaterOH"}); }
  } else if(buf){
    /* tampón: [H⁺] y [OH⁻] deben ser mucho menores que Ca y Cb */
    var cmin=Math.min(ctx.bufferCa||0, ctx.bufferCb||0);
    if(dH){  needH = !(cmin>0 && h0<=cmin*NEG_TOL);
             if(needH) add.push({term:"H", key:"waterKeepHBuf"}); else dropNotes.push({term:"H", key:"waterDropBuf", vars:{term:"H⁺"}}); }
    if(dOH){ needOH= !(cmin>0 && oh0<=cmin*NEG_TOL);
             if(needOH) add.push({term:"OH", key:"waterKeepOHBuf"}); else dropNotes.push({term:"OH", key:"waterDropBuf", vars:{term:"OH⁻"}}); }
  } else {
    /* un ácido (o base) domina: el término despreciado solo deja de serlo
       si el pH se acerca a 7, es decir, por dilución */
    if(dOH) needOH = !(h0 >= WATER_FACTOR*oh0);
    if(dH)  needH  = !(oh0 >= WATER_FACTOR*h0);
    if(needH||needOH) add.push({term:"both", key:"strongDiluteWarning"});
  }
  if(!needH && !needOH) return false;
  var keepH = !dH || needH, keepOH = !dOH || needOH;
  /* notas: se quitan las de "se desprecia" de los términos que ahora se conservan */
  notes = notes.filter(function(nt){
    if(!/^(waterDrop|dropWater)/.test(nt.key)) return true;
    return !((nt.term==="H" && keepH) || (nt.term==="OH" && keepOH));
  });
  add.forEach(function(x){ if(!notes.some(function(nt){ return nt.key===x.key; })) notes.push(x); });
  if(notes.some(function(x){ return x.key==="strongDiluteWarning"; }))
    notes=notes.filter(function(x){ return x.key!=="waterKeepHAcid" && x.key!=="waterKeepOHBase"; });
  if(buf && notes.some(function(x){return x.key==="waterKeepHBuf";}) && notes.some(function(x){return x.key==="waterKeepOHBuf";})){
    /* en un tampón, [H⁺] y [OH⁻] solo pueden ser a la vez comparables a
       Ca y Cb si la disolución está muy diluida */
    notes=notes.filter(function(x){ return x.key!=="waterKeepHBuf" && x.key!=="waterKeepOHBuf"; });
    notes.push({term:"both", key:"waterKeepBothBuf"});
  }
  if(!(keepH && keepOH)) dropNotes.forEach(function(x){
    if(!notes.some(function(nt){ return nt.key===x.key && nt.term===x.term; })) notes.push(x);
  });
  ctx.waterNotes = notes;
  ctx.assume.dropWater = (keepH && keepOH)? null : (keepH? "oh" : "h");
  ctx.waterDilute = true;
  ctx.assume.win = clampWin(0,14);
  return true;
}
/* --- validación a posteriori de las especies descartadas --- */
/* Criterio único de "despreciable": un término se desprecia si supone
   menos de un 1 % de aquello con lo que se compara (error < 1 %). */
var NEG_TOL=0.01, WATER_FACTOR=1/NEG_TOL, SPECIES_TOL=NEG_TOL;
/* peso de una especie: si está cargada, fracción de su lado del balance de
   cargas; si es neutra, su fracción molar (solo cuenta en el de masas) */
function speciesShare(cx, i, j, h){
  var s=cx.mix.systems[i], p=prepSystem(s), d=fractions(h,s.Ka), q=s.z0+j;
  if(q===0) return d[j];
  var mine=Math.abs(q)*d[j]*p.CT, tot=(q>0? h:KW/h), k, qq;
  tot+=(q>0? ((cx.mix.strongBaseC||0)+p.spectCation) : ((cx.mix.strongAcidC||0)+p.spectAnion));
  for(k=0;k<=s.n;k++){ qq=s.z0+k; if(qq===0) continue; if((qq>0)===(q>0)) tot+=Math.abs(qq)*d[k]*p.CT; }
  return tot>0? mine/tot : 0;
}
function validateSpecies(ctx){
  if(ctx.pH===null || ctx.pH===undefined) return false;
  var h=Math.pow(10,-ctx.pH), changed=false;
  ctx.mix.systems.forEach(function(s){
    var CT=prepSystem(s).CT; if(!(CT>0)) return;
    var j, idx=ctx.mix.systems.indexOf(s);
    for(j=0;j<=s.n;j++){
      if(s.keep && s.keep[j]) continue;
      if(speciesShare(ctx, idx, j, h) >= SPECIES_TOL){
        if(!s.keep) s.keep={};
        s.keep[j]=true;
        if(!s.added) s.added={};
        s.added[j]=true;
        changed=true;
      }
    }
  });
  if(changed){
    ctx.speciesAdded=true;
    /* la ventana de pH supuesta ya no tiene por qué contener la raíz */
    ctx.assume.win=[Math.max(0,ctx.pH-2), Math.min(14,ctx.pH+2)];
  }
  return changed;
}

/* ---------------- contexto del caso: suposiciones químicas ---------------- */
function caseContext(cfg){
  var ctx={ mix:{strongAcidC:0, strongBaseC:0, strongSym:"C", strongIons:[], systems:[]},
            diagSystems:[], kind:cfg.kind, assume:null };

  if(cfg.kind==="strong-acid"){
    ctx.mix.strongAcidC=cfg.C;
    ctx.mix.strongIons.push({ion:strongIonOf(cfg.compound||{kind:"strong-acid"}), sym:"C", C:cfg.C});
    ctx.assume={ key:"expectStrongAcid", dropWater:"oh", win:[0,7] };
  } else if(cfg.kind==="strong-base"){
    ctx.mix.strongBaseC=cfg.C;
    ctx.mix.strongIons.push({ion:strongIonOf(cfg.compound||{kind:"strong-base"}), sym:"C", C:cfg.C});
    ctx.assume={ key:"expectStrongBase", dropWater:"h", win:[7,14] };
  } else if(cfg.kind==="buffer"){
    var sysB=cfg.sys, nB=sysB.n, p=cfg.p;
    var cB=zerosFor(nB); cB[p]=cfg.Cbase; cB[p+1]=cfg.Cacid;
    var csymB=nullsFor(nB); csymB[p]="C<sub>b</sub>"; csymB[p+1]="C<sub>a</sub>";
    var keepB={}; keepB[p]=true; keepB[p+1]=true;
    var mainB={}; mainB[p]=true; mainB[p+1]=true;
    var sysObjB=sysObj(sysB, cB, csymB, "C<sub>T</sub>", keepB, mainB);
    var compIdB=cfg.compound? cfg.compound.id : null;
    sysObjB.ions=nullsFor(nB); ctx.saltList=[];
    [p, p+1].forEach(function(jj){
      if(sysB.z0+jj===0) return;
      var sal=saltForForm(compIdB, jj);
      if(sal){ sysObjB.ions[jj]=sal.ion; ctx.saltList.push({formula:sal.formula, ion:sal.ion}); }
    });
    ctx.mix.systems.push(sysObjB);
    ctx.diagSystems.push(sysB);
    var pKaPair=sysB.pKa[nB-p-1];
    ctx.assume={ key:"expectBuffer", dropWater:"both", win:clampWin(pKaPair-2, pKaPair+2) };
    ctx.bufferPKa=pKaPair; ctx.bufferP=p; ctx.bufferN=nB;
    ctx.bufferCb=cfg.Cbase; ctx.bufferCa=cfg.Cacid;
  } else if(cfg.kind==="mix"){
    var isAcid=cfg.isAcid;
    [cfg.a, cfg.b].forEach(function(x,idx){
      var symbol = (idx===0)? "C<sub>A</sub>" : "C<sub>B</sub>";
      x.csym=symbol;
      if(x.isStrong){
        if(isAcid) ctx.mix.strongAcidC+=x.C; else ctx.mix.strongBaseC+=x.C;
        ctx.mix.strongSym=symbol;
        ctx.mix.strongIons.push({ion:strongIonOf(x.compound||{kind:(isAcid?"strong-acid":"strong-base")}), sym:symbol, C:x.C});
      } else {
        var nloc=x.sys.n, cc=zerosFor(nloc), jj=isAcid? nloc:0;
        cc[jj]=x.C;
        var cs=nullsFor(nloc); cs[jj]=symbol;
        var mn={}; mn[jj]=true;
        ctx.mix.systems.push(sysObj(x.sys, cc, cs, symbol, keepAround(nloc,jj), mn));
        ctx.diagSystems.push(x.sys);
      }
    });
    ctx.assume={ key:(isAcid? "expectMixAcids":"expectMixBases"),
                 dropWater:(isAcid? "oh":"h"), win:(isAcid? [0,7]:[7,14]) };
  } else {
    /* una sola especie de un sistema ácido-base */
    var sys=cfg.sys, n=sys.n;
    var j=(cfg.kind==="weak-acid")? n : ((cfg.kind==="weak-base")? 0 : cfg.j);
    var c=zerosFor(n); c[j]=cfg.C;
    var csym=nullsFor(n); csym[j]="C";
    var main={}; main[j]=true;
    /* detectar la sal que se añade: la indicada explícitamente o la del catálogo.
       El ion espectador que se usa en TODO el cálculo (nota, balance de cargas,
       tabla de especies) es el de esa sal, para que siempre coincidan. */
    var saltIon=cfg.ion||null;
    (function(){
      if(cfg.saltFormula){ ctx.saltInfo={ formula:cfg.saltFormula, ion:cfg.ion||"Na⁺" }; return; }
      var compId=cfg.compound? cfg.compound.id : null;
      if(!compId) return;
      var matched=null;
      for(var si=0;si<SALTS.length;si++){
        if(SALTS[si].compound===compId && SALTS[si].j===j){ matched=SALTS[si]; break; }
      }
      if(matched){ ctx.saltInfo={ formula:matched.formula, ion:matched.ion }; if(!saltIon) saltIon=matched.ion; }
    })();
    ctx.mix.systems.push(sysObj(sys, c, csym, "C", keepAround(n,j), main, saltIon));
    ctx.diagSystems.push(sys);
    ctx.j=j;
    var exR=extensiveReaction(ctx.mix.systems[0]);
    if(j===n){
      ctx.assume={ key:(exR && exR.extensive)? "expectExtensiveAcid"
                        : ((cfg.kind==="salt")? "expectSaltAcid" : ((n>1)? "expectPolyAcid":"expectWeakAcid")),
                   dropWater:"oh", win:clampWin(0, 7) };
    } else if(j===0){
      ctx.assume={ key:(exR && exR.extensive)? "expectExtensiveBase"
                        : ((cfg.kind==="salt")? "expectSaltBase"
                           : ((sys.z0===0)? "expectWeakBase" : ((n>1)? "expectPolyBase":"expectSaltBase"))),
                   dropWater:"h", win:clampWin(7, 14) };
    } else {
      /* especie anfótera: su pH depende de dos equilibrios adyacentes (Ka_i,
         Ka_i+1) y, salvo disolución muy diluida, es prácticamente
         independiente de C; se intenta primero la simplificación habitual
         (se desprecian [H⁺] y [OH⁻] del agua a la vez, dando
         pH ≈ ½(pKa_i+pKa_i+1)) y la validación a posteriori decide si hace
         falta conservarlos por dilución excesiva */
      var lo=sys.pKa[n-j-1], hi=sys.pKa[n-j];
      ctx.assume={ key:"expectAmphoteric", dropWater:"both", win:clampWin(lo,hi) };
    }
  }

  ctx.poly=equationPoly(ctx);
  ctx.pH=solvePolyPH(ctx.poly, ctx.assume.win);

  /* Validación a posteriori de las simplificaciones, repetida hasta que el
     planteamiento sea coherente con el pH que produce:
     1) agua: descartar [H⁺] y/o [OH⁻] solo es correcto si, al pH obtenido,
        son realmente despreciables (error < 1 %) frente a los términos con
        los que compiten;
     2) especies alejadas: una especie descartada (fuera de las adyacentes
        a la predominante) solo puede despreciarse si, al pH obtenido, su
        peso (en su lado del balance de cargas, o fracción molar si es neutra) es < 1 %.
        Si no, se incorpora a ambos balances y se recalcula. */
  var iter;
  for(iter=0; iter<6; iter++){
    var changed=false;
    if(validateWater(ctx)) changed=true;
    if(validateSpecies(ctx)) changed=true;
    if(!changed) break;
    ctx.poly=equationPoly(ctx);
    ctx.pH=solvePolyPH(ctx.poly, ctx.assume.win);
  }

  ctx.pHexact=solveExactPH(ctx.mix);
  return ctx;
}

/* ---------------- cadenas del balance ---------------- */
function mixHasSpectators(ctx){
  var cat=[], an=[];
  function add(arr,v){ if(arr.indexOf(v)<0) arr.push(v); }
  (ctx.mix.strongIons||[]).forEach(function(si){
    if(si.ion.indexOf("⁺")>=0) add(cat, si.ion); else add(an, si.ion);
  });
  ctx.mix.systems.forEach(function(s){
    spectatorIonsOf(s).forEach(function(e){ add(e.cation? cat : an, e.ion); });
  });
  return {na:(cat.length>0), x:(an.length>0), cat:cat, an:an};
}
function dropSpan(s){ return '<span class="dropped">'+s+'</span>'; }
function speciesTermStr(s,j){
  var q=s.z0+j;
  return ((Math.abs(q)>1)? Math.abs(q)+"·":"")+"["+s.states[j]+"]";
}
/* balance completo; mark=true tacha los términos que se desprecian; skip=true los omite */
function chargeBalanceString(ctx, mark, skip){
  var sp=mixHasSpectators(ctx), cat=[], an=[];
  var dropH=(ctx.assume && dropsH(ctx.assume.dropWater));
  var dropOH=(ctx.assume && dropsOH(ctx.assume.dropWater));
  if(!(skip&&dropH)) cat.push((mark&&dropH)? dropSpan("[H⁺]") : "[H⁺]");
  if(!(skip&&dropOH)) an.push((mark&&dropOH)? dropSpan("[OH⁻]") : "[OH⁻]");
  sp.cat.forEach(function(v){ cat.push("["+v+"]"); });
  sp.an.forEach(function(v){ an.push("["+v+"]"); });
  ctx.mix.systems.forEach(function(s){
    for(var j=0;j<=s.n;j++){
      var q=s.z0+j; if(q===0) continue;
      var term=speciesTermStr(s,j), keep=(s.keep&&s.keep[j]);
      if(!keep && skip) continue;
      var txt=(!keep && mark)? dropSpan(term) : term;
      if(q>0) cat.push(txt); else an.push(txt);
    }
  });
  return cat.join(" + ")+" = "+an.join(" + ");
}
function spectatorStrings(ctx){
  var cat=[], an=[];
  if(ctx.mix.strongBaseC>0) cat.push(ctx.mix.strongSym);
  if(ctx.mix.strongAcidC>0) an.push(ctx.mix.strongSym);
  ctx.mix.systems.forEach(function(s){
    for(var j=0;j<=s.n;j++){
      if(!(s.c[j]>0)) continue;
      var q=s.z0+j; if(q===0) continue;
      var term=((Math.abs(q)>1)? Math.abs(q)+"·":"")+(s.csym[j]||"C");
      if(q<0) cat.push(term); else an.push(term);
    }
  });
  return {cat:cat, an:an};
}
/* balance simplificado con las fracciones molares sustituidas */
function substitutedCBString(ctx){
  var sp=spectatorStrings(ctx), cat=[], an=[];
  var dropH=dropsH(ctx.assume.dropWater), dropOH=dropsOH(ctx.assume.dropWater);
  if(!dropH) cat.push("[H⁺]");
  if(!dropOH) an.push("K<sub>w</sub>/[H⁺]");
  cat=cat.concat(sp.cat); an=an.concat(sp.an);
  ctx.mix.systems.forEach(function(s){
    for(var j=0;j<=s.n;j++){
      var q=s.z0+j; if(q===0) continue;
      if(!(s.keep&&s.keep[j])) continue;
      var term=((Math.abs(q)>1)? Math.abs(q)+"·":"")+"δ"+subN(j)+"·"+s.ctsym;
      if(q>0) cat.push(term); else an.push(term);
    }
  });
  return cat.join(" + ")+" = "+an.join(" + ");
}
/* ecuación desarrollada: se multiplica por D (y por [H⁺] si se conserva Kw/[H⁺]) */
function symTerm(coefParts, kaStr, hPow, Dstr){
  var parts=coefParts.slice();
  if(kaStr) parts.push(kaStr);
  if(hPow===1) parts.push("[H⁺]");
  else if(hPow>1) parts.push("[H⁺]"+supN(hPow));
  if(Dstr) parts.push(Dstr);
  return parts.length? parts.join("·") : "1";
}
function equationSymbolic(ctx){
  var systems=ctx.mix.systems, mode=STATE.constMode, Dstr=null, DS=dSym();
  if(systems.length===1) Dstr=(systems[0].n<=2)? "("+denomStrFor(systems[0], mode, false)+")" : DS;
  else if(systems.length>1) Dstr=DS+subN(1)+"·"+DS+subN(2);
  var mulH=!dropsOH(ctx.assume.dropWater), extra=mulH? 1:0;
  var L=[], R=[];

  if(!dropsH(ctx.assume.dropWater)) L.push(symTerm([], null, 1+extra, Dstr));
  if(mulH) R.push(symTerm(["K<sub>w</sub>"], null, 0, Dstr));

  if(ctx.mix.strongBaseC>0) L.push(symTerm([ctx.mix.strongSym], null, extra, Dstr));
  if(ctx.mix.strongAcidC>0) R.push(symTerm([ctx.mix.strongSym], null, extra, Dstr));

  systems.forEach(function(s,idx){
    var others=(systems.length>1)? (dSym()+subN(idx===0? 2:1)) : null;
    var j, q, coef, kaStr;
    /* contraiones espectadores de las formas añadidas */
    for(j=0;j<=s.n;j++){
      if(!(s.c[j]>0)) continue;
      q=s.z0+j; if(q===0) continue;
      coef=(Math.abs(q)>1)? [String(Math.abs(q)), s.csym[j]||"C"] : [s.csym[j]||"C"];
      if(q<0) L.push(symTerm(coef, null, extra, Dstr));
      else R.push(symTerm(coef, null, extra, Dstr));
    }
    /* especies conservadas del sistema */
    for(j=0;j<=s.n;j++){
      q=s.z0+j; if(q===0) continue;
      if(!(s.keep&&s.keep[j])) continue;
      coef=(Math.abs(q)>1)? [String(Math.abs(q)), s.ctsym] : [s.ctsym];
      kaStr=(mode==="beta")? ((j===0)? null : "β"+subN(j)) : (kaProdStr(s.n-j)||null);
      var term=symTerm(coef, kaStr, j+extra, others);
      if(q>0) L.push(term); else R.push(term);
    }
  });
  return L.join(" + ")+" = "+R.join(" + ");
}
function dSym(){ return (STATE.denomMode==="simple")? "D′" : "D"; }
/* D con los términos que se desprecian tachados (mark) u omitidos */
function denomStrFor(s, mode, mark){
  var parts=[], j, txt, keep;
  for(j=0;j<=s.n;j++){
    txt=(mode==="beta")? termStrBeta(j) : termStrKa(s.n,j);
    keep=(s.keep && s.keep[j]);
    if(STATE.denomMode==="simple" && !keep){ if(mark) parts.push(dropSpan(txt)); }
    else parts.push(txt);
  }
  return parts.join(" + ");
}
/* balance de masas con los términos despreciados tachados (mark) u omitidos */
function massBalanceStringFor(s, mark){
  var parts=[], j, keep, txt;
  for(j=0;j<=s.n;j++){
    txt="["+s.states[j]+"]";
    keep=(s.keep && s.keep[j]);
    if(!keep){ if(mark) parts.push(dropSpan(txt)); }
    else parts.push(txt);
  }
  return s.ctsym+(mark? " = ":" ≈ ")+parts.join(" + ");
}
function massBalanceString(s){
  var parts=[],j;
  for(j=0;j<=s.n;j++) parts.push("["+s.states[j]+"]");
  return s.ctsym+" = "+parts.join(" + ");
}
function deltaCombinedString(s, mode){
  var lines=["D = "+denomStr(s.n, mode)], j, num;
  for(j=0;j<=s.n;j++){
    num=(mode==="beta")? termStrBeta(j) : termStrKa(s.n,j);
    lines.push("δ"+subN(j)+" = ["+s.states[j]+"] / "+s.ctsym+" = "+num+" / D");
  }
  return lines.join("<br>");
}
function deltaExprString(s, mode){
  var lines=["D = "+denomStr(s.n, mode)], j;
  for(j=0;j<=s.n;j++){
    var num=(mode==="beta")? termStrBeta(j) : termStrKa(s.n,j);
    lines.push("δ"+subN(j)+" = "+num+" / D");
  }
  return lines.join("<br>");
}
function constantsRow(s, mode){
  var row=el("div",{class:"statrow"}), n=s.n, i;
  if(mode==="beta"){
    var lb=logBetas(s.pKa);
    for(i=1;i<=n;i++) row.appendChild(statItem('<span class="noup">log</span> K'+subN(i), s.pKa[n-i].toFixed(2)));
    for(i=1;i<=n;i++) row.appendChild(statItem('<span class="noup">log</span> β'+subN(i), lb[i-1].toFixed(2)));
  } else {
    for(i=1;i<=n;i++) row.appendChild(statItem('<span class="noup">pK<sub>a'+subN(i)+'</sub></span>', s.pKa[i-1].toFixed(2)));
    for(i=1;i<=n;i++) row.appendChild(statItem('<span class="noup">K<sub>a'+subN(i)+'</sub></span>', sci(Math.pow(10,-s.pKa[i-1]))));
  }
  return row;
}

/* ---------------- pasos ---------------- */
function buildSteps(tab, cfg){
  var ctx=caseContext(cfg);
  return [ stepSpecies(ctx), stepCharge(ctx), stepFractions(ctx), stepAssume(ctx), stepEquation(ctx), stepResult(ctx) ];
}
function speciesList(ctx){
  var out=["H⁺","OH⁻"], sp=mixHasSpectators(ctx);
  ctx.mix.systems.forEach(function(s){
    for(var j=0;j<=s.n;j++) out.push(s.states[j]);
  });
  sp.cat.forEach(function(v){ out.push(v); });
  sp.an.forEach(function(v){ out.push(v); });
  return out;
}
/* pH aproximado de la zona supuesta: centro de la zona de predominio de la
   especie añadida (o la frontera del par, en un amortiguador). Solo sirve para
   situar la flecha: no se muestra ningún valor numérico. */
function assumedRegion(s){
  var mains=[], j, ph, left, right, half;
  for(j=0;j<=s.n;j++){ if(s.main && s.main[j]) mains.push(j); }
  if(!mains.length) return null;

  if(mains.length>1){
    /* par conjugado: el pH queda en torno al pKa del par */
    var p=Math.min.apply(null, mains);
    ph=s.pKa[s.n-p-1];
    left =(p+1===s.n)? 0 : s.pKa[s.n-p-2];
    right=(p===0)? 14 : s.pKa[s.n-p];
    half=Math.min(1, Math.min(ph-left, right-ph)*0.5);
    return { ph:ph, lo:Math.max(0, ph-half), hi:Math.min(14, ph+half) };
  }

  var j0=mains[0], ex=extensiveReaction(s);
  if(!ex){
    /* especie anfótera: el pH queda dentro de su zona, cerca del centro */
    left =(j0===s.n)? 0 : s.pKa[s.n-j0-1];
    right=(j0===0)? 14 : s.pKa[s.n-j0];
    ph=(left+right)/2;
    half=Math.min(0.9, (right-left)*0.22);
    return { ph:ph, lo:Math.max(0, ph-half), hi:Math.min(14, ph+half) };
  }

  /* especie terminal (ácido o base libres): la posición depende de la
     concentración, no solo de la zona de predominio */
  if(ex.extensive){
    /* reacción extensa (casi completa): se comporta como un electrolito
       fuerte de concentración C. Se incluye el agua en la propia estimación
       (en vez de tomar directamente pC) para que, al diluir, el límite sea
       pH → 7 y nunca lo sobrepase: una base, por diluida que esté, no puede
       dar pH < 7, ni un ácido pH > 7. */
    var xIon=(ex.C + Math.sqrt(ex.C*ex.C + 4*KW))/2; /* [OH⁻] si es base, [H⁺] si es ácido */
    ph=(ex.kind==="acid")? -Math.log10(xIon) : (14+Math.log10(xIon));
    half=0.7;
  } else {
    var pC=-Math.log10(ex.C), pK=-Math.log10(ex.K);
    var est=(pK+pC)/2;                     /* reacción poco extensa */
    ph=(ex.kind==="acid")? est : (14-est);
    half=0.6;
  }
  return { ph:Math.max(0,Math.min(14,ph)), lo:Math.max(0,ph-half), hi:Math.min(14,ph+half), ex:ex };
}
/* ¿la reacción con el agua es extensa? Criterio a priori, sin conocer el pH:
   se compara la constante con la concentración analítica. */
function extensiveReaction(s){
  var mains=[], j;
  for(j=0;j<=s.n;j++){ if(s.main && s.main[j]) mains.push(j); }
  if(mains.length!==1) return null;
  var j0=mains[0], CT=prepSystem(s).CT;
  if(!(CT>0)) return null;
  var K, kind;
  if(j0===s.n){ K=s.Ka[0]; kind="acid"; }
  else if(j0===0){ K=KW/s.Ka[s.n-1]; kind="base"; }
  else return null;                       /* anfótera: no aplica */
  var ratio=CT/K;
  return { kind:kind, K:K, C:CT, ratio:ratio, extensive:(ratio<100) };
}
function fmtRatio(r){
  if(!isFinite(r)) return "—";
  if(r>=100) return sci(r);
  if(r>=10) return String(Math.round(r));
  return r.toFixed(1);
}
function diagramBlock(sys, markPH, region){
  var d=el("div",{class:"formula"});
  d.appendChild(tag(t("diagramTag")));
  d.appendChild(el("div",{class:"chartwrap",
    html:predominanceDiagramSVG(sys, STATE.constMode, markPH, t("diagramTag"), region, t("bandLabel"))}));
  return d;
}
/* sistema del motor que corresponde a un sistema del diagrama */
function sysForDiagram(ctx, ds){
  var found=null;
  ctx.mix.systems.forEach(function(ms){ if(ms.pKa===ds.pKa) found=ms; });
  return found;
}
function stepSpecies(ctx){
  return { title:t("stepSpecies"), render:function(){
    var w=el("div",{});
    /* nota de origen de la sal: se muestra si hay ion espectador */
    if(ctx.mix.systems.length===1 && ctx.saltList && ctx.saltList.length){
      var ionsB=spectatorIonsOf(ctx.mix.systems[0]);
      var htmlB=ctx.saltList.map(function(si){ return t("saltOriginNote",{formula:si.formula, ion:si.ion}); }).join("<br>");
      htmlB+="<br><span style='font-family:var(--font-mono);font-size:13px;color:var(--accent)'>"
        +ionsB.map(function(e){ return "["+e.ion+"] = "+e.terms.join(" + "); }).join("&nbsp;&nbsp;&nbsp;")+"</span>";
      w.appendChild(el("div",{class:"callout-info", html:htmlB}));
    } else if(ctx.mix.systems.length===1){
      var s0=ctx.mix.systems[0], p=prepSystem(s0);
      var hasCat=p.spectCation>0, hasAn=p.spectAnion>0;
      if(hasCat||hasAn){
        var ionLabel=s0.ion || (hasCat? "Na⁺" : "X⁻");
        var mult=hasCat? Math.round(p.spectCation/(p.CT||1)) : Math.round(p.spectAnion/(p.CT||1));
        var ionConc=(mult>1)? "["+ionLabel+"] = "+mult+"C" : "["+ionLabel+"] = C";
        var formula=ctx.saltInfo? ctx.saltInfo.formula : "";
        var noteEl=el("div",{class:"callout-info", html:
          t("saltOriginNote",{formula:formula||"la sal", ion:ionLabel})
          +"<br><span style='font-family:var(--font-mono);font-size:13px;color:var(--accent)'>"+ionConc+"</span>"
        });
        w.appendChild(noteEl);
      }
    }
    w.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t("speciesPresent"))]));
    w.appendChild(speciesChips(speciesList(ctx)));
    ctx.diagSystems.forEach(function(ds){ w.appendChild(diagramBlock(ds, null, null)); });
    return w;
  }};
}
function stepCharge(ctx){
  return { title:t("stepCharge"), render:function(){
    var w=el("div",{});
    w.appendChild(formulaBlock(t("chargeBalanceTag"), chargeBalanceString(ctx,false,false)));
    if(!ctx.mix.systems.length){
      w.appendChild(formulaBlock(t("massBalanceTag"), (ctx.mix.strongIons||[]).map(function(si){
        return "["+si.ion+"] = "+si.sym; }).join("<br>") || (ctx.mix.strongAcidC>0? "[X⁻] = C" : "[Na⁺] = C")));
    }
    ctx.mix.systems.forEach(function(s){
      w.appendChild(formulaBlock(t("massBalanceTag"), massBalanceString(s)));
    });
    return w;
  }};
}
function stepFractions(ctx){
  return { title:t("stepMass"), render:function(){
    var w=el("div",{}), mode=STATE.constMode;
    if(!ctx.mix.systems.length){
      w.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t("noFractions"))]));
      return w;
    }
    ctx.mix.systems.forEach(function(s){
      w.appendChild(formulaBlock(t("deltaBothTag"), deltaCombinedString(s, mode)));
      var cw=el("div",{class:"formula"});
      cw.appendChild(tag(t("constantsTag")));
      cw.appendChild(constantsRow(s, mode));
      w.appendChild(cw);
    });
    return w;
  }};
}
function reasonTable(ctx){
  var wrap=el("div",{class:"tablewrap"});
  var tb=el("table",{class:"datatable"});
  var thead=el("thead",{}), trh=el("tr",{});
  [t("tblSpecies"), t("tblReason"), t("tblVerdict"), t("tblVerdictMass")].forEach(function(hh){
    trh.appendChild(el("th",{},[document.createTextNode(hh)]));
  });
  thead.appendChild(trh); tb.appendChild(thead);
  var tbody=el("tbody",{});
  ctx.mix.systems.forEach(function(s){
    for(var j=s.n;j>=0;j--){
      var q=s.z0+j, keep=(s.keep&&s.keep[j]), main=(s.main&&s.main[j]);
      var tr=el("tr",{});
      tr.appendChild(el("td",{html:s.states[j]}));
      var ex=extensiveReaction(s), strongish=!!(ex && ex.extensive);
      var reason;
      if(q===0 && keep) reason=t("reasonNeutral");
      else if(q===0 && !keep) reason=t("reasonFar");
      else if(main) reason=strongish? t((ex.kind==="acid")? "reasonMainDissociated":"reasonMainHydrolysed") : t("reasonPredominant");
      else if(keep && s.added && s.added[j]) reason=t("reasonAddedCheck");
      else if(keep) reason=strongish? t("reasonConjugateSignificant") : t("reasonAdjacent");
      else reason=t("reasonFar");
      tr.appendChild(el("td",{html:reason}));
      /* columna balance de cargas */
      var cellCharge = (q===0)? '<span class="pill off">—</span>'
               : (keep? '<span class="pill on">'+t("notNegligible")+'</span>'
                      : '<span class="pill off">'+t("negligible")+'</span>');
      tr.appendChild(el("td",{html:cellCharge}));
      /* columna balance de masas: una especie aparece en el denominador D
         si y solo si keep[j] es true; las especies alejadas (keep=false)
         desaparecen del balance de masas igual que del de cargas */
      var cellMass = keep
               ? '<span class="pill on">'+t("notNegligible")+'</span>'
               : '<span class="pill off">'+t("negligible")+'</span>';
      tr.appendChild(el("td",{html:cellMass}));
      tbody.appendChild(tr);
    }
  });
  tb.appendChild(tbody); wrap.appendChild(tb);
  return wrap;
}
function stepAssume(ctx){
  return { title:t("stepAssume"), render:function(){
    var w=el("div",{});
    w.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t(ctx.assume.key))]));
    ctx.mix.systems.forEach(function(ms){
      var ex=extensiveReaction(ms);
      if(ex && ex.extensive){
        w.appendChild(el("div",{class:"notice",
          html:t((ex.kind==="acid")? "noteExtensiveAcid":"noteExtensiveBase", {ratio:fmtRatio(ex.ratio)})}));
      }
    });
    ctx.diagSystems.forEach(function(ds){
      var ms=sysForDiagram(ctx, ds);
      w.appendChild(diagramBlock(ds, null, ms? assumedRegion(ms) : null));
    });
    if(ctx.waterNotes && ctx.waterNotes.length){
      /* la suposición inicial sobre el agua se ha corregido: se explica cada
         término con su motivo real */
      ctx.waterNotes.forEach(function(nt){
        var isDrop=/^(waterDrop|dropWater)/.test(nt.key);
        w.appendChild(el("div",{class:"notice"+(isDrop?"":" warn"), html:t(nt.key, nt.vars)}));
      });
    } else if(ctx.assume.dropWater){
      w.appendChild(el("div",{class:"notice",
        html:t((ctx.assume.dropWater==="both")
                 ? ((ctx.assume.key==="expectAmphoteric")? "dropWaterBothAmphoteric":"dropWaterBoth")
                 : ((ctx.assume.dropWater==="oh")? "dropWaterOH":"dropWaterH"))}));
    }
    if(ctx.mix.systems.length){
      var kept=[], dropped=[];
      ctx.mix.systems.forEach(function(s){
        for(var j=0;j<=s.n;j++){
          if(s.z0+j===0) continue;
          if(s.keep&&s.keep[j]) kept.push(s.states[j]); else dropped.push(s.states[j]);
        }
      });
      if(dropped.length) w.appendChild(el("div",{class:"notice", html:t("dropFar",{dropped:dropped.join(", ")})}));
      var addedL=[];
      ctx.mix.systems.forEach(function(s){ for(var j=0;j<=s.n;j++){ if(s.added && s.added[j]) addedL.push(s.states[j]); } });
      if(addedL.length) w.appendChild(el("div",{class:"notice warn", html:t("noteSpeciesAdded",{added:addedL.join(", ")})}));
      var anyEx=false;
      ctx.mix.systems.forEach(function(ms){ var e=extensiveReaction(ms); if(e && e.extensive) anyEx=true; });
      if(kept.length) w.appendChild(el("div",{class:"notice",
        html:t(anyEx? "keepNearExtensive":"keepNear", {kept:kept.join(", ")})}));
      w.appendChild(reasonTable(ctx));
    }
    w.appendChild(formulaBlock(t("tagCBMarked"), chargeBalanceString(ctx,true,false)));
    w.appendChild(formulaBlock(t("tagCBSimplified"), chargeBalanceString(ctx,false,true)));
    if(ctx.mix.systems.length){
      var any=false;
      ctx.mix.systems.forEach(function(s){ if(denomSimplifies(s)) any=true; });
      if(any){
        w.appendChild(el("div",{class:"notice", html:t("denomNote")}));
        ctx.mix.systems.forEach(function(s){
          if(!denomSimplifies(s)) return;
          w.appendChild(formulaBlock(t("tagMassMarked"), massBalanceStringFor(s,true)));
          w.appendChild(formulaBlock(t("tagMassSimplified"), massBalanceStringFor(s,false)));
          w.appendChild(formulaBlock(t("tagDenomMarked"),
            "D = "+denomStr(s.n, STATE.constMode)+"<br>D′ = "+denomStrFor(s, STATE.constMode, true)));
          w.appendChild(formulaBlock(t("tagDenomSimplified"), "D′ = "+denomStrFor(s, STATE.constMode, false)));
        });
      }
    }
    return w;
  }};
}
function hendersonApplicable(ctx){
  /* Henderson es una buena aproximación cuando:
     1) La razón Cb/Ca está entre 0.1 y 10 (|pH_HH - pKa| < 1)
     2) Las concentraciones no son tan diluidas que el agua compita          */
  if(ctx.bufferPKa===undefined||ctx.bufferPKa===null) return {ok:false,why:"noBuffer"};
  var ratio=ctx.bufferCb/ctx.bufferCa;
  if(ratio<0.1 || ratio>10) return {ok:false,why:"ratio"};
  var Ka=Math.pow(10,-ctx.bufferPKa);
  var CT=ctx.bufferCb+ctx.bufferCa;
  if(CT < 10*Math.sqrt(KW/Ka)) return {ok:false,why:"dilute"};
  return {ok:true};
}
function hendersonString(ctx){
  var idx=ctx.bufferN-ctx.bufferP;
  var pk="pK<sub>a"+subN(idx)+"</sub>";
  var ratio=ctx.bufferCb/ctx.bufferCa;
  var lines=[];
  lines.push("[H⁺] = K<sub>a"+subN(idx)+"</sub> \u00b7 C<sub>a</sub> / C<sub>b</sub>");
  lines.push("pH = "+pk+" + log (C<sub>b</sub> / C<sub>a</sub>)");
  lines.push("pH = "+ctx.bufferPKa.toFixed(2)+" + log ("+fmtNum(ctx.bufferCb)+" / "+fmtNum(ctx.bufferCa)+") = "
             +(ctx.bufferPKa+Math.log(ratio)/Math.LN10).toFixed(2));
  return lines.join("<br>");
}
function stepEquation(ctx){
  return { title:t("stepEquation"), render:function(){
    var w=el("div",{});
    w.appendChild(formulaBlock(t("tagSubstituted"), substitutedCBString(ctx)));
    var ps=polyToStringMonic(ctx.poly);
    var symStr=equationSymbolic(ctx);
    /* siempre mostrar la ecuación simbólica (sin sustituir valores) */
    w.appendChild(formulaBlock(t("tagDeveloped"), symStr));
    /* si hay polinomio numérico, mostrarlo también */
    if(ps){
      w.appendChild(formulaBlock(t("tagPolyNum"),
        "<span style='color:var(--accent);font-weight:600'>"+ps+"</span>"));
    }
    if(ctx.bufferPKa!==undefined && ctx.bufferPKa!==null){
      var happ=hendersonApplicable(ctx);
      if(happ.ok){
        w.appendChild(formulaBlock(t("tagHenderson"), hendersonString(ctx)));
        w.appendChild(el("div",{class:"notice", html:t("hendersonNote")}));
      } else {
        var hWhy=(happ.why==="ratio")
          ? t("hendersonNotApplicableRatio",{ratio:fmtNum(ctx.bufferCb/ctx.bufferCa)})
          : (happ.why==="dilute"? t("hendersonNotApplicableDilute"):"");
        w.appendChild(el("div",{class:"notice warn",
          html:t("hendersonNotApplicable")+(hWhy?" "+hWhy:"")}));
      }
    }
    if(ctx.pH===null || ctx.pH===undefined){
      w.appendChild(el("div",{class:"notice warn", html:t("noRoot")}));
    } else {
      var h=Math.pow(10,-ctx.pH);
      var stat=el("div",{class:"statrow"});
      stat.appendChild(statItem(t("degreeLabel"), String(Math.max(1, ctx.poly.length-1))));
      stat.appendChild(statItem("[H⁺] (M)", sci(h)));
      stat.appendChild(statItem("pH", fmtPH(ctx.pH)));
      w.appendChild(stat);
    }
    return w;
  }};
}
function stepResult(ctx){
  return { title:t("stepResult"), render:function(){
    var w=el("div",{});
    var has=(ctx.pH!==null && ctx.pH!==undefined);
    var cw=el("div",{class:"comparewrap"});
    var c1=el("div",{class:"comparecard"});
    c1.appendChild(el("h4",{},[document.createTextNode(t("cardSimpTitle"))]));
    c1.appendChild(el("div",{class:"ph"},[document.createTextNode(has? fmtPH(ctx.pH):"—")]));
    var c2=el("div",{class:"comparecard exact"});
    c2.appendChild(el("h4",{},[document.createTextNode(t("cardExactTitle"))]));
    c2.appendChild(el("div",{class:"ph"},[document.createTextNode(fmtPH(ctx.pHexact))]));
    cw.appendChild(c1); cw.appendChild(c2);
    w.appendChild(cw);
    if(!has){
      w.appendChild(el("div",{class:"notice warn", html:t("noRoot")}));
      return w;
    }
    var diff=Math.abs(ctx.pH-ctx.pHexact);
    var stat=el("div",{class:"statrow"});
    stat.appendChild(statItem(t("errorLabel"), "Δ pH = "+diff.toFixed(2)));
    w.appendChild(stat);

    /* comprobación a posteriori: ahora sí, con el pH ya calculado */
    ctx.diagSystems.forEach(function(ds){
      var ms=sysForDiagram(ctx, ds);
      w.appendChild(diagramBlock(ds, ctx.pH, ms? assumedRegion(ms) : null));
    });
    var h=Math.pow(10,-ctx.pH), oh=KW/h;
    var dw=ctx.assume? ctx.assume.dropWater : null;

    /* tabla completa: TODAS las especies con su concentración al pH calculado */
    var allSpecies=[];
    /* H⁺ y OH⁻ */
    allSpecies.push({label:"H⁺",  conc:h,  kept:!dropsH(dw),  inCB:true, inMB:false, origin:"water"});
    allSpecies.push({label:"OH⁻", conc:oh, kept:!dropsOH(dw), inCB:true, inMB:false, origin:"water"});
    /* especies del sistema ácido-base */
    ctx.mix.systems.forEach(function(s){
      var p=prepSystem(s), CT=p.CT;
      var d=fractions(h,s.Ka);
      for(var j=0;j<=s.n;j++){
        var kept=!!(s.keep&&s.keep[j]);
        var q=s.z0+j;
        var neutral=(q===0);
        allSpecies.push({label:s.states[j], conc:CT*d[j], kept:kept,
          inCB:!neutral, inMB:true, neutral:neutral, origin:"system"});
      }
      /* iones espectadores */
      spectatorIonsOf(s).forEach(function(e){
        allSpecies.push({label:e.ion, conc:e.conc, kept:true,
          inCB:true, inMB:false, origin:"spectator"});
      });
    });
    /* ácido/base fuerte añadido directamente */
    (ctx.mix.strongIons||[]).forEach(function(si){
      allSpecies.push({label:si.ion, conc:si.C, kept:true,
        inCB:true, inMB:false, origin:"spectator"});
    });

    /* CTref para evaluar si una especie despreciada es realmente despreciable */
    var CTref=0;
    ctx.mix.systems.forEach(function(s){ var ct=prepSystem(s).CT; if(ct>CTref) CTref=ct; });
    if(CTref===0) CTref=1;

    /* construir tabla */
    var dtWrap=el("div",{class:"tablewrap"});
    var dtb=el("table",{class:"datatable"});
    var dth=el("thead",{}), dtrh=el("tr",{});
    [t("tblSpecies"), t("tblConc"), t("tblStatus")].forEach(function(hh){
      dtrh.appendChild(el("th",{},[document.createTextNode(hh)]));
    });
    dth.appendChild(dtrh); dtb.appendChild(dth);
    var dtbody=el("tbody",{});
    var anyBig=false, dmax=0;
    allSpecies.forEach(function(sp){
      var dropped=!sp.kept;
      var ratio=sp.conc/CTref;
      var isBigDrop=(dropped && ratio>NEG_TOL);
      if(isBigDrop) anyBig=true;
      if(dropped && ratio>dmax) dmax=ratio;
      /* anotación: en qué balance(s) participa */
      var balances=[];
      if(sp.inCB) balances.push("BC");
      if(sp.inMB) balances.push("BM");
      var annotBal=balances.length>0? " <span style='font-size:11px;color:var(--ink-muted)'>("+balances.join(", ")+")</span>" : "";
      var dtr=el("tr",{class:isBigDrop?"rowwarn":(dropped?"rowdrop":"")});
      dtr.appendChild(el("td",{html:sp.label+annotBal}));
      dtr.appendChild(el("td",{html:sci(sp.conc)}));
      /* estado: conservada o despreciada */
      var pill;
      if(sp.kept){
        pill='<span class="pill on">'+t("keptLabel")+'</span>';
      } else {
        pill=isBigDrop
          ? '<span class="pill warn">'+t("droppedLabel")+' ⚠</span>'
          : '<span class="pill drop">'+t("droppedLabel")+'</span>';
      }
      dtr.appendChild(el("td",{html:pill}));
      dtbody.appendChild(dtr);
    });
    dtb.appendChild(dtbody); dtWrap.appendChild(dtb);
    var hasDropped=allSpecies.some(function(sp){ return !sp.kept; });
    var captionKey=!hasDropped? "checkAllKept" : (anyBig? "checkDroppedWarn":"checkDroppedOk");
    dtWrap.appendChild(el("p",{class:"tblcaption", html:"<em>"+t(captionKey)+"</em>"}));
    w.appendChild(el("div",{class:"notice", html:"<strong>"+t("checkTitle",{ph:fmtPH(ctx.pH)})+"</strong>"}));
    w.appendChild(dtWrap);

    var ok=(diff<0.15 && dmax<NEG_TOL);
    var verdict=el("div",{class:"verdict "+(ok?"accept":"reject")});
    verdict.appendChild(el("div",{class:"ic"},[document.createTextNode(ok?"✓":"!")]));
    var vb=el("div",{});
    vb.appendChild(el("h4",{},[document.createTextNode(ok? t("validOkTitle") : t("validBadTitle"))]));
    vb.appendChild(el("p",{},[document.createTextNode(ok? t("validOkBody") : t("validBadBody"))]));
    verdict.appendChild(vb);
    w.appendChild(verdict);
    return w;
  }};
}

/* ---------------------- 12. RENDER: modos guiado / revelado ---------------------- */
function renderGuided(tab, steps){
  var idx = Math.min(STATE.step[tab], steps.length-1);
  var panel=el("div",{class:"panel"});
  var head=el("div",{class:"panel-head"});
  head.appendChild(el("h3",{},[document.createTextNode(steps[idx].title)]));
  head.appendChild(el("span",{class:"smallnote"},[document.createTextNode(t("stepOf",{n:idx+1, total:steps.length}))]));
  panel.appendChild(head);
  panel.appendChild(steps[idx].render());

  var nav=el("div",{class:"stepnav"});
  var dots=el("div",{class:"stepdots"});
  steps.forEach(function(s,i){
    dots.appendChild(el("span",{class:"stepdot "+(i===idx?"on":(i<idx?"done":""))}));
  });
  var btnPrev=el("button",{class:"btn", type:"button", "data-action":"stepprev"},[]); btnPrev.textContent=t("btnPrev");
  if(idx===0) btnPrev.setAttribute("disabled","disabled");
  var btnNext=el("button",{class:"btn primary", type:"button", "data-action":"stepnext"},[]); btnNext.textContent= idx===steps.length-1 ? t("btnRestart") : t("btnNext");
  nav.appendChild(btnPrev); nav.appendChild(dots); nav.appendChild(btnNext);
  panel.appendChild(nav);
  return panel;
}
function renderRevealAll(steps){
  var frag=document.createDocumentFragment ? el("div",{}) : el("div",{});
  steps.forEach(function(s){
    var panel=el("div",{class:"panel"});
    panel.appendChild(el("div",{class:"panel-head"},[el("h3",{},[document.createTextNode(s.title)])]));
    panel.appendChild(s.render());
    frag.appendChild(panel);
  });
  return frag;
}

/* ---------------------- 13. EVENTOS ---------------------- */
document.addEventListener("click", function(ev){
  var btn = ev.target.closest ? ev.target.closest("[data-action]") : null;
  if(!btn) return;
  var action=btn.getAttribute("data-action");
  if(action==="setlang"){ LANG=btn.getAttribute("data-lang"); renderApp(); return; }
  if(action==="settab"){ STATE.activeTab=btn.getAttribute("data-tab"); renderApp(); return; }
  if(action==="setmode"){ STATE.mode=btn.getAttribute("data-mode"); renderApp(); return; }
  if(action==="setconst"){ STATE.constMode=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="t5mode"){ STATE.form.t5.mode=btn.getAttribute("data-val"); exResetAnswers(); renderApp(); return; }
  if(action==="t5level"){ STATE.form.t5.level=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="t5gen"){
    var g=randomExercise(STATE.form.t5.level), k;
    for(k in g){ STATE.form.t5[k]=g[k]; }
    exResetAnswers(); renderApp(); return;
  }
  if(action==="t5char"){ STATE.form.t5.ans.character=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="t5water"){ STATE.form.t5.ans.water=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="t5calcby"){ STATE.form.t5.calcBy=btn.getAttribute("data-val"); STATE.form.t5.submitted=false; renderApp(); return; }
  if(action==="t5drop"){
    var kk=btn.getAttribute("data-key"), dd=STATE.form.t5.ans.drop;
    if(dd[kk]) delete dd[kk]; else dd[kk]=true;
    renderApp(); return;
  }
  if(action==="t5check"){
    var f5=STATE.form.t5;
    if(!f5.submitted){
      var refc=caseContext(cfgT5(f5));
      f5.score.done++;
      if(exerciseAllOk(refc, f5.ans)) f5.score.ok++;
      f5.submitted=true;
    }
    renderApp(); return;
  }
  if(action==="t5again"){ STATE.form.t5.submitted=false; renderApp(); return; }
  if(action==="t5reset"){ exResetAnswers(); renderApp(); return; }
  if(action==="t5next"){
    if(STATE.form.t5.mode==="random"){
      var g2=randomExercise(STATE.form.t5.level), k2;
      for(k2 in g2){ STATE.form.t5[k2]=g2[k2]; }
    }
    exResetAnswers(); renderApp(); return;
  }
  if(action==="t4mode"){ STATE.form.t4.mode=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="t4mixtype"){ STATE.form.t4.mixType=btn.getAttribute("data-val"); renderApp(); return; }
  if(action==="stepprev"){ var tab1=STATE.activeTab; STATE.step[tab1]=Math.max(0,STATE.step[tab1]-1); renderApp(); return; }
  if(action==="stepnext"){
    var tab2=STATE.activeTab;
    var cfg=buildConfig(tab2);
    var stepsN = cfg.error? 1 : buildSteps(tab2,cfg).length;
    if(STATE.step[tab2] >= stepsN-1){ STATE.step[tab2]=0; } else { STATE.step[tab2]=STATE.step[tab2]+1; }
    renderApp(); return;
  }
}, false);

document.addEventListener("input", function(ev){
  var target=ev.target;
  if(!target || !target.getAttribute || target.getAttribute("data-action")!=="t5ph") return;
  STATE.form.t5.ans.pH=target.value;
  var cb=document.querySelector('[data-action="t5check"]');
  if(cb){
    var a=STATE.form.t5.ans;
    if(!exCanCheck(STATE.form.t5)) cb.setAttribute("disabled","disabled");
    else cb.removeAttribute("disabled");
  }
});
document.addEventListener("change", function(ev){
  var target=ev.target;
  var action=target.getAttribute && target.getAttribute("data-action");
  if(action==="field"){
    var tab=target.getAttribute("data-tab"), field=target.getAttribute("data-field");
    var val = target.type==="number" ? parseFloat(target.value) : target.value;
    if(target.type==="number" && (isNaN(val) || val<=0)) val = 0.0001;
    var intFields={j:1,p:1,customN:1};
    STATE.form[tab][field]= intFields[field] ? parseInt(val,10) : val;
    if(tab==="t5"){
      if(field==="kind"){
        var lst=(val==="weak-base")? weakMono(0) : ((val==="poly")? polyCompounds() : ((val==="salt")? weakMono(-1).concat(weakMono(0)) : ((val==="buffer")? allWeak() : weakMono(-1).concat(polyCompounds()))));
        var okc=false, z;
        for(z=0;z<lst.length;z++){ if(lst[z].id===STATE.form.t5.compound) okc=true; }
        if(!okc && lst.length) STATE.form.t5.compound=lst[0].id;
      }
      exResetAnswers();
    }
    STATE.step[tab]=0;
    renderApp();
    return;
  }
  if(action==="t5ph"){
    if(STATE.form.t5.ans.pH===target.value && !STATE.form.t5.submitted) return;
    STATE.form.t5.ans.pH=target.value;
    STATE.form.t5.submitted=false;
    renderApp();
    return;
  }
  if(action==="fieldarr"){
    var tab2=target.getAttribute("data-tab"), field2=target.getAttribute("data-field"), idx=parseInt(target.getAttribute("data-idx"),10);
    var val2=parseFloat(target.value); if(isNaN(val2)) val2=1;
    STATE.form[tab2][field2][idx]=val2;
    STATE.step[tab2]=0;
    renderApp();
    return;
  }
}, false);

/* ---------------------- 15. PESTAÑA DE EJERCICIO ---------------------- */
/* El estudiante decide las simplificaciones y calcula el pH. El simulador
   resuelve la ecuación que resulta de SUS decisiones y la compara con el
   balance completo, además de señalar qué decisiones no eran adecuadas.   */

function withDenom(mode, fn){
  var prev=STATE.denomMode; STATE.denomMode=mode;
  try { return fn(); } finally { STATE.denomMode=prev; }
}
/* contexto con un conjunto de decisiones dado (máscara de especies + agua) */
function ctxWithChoices(ref, keepSets, dropWater){
  var st={ mix:{ strongAcidC:ref.mix.strongAcidC, strongBaseC:ref.mix.strongBaseC,
                 strongSym:ref.mix.strongSym, strongIons:ref.mix.strongIons||[], systems:[] },
           assume:{ key:ref.assume.key, dropWater:dropWater, win:ref.assume.win },
           diagSystems:ref.diagSystems, kind:ref.kind };
  ref.mix.systems.forEach(function(s,i){
    st.mix.systems.push({ Ka:s.Ka, z0:s.z0, c:s.c, states:s.states, pKa:s.pKa, n:s.n,
                          csym:s.csym, ctsym:s.ctsym, keep:keepSets[i]||{}, main:s.main, ion:s.ion||null, ions:s.ions||null });
  });
  return st;
}
function keepAll(ref){
  return ref.mix.systems.map(function(s){
    var k={}, j; for(j=0;j<=s.n;j++) k[j]=true; return k;
  });
}
function solveChoices(ref, keepSets, dropWater, denomMode, win){
  return withDenom(denomMode||"full", function(){
    var st=ctxWithChoices(ref, keepSets, dropWater);
    var poly=equationPoly(st);
    return { poly:poly, st:st, pH:solvePolyPH(poly, win||null) };
  });
}
/* ¿se puede despreciar ese término del agua sin cambiar el resultado? */
/* Mismo criterio que usa el simulador en las demás pestañas (factor 10 frente
   a aquello con lo que compite cada término), evaluado al pH verdadero, y
   además el pH no debe cambiar más de 0,1 al quitarlo. */
function waterTermOK(ref, term){
  var h=Math.pow(10,-ref.pHexact), oh=KW/h;
  if(ref.assume.key==="expectAmphoteric" && ref.j!==undefined && ref.mix.systems.length){
    var s=ref.mix.systems[0], p=prepSystem(s), d=fractions(h, s.Ka);
    return (term==="h")? (h <= p.CT*d[ref.j+1]*NEG_TOL) : (oh <= p.CT*d[ref.j-1]*NEG_TOL);
  }
  if(ref.assume.key==="expectBuffer"){
    var cmin=Math.min(ref.bufferCa||0, ref.bufferCb||0);
    return (term==="h")? (h <= cmin*NEG_TOL) : (oh <= cmin*NEG_TOL);
  }
  return (term==="h")? (oh >= WATER_FACTOR*h) : (h >= WATER_FACTOR*oh);
}
function waterDroppable(ref, which){
  if(dropsH(which) && !waterTermOK(ref,"h")) return false;
  if(dropsOH(which) && !waterTermOK(ref,"oh")) return false;
  var r=solveChoices(ref, keepAll(ref), which, "full", null);
  return (r.pH!==null && Math.abs(r.pH-ref.pHexact)<0.1);
}
/* ¿se puede despreciar esa especie sin cambiar el resultado? */
function speciesDroppable(ref, idx, j){
  var keeps=keepAll(ref);
  delete keeps[idx][j];
  /* Neutral species (q=0) only affect the mass balance denominator D,
     so we test with denomMode "simple" to actually see the effect. */
  var q=ref.mix.systems[idx].z0+j;
  var dm=(q===0)? "simple" : "full";
  /* mismo umbral que el simulador: debe suponer < 1 % (de su lado del
     balance de cargas, o como fracción molar si es neutra) */
  if(speciesShare(ref, idx, j, Math.pow(10,-ref.pHexact)) >= SPECIES_TOL) return false;
  var r=solveChoices(ref, keeps, null, dm, null);
  return (r.pH!==null && Math.abs(r.pH-ref.pHexact)<0.1);
}
/* peso de cada término en su lado del balance, al pH verdadero */
function termShare(ref, idx, j){
  var h=Math.pow(10,-ref.pHexact), s=ref.mix.systems[idx], p=prepSystem(s), d=fractions(h,s.Ka);
  var q=s.z0+j; if(q===0) return 0;
  var mine=Math.abs(q)*d[j]*p.CT, tot=(q>0? h:KW/h), k, qq;
  tot+=(q>0? ((ref.mix.strongBaseC||0)+p.spectCation) : ((ref.mix.strongAcidC||0)+p.spectAnion));
  for(k=0;k<=s.n;k++){
    qq=s.z0+k; if(qq===0) continue;
    if((qq>0)===(q>0)) tot+=Math.abs(qq)*d[k]*p.CT;
  }
  return tot>0? mine/tot : 0;
}

/* ---- generación del enunciado ---- */
function cfgT5(f){
  if(f.kind==="salt"){
    var sa=getSalt(f.salt)||SALTS[0];
    return {kind:"salt", sys:systemFor(sa.compound,{}), j:sa.j, C:f.C, ion:sa.ion};
  }
  var sys=systemFor(f.compound,{});
  if(f.kind==="buffer") return {kind:"buffer", sys:sys, p:Math.min(f.p, sys.n-1), Cbase:f.Cbase, Cacid:f.Cacid, compound:getCompound(f.compound)};
  if(f.kind==="poly")   return {kind:"poly",   sys:sys, j:Math.min(f.j, sys.n), C:f.C};
  if(f.kind==="weak-base") return {kind:"weak-base", sys:sys, C:f.C};
  return {kind:"weak-acid", sys:sys, C:f.C};
}
function pickOne(a){ return a[Math.floor(Math.random()*a.length)]; }
function randomExercise(level){
  var Cs=[0.5,0.2,0.1,0.05,0.02,0.01], monos=COMPOUNDS.filter(function(c){return c.kind==="weak"&&c.n===1;});
  var polys=COMPOUNDS.filter(function(c){return c.kind==="weak"&&c.n>=2;});
  if(level==="facil"){
    var c=pickOne(monos);
    return { kind:(c.z0===0? "weak-base":"weak-acid"), compound:c.id, j:0, p:0, C:pickOne(Cs), Cbase:0.05, Cacid:0.1 };
  }
  if(level==="medio"){
    if(Math.random()<0.45){
      return { kind:"salt", salt:pickOne(SALTS).id, j:0, p:0, C:pickOne(Cs), Cbase:0.05, Cacid:0.1 };
    }
    var p2=pickOne(polys);
    return { kind:"poly", compound:p2.id, j:Math.floor(Math.random()*(p2.n+1)), p:0, C:pickOne(Cs), Cbase:0.05, Cacid:0.1 };
  }
  var r=Math.random();
  if(r<0.45){
    var cb=pickOne(monos.concat(polys)), sysb=systemFor(cb.id,{});
    var pp=Math.floor(Math.random()*sysb.n), ratio=pickOne([[1,1],[1,5],[5,1],[1,10],[10,1]]), Ct=pickOne([0.2,0.1,0.05]);
    return { kind:"buffer", compound:cb.id, j:0, p:pp, C:0.1, Cbase:Ct*ratio[0]/10, Cacid:Ct*ratio[1]/10 };
  }
  if(r<0.7){
    return { kind:"salt", salt:pickOne(["sulfamato-na","fluoruro-na"]), j:0, p:0,
             C:pickOne([0.01,0.005,0.001]), Cbase:0.05, Cacid:0.1 };
  }
  var d=pickOne(monos);
  return { kind:(d.z0===0? "weak-base":"weak-acid"), compound:d.id, j:0, p:0,
           C:pickOne([0.0001,0.00005,0.00001]), Cbase:0.05, Cacid:0.1 };
}
function statementT5(f){
  if(f.kind==="salt"){
    var sa=getSalt(f.salt)||SALTS[0];
    return t("exStatementSalt", {name:saltNameLower(sa), formula:sa.formula, c:fmtNum(f.C)});
  }
  var sys=systemFor(f.compound,{}), c=getCompound(f.compound);
  var name=c? compoundName(c) : f.compound;
  if(f.kind==="buffer"){
    var p=Math.min(f.p, sys.n-1);
    return t("exStatementBuffer", {base:sys.states[p], acid:sys.states[p+1],
             cb:fmtNum(f.Cbase), ca:fmtNum(f.Cacid), name:name});
  }
  var j=(f.kind==="salt")? (sys.z0===0? 1:0) : ((f.kind==="poly")? Math.min(f.j,sys.n) : ((f.kind==="weak-base")? 0 : sys.n));
  var q=sys.z0+j, sp=sys.states[j];
  var label=(q===0)? sp : (sp+" "+t((q<0)? "exAsSodiumSalt" : "exAsChlorideSalt"));
  return t("exStatementSpecies", {sp:sp, label:label, c:fmtNum(f.C), name:name});
}

/* ---- render de la pestaña ---- */
function renderExerciseTab(){
  var f=STATE.form.t5, host=el("div",{});
  var cfg=cfgT5(f), ref=caseContext(cfg);

  /* 1. el ejercicio */
  var p1=el("div",{class:"panel"});
  p1.appendChild(el("div",{class:"panel-head"},[el("h2",{},[document.createTextNode(t("t5"))])]));
  p1.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t("t5intro"))]));
  var seg=el("div",{class:"seg", style:"margin-bottom:12px"});
  ["config","random"].forEach(function(m){
    var b=el("button",{type:"button","data-action":"t5mode","data-val":m,"aria-pressed":String(f.mode===m)},[]);
    b.textContent=t(m==="config"? "exModeConfig":"exModeRandom");
    seg.appendChild(b);
  });
  p1.appendChild(seg);
  var grid=el("div",{class:"grid-2"});
  if(f.mode==="random"){
    var segL=el("div",{class:"field", style:"grid-column:1/-1"});
    var labL=el("label",{},[]); labL.textContent=t("exLevel"); segL.appendChild(labL);
    var sl=el("div",{class:"seg"});
    ["facil","medio","dificil"].forEach(function(L){
      var b=el("button",{type:"button","data-action":"t5level","data-val":L,"aria-pressed":String(f.level===L)},[]);
      b.textContent=t("exLevel_"+L); sl.appendChild(b);
    });
    segL.appendChild(sl); grid.appendChild(segL);
    var row=el("div",{class:"btnrow", style:"grid-column:1/-1"});
    var gb=el("button",{class:"btn primary", type:"button","data-action":"t5gen"},[]);
    gb.textContent=t("exGenerate"); row.appendChild(gb);
    grid.appendChild(row);
  } else {
    var kinds=[["weak-acid","exKindAcid"],["weak-base","exKindBase"],["salt","exKindSalt"],["poly","exKindPoly"],["buffer","exKindBuffer"]];
    var kf=el("div",{class:"field"});
    var kl=el("label",{},[]); kl.innerHTML=t("exKind"); kf.appendChild(kl);
    var ks=el("select",{class:"input","data-tab":"t5","data-field":"kind","data-action":"field", id:"t5-kind"});
    kinds.forEach(function(k){ ks.appendChild(optionEl(k[0], t(k[1]), f.kind===k[0])); });
    kf.appendChild(ks); grid.appendChild(kf);

    var list;
    if(f.kind==="weak-acid") list=weakMono(-1).concat(polyCompounds());
    else if(f.kind==="weak-base") list=weakMono(0);
    else if(f.kind==="salt") list=null;
    else if(f.kind==="poly") list=polyCompounds();
    else list=allWeak();
    if(f.kind==="salt"){
      var optsS=SALTS.map(function(sa){
        var cc=getCompound(sa.compound);
        return {group:(cc.z0===0)? t("grpSaltOfBase") : t("grpSaltOfAcid"), value:sa.id, label:saltLabel(sa)};
      });
      grid.appendChild(fieldSelect("t5","salt",t("lblSalt"), optsS, f.salt));
    } else {
      var opts=list.map(function(c){ return {group:t("lblCompound"), value:c.id, label:compoundLabel(c)}; });
      grid.appendChild(fieldSelect("t5","compound",t("lblCompound"), opts, f.compound));
    }

    var sysC=systemFor(f.compound,{});
    if(f.kind==="poly") grid.appendChild(fieldSelectStates("t5","j",t("lblState"), sysC, Math.min(f.j,sysC.n)));
    if(f.kind==="buffer"){
      grid.appendChild(fieldSelectPairs("t5","p",t("lblPair"), sysC, Math.min(f.p,sysC.n-1)));
      grid.appendChild(fieldNumber("t5","Cbase",t("lblConcBase"),f.Cbase,0.001));
      grid.appendChild(fieldNumber("t5","Cacid",t("lblConcAcid"),f.Cacid,0.001));
    } else {
      grid.appendChild(fieldNumber("t5","C",t("lblConcentration"),f.C,0.001));
    }
  }
  grid.appendChild(fieldSegConst());
  p1.appendChild(grid);
  p1.appendChild(el("div",{class:"notice", html:"<strong>"+t("exStatementTag")+".</strong> "+statementT5(f)}));
  host.appendChild(p1);

  /* 2. datos de partida */
  var p2=el("div",{class:"panel"});
  p2.appendChild(el("div",{class:"panel-head"},[el("h3",{},[document.createTextNode(t("exData"))])]));
  p2.appendChild(speciesChips(speciesList(ref)));
  ref.diagSystems.forEach(function(ds){ p2.appendChild(diagramBlock(ds, null, null)); });
  p2.appendChild(formulaBlock(t("chargeBalanceTag"), chargeBalanceString(ref,false,false)));
  ref.mix.systems.forEach(function(s){
    p2.appendChild(formulaBlock(t("massBalanceTag"), massBalanceString(s)));
    p2.appendChild(formulaBlock(t("deltaBothTag"), deltaCombinedString(s, STATE.constMode)));
    var cw=el("div",{class:"formula"});
    cw.appendChild(tag(t("constantsTag")));
    cw.appendChild(constantsRow(s, STATE.constMode));
    p2.appendChild(cw);
  });
  host.appendChild(p2);

  /* 3. decisiones del estudiante */
  var p3=el("div",{class:"panel"});
  p3.appendChild(el("div",{class:"panel-head"},[el("h3",{},[document.createTextNode(t("exDecisions"))])]));
  var a=f.ans, simMode=(f.calcBy==="sim");

  /* ¿quién calcula el pH? */
  p3.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t("exCalcByQ"))]));
  var sc0=el("div",{class:"seg"});
  [["student","exCalcByStudent"],["sim","exCalcBySim"]].forEach(function(o){
    var b=el("button",{type:"button","data-action":"t5calcby","data-val":o[0],"aria-pressed":String((f.calcBy||"student")===o[0])},[]);
    b.textContent=t(o[1]); sc0.appendChild(b);
  });
  p3.appendChild(sc0);
  p3.appendChild(el("p",{class:"smallnote", style:"margin-bottom:12px"},[document.createTextNode(t(simMode? "exCalcBySimHint":"exCalcByStudentHint"))]));

  p3.appendChild(el("p",{class:"panel-sub"},[document.createTextNode(t("exQchar"))]));
  var s1=el("div",{class:"seg"});
  [["acid","exCharAcid"],["base","exCharBase"],["neutral","exCharNeutral"]].forEach(function(o){
    var b=el("button",{type:"button","data-action":"t5char","data-val":o[0],"aria-pressed":String(a.character===o[0])},[]);
    b.textContent=t(o[1]); s1.appendChild(b);
  });
  p3.appendChild(s1);

  p3.appendChild(el("p",{class:"panel-sub", style:"margin-top:16px"},[document.createTextNode(t("exQwater"))]));
  var s2=el("div",{class:"seg"});
  [["oh","[OH⁻]"],["h","[H⁺]"],["both",t("exBoth")],["none",t("exNone")]].forEach(function(o){
    var b=el("button",{type:"button","data-action":"t5water","data-val":o[0],"aria-pressed":String(a.water===o[0])},[]);
    b.textContent=o[1]; s2.appendChild(b);
  });
  p3.appendChild(s2);

  p3.appendChild(el("p",{class:"panel-sub", style:"margin-top:16px"},[document.createTextNode(t("exQspecies"))]));
  var chips=el("div",{class:"chiprow"});
  ref.mix.systems.forEach(function(s,i){
    for(var j=s.n;j>=0;j--){
      var q=s.z0+j;
      var key=i+"-"+j, on=!!a.drop[key];
      var chipLabel=(q===0)? "["+s.states[j]+"]" : speciesTermStr(s,j);
      var b=el("button",{type:"button", class:"chip togg"+(on?" dropped-chip":"")+(q===0?" neutral-chip":""),
        "data-action":"t5drop","data-key":key,"aria-pressed":String(on)});
      b.innerHTML=chipLabel;
      chips.appendChild(b);
    }
  });
  p3.appendChild(chips);
  p3.appendChild(el("p",{class:"smallnote"},[document.createTextNode(t("exQspeciesHint"))]));

  if(!simMode){
    var phf=el("div",{class:"field", style:"margin-top:16px; max-width:260px"});
    var phl=el("label",{for:"t5-ph"},[]); phl.innerHTML=t("exQph"); phf.appendChild(phl);
    var phi=el("input",{class:"input", type:"number", step:"0.01", id:"t5-ph",
      value:(a.pH===null||a.pH===undefined)?"":String(a.pH), "data-action":"t5ph"});
    phf.appendChild(phi); p3.appendChild(phf);
  }

  var br=el("div",{class:"btnrow", style:"margin-top:16px"});
  var cb2=el("button",{class:"btn primary", type:"button","data-action":"t5check"},[]);
  cb2.textContent=t(simMode? "exCheckSim":"exCheck");
  if(!exCanCheck(f)) cb2.setAttribute("disabled","disabled");
  br.appendChild(cb2);
  var rb=el("button",{class:"btn", type:"button","data-action":"t5reset"},[]);
  rb.textContent=t("exReset"); br.appendChild(rb);
  p3.appendChild(br);
  host.appendChild(p3);

  /* 4. corrección */
  if(f.submitted) host.appendChild(renderExerciseResult(ref, f));
  return host;
}

function markRow(okState, label, detail){
  var tr=el("div",{class:"markrow "+okState});
  tr.appendChild(el("span",{class:"ic"},[document.createTextNode(okState==="ok"?"✓":(okState==="warn"?"·":"✗"))]));
  var tx=el("div",{});
  tx.appendChild(el("strong",{html:label}));
  if(detail) tx.appendChild(el("div",{class:"smallnote", html:detail}));
  tr.appendChild(tx);
  return tr;
}

function exCanCheck(f){
  var a=f.ans;
  if(a.character===null||a.water===null) return false;
  if(f.calcBy==="sim") return true;
  return !(a.pH===null||a.pH===undefined||a.pH==="");
}
/* pH que sale de las decisiones del estudiante */
function exMine(ref, a){
  var keeps=ref.mix.systems.map(function(s,i){
    var k={}, j;
    for(j=0;j<=s.n;j++){ if(!a.drop[i+"-"+j]) k[j]=true; }
    return k;
  });
  var win=(a.character==="acid")? [0,7] : ((a.character==="base")? [7,14] : [6,8]);
  var mine=solveChoices(ref, keeps, (a.water==="none"? null : a.water), "simple", win);
  if(mine.pH===null) mine=solveChoices(ref, keeps, (a.water==="none"? null : a.water), "simple", null);
  return mine;
}
function renderExerciseResult(ref, f){
  if(f.calcBy==="sim") return renderSimResult(ref, f);
  var a=f.ans, w=el("div",{class:"panel"});
  w.appendChild(el("div",{class:"panel-head"},[el("h3",{},[document.createTextNode(t("exResult"))])]));
  var exact=ref.pHexact;

  /* la ecuación que sale de SUS decisiones */
  var keeps=ref.mix.systems.map(function(s,i){
    var k={}, j;
    for(j=0;j<=s.n;j++){ if(!a.drop[i+"-"+j]) k[j]=true; }
    return k;
  });
  var win=(a.character==="acid")? [0,7] : ((a.character==="base")? [7,14] : [6,8]);
  var mine=solveChoices(ref, keeps, (a.water==="none"? null : a.water), "simple", win);
  if(mine.pH===null) mine=solveChoices(ref, keeps, (a.water==="none"? null : a.water), "simple", null);

  withDenom("simple", function(){
    w.appendChild(formulaBlock(t("exYourEquation"), equationSymbolic(mine.st)));
    var ps=polyToStringMonic(mine.poly);
    if(ps) w.appendChild(formulaBlock(t("tagPolyNum"), ps));
  });

  var cw=el("div",{class:"comparewrap3"});
  function card(title, val, cls){
    var c=el("div",{class:"comparecard"+(cls? " "+cls:"")});
    c.appendChild(el("h4",{},[document.createTextNode(title)]));
    c.appendChild(el("div",{class:"ph"},[document.createTextNode(val)]));
    return c;
  }
  cw.appendChild(card(t("exYourPH"), (a.pH===""||a.pH===null)? "—" : Number(a.pH).toFixed(2)));
  cw.appendChild(card(t("exEqPH"), (mine.pH===null)? t("exNoRoot") : fmtPH(mine.pH)));
  cw.appendChild(card(t("cardExactTitle"), fmtPH(exact), "exact"));
  w.appendChild(cw);

  /* corrección decisión a decisión */
  var marks=el("div",{class:"marklist"});
  var nearNeutral=(Math.abs(exact-7)<=0.3);
  var charTarget=(exact<7)? "acid":"base";
  var charOk=(a.character===charTarget)||(nearNeutral && a.character==="neutral");
  marks.appendChild(markRow(charOk? "ok":"bad", t("exMarkChar"),
    charOk? t("exMarkCharOk") : t("exMarkCharBad",{real:t(nearNeutral? "exCharNeutral" : (charTarget==="acid"? "exCharAcid":"exCharBase"))})));

  var ohD=waterDroppable(ref,"oh"), hD=waterDroppable(ref,"h"), bothD=waterDroppable(ref,"both");
  var waterOk=true, waterMsg, waterState="ok";
  if(a.water==="both"){
    waterOk=bothD;
    waterMsg=bothD? t("exMarkWaterBothOk") : t("exMarkWaterBothBad");
    waterState=bothD? "ok":"bad";
  } else if(a.water==="oh"){
    waterOk=ohD;
    waterMsg=ohD? (bothD? t("exMarkWaterCouldBoth",{term:"[H⁺]"}) : t("exMarkWaterOk",{term:"[OH⁻]"}))
               : t("exMarkWaterBad",{term:"[OH⁻]"});
    waterState=ohD? (bothD? "warn":"ok") : "bad";
  } else if(a.water==="h"){
    waterOk=hD;
    waterMsg=hD? (bothD? t("exMarkWaterCouldBoth",{term:"[OH⁻]"}) : t("exMarkWaterOk",{term:"[H⁺]"}))
              : t("exMarkWaterBad",{term:"[H⁺]"});
    waterState=hD? (bothD? "warn":"ok") : "bad";
  } else {
    waterMsg=bothD? t("exMarkWaterNoneCouldBoth")
                  : ((ohD||hD)? t("exMarkWaterNoneCould",{term:(ohD? "[OH⁻]":"[H⁺]")}) : t("exMarkWaterNoneRight"));
    waterState=(ohD||hD||bothD)? "warn":"ok";
  }
  marks.appendChild(markRow(waterState, t("exMarkWater"), waterMsg));

  ref.mix.systems.forEach(function(s,i){
    var hEx=Math.pow(10,-exact), dEx=fractions(hEx, s.Ka);
    for(var j=s.n;j>=0;j--){
      var q=s.z0+j;
      var key=i+"-"+j, dropped=!!a.drop[key];
      var droppable=speciesDroppable(ref,i,j);
      var term=(q===0)? "["+s.states[j]+"]" : speciesTermStr(s,j);
      /* para especies cargadas: peso en su lado del balance de cargas;
         para neutras: fracción molar δ */
      var share, pct, pctTxt;
      if(q!==0){
        share=termShare(ref,i,j); pct=share*100;
        pctTxt=(pct<0.01)? "&lt; 0,01 %" : (pct.toFixed(pct<1? 2:1)+" %");
      } else {
        share=dEx[j]; pct=share*100;
        pctTxt="δ = "+(share<0.001? sci(share) : share.toFixed(4));
      }
      var balNote=(q===0)? " <span style='font-size:11px;color:var(--ink-muted)'>("+t("droppedInMassOnly")+")</span>" : "";
      if(dropped && !droppable)
        marks.appendChild(markRow("bad", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesBadMB":"exMarkSpeciesBad",{pct:pctTxt})));
      else if(dropped && droppable)
        marks.appendChild(markRow("ok", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesOkMB":"exMarkSpeciesOk",{pct:pctTxt})));
      else if(!dropped && droppable)
        marks.appendChild(markRow("warn", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesCouldMB":"exMarkSpeciesCould",{pct:pctTxt})));
      else
        marks.appendChild(markRow("ok", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesKeptOkMB":"exMarkSpeciesKeptOk",{pct:pctTxt})));
    }
  });

  var num=Number(a.pH), phOk=isFinite(num) && Math.abs(num-exact)<=0.1;
  var phDetail;
  if(phOk) phDetail=t("exMarkPHOk");
  else if(mine.pH!==null && Math.abs(num-mine.pH)<=0.1) phDetail=t("exMarkPHOwnEq");
  else phDetail=t("exMarkPHBad",{real:fmtPH(exact)});
  marks.appendChild(markRow(phOk? "ok":"bad", t("exMarkPH"), phDetail));
  w.appendChild(marks);

  /* veredicto */
  var allOk=charOk && waterOk && phOk;
  ref.mix.systems.forEach(function(s,i){
    for(var j=0;j<=s.n;j++){
      if(a.drop[i+"-"+j] && !speciesDroppable(ref,i,j)) allOk=false;
    }
  });
  var v=el("div",{class:"verdict "+(allOk? "accept":"reject")});
  v.appendChild(el("div",{class:"ic"},[document.createTextNode(allOk? "✓":"!")]));
  var vb=el("div",{});
  vb.appendChild(el("h4",{},[document.createTextNode(allOk? t("exVerdictOk") : t("exVerdictBad"))]));
  vb.appendChild(el("p",{},[document.createTextNode(allOk? t("exVerdictOkBody") : t("exVerdictBadBody"))]));
  v.appendChild(vb); w.appendChild(v);

  var sc=el("div",{class:"statrow"});
  sc.appendChild(statItem(t("exScore"), f.score.ok+" / "+f.score.done));
  w.appendChild(sc);

  var br=el("div",{class:"btnrow"});
  var nb=el("button",{class:"btn primary", type:"button","data-action":"t5next"},[]);
  nb.textContent=t("exNext"); br.appendChild(nb);
  var ab=el("button",{class:"btn", type:"button","data-action":"t5again"},[]);
  ab.textContent=t("exAgain"); br.appendChild(ab);
  w.appendChild(br);
  return w;
}


/* ---- modo "el simulador calcula el pH con tus simplificaciones" ---- */
function fmt2(x){ return (x===null||x===undefined||!isFinite(x))? "—" : x.toFixed(2); }
/* por qué no se podía despreciar un término del agua (explicación sencilla) */
function simWaterWhy(ref, which){
  var p=ref.pHexact, acid=(p<7), ph=fmt2(p), near=(Math.abs(p-7)<=1);
  if(which==="both") return t(acid? "exSimWhyBothAcid":"exSimWhyBothBase",{ph:ph});
  var major=(which==="h")? acid : !acid;          /* ¿ha quitado el ion mayoritario? */
  if(major) return t(which==="h"? "exSimWhyHAcid":"exSimWhyOHBase",{ph:ph});
  return t(near? "exSimWhyNear":"exSimWhyMinority",{ph:ph, term:(which==="h"? "[H⁺]":"[OH⁻]")});
}
/* por qué no se podía despreciar una especie: posición del pH en el diagrama */
function simSpeciesWhy(ref, i, j, pctTxt){
  var s=ref.mix.systems[i], n=s.n, p=ref.pHexact, ph=fmt2(p);
  var lo=(j===n)? -Infinity : s.pKa[n-j-1], hi=(j===0)? Infinity : s.pKa[n-j];
  if(p>lo && p<hi){
    return t("exSimWhySpPred",{sp:s.states[j], ph:ph,
      lo:(isFinite(lo)? lo.toFixed(2):"0"), hi:(isFinite(hi)? hi.toFixed(2):"14")});
  }
  var pk, adj;
  if(p<=lo){ pk=lo; adj=s.states[j+1]; } else { pk=hi; adj=s.states[j-1]; }
  return t("exSimWhySpNear",{sp:s.states[j], adj:adj, ph:ph, pk:pk.toFixed(2),
    d:Math.abs(p-pk).toFixed(2), pct:pctTxt});
}
/* efecto aislado de un único error */
function simImpact(pHbad, exact){
  if(pHbad===null || pHbad===undefined) return t("exSimImpactNoRoot");
  return t("exSimImpact",{bad:fmt2(pHbad), ok:fmt2(exact)});
}
function renderSimResult(ref, f){
  var a=f.ans, w=el("div",{class:"panel"}), exact=ref.pHexact;
  w.appendChild(el("div",{class:"panel-head"},[el("h3",{},[document.createTextNode(t("exSimResult"))])]));
  var mine=exMine(ref, a);

  withDenom("simple", function(){
    w.appendChild(formulaBlock(t("exYourEquation"), equationSymbolic(mine.st)));
    var ps=polyToStringMonic(mine.poly);
    if(ps) w.appendChild(formulaBlock(t("tagPolyNum"), ps));
  });

  var cw=el("div",{class:"comparewrap"});
  function card(title, val, cls){
    var c=el("div",{class:"comparecard"+(cls? " "+cls:"")});
    c.appendChild(el("h4",{},[document.createTextNode(title)]));
    c.appendChild(el("div",{class:"ph"},[document.createTextNode(val)]));
    return c;
  }
  cw.appendChild(card(t("exSimPH"), (mine.pH===null)? t("exNoRoot") : fmtPH(mine.pH)));
  cw.appendChild(card(t("cardExactTitle"), fmtPH(exact), "exact"));
  w.appendChild(cw);
  var diff=(mine.pH===null)? null : Math.abs(mine.pH-exact);
  if(diff!==null){
    var st=el("div",{class:"statrow"});
    st.appendChild(statItem(t("errorLabel"), "Δ pH = "+diff.toFixed(2)));
    w.appendChild(st);
  }
  var sumBox=el("div",{class:"notice"}); w.appendChild(sumBox);   /* se rellena al final */

  var marks=el("div",{class:"marklist"}), anyBad=false;

  /* 1. carácter */
  var nearNeutral=(Math.abs(exact-7)<=0.3), charTarget=(exact<7)? "acid":"base";
  var charOk=(a.character===charTarget)||(nearNeutral && a.character==="neutral");
  if(!charOk) anyBad=true;
  marks.appendChild(markRow(charOk? "ok":"bad", t("exMarkChar"),
    charOk? t("exMarkCharOk")
          : t("exMarkCharBad",{real:t(nearNeutral? "exCharNeutral" : (charTarget==="acid"? "exCharAcid":"exCharBase"))})
            +"<br>"+t("exSimCharWhy")));

  /* 2. agua */
  var ohD=waterDroppable(ref,"oh"), hD=waterDroppable(ref,"h"), bothD=waterDroppable(ref,"both");
  var wState="ok", wMsg;
  function wImpact(which){ return simImpact(solveChoices(ref, keepAll(ref), which, "full", null).pH, exact); }
  if(a.water==="both"){
    if(bothD) wMsg=t("exMarkWaterBothOk");
    else { wState="bad"; wMsg=t("exMarkWaterBothBad")+"<br>"+simWaterWhy(ref,"both")+"<br><em>"+wImpact("both")+"</em>"; }
  } else if(a.water==="oh" || a.water==="h"){
    var okW=(a.water==="oh")? ohD : hD, term=(a.water==="oh")? "[OH⁻]":"[H⁺]", other=(a.water==="oh")? "[H⁺]":"[OH⁻]";
    if(okW){ wMsg=bothD? t("exMarkWaterCouldBoth",{term:other}) : t("exMarkWaterOk",{term:term}); wState=bothD? "warn":"ok"; }
    else { wState="bad"; wMsg=t("exMarkWaterBad",{term:term})+"<br>"+simWaterWhy(ref,a.water)+"<br><em>"+wImpact(a.water)+"</em>"; }
  } else {
    wMsg=bothD? t("exMarkWaterNoneCouldBoth")
              : ((ohD||hD)? t("exMarkWaterNoneCould",{term:(ohD? "[OH⁻]":"[H⁺]")}) : t("exMarkWaterNoneRight"));
    wState=(ohD||hD||bothD)? "warn":"ok";
  }
  if(wState==="bad") anyBad=true;
  marks.appendChild(markRow(wState, t("exMarkWater"), wMsg));

  /* 3. especies */
  ref.mix.systems.forEach(function(s,i){
    var dEx=fractions(Math.pow(10,-exact), s.Ka);
    for(var j=s.n;j>=0;j--){
      var q=s.z0+j, key=i+"-"+j, dropped=!!a.drop[key], droppable=speciesDroppable(ref,i,j);
      var term=(q===0)? "["+s.states[j]+"]" : speciesTermStr(s,j), share, pct, pctTxt;
      if(q!==0){ share=termShare(ref,i,j); pct=share*100; pctTxt=(pct<0.01)? "&lt; 0,01 %" : (pct.toFixed(pct<1? 2:1)+" %"); }
      else { share=dEx[j]; pctTxt="δ = "+(share<0.001? sci(share) : share.toFixed(4)); }
      var balNote=(q===0)? " <span style='font-size:11px;color:var(--ink-muted)'>("+t("droppedInMassOnly")+")</span>" : "";
      if(dropped && !droppable){
        anyBad=true;
        var kk=keepAll(ref); delete kk[i][j];
        var imp=solveChoices(ref, kk, null, (q===0? "simple":"full"), null).pH;
        marks.appendChild(markRow("bad", t("exMarkSpecies",{term:term})+balNote,
          t(q===0? "exSimSpeciesBadMB":"exSimSpeciesBad",{pct:pctTxt})+"<br>"+simSpeciesWhy(ref,i,j,pctTxt)+"<br><em>"+simImpact(imp, exact)+"</em>"));
      } else if(dropped)
        marks.appendChild(markRow("ok", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesOkMB":"exMarkSpeciesOk",{pct:pctTxt})));
      else if(droppable)
        marks.appendChild(markRow("warn", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesCouldMB":"exMarkSpeciesCould",{pct:pctTxt})));
      else
        marks.appendChild(markRow("ok", t("exMarkSpecies",{term:term})+balNote, t(q===0? "exMarkSpeciesKeptOkMB":"exMarkSpeciesKeptOk",{pct:pctTxt})));
    }
  });
  w.appendChild(marks);

  var sumKey = (diff===null)? "exSimNoRoot"
             : (anyBad? (diff<0.1? "exSimLucky" : "exSimBad")
                      : (diff<=0.05? "exSimGood" : (diff<0.1? "exSimAcceptable" : "exSimBad")));
  if(diff===null || anyBad || diff>=0.1) sumBox.className="notice warn";
  sumBox.innerHTML=t(sumKey,{d:(diff===null?"":diff.toFixed(2))});
  /* errores pequeños que, juntos, sí desvían el resultado */
  if(!anyBad && diff!==null && diff>=0.1)
    w.appendChild(el("div",{class:"notice warn", html:t("exSimCombined",{d:diff.toFixed(2)})}));
  /* el carácter previsto hace que se busque la raíz en otra zona */
  if(!charOk && mine.pH!==null && diff>=0.1)
    w.appendChild(el("div",{class:"notice", html:t("exSimCharWindow")}));

  var allOk=!anyBad && diff!==null && diff<0.1;
  var v=el("div",{class:"verdict "+(allOk? "accept":"reject")});
  v.appendChild(el("div",{class:"ic"},[document.createTextNode(allOk? "✓":"!")]));
  var vb=el("div",{});
  vb.appendChild(el("h4",{},[document.createTextNode(allOk? t("exSimVerdictOk") : t("exVerdictBad"))]));
  vb.appendChild(el("p",{},[document.createTextNode(allOk? t("exSimVerdictOkBody") : t("exSimVerdictBadBody"))]));
  v.appendChild(vb); w.appendChild(v);

  var sc=el("div",{class:"statrow"});
  sc.appendChild(statItem(t("exScore"), f.score.ok+" / "+f.score.done));
  w.appendChild(sc);
  var br=el("div",{class:"btnrow"});
  var nb=el("button",{class:"btn primary", type:"button","data-action":"t5next"},[]);
  nb.textContent=t("exNext"); br.appendChild(nb);
  var ab=el("button",{class:"btn", type:"button","data-action":"t5again"},[]);
  ab.textContent=t("exAgain"); br.appendChild(ab);
  w.appendChild(br);
  return w;
}

/* corrección global para el marcador */
function exerciseAllOk(ref, a){
  var exact=ref.pHexact, nearNeutral=(Math.abs(exact-7)<=0.3), charTarget=(exact<7)?"acid":"base";
  if(!((a.character===charTarget)||(nearNeutral&&a.character==="neutral"))) return false;
  if(a.water==="oh" && !waterDroppable(ref,"oh")) return false;
  if(a.water==="h" && !waterDroppable(ref,"h")) return false;
  if(a.water==="both" && !waterDroppable(ref,"both")) return false;
  var ok=true;
  ref.mix.systems.forEach(function(s,i){
    for(var j=0;j<=s.n;j++){
      if(a.drop[i+"-"+j] && !speciesDroppable(ref,i,j)) ok=false;
    }
  });
  if(!ok) return false;
  if(STATE.form.t5.calcBy==="sim"){
    var m=exMine(ref, a);
    return (m.pH!==null && Math.abs(m.pH-exact)<0.1);
  }
  var num=Number(a.pH);
  if(!(isFinite(num) && Math.abs(num-exact)<=0.1)) return false;
  return true;
}

function exResetAnswers(){
  STATE.form.t5.ans={ character:null, water:null, drop:{}, pH:"" };
  STATE.form.t5.submitted=false;
}

/* ---------------------- 14. BOOT ---------------------- */
renderApp();
