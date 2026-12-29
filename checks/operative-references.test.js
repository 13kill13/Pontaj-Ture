// O fișă schimbată sau un articol înlocuit trebuie confruntate înainte de publicare.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const audit=require('../docs/legislatie-completa/audit-operativ.json');
const digest=text=>createHash('sha256').update(text).digest('hex');
function check(seed){
  global.window={OperativeData:require('../modules/operative-data')};
  const cards=require('../modules/operative-laws').getAllOffenses();
  delete global.window;
  assert.equal(cards.length,91);
  assert.deepEqual(cards.map(c=>c.id).sort(),Object.keys(audit.cases).sort());
  const sections={},fields=['actId','prevArt','sancArt','minLei','maxLei','pjMin','pjMax','pointsMin',
    'pointsMax','penalPoints','suspensionDays','withoutDriving','halfBasis','halfIn15Days','noWarning','isGuideNote','isCrimeAlert'];
  const articles=new Set(),parts=new Set();
  for(const card of cards){
    const {id,actId}=card;
    const {refs,regula}=audit.cases[id];
    assert.deepEqual(Object.fromEntries(fields.filter(k=>k in card).map(k=>[k,card[k]])),regula,id);
    assert.equal(card.lawUrl.split('/').pop(),seed[actId].url.split('/').pop(),id);
    assert.ok(refs.some(s=>s.split(':')[0]===actId),id);
    const money=[];
    sections[id]=refs.map(ref=>{
      const [law,number,paths]=ref.split(':');
      const key=law+':'+number, label='Articolul '+number, doc=seed[law];
      articles.add(key);
      const [a,b]=doc.intervale[label];
      const text=doc.text.slice(a,b);
      const row=audit.articles[key];
      assert.equal(row.url,doc.url,ref);
      assert.equal(digest(text),row.sha256,ref);
      const spans=paths?paths.split(',').map(path=>{
        const [left,right]=row.parts[path];
        assert.ok(left>=0&&right<=text.length&&left<right,ref);
        const fragment=text.slice(left,right);
        const marker=fragment.match(/^\(?([\w^șț]+)[.)]/u);
        assert.equal(marker?.[1],path.split('.').pop(),ref);
        parts.add(key+':'+path);
        return [left,right];
      }):[];
      // Trimiterile din HG 537 și din art. 45 al Legii 307 au cuantumul
      // în introducerea punctului. Art. 51 din Legea 176 are limite comune.
      if(law===actId){
        if(law==='hg537'&&number==='1')money.push(text.split('3. cu amend')[1].split('4. cu amend')[0]);
        else if(law==='l307'&&number==='45')money.push(text.split(/\bV\. cu amend/)[1].slice(0,49));
        else if(law==='l176'&&number==='51')money.push(text.split('a)')[0]);
        else for(const [left,right] of spans)money.push(text.slice(left,right));
      }
      return {law,number,spans};
    });
    if(card.minLei){
      const inClause=(min,max)=>money.some(s=>{
        const values=s.replace(/(\d)\.(?=\d{3}\b)/g,'$1').match(/\d+/g)?.map(Number)||[];
        return values.some((n,i)=>n===min&&values[i+1]===max);
      });
      assert.ok(inClause(card.minLei,card.maxLei),id+' · limite');
      if(card.pjMin&&actId==='l126'){
        assert.ok(money.some(s=>s.includes('100%')));
        assert.deepEqual([card.pjMin,card.pjMax],[2*card.minLei,2*card.maxLei]);
      }else if(card.pjMin)assert.ok(inClause(card.pjMin,card.pjMax),id+' · PJ');
    }
    if(card.pointsMin){
      const index=[2,4,6,9].indexOf(card.pointsMin);
      assert.equal(card.pointsMax,[3,5,8,20][index],id);
      assert.ok(refs.includes('oug195:98:2,4.'+'abcd'[index]),id);
    }
  }
  assert.equal(articles.size,Object.keys(audit.articles).length);
  console.log('Operativ · %d fișe, %d articole, %d subdiviziuni, %d trimiteri',cards.length,articles.size,parts.size,Object.values(sections).flat().length);
  return sections;
}
if(require.main===module)check(JSON.parse(gunzipSync(fs.readFileSync('mcp-legislatie/initial.json.gz'))));
module.exports=check;
