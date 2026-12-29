const fs = require('node:fs');
global.window = {OperativeData:require('../modules/operative-data')};
const law = require('../modules/operative-laws');
const list=law.getAllOffenses();
const audit=require('../docs/legislatie-completa/audit-operativ.json');
const catalog=new Map(require('../mcp-legislatie/acte.json').map(s=>[s.id,s]));
function link(reference){
  const [id,number]=reference.split(':');
  const spec=catalog.get(id);
  const code={reg1391:'Regulament HG 1391/2006',cp:'Cod penal',aer:'Cod aerian',l331:'Cod silvic'}[id]||
    spec.tip+' '+spec.numar+'/'+spec.an;
  return '['+code+', art. '+number+']('+audit.articles[id+':'+number].url+')';
}
const manual=list.filter(o=>!o.isCrimeAlert && !o.isGuideNote && o.reviewNote);
const rows=[
  '# Operativ · registrul încadrărilor',
  '',
  'Registrul reproduce datele folosite în aplicație. Nu atestă că toate actele sunt consolidate la zi. O trimitere către Portal poate indica o versiune istorică. Pentru utilizarea reală verifică data faptei, norma aplicabilă, competența materială și teritorială, eventualele derogări și formularul unității.',
  '',
  list.length+' fișe în catalog. '+(manual.length?manual.length+' fișe cu calcul au atenționări suplimentare. ':'')+'Rubrica „calcul” indică funcționarea aplicației. Fiecare caz necesită verificare juridică.',
  '',
  'Pentru fiecare fișă, lista de mai jos trimite la actele folosite în cititor. [Registrul verificărilor](docs/legislatie-completa/audit-operativ.json) conține trimiterile, limitele și amprentele articolelor. În aplicație, butonul „Citește articolele aplicabile” deschide textul offline și evidențiază subdiviziunile selectate.',
  '',
  '## Temeiuri și sancțiuni',
  '',
  '| Fișă | Act și sursă | Prevedere | Sancționare | Limite de bază | Observații |',
  '|---|---|---|---|---|---|'
];
for(const o of list){
  const calc=!o.isGuideNote&&!o.isCrimeAlert;
  const amount=!calc?'—':o.pointsMin?o.pointsMin+'–'+o.pointsMax+' puncte-amendă':o.minLei+'–'+o.maxLei+' lei'+(o.pjMin?' / PJ '+o.pjMin+'–'+o.pjMax:'');
  rows.push('| '+[o.title,'['+o.law+']('+(o.lawUrl||o.evidenceUrl)+')',o.prevArt,o.sancArt,amount,(calc?'Calcul':o.isCrimeAlert?'Alertă penală':'Ghid')+(o.reviewNote?' · '+o.reviewNote:'')].map(a=>String(a||'—').replaceAll('|',' / ').replaceAll('\n',' ')).join(' | ')+' |');
}
rows.push('','## Verificări la instrumentarea fiecărei spețe','','Pentru fișele cu calcul, verifică în plus art. 11, 16–17, 19–20 și 25–32 din OG 2/2001 în măsura compatibilității cu norma specială. Pentru ghiduri și alerte nu se emite automat PV.','');
list.forEach((o,i)=>{
  if(!o.reviewFlow)throw Error(o.id);
  const links=[[o.lawUrl,o.law],[o.evidenceUrl,'Sursă instituțională'],...(o.additionalSources||[])].filter(([url])=>url);
  rows.push('### '+(i+1)+'. '+o.title,'',o.prevArt+' → '+o.sancArt,'',o.reviewFlow,'',
    o.isCrimeAlert?'Alertă penală · verifică procedura penală.':o.isGuideNote?o.legalSummary:[o.competenceConst,o.competenceApply].filter(Boolean).join(' '),'',
    'Articole în cititor · '+audit.cases[o.id].refs.map(link).join(' · '),'',
    links.map(([url,label])=>'['+label+']('+url+')').join(' · '),'');
});
const details=list.filter(o=>o.checked);
rows.push('','## Verificarea celor '+details.filter(o=>!o.base112).length+' de fișe și a celor două variante pentru repetare','',
  'Pentru concurs vezi [OG 2/2001, art. 10, 20 și 29](https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794). Separarea ciornelor nu stabilește numărul legal de procese-verbale. Verifică data faptelor, persoana, simultaneitatea constatării, agentul și dispozițiile speciale.',
  'Pentru HG 537/2007, ISU Suceava confirmă lit. r) și limitele. Extrasul Primăriei Sinaia reproduce art. 2 și 3. Pentru termenul de plată se aplică Legea 203/2018 și OG 2/2001.');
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
for (const o of list.filter(o=>o.isGuideNote||o.isCrimeAlert)) rows.push('- ['+o.title+']('+(o.lawUrl||o.evidenceUrl)+') — '+(o.legalSummary||o.fieldGuide||o.reviewNote));
rows.push('','## Verificări speciale · câini, acte de identitate și regim silvic','');
for(const o of list.filter(o=>o.guidance)){
  rows.push('### '+o.title,'',o.legalSummary,'',o.fieldGuide,'',[o.competenceConst,o.competenceApply].filter(Boolean).join(' '),'');
  for(const [label,art,text] of o.variants||[])rows.push('- **'+label+'** · '+art+' — '+text);
  for(const [label,text] of o.guidance)rows.push('- **'+label+'** — '+text);
  rows.push('',[[o.lawUrl,o.law],[o.evidenceUrl,'Document instituțional'],...(o.additionalSources||[])].filter(([url])=>url).map(([url,label])=>'['+label+']('+url+')').join(' · '),'');
}
rows.push('','## Inventar PFR','','Tabelul furnizat nu indică data consolidării. Prezența actului în listă nu conferă o competență generală asupra tuturor faptelor din act.','');
for(const id of law.PFR){
  const a=law.ACTS.find(x=>x.id===id);
  rows.push('- ['+a.code+' · '+a.title+']('+a.url+') — '+list.filter(o=>o.actId===id).length+' fișe în catalog, indiferent de structură');
}
rows.push('','## Proceduri și formulare','','- [OG 2/2001](https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794) · art. 11, 14, 16–19 și 25–28. Distinge semnarea de primire și amenda de avertisment.','- [Adunări publice](https://primaria-harsova.ro/docs/legea-nr-60-1991-privind-organizarea-si-desfasurarea-adunarilor-publice.pdf#page=5) · art. 19–22.','- [Marcare silvică](https://apepaduri.mmediu.ro/wp-content/uploads/2014/08/OM-1346-din-2011-dispozitive-de-marcat.pdf#page=4) · art. 14.','- [Formular IGPF din proiect](PV%20Contraventie.pdf) · scan de referință. Simulările generate nu sunt facsimile certificate.','- Verificarea automată urmărește modificările surselor. Interpretarea noilor dispoziții și actualizarea sancțiunilor necesită verificare umană.','');
if(rows.some(row=>/\bundefined\b/.test(row)))throw Error('Registrul conține date lipsă');
fs.writeFileSync('AUDIT_OPERATIV.md',rows.join('\n'));
