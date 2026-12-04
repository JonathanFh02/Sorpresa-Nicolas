import {createRequire} from 'node:module';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || '/Users/jonathanflorezhenao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=new URL('../',import.meta.url).pathname;
const output=root+'tests/output';await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const reports=[];let errors=[];
const config=JSON.parse(await readFile(root+'js/content.json','utf8'));
async function pageAt(viewport){const p=await browser.newPage({viewport,reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8765')&&!r.url().startsWith('data:'))errors.push('Unexpected external request: '+r.url());});return p;}
async function scene(p,n){await p.waitForFunction(n=>document.body.dataset.scene===String(n),n);}
async function sizeCheck(p){assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow');const sizes=await p.locator('button:visible').evaluateAll(nodes=>nodes.map(n=>({label:n.textContent.trim(),height:n.getBoundingClientRect().height})));for(const s of sizes)assert(s.height>=43,s.label+' touch target too short');}
try{
for(const viewport of [{width:390,height:844},{width:375,height:667},{width:1440,height:900}]){
 const p=await pageAt(viewport);await p.goto('http://127.0.0.1:8765');await scene(p,0);await p.evaluate(()=>document.fonts.ready);
 assert(!/hermano|hermanito/i.test(await p.title()));assert(!/hermano mayor/i.test(await p.locator('body').innerText()));assert.equal(await p.locator('iframe').count(),0);await sizeCheck(p);
 await p.screenshot({path:output+`/welcome-${viewport.width}.png`,fullPage:true});
 await p.getByRole('button',{name:'Escuchar mi sorpresa',exact:true}).click();
 if(!config.voiceReady){await p.locator('dialog[open]').waitFor();await p.getByRole('button',{name:'Revisar sin voz'}).click();}
 await scene(p,1);assert(!/hermano mayor/i.test(await p.locator('body').innerText()));await sizeCheck(p);
 await p.getByRole('button',{name:'Leer con papá'}).click();assert.equal(await p.locator('#subtitle').innerText(),config.narrations.mensaje.text);
 await p.screenshot({path:output+`/message-${viewport.width}.png`,fullPage:true});
 await p.getByRole('button',{name:'Descubrir la sorpresa',exact:true}).click();await scene(p,2);assert.equal(await p.locator('iframe,video').count(),0);await sizeCheck(p);
 assert.equal(await p.locator('#star-count').innerText(),'0');assert(await p.locator('#open-surprise').isDisabled());assert(!/hermanito|hermano mayor/i.test(await p.locator('body').innerText()));
 await p.locator('#open-surprise').evaluate(b=>b.click());assert.equal(await p.locator('body').getAttribute('data-scene'),'2');
 for(const [i,id] of [3,0,4,1,2].entries()){
   await p.locator(`[data-star="${id}"]`).click();assert.equal(await p.locator('#star-count').innerText(),String(i+1));
   await p.locator(`[data-star="${id}"]`).evaluate(b=>b.click());assert.equal(await p.locator('#star-count').innerText(),String(i+1));
   if(i<4){assert(await p.locator('#open-surprise').isDisabled());assert(!/hermanito|hermano mayor/i.test(await p.locator('body').innerText()));}
 }
 assert(await p.locator('#open-surprise').isEnabled());await p.screenshot({path:output+`/game-${viewport.width}.png`,fullPage:true});
 await p.getByRole('button',{name:'Abrir mi sorpresa',exact:true}).click();await scene(p,3);assert((await p.locator('h1').innerText()).toLowerCase().includes('vas a tener'));assert((await p.locator('h1').innerText()).toLowerCase().includes('hermanito'));
 await p.getByRole('button',{name:'Leer con papá'}).click();assert.equal(await p.locator('#subtitle').innerText(),config.narrations.revelacion.text);await sizeCheck(p);
 await p.screenshot({path:output+`/reveal-${viewport.width}.png`,fullPage:true});
 await p.getByRole('button',{name:'Un abrazo de papá',exact:true}).click();await scene(p,4);assert((await p.locator('body').innerText()).includes('Mi amor por ti nunca cambiará.'));await sizeCheck(p);
 await p.getByRole('button',{name:'Silenciar sonido'}).click();assert.equal(await p.locator('#sound-toggle').getAttribute('aria-pressed'),'true');
 await p.getByRole('button',{name:'Volver a vivir la sorpresa'}).click();await scene(p,0);assert(!/hermano mayor/i.test(await p.locator('body').innerText()));
 await p.getByRole('button',{name:'Escuchar mi sorpresa',exact:true}).click();await scene(p,1);await p.getByRole('button',{name:'Leer con papá'}).click();await p.getByRole('button',{name:'Descubrir la sorpresa',exact:true}).click();await scene(p,2);assert.equal(await p.locator('#star-count').innerText(),'0');assert.equal(await p.locator('.game-star.lit').count(),0);assert(await p.locator('#open-surprise').isDisabled());
 // Keyboard access also works: no dragging or precise aiming needed.
 await p.locator('[data-star="0"]').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('#star-count').innerText(),'1');
 reports.push({viewport,flow:'5 scenes, 5 unique stars in any order, duplicate guard, reveal locked until completion, keyboard, mute, game reset, no external requests, no overflow, touch targets: PASS'});await p.close();
}
// Mechanical audio test uses an instrumental fixture ONLY inside request routing.
// It does not stand in for generated voice files or verify their subjective quality.
const p=await pageAt({width:390,height:844});let mediaConfig=structuredClone(config);mediaConfig.voiceReady=true;for(const n of Object.values(mediaConfig.narrations))n.cues=[{start:0,end:2,text:'Primera frase de prueba'},{start:2,end:32,text:'Segunda frase de prueba'}];
await p.route('**/js/content.json',r=>r.fulfill({contentType:'application/json',body:JSON.stringify(mediaConfig)}));
const wav=await readFile(root+'assets/audio/luz-de-estrellas.wav');await p.route('**/assets/audio/*.mp3',r=>r.fulfill({contentType:'audio/wav',body:wav}));
await p.goto('http://127.0.0.1:8765');await scene(p,0);await p.getByRole('button',{name:'Escuchar mi sorpresa',exact:true}).click();await scene(p,1);
await p.waitForFunction(()=>document.querySelector('.talking'));
await p.evaluate(()=>{window.__testMedia=[];});
// HTMLAudioElements are not in DOM: instrument play/pause before second narration via prototype.
await p.evaluate(()=>{const play=HTMLMediaElement.prototype.play,pause=HTMLMediaElement.prototype.pause;HTMLMediaElement.prototype.play=function(){window.__testMedia.push({action:'play',src:this.src,volume:this.volume,element:this});return play.call(this)};HTMLMediaElement.prototype.pause=function(){window.__testMedia.push({action:'pause',src:this.src,element:this});return pause.call(this)};});
await p.getByRole('button',{name:'Volver a escuchar',exact:true}).click();await p.waitForFunction(()=>window.__testMedia.some(m=>m.action==='play'&&m.src.includes('mensaje.mp3')));
await p.evaluate(()=>{const a=window.__testMedia.find(m=>m.src.includes('mensaje.mp3')).element;a.currentTime=3;a.dispatchEvent(new Event('timeupdate'));});
assert.equal(await p.locator('#subtitle').innerText(),'Segunda frase de prueba');
assert(await p.evaluate(()=>window.__testMedia.some(m=>m.action==='play'&&m.src.includes('luz-de-estrellas')&&m.volume<.1)));
await p.evaluate(()=>window.__testMedia.find(m=>m.src.includes('mensaje.mp3')).element.dispatchEvent(new Event('ended')));
await p.getByRole('button',{name:'Descubrir la sorpresa',exact:true}).click();await scene(p,2);
assert(await p.evaluate(()=>window.__testMedia.filter(m=>m.src.includes('mensaje.mp3')).every(m=>m.element.paused)),'narration stops during the game');
reports.push({audio:'Fixture only: actual browser playback, cue at currentTime, ducking, narration cleanup before game: PASS'});
await p.close();assert.deepEqual(errors,[],'No app JS exceptions');
await writeFile(output+'/report.json',JSON.stringify({date:new Date().toISOString(),reports,errors,limitations:['Chromium emulation, not a physical iPhone or Safari','Mechanical fixture test is separate from the real MP3 test; subjective voice quality is for the family to approve']},null,2));console.log(JSON.stringify(reports,null,2));
}finally{await browser.close();}
