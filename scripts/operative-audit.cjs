const fs = require('node:fs');
global.window = {OperativeData:require('../modules/operative-data')};
const law = require('../modules/operative-laws');
const list=law.getAllOffenses();
const manual=list.filter(o=>!o.isCrimeAlert && !o.isGuideNote && o.reviewNote);
const rows=[
  '# Operativ · registrul încadrărilor',
  '',
  'Registrul reproduce datele folosite în aplicație. Nu atestă că toate actele sunt consolidate la zi. O trimitere către Portal poate indica o versiune istorică. Pentru utilizarea reală verifică data faptei, norma aplicabilă, competența materială și teritorială, eventualele derogări și formularul unității.',
  '',
  list.length+' fișe în catalog. '+(manual.length?manual.length+' fișe cu calcul au atenționări suplimentare. ':'')+'Rubrica „calcul” indică funcționarea aplicației. Fiecare caz necesită verificare juridică.',
  '',
  '## Temeiuri și sancțiuni',
  '',
  '| Fișă | Act și sursă | Prevedere | Sancționare | Limite de bază | Observații |',
  '|---|---|---|---|---|---|'
];
for(const o of list){
  const calc=!o.isGuideNote&&!o.isCrimeAlert;
  const amount=!calc?'—':o.pointsMin?o.pointsMin+'–'+o.pointsMax+' puncte-amendă':o.minLei+'–'+o.maxLei+' lei'+(o.pjMin?' / PJ '+o.pjMin+'–'+o.pjMax:'');
  rows.push('| '+[o.title,'['+o.law+']('+(o.evidenceUrl||o.lawUrl)+')',o.prevArt,o.sancArt,amount,(calc?'Calcul':o.isCrimeAlert?'Alertă penală':'Ghid')+(o.reviewNote?' · '+o.reviewNote:'')].map(a=>String(a||'—').replaceAll('|',' / ').replaceAll('\n',' ')).join(' | ')+' |');
}
const details=list.filter(o=>o.checked);
rows.push('','## Verificarea celor '+details.filter(o=>!o.base112).length+' de fișe și a celor două variante pentru repetare','',
  'Pentru concurs vezi [OG 2/2001, art. 10, 20 și 29](https://legislatie.just.ro/Public/DetaliiDocument/29779). Separarea ciornelor nu stabilește numărul legal de procese-verbale. Verifică data faptelor, persoana, simultaneitatea constatării, agentul și dispozițiile speciale.',
  'Pentru HG 537/2007, ISU Suceava confirmă lit. r) și limitele. Extrasul Primăriei Sinaia reproduce art. 2 și 3. Pentru termenul de plată se aplică Legea 203/2018 și OG 2/2001. Portalul nu a furnizat textul integral al hotărârii.');
for(const o of details){
  const sources=[[o.lawUrl,o.law],[o.evidenceUrl,'Document instituțional'],...(o.additionalSources||[])].filter(([url])=>url);
  rows.push('','### '+o.title,'',o.edition,'',o.prevArt+' → '+o.sancArt+'.',o.decision,'',
    '- Date pentru PV — '+o.facts.join(' · '),'- Competență — '+o.competenceConst,
    '- Măsuri — '+[o.complementary,o.testNotice,o.reviewNote].filter(Boolean).join(' '),
    '- Surse — '+sources.map(([url,label])=>'['+label+']('+url+')').join(' · '));
}
const guided=list.filter(o=>!o.checked && o.facts);
rows.push('','## Rubrici suplimentare pentru '+guided.length+' fișe cu calcul','','Rubricile ajută la individualizarea descrierii. Nu certifică actualitatea legislației.','');
for (const o of guided) rows.push('- **'+o.title+'** — '+o.facts.join(' · '));
rows.push('','## Ghiduri și alerte fără calcul','');
for (const o of list.filter(o=>o.isGuideNote||o.isCrimeAlert)) rows.push('- ['+o.title+']('+(o.evidenceUrl||o.lawUrl)+') — '+(o.legalSummary||o.fieldGuide||o.reviewNote));
rows.push('','## Verificări speciale · câini, acte de identitate și regim silvic','');
for(const o of list.filter(o=>o.guidance)){
  rows.push('### '+o.title,'',o.legalSummary,'',o.fieldGuide,'',o.competenceConst+' '+o.competenceApply,'');
  for(const [label,art,text] of o.variants||[])rows.push('- **'+label+'** · '+art+' — '+text);
  for(const [label,text] of o.guidance)rows.push('- **'+label+'** — '+text);
  rows.push('',[[o.lawUrl,o.law],[o.evidenceUrl,'Document instituțional'],...(o.additionalSources||[])].map(([url,label])=>'['+label+']('+url+')').join(' · '),'');
}
rows.push('','## Inventar PFR','','Tabelul furnizat nu indică data consolidării. Prezența actului în listă nu conferă o competență generală asupra tuturor faptelor din act.','');
for(const id of law.PFR){
  const a=law.ACTS.find(x=>x.id===id);
  rows.push('- ['+a.code+' · '+a.title+']('+a.url+') — '+list.filter(o=>o.actId===id).length+' fișe în catalog, indiferent de structură');
}
rows.push('','## Proceduri și formulare','','- [OG 2/2001](https://legislatie.just.ro/Public/DetaliiDocument/29779) · art. 11, 14, 16–19 și 25–28. Distinge semnarea de primire și amenda de avertisment.','- [Adunări publice](https://primaria-harsova.ro/docs/legea-nr-60-1991-privind-organizarea-si-desfasurarea-adunarilor-publice.pdf#page=5) · art. 19–22.','- [Marcare silvică](https://apepaduri.mmediu.ro/wp-content/uploads/2014/08/OM-1346-din-2011-dispozitive-de-marcat.pdf#page=4) · art. 14.','- [Formular IGPF din proiect](PV%20Contraventie.pdf) · scan de referință. Simulările generate nu sunt facsimile certificate.','- Verificarea automată urmărește modificările surselor. Interpretarea noilor dispoziții și actualizarea sancțiunilor necesită verificare umană.','');
fs.writeFileSync('AUDIT_OPERATIV.md',rows.join('\n'));
