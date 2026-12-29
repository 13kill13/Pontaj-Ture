// Rulăm pe o instalare fără rețea, după încărcarea aplicației.
const assert=require('node:assert/strict');
module.exports=async function checkLibrary(page,{all=false}={}){
  const before=page.viewportSize();
  const eu=require('../docs/legislatie-completa/editii/ue.json').length;
  const total=require('../mcp-legislatie/acte.json').length+eu;
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(()=>SectorReader.open());
  const button=page.locator('.reader-pick');
  await button.first().waitFor();
  assert.equal(await button.count(),total);
  const links=await page.evaluate(()=>Object.values(PTSectorLibrary).map(a=>a.offline));
  assert.equal(new Set(links).size,total);
  if(page.url().startsWith('http')){
    const count=await page.evaluate(async list=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('pontaj-ture-v')));
      const cached=new Set((await cache.keys()).map(req=>new URL(req.url).pathname));
      return list.filter(path=>cached.has('/'+path)).length;
    },links);
    assert.equal(count,total);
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
    assert.deepEqual(results,Array(eu).fill([206,'%PDF']));
  }
  await page.click('.sector-reader [data-back]');
  await page.fill('.reader-tools input','regulamentul sis cooperare');
  await button.click();
  await page.fill('.reader-nav input','37a');
  await page.locator('.reader-body').filter({hasText:'Europol'}).waitFor();
  await page.click('.sector-reader [data-done]');
  await page.evaluate(()=>PTSis.open());
  const guide=page.locator('.sis-dialog');
  assert.equal(await guide.locator('.sis-grid button').count(),12);
  await guide.locator('input').fill('returnare');
  await guide.locator('.sis-grid button').first().click();
  await guide.getByText('Art. 66',{exact:true}).click();
  const act=page.locator('dialog.sector-reader:not(.sis-dialog)[open]');
  await act.locator('.reader-body').filter({hasText:'Articolul 66'}).waitFor();
  await act.locator('[data-done]').click();
  await guide.getByText('Ieșire',{exact:true}).click();
  await guide.getByText('Art. 64',{exact:true}).waitFor();
  await guide.getByText('13 · R · Returnare',{exact:true}).click();
  await act.locator('.reader-body').filter({hasText:'Anexa nr. 13 Formular național R'}).waitFor();
  assert.equal(await act.locator('.edition-actions a').first().getAttribute('href'),'legislatie/anexe58.html#anexa-13');
  await act.locator('[data-done]').click();
  await guide.locator('[data-list]').click();
  await guide.locator('input').fill('');
  await guide.getByText('16 · Compatibilitate',{exact:true}).click();
  const table=page.waitForEvent('popup',{timeout:8500});
  await act.locator('.edition-actions a').first().click();
  const opened=await table;
  await opened.waitForLoadState('load');
  assert.ok(await opened.locator('#anexa-16 table').count());
  await opened.close();
  await act.locator('[data-done]').click();
  assert.ok(await guide.evaluate(d=>[d,d.querySelector('.reader-body')].every(e=>e.scrollWidth<=e.clientWidth+1)));
  await guide.locator('[data-close]').click();
  await page.evaluate(()=>SectorReader.open());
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
  console.log('P2 offline · '+total+' documente, art. 8a Schengen, formulare PV și fișa pentru fumat OK');
};
