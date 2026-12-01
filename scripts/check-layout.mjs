import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const sections = ['hero','highlights','sound','gallery','features','video','testimonials','buy-now'];
const failures = [];
try {
  const mediaPage = await browser.newPage();
  await mediaPage.goto('http://127.0.0.1:5173/src/shared/media.ts');
  const media = await mediaPage.evaluate(async () => {
    const { resolveDefaultMedia } = await import('/src/shared/media.ts');
    return resolveDefaultMedia({text:'toString',url:'https://example.com/custom.webp',items:[{image:'/demo-uploads/642fc598-c8e6-4fff-9e42-ceb256a8aa5f.png'}],upload:'/demo-uploads/new-merchant-image.png'});
  });
  assert.equal(media.text,'toString','Ordinary merchant text must survive media resolution');
  assert.equal(media.url,'https://example.com/custom.webp');
  assert.equal(media.upload,'/demo-uploads/new-merchant-image.png');
  assert.ok(media.items[0].image.startsWith('data:image/webp;base64,'));
  await mediaPage.close();
  if (!process.env.CHECK_ONLY_MEDIA) {
  for (const [viewport, width, reducedMotion, lang] of [[1440,720,'no-preference','ar'],[390,390,'no-preference','ar'],[1440,1100,'reduce','ar'],[1440,720,'no-preference','en']]) {
    const page = await browser.newPage({ viewport: {width:viewport,height:900}, reducedMotion });
    page.on('pageerror',error=>failures.push(`Browser error: ${error.message}`));
    await page.route('**/demo-uploads/**', route => route.abort());
    await page.route('**/layout-fixture', route => route.fulfill({contentType:'text/html', body:`<!doctype html><html lang="${lang}"><style>body{margin:0;background:#000}main{width:${width}px;max-width:100%;margin:auto}</style><main>${sections.map(s=>`<salla-tarwadah-${s}></salla-tarwadah-${s}>`).join('')}</main><script type="module">${sections.map(s=>`import '${process.env.CHECK_DIST?`/dist/tarwadah-${s}.js?verification=${Date.now()}`:`/src/components/tarwadah-${s}/index.ts`}';`).join('')}window.ready=true;</script>`}));
    await page.goto('http://127.0.0.1:5173/layout-fixture',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => window.ready);
    for (const section of sections) {
      const host = page.locator(`salla-tarwadah-${section}`);
      await host.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const result = await host.evaluate(async host => {
        await host.updateComplete;
        const box = host.getBoundingClientRect();
        const root = host.shadowRoot;
        const images = [...root.querySelectorAll('img')].filter(img=>img.getBoundingClientRect().width>0);
        images.forEach(img=>img.loading='eager');
        await Promise.race([Promise.all(images.map(img=>img.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,4000))]);
        return {images:images.length,broken:images.filter(img=>!img.naturalWidth).length};
      });
      assert.equal(result.broken,0,`${width}/${lang} ${section}: default images must load without the local upload server`);
      console.log(`${width}/${lang} ${section}: ${result.images} images decoded`);
    }
    await page.screenshot({path:`artifacts/restored-${width}-${reducedMotion}-${lang}.png`,fullPage:true});
    await page.close();
  }
  }
} finally { await browser.close(); }
console.log(failures.length?failures.join('\n'):'Packaged images and merchant media overrides verified.');
process.exitCode = failures.length ? 1 : 0;
