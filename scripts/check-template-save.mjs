import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Invalid input must reach the official SDK validator without creating a file.
const response=await fetch('http://127.0.0.1:5173/__salla_demo/templates',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name:'Invalid Name',components:[]})
});
assert.equal(response.status,400,'The local editor must allow the SDK template-save route');
assert.equal((await response.json()).error,'invalid_name');

const bundle=JSON.parse(await readFile('twilight-bundle.json','utf8'));
assert.ok(bundle.templates.length>=1,'Publishing requires a saved template');
const template=bundle.templates.find(t=>t.is_default);
assert.ok(template,'The bundle must have a default template');
const saved=JSON.parse(await readFile(template.path.replace(/^templates\./,'templates/')+'.json','utf8'));
assert.equal(saved.id,template.id);
assert.deepEqual(saved.components.map(c=>c.name),bundle.components.map(c=>c.name),'The default template must keep the nine authored components in order');
assert.ok(template.category_id);
if(template.thumbnail.startsWith('https://')){
  const thumbnail=await fetch(template.thumbnail);
  assert.ok(thumbnail.ok,'The published thumbnail must be reachable');
  assert.ok(thumbnail.headers.get('content-type')?.startsWith('image/'));
}else{
  assert.ok((await readFile(template.thumbnail)).length>0,'The template thumbnail must be included');
}
console.log(`Template saving enabled; ${saved.components.length} components and thumbnail verified.`);
