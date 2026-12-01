import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({channel:'chrome',headless:true});
const failures=[];
try{
  for(const lang of ['ar','en'])for(const [width,hostWidth] of [[1440,1100],[1440,720],[390,390]]){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
    page.on('pageerror',error=>failures.push(error.message));
    const src=process.env.CHECK_DIST?`/dist/tarwadah-testimonials.js?v=${Date.now()}`:'/src/components/tarwadah-testimonials/index.ts';
    await page.route('**/review-fixture',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="${lang}"><style>body{margin:0;background:#000}.scroller{height:650px;overflow:auto;width:${hostWidth}px;max-width:100%;margin:auto}.spacer{height:900px}</style><div class="scroller"><div class="spacer"></div><salla-tarwadah-testimonials></salla-tarwadah-testimonials><div class="spacer"></div></div><script type="module">import '${src}';window.ready=true;</script>`}));
    await page.goto('http://127.0.0.1:5173/review-fixture',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready);
    const snapshots=[];
    for(const scroll of [800,1200,1600]){
      await page.locator('.scroller').evaluate((e,y)=>e.scrollTop=y,scroll);await page.waitForTimeout(1100);
      const rows=await page.locator('salla-tarwadah-testimonials').evaluate(host=>[...host.shadowRoot.querySelectorAll('.viewport')].map(viewport=>{
        const box=viewport.getBoundingClientRect();const cards=[...viewport.querySelectorAll('.quote')];
        const track=viewport.querySelector('.track');
        return {width:box.width,overflow:track.scrollWidth-viewport.clientWidth,x:new DOMMatrix(getComputedStyle(track).transform).m41,directions:cards.map(e=>getComputedStyle(e).direction),cards:cards.map(e=>{const r=e.getBoundingClientRect();return {width:r.width,visible:Math.max(0,Math.min(box.right,r.right)-Math.max(box.left,r.left)),clipped:e.scrollHeight>e.clientHeight+1}})};
      }));
      snapshots.push(rows);
      for(const [row,r] of rows.entries())try{
        // Adjacent cards share the viewport while a row moves between them.
        assert.ok(r.cards.some(c=>c.visible>=Math.min(c.width,r.width)*.45),'Cards must remain visible throughout scrolling');
        assert.ok(r.directions.every(d=>d===(lang==='ar'?'rtl':'ltr')),'Card text must use the content language');
        if(width===390)assert.ok(r.cards.every(c=>c.width<=r.width-32),'Mobile cards must fit inside the viewport');
      }catch(error){failures.push(`${lang}/${hostWidth}/scroll:${scroll}/row:${row}: ${error.message}`)}
    }
    for(const [row,start] of snapshots[0].entries())if(start.overflow>1){
      const delta=snapshots.at(-1)[row].x-start.x;
      const expectedSign=(lang==='ar'?1:-1)*(row?-1:1);
      if(delta*expectedSign<=0)failures.push(`${lang}/${hostWidth}/row:${row}: scroll must follow the content direction`);
    }
    // The editor can change language without recreating the component.
    await page.evaluate(lang=>document.documentElement.lang=lang,lang==='ar'?'en':'ar');
    await page.waitForTimeout(200);
    const switched=await page.locator('salla-tarwadah-testimonials').locator('.quote').first().evaluate(e=>getComputedStyle(e).direction);
    if(switched!==(lang==='ar'?'ltr':'rtl'))failures.push(`${lang}/${hostWidth}: changing language left stale card direction`);
    await page.evaluate(lang=>document.documentElement.lang=lang,lang);await page.waitForTimeout(100);
    await page.locator('.scroller').evaluate(e=>e.scrollTop=1200);await page.waitForTimeout(800);
    await page.screenshot({path:`artifacts/testimonials-${lang}-${hostWidth}.png`});
    await page.locator('salla-tarwadah-testimonials').evaluate(async host=>{
      host.config={items:[{quote:{ar:'تجربة العميل مع المنتج والتوصيل. '.repeat(60),en:'A detailed customer experience with the product and delivery. '.repeat(60)},author:'Customer'}]};
      await host.updateComplete;
    });
    const single=await page.locator('salla-tarwadah-testimonials').evaluate(host=>{
      const quote=host.shadowRoot.querySelector('.quote');
      return {rows:host.shadowRoot.querySelectorAll('.viewport').length,clipped:quote.scrollHeight>quote.clientHeight+1};
    });
    if(single.rows!==1||single.clipped)failures.push(`${lang}/${hostWidth}: single long review must remain readable without an empty second row`);
    await page.emulateMedia({reducedMotion:'reduce'});
    const reducedTransform=await page.locator('salla-tarwadah-testimonials').locator('.track').evaluate(e=>getComputedStyle(e).transform);
    if(reducedTransform!=='none')failures.push(`${lang}/${hostWidth}: reduced motion must stop row movement`);
    await page.close();
  }
}finally{await browser.close()}
console.log(failures.length?failures.join('\n'):'Testimonials stay readable in Arabic and English during nested scrolling.');
process.exitCode=failures.length?1:0;
