import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome',headless:true});
const failures=[];
try{
  for(const width of [1440,390]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const src=process.env.CHECK_DIST?`/dist/tarwadah-hero.js?v=${Date.now()}`:'/src/components/tarwadah-hero/index.ts';
    await page.route('**/hero-fixture',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="ar"><salla-tarwadah-hero></salla-tarwadah-hero><script type="module">import '${src}';window.ready=true;</script>`}));
    await page.goto('http://127.0.0.1:5173/hero-fixture',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready);
    const size=await page.locator('salla-tarwadah-hero').locator('.display').evaluate(e=>getComputedStyle(e).fontSize);
    if(size!==(width===390?'36px':'44px'))failures.push(`hero/${width}: original Arabic heading scale was lost (${size})`);
    await page.close();
  }
  for(const section of ['hero','highlights','sound','gallery','features','video','product-strip','buy-now'])for(const width of [1440,390]){
    const original=execFileSync('git',['show',`6b44171:src/components/tarwadah-${section}/index.ts`],{encoding:'utf8'}).split('css`')[1].split('`];')[0].replaceAll('h1','h2');
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
    const src=process.env.CHECK_DIST?`/dist/tarwadah-${section}.js?v=${Date.now()}`:`/src/components/tarwadah-${section}/index.ts`;
    await page.route('**/design-fixture',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="en"><style>body{margin:0;background:black}</style><salla-tarwadah-${section}></salla-tarwadah-${section}><script type="module">import '${src}';window.ready=true;</script>`}));
    await page.goto('http://127.0.0.1:5173/design-fixture',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready);
    const result=await page.locator(`salla-tarwadah-${section}`).evaluate(async(host,original)=>{
      await host.updateComplete;const root=host.shadowRoot;
      const freeze=new CSSStyleSheet();freeze.replaceSync('*{transform:none!important;translate:none!important;animation:none!important;transition:none!important}');
      const sheets=root.adoptedStyleSheets;root.adoptedStyleSheets=[...sheets,freeze];
      const selectors=host.dataset.section==='hero'?['.hero','.scene','.film']:host.dataset.section==='sound'?['.section','.text']:host.dataset.section==='video'?['.film','video','.caption']:host.dataset.section==='product-strip'?['.bar']:host.dataset.section==='buy-now'?['.card','.gallery','.actions']:['.section','.gallery','.cards','.card','.images','.image','.texts','.feature','.mobile-image'];
      const read=()=>selectors.flatMap(selector=>[...root.querySelectorAll(selector)].map((e,i)=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return {key:selector+i,width:Math.round(r.width),height:Math.round(r.height),left:Math.round(r.left),top:Math.round(r.top),display:s.display,position:s.position}}));
      const actual=read();const baseline=new CSSStyleSheet();baseline.replaceSync(original);root.adoptedStyleSheets=[sheets[0],baseline,freeze];const expected=read();return {actual,expected};
    },original);
    try{assert.deepEqual(result.actual,result.expected)}catch{failures.push(`${section}/${width}: authored composition was replaced`)}
    await page.close();
  }
}finally{await browser.close()}
console.log(failures.length?failures.join('\n'):'Eight component compositions match the original desktop and mobile geometry; Arabic hero type sizes are preserved.');
process.exitCode=failures.length?1:0;
