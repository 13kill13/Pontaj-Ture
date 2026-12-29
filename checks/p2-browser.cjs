// Rulăm pe o instalare fără rețea, după încărcarea aplicației.
const assert=require('node:assert/strict');
module.exports=async function checkLibrary(page,{all=false}={}){
  const before=page.viewportSize();
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(()=>SectorReader.open());
  const button=page.locator('.reader-pick');
  await button.first().waitFor();
  assert.equal(await button.count(),195);
  const links=await page.evaluate(()=>Object.values(PTSectorLibrary).map(a=>a.offline));
  assert.equal(new Set(links).size,195);
  if(page.url().startsWith('http')){
    const count=await page.evaluate(async list=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('pontaj-ture-v')));
      const cached=new Set((await cache.keys()).map(req=>new URL(req.url).pathname));
      return list.filter(path=>cached.has('/'+path)).length;
    },links);
    assert.equal(count,195);
  }
  await page.locator('.reader-tools input').fill('Schengen 399');
  await button.click();
  const pdf=page.locator('.edition-actions a');
  assert.equal(await pdf.getAttribute('href'),'legislatie/ue399.pdf');
  await page.fill('.reader-nav input','art. 8a');
  await page.locator('.reader-body').filter({hasText:'Articolul 8a'}).waitFor();
  if(page.url().startsWith('http')){
    const results=await page.evaluate(async files=>Promise.all(files.filter(x=>x.endsWith('.pdf')).map(async x=>{
      const r=await fetch(x,{headers:{Range:'bytes=0-3'}});
      return [r.status,await r.text()];
    })),links);
    assert.deepEqual(results,Array(4).fill([206,'%PDF']));
  }
  await page.click('.sector-reader [data-back]');
  await page.fill('.reader-tools input','125/2018');
  await button.click();
  const popupPromise=page.waitForEvent('popup',{timeout:8500});
  await pdf.click();
  const popup=await popupPromise;
  await popup.waitForLoadState('load');
  assert.deepEqual(await popup.evaluate(()=>Array.from(document.images,img=>img.naturalWidth>0)),[true,true]);
  await popup.close();
  await page.click('.sector-reader [data-done]');
  await page.evaluate(()=>OperativeActivity.openArticleModal(OperativeLaws.getAllOffenses().find(o=>o.id==='alt-fumat-inchis'),220));
  await page.click('#op-art-modal [data-sector-case]');
  await page.locator('.reader-body mark').first().waitFor();
  await page.selectOption('.case-laws','1');
  await page.locator('.reader-body mark').filter({hasText:'100 lei'}).waitFor();
  assert.ok(await page.locator('.sector-reader').evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1));
  await page.click('.sector-reader [data-done]');
  await page.click('#op-art-close');
  if(all){
    const checked=await page.evaluate(async()=>{
      let count=0;
      for(const o of OperativeLaws.getAllOffenses()){
        OperativeActivity.openArticleModal(o,220);
        const b=document.querySelector('#op-art-modal [data-sector-case]');
        if(b.dataset.sectorCase!==o.id)throw Error(o.id);
        b.click();
        const d=document.querySelector('.sector-reader[open]');
        const view=d.querySelector('.reader-body');
        for(const [i,ref] of PTOperativeReferences[o.id].entries()){
          if(i){
            const menu=d.querySelector('.case-laws');
            menu.value=String(i);
            menu.dispatchEvent(new Event('change'));
          }
          for(let j=0;j<600&&view.textContent.startsWith('Se deschide');j++)await new Promise(r=>setTimeout(r,5));
          if(!view.textContent.startsWith('Articolul '+ref.number)||view.querySelectorAll('mark').length!==ref.spans.length)
            throw Error([o.id,ref.number,view.textContent.slice(0,55),ref.spans.length,view.querySelectorAll('mark').length]);
          count++;
        }
        d.close();
        document.querySelector('#op-art-close').click();
      }
      return count;
    });
    console.log('Pasaje deschise fără rețea din toate fișele · '+checked);
  }
  await page.setViewportSize(before);
  console.log('P2 offline · 195 documente, art. 8a Schengen, formulare PV și fișa pentru fumat OK');
};
