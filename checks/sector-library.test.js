/* Nu necesită rețea sau browser. Verifică fiecare trimitere cu sursa locală. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const specs=require('../mcp-legislatie/acte.json');
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync('mcp-legislatie/initial.json.gz')));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const env={window:{},document:{getElementById(){return null},readyState:'loading',addEventListener(){}},location:{hash:''}};
for(const name of ['sectors','professions'])vm.runInNewContext(fs.readFileSync('modules/'+name+'.js','utf8'),env);
const {SectorInfo:guide,Professions:profiles}=env.window;
const ids=specs.map(s=>s.id);
assert.deepEqual([...new Set(ids)].sort(),Object.keys(seed).sort());
assert.equal(ids.length,Object.keys(seed).length);
let count=0;
for(const {id,document} of specs){
  const entry=seed[id];
  assert.equal(entry.url,'https://legislatie.just.ro/Public/DetaliiDocument/'+document);
  assert.equal(hash(entry.text),entry.sha256,id);
  const text=/[\uD800-\uDBFF]/.test(entry.text)?Array.from(entry.text):entry.text;
  for(const [name,sha] of Object.entries(entry.articole)){
    const [a,b]=entry.intervale[name];
    const passage=text.slice(a,b);
    assert.equal(hash(typeof passage==='string'?passage:passage.join('')),sha,id+' '+name);
    if(name!=='Anexă integrală')count++;
  }
}
const archive='docs/legislatie-completa/editii/';
const eu=require('../'+archive+'ue.json');
for(const id of ['ce561','ue165','ue399','ue679','ue1860','ue1861','ue1862','ue201','ue1896','ue2226','ce767','ce810'])assert.ok(eu.some(x=>x.id===id),id);
for(const {id,articole,sha256,shaPdf} of eu){
  const edition=JSON.parse(zlib.gunzipSync(fs.readFileSync(archive+id+'.json.gz')));
  assert.equal(hash(edition.text),sha256,id);
  assert.equal(hash(fs.readFileSync(archive+id+'.pdf')),shaPdf,id);
  assert.equal(Object.keys(edition.intervale).length,articole);
  const chars=Array.from(edition.text);
  for(const [label,[a,b]] of Object.entries(edition.intervale)){
    const article=chars.slice(a,b).join('');
    assert.ok(article.startsWith(label.replace(/ \(\d+\)$/,'')),id+' '+label);
    assert.equal(hash(article),edition.articole[label]);
  }
  seed[id]=edition;
  ids.push(id);
  count+=articole;
}
const ro=require('../'+archive+'ro.json');
assert.deepEqual(Object.keys(ro).sort(),specs.map(s=>s.id).sort());
for(const [id,meta] of Object.entries(ro)){
  const layout=zlib.gunzipSync(fs.readFileSync(archive+id+'.html.gz'));
  assert.equal(hash(layout),meta.shaHtml,id);
  assert.equal(seed[id].sha256,meta.shaText,id);
  const images=[...layout.toString().matchAll(/src="data:image\/jpeg;base64,([^"]+)"/g)];
  assert.deepEqual(images.map(m=>hash(Buffer.from(m[1],'base64'))),meta.imagini.map(m=>m[1]));
  assert.doesNotMatch(layout.toString(),/<(?:script|iframe|embed|object)\b|\ssrc="(?!data:image\/jpeg;)/i);
}
vm.runInNewContext(fs.readFileSync('modules/sis.js','utf8'),env);
const sis=env.window.PTSis;
assert.equal(sis.forms.length,20);
assert.equal(sis.cases.length,12);
const legalRefs=new Set();
for(const [title,,laws,options] of sis.cases){
  for(const [,note,ord,ids] of options){
    assert.ok(note,title);
    for(const n of ids.split(',').filter(Boolean))assert.ok(sis.forms[Number(n)-1],title);
    for(const token of (laws+(ord?' omai58:'+ord:'')).split(' ')){
      const [id,numbers]=token.split(':');
      for(const number of numbers.split(',')){
        assert.ok(seed[id].intervale['Articolul '+number],title+' '+token);
        legalRefs.add(id+':'+number);
      }
    }
  }
}
const annexes=zlib.gunzipSync(fs.readFileSync(archive+'anexe58.html.gz')).toString();
for(let i=1;i<=20;i++)assert.ok(annexes.includes('id="anexa-'+i+'"> <span class="S_ANX_TTL"> Anexa nr. '+i+'</span>'));
console.log('SIS · '+legalRefs.size+' trimiteri la articole și 20 de anexe OK');
const html=fs.readFileSync('index.html','utf8');
for(const prof of profiles.list){
  assert.equal(profiles.byId(prof.id).id,prof.id);
  guide.setDomain(prof.sector,prof.pattern);
  assert.equal(guide.get(),prof.sector);
  assert.ok(html.includes('modules/future-catalog.js'));
  assert.ok(fs.readFileSync('app.js','utf8').includes("'"+prof.pattern+"'"),prof.pattern);
}
const seen=new Set(profiles.list.map(p=>p.sector));
assert.deepEqual([...seen].sort(),Object.keys(guide.domains).sort());
const refs=new Set();
for(const [id,d] of Object.entries(guide.domains)){
  for(const stat of d.status)for(const year of [2026,2027]){
    const books=guide.sources(id,stat);
    for(const key of books)assert.ok(seed[key],id+'/'+key);
    const {rows,main}=guide.rules(id,stat,year);
    assert.ok(main>0&&main<rows.length);
    for(const row of rows)for(const ref of row.refs){
      const [key,target]=ref.split(':');
      assert.ok(books.includes(key),id+'/'+key);
      if(year===2027)assert.ok(!['omai23','omai125','omj778','l141','oug89'].includes(key));
      if(!target)continue;
      const [n,occ]=target.split('@'),doc=seed[key];
      const label='Articolul '+n+(occ?' ('+occ+')':'');
      assert.ok(doc.intervale[label],ref);
      const [a,b]=doc.intervale[label],text=doc.text.slice(a,b);
      if(occ)assert.match(text,/continuității|gărzi/);
      if(ref==='l141:XVIII'||ref==='oug54:36')assert.match(text,/maximum 40%/);
      if(ref==='cm:122')assert.match(text,/90 de zile/);
      if(ref==='omj778:1')assert.match(text,/70%/);
      refs.add(ref);
    }
  }
}
for(const law of require('../modules/operative-laws.js').ACTS){
  const key=law.id==='hg1175'?'norme1175':law.id;
  assert.ok(seed[key],law.id);
  assert.equal(law.url.split('/').pop(),seed[key].url.split('/').pop(),law.id);
}
console.log('Bibliotecă · %d documente, %d articole, %d trimiteri distincte, %d profiluri OK',ids.length,count,refs.size,profiles.list.length);
