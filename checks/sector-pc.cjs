// Run after extracting dist/Pontaj Ture.zip. Pass the extracted app/index.html file.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const c=await browser.newContext({offline:true,viewport:{width:1366,height:850}});
  const page=await c.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7500);
  await page.goto(pathToFileURL(process.argv[2]).href);
  await page.evaluate(()=>goToSection('sec-info',['sectors']));
  await page.waitForSelector('#sector-poll');
  const results=await page.evaluate(()=>{
    let result=[];
    for(const p of Professions.list){
      Professions.apply(p.id,{quiet:true});
      result.push([p.id,p.sector,SectorInfo.get(),p.pattern,cal().pattern,document.querySelector('#tura-type').value,!!cal().coCountAll]);
    }
    return result;
  });
  for (const [id,want,got,pat,actual,value,co] of results){
    assert.equal(got,want,id);assert.equal(actual,pat,id);assert.equal(value,pat,id);
    assert.equal(co,['pol','pol-8h','pfr','jand','isu','anp'].includes(id),id);
  }
  await page.evaluate(()=>goToSection('sec-info',['sectors']));
  await page.selectOption('[name=q-d]','pfr');
  await page.selectOption('[name=q-y]','2026');
  await page.click('[data-topic="1"]');
  await page.locator('#sector-poll [data-sector-ref="l141:XVIII"]').first().click();
  await page.locator('.reader-body').filter({hasText:'maximum 40%'}).waitFor();
  await page.setViewportSize({width:360,height:800});
  await page.click('[data-back]');
  await page.fill('.reader-tools input','fiscal 227');
  await page.click('.reader-pick');
  await page.fill('.reader-nav input','78');
  await page.locator('.reader-body').filter({hasText:'Articolul 78'}).waitFor();
  await page.click('[data-done]');
  await require('./p2-browser.cjs')(page);
  const ocr=await page.evaluate(async()=>{const worker=await OperativeScanners.getOcrWorker();return !!worker?.recognize;});
  assert.equal(ocr,true);
  assert.deepEqual(errors,[]);
  console.log('PC ZIP file:// · '+results.length+' profiluri, Generator, text Legea 141, Cod fiscal și OCR offline OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
