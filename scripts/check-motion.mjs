import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({channel:'chrome',headless:true});
const failures = [];
try {
  for (const section of ['hero','gallery','features','testimonials','sound']) {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',error=>failures.push(`${section}: ${error.message}`));
    await page.route('**/demo-uploads/**',route=>route.abort());
    await page.route('**/motion-fixture',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="ar"><style>body{margin:0;background:black}.spacer{height:900px}main{width:1100px;margin:auto}</style><div class="spacer"></div><main><salla-tarwadah-${section}></salla-tarwadah-${section}></main><div class="spacer"></div><script type="module">import '${process.env.CHECK_DIST?`/dist/tarwadah-${section}.js?verification=${Date.now()}`:`/src/components/tarwadah-${section}/index.ts`}';window.ready=true;</script>`}));
    await page.goto('http://127.0.0.1:5173/motion-fixture',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.ready);
    const host=page.locator(`salla-tarwadah-${section}`);
    const read=()=>host.evaluate(el=>({
      scale:el.style.getPropertyValue('--hero-scale'),
      gallery:[...el.shadowRoot.querySelectorAll('.image')].map(e=>getComputedStyle(e).transform),
      photo:el.shadowRoot.querySelector('.photos')?getComputedStyle(el.shadowRoot.querySelector('.photos')).position:null,
      active:el.dataset.activeImage,
      reviews:[...el.shadowRoot.querySelectorAll('.track')].map(e=>getComputedStyle(e).transform),
      stage:el.dataset.motionStage,
    }));
    await page.evaluate(()=>scrollTo(0,600));
    await page.waitForTimeout(2200);
    const before=await read();
    await page.evaluate(()=>scrollTo(0,1400));
    await page.waitForTimeout(2200);
    let after=await read();
    try {
      if(section==='hero'){assert.notEqual(before.scale,after.scale,'Hero must scale as the visitor scrolls');}
      if(section==='gallery'){assert.notDeepEqual(before.gallery,after.gallery,'Gallery must retain its animated composition');}
      if(section==='features'){
        assert.equal(after.photo,'sticky','Features must retain the shared sticky photo');
        await page.evaluate(()=>scrollTo(0,3000));await page.waitForTimeout(1600);after=await read();
        assert.notEqual(before.active,after.active,'Features must change photo as visitors reach another feature');
      }
      if(section==='testimonials'){assert.notDeepEqual(before.reviews,after.reviews,'Reviews must retain opposing moving rows');}
      if(section==='sound'){assert.notEqual(before.stage,after.stage,'Text must retain progressive scroll emphasis');}
    } catch(error){failures.push(`${section}: ${error.message}`);}
    console.log(section,JSON.stringify({before,after}));
    await page.close();
  }
} finally {await browser.close();}
console.log(failures.length?failures.join('\n'):'Original scroll interactions verified.');
process.exitCode=failures.length?1:0;
