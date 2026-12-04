import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/Users/jonathanflorezhenao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=new URL('../',import.meta.url).pathname;
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];const failed=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)failed.push({url:r.url(),status:r.status()});});
async function scene(n){await p.waitForFunction(n=>document.body.dataset.scene===String(n),n);}
try{
 await p.goto('https://jonathanfh02.github.io/Sorpresa-Nicolas/');await scene(0);assert(!/hermano|hermanito/i.test(await p.title()));
 await p.getByRole('button',{name:'Escuchar mi sorpresa',exact:true}).click();await scene(1);await p.getByRole('button',{name:'Leer con papá'}).click();await p.getByRole('button',{name:'Descubrir la sorpresa',exact:true}).click();await scene(2);
 assert(await p.locator('#open-surprise').isDisabled());assert(!/hermanito|hermano mayor/i.test(await p.locator('body').innerText()));
 for(const star of [1,4,0,2,3])await p.locator(`[data-star="${star}"]`).click();
 await p.getByRole('button',{name:'Abrir mi sorpresa',exact:true}).click();await scene(3);assert((await p.locator('h1').innerText()).toLowerCase().includes('hermanito'));await p.getByRole('button',{name:'Leer con papá'}).click();await p.getByRole('button',{name:'Un abrazo de papá',exact:true}).click();await scene(4);
 await p.getByRole('button',{name:'Volver a vivir la sorpresa',exact:true}).click();await scene(0);
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 await writeFile(root+'tests/output/public-site-report.json',JSON.stringify({url:p.url(),result:'PASS',verified:['public HTTPS page','relative paths under repository subdirectory','five scenes','five-star gate','guarded surprise','restart','no JS exceptions or failed HTTP resources'],errors,failed},null,2));console.log('Página pública: recorrido completo correcto, sin errores JavaScript ni recursos HTTP fallidos.');
}finally{await b.close();}
