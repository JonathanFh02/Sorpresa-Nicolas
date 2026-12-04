import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/Users/jonathanflorezhenao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=new URL('../',import.meta.url).pathname,config=JSON.parse(await readFile(root+'js/content.json','utf8'));
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.__media=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!window.__media.includes(this))window.__media.push(this);return play.call(this)};});
const report={kind:'Real user-provided MP3 playback in Chromium',files:[],errors};
async function state(n){await p.waitForFunction(n=>document.body.dataset.scene===String(n),n);}
async function testVoice(key){
 await p.waitForFunction(key=>window.__media.some(a=>a.src.includes('/'+key)&&a.currentTime>.3&&!a.paused),key);
 const details=await p.evaluate(key=>{const a=window.__media.find(a=>a.src.includes('/'+key));return{duration:a.duration,readyState:a.readyState,currentTime:a.currentTime,src:a.src};},key);
 assert(Math.abs(details.duration-config.narrations[key].duration)<.3);assert(details.readyState>=2);assert(details.currentTime>0);
 const cue=config.narrations[key].cues[2];await p.evaluate(({key,time})=>{const a=window.__media.find(a=>a.src.includes('/'+key));a.currentTime=time;}, {key,time:cue.start+.15});
 await p.waitForFunction(text=>document.querySelector('#subtitle').textContent===text,cue.text);
 assert(await p.evaluate(()=>window.__media.find(a=>a.src.includes('luz-de-estrellas')).volume<.1));
 await p.getByRole('button',{name:'Silenciar sonido',exact:true}).click();assert(await p.evaluate(key=>window.__media.find(a=>a.src.includes('/'+key)).muted,key));
 await p.getByRole('button',{name:'Activar sonido',exact:true}).click();
 await p.evaluate(key=>{const a=window.__media.find(a=>a.src.includes('/'+key));a.currentTime=a.duration-.2;},key);
 console.log(`Comprobando final nativo de ${key} (${details.duration.toFixed(1)} s).`);
 await p.getByRole('button',{name:key==='mensaje'?'Descubrir la sorpresa':'Un abrazo de papá',exact:true}).waitFor({timeout:Math.ceil(details.duration*1000)+10000});
 report.files.push({key,...details,verified:['decoded actual MP3','playback currentTime advanced','subtitle at measured cue','music ducking','mute/unmute','native ended event']});
}
try{
 await p.goto('http://127.0.0.1:8765');await state(0);await p.getByRole('button',{name:'Escuchar mi sorpresa',exact:true}).click();await state(1);
 assert.equal(await p.locator('dialog[open]').count(),0);assert(!/Vista previa/.test(await p.locator('body').innerText()));assert(!/hermano mayor/.test(await p.locator('body').innerText()));
 await testVoice('mensaje');await p.getByRole('button',{name:'Descubrir la sorpresa',exact:true}).click();await state(2);
 assert(await p.evaluate(()=>window.__media.filter(a=>a.src.endsWith('.mp3')).every(a=>a.paused)));
 for(const id of [0,1,2,3,4])await p.locator(`[data-star="${id}"]`).click();await p.getByRole('button',{name:'Abrir mi sorpresa',exact:true}).click();await state(3);await testVoice('revelacion');
 await p.getByRole('button',{name:'Un abrazo de papá',exact:true}).click();await state(4);assert.deepEqual(errors,[]);
 report.result='PASS';report.limitations=['No physical iPhone or Safari run','Automated playback check does not assess subjective voice quality'];
 await writeFile(root+'tests/output/real-audio-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await b.close();}
