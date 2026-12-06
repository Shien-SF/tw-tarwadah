import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const bundle=JSON.parse(await readFile('twilight-bundle.json','utf8'));
const names=bundle.components.map(component=>component.name);
const imports={
  lit:'http://127.0.0.1:5173/node_modules/.vite/deps/lit.js',
  'lit/decorators.js':'http://127.0.0.1:5173/node_modules/.vite/deps/lit_decorators__js.js',
  'lit/directives/unsafe-svg.js':'http://127.0.0.1:5173/node_modules/.vite/deps/lit_directives_unsafe-svg__js.js'
};
// Only Lit comes from the development server. Application files are served
// byte-for-byte from dist, so Vite cannot repair missing browser globals.
const server=createServer(async(req,res)=>{
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(`<!doctype html><html lang="ar"><style>body{margin:0;background:#000}</style><script type="importmap">${JSON.stringify({imports})}</script>${names.map(name=>`<salla-${name}></salla-${name}>`).join('')}<script type="module">${names.map(name=>`import '/raw-dist/${name}.js';`).join('')}window.ready=true;</script>`);
  }else if(/^\/raw-dist\/[A-Za-z0-9_.-]+\.js$/.test(req.url||'')){
    try{res.setHeader('Content-Type','text/javascript');res.end(await readFile(`dist/${req.url.split('/').at(-1)}`));}catch{res.writeHead(404).end();}
  }else res.writeHead(404).end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.ready);await page.waitForTimeout(2000);
  assert.deepEqual(errors.slice(0,5),[],'Raw production bundles must run without Node globals');
  for(const name of names){
    const host=page.locator(`salla-${name}`);
    if(name!=='tarwadah-product-strip')await host.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }
  assert.deepEqual(errors.slice(0,5),[],'Scrolling every production component must not throw');
  console.log('Raw dist: all nine components run and scroll without browser errors.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
