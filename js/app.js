const story = document.querySelector('#story');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundButton = document.querySelector('#sound-toggle');
const previewDialog = document.querySelector('#preview-dialog');
let content, currentScene = 0, transitioning = false, preview = false, muted = false;
let narrationKey = null, narrationDone = false, previewCue = 0, cueIndex = -1;
let sceneToken = 0;
let litStars = new Set();
let confettiFrame = 0, advanceTimer = 0, returnVisible = false;
const voice = new Audio();
voice.preload = 'auto';
voice.setAttribute('playsinline', '');
const music = new Audio('assets/audio/luz-de-estrellas.wav');
music.loop = true; music.preload = 'auto'; music.volume = .22;
let audioContext;
let voiceSession=0;
function unlockAudio() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  audioContext.resume().catch(() => {});
}
function effect(kind='star') {
  if (muted || !audioContext) return;
  const notes = kind==='reveal' ? [523.25,659.25,783.99,1046.5] : kind==='open' ? [392,523.25,783.99] : [659.25,987.77];
  notes.forEach((frequency,i) => {
    const oscillator=audioContext.createOscillator(), gain=audioContext.createGain();
    const start=audioContext.currentTime+i*.12;
    oscillator.type='sine'; oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.025,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+.65);
    oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(start);oscillator.stop(start+.7);
  });
}
function setMusic(playing, duck=false) {
  music.volume=duck?.055:.22;
  if (!playing || muted || document.hidden) { music.pause(); return; }
  music.play().catch(()=>{});
}
function stopMedia() {
  voiceSession++;
  voice.pause(); voice.onended=null; voice.ontimeupdate=null; voice.onerror=null;
  voice.removeAttribute('src'); voice.load();
  music.pause();
  clearTimeout(advanceTimer); cancelAnimationFrame(confettiFrame);
  const canvas=document.querySelector('#confetti'); canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
}
const art=(asset,alt,extra='')=>`<div class="hero-art ${extra}"><span class="art-star" aria-hidden="true">✦</span><img src="assets/images/${asset}.webp" alt="${alt}" width="640" height="640" draggable="false"></div>`;
const meter='<div class="audio-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
function narratorMarkup(key) {
  return `${preview?'<div class="preview-badge">Vista previa · sin voz IA</div>':''}${meter}<div class="subtitle-box"><p id="subtitle" class="subtitle" aria-live="polite"></p></div><p id="audio-status" class="status" role="status"></p><button class="button" id="narration-next">${preview?'Leer el mensaje':'Escuchar el mensaje'}</button><div class="secondary-actions"><button class="text-button" id="replay">Volver a escuchar</button><button class="text-button" id="read-mode">Leer con papá</button></div>`;
}
function sceneHTML(index) {
  if(index===0)return `<section class="scene welcome" aria-labelledby="scene-title"><p class="eyebrow">Una sorpresa, solo para ti</p>${art('regalo','Un regalo verde con un lazo blanco, rodeado de estrellas')}<h1 id="scene-title" tabindex="-1">¡Hola,<br><em>Nicolás!</em></h1><p class="lead">Alguien muy especial tiene un mensaje para ti.</p><div class="welcome-action"><button id="start" class="button"><span class="play-symbol" aria-hidden="true">▶</span>Escuchar mi sorpresa</button><p class="tiny-note">Busca a papá. La magia se vive juntos.</p></div></section>`;
  if(index===1)return `<section class="scene narration" aria-labelledby="scene-title"><p class="eyebrow">Shhh… acércate un poquito</p>${art('bebe','Un bebé de cuento sonríe y te saluda desde una nube')}<h1 id="scene-title" tabindex="-1">Tenemos un <em>secreto…</em></h1>${narratorMarkup('mensaje')}</section>`;
  if(index===2)return `<section class="scene magic-game" aria-labelledby="scene-title"><p class="eyebrow">Un poquito de magia, hecha por ti</p><h1 id="scene-title" tabindex="-1">Enciende las<br><em>estrellas, Nicolás</em></h1><p class="lead" id="game-instructions">Toca las 5 estrellas para despertar tu regalo.</p><div class="constellation" role="group" aria-label="Cinco estrellas para encender" aria-describedby="game-instructions"><svg class="constellation-lines" viewBox="0 0 340 330" aria-hidden="true"><path class="constellation-trail" d="M 60 95 L 115 40 L 225 40 L 280 95 L 170 285 Z"/>${[[60,95],[115,40],[225,40],[280,95],[170,285]].map(([x,y],i)=>`<path id="star-ray-${i}" class="star-ray" d="M170 175 L${x} ${y}"/>`).join('')}</svg><div class="game-gift" aria-hidden="true"><div class="gift-halo"></div><img src="assets/images/regalo.webp" alt="" width="200" height="200"></div>${[0,1,2,3,4].map(i=>`<button class="game-star game-star-${i}" data-star="${i}" aria-label="Encender estrella ${i+1}" aria-pressed="false"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="m40 5 10.5 22 24 3.5-17.5 17 4 24L40 60l-21 11.5 4-24-17.5-17 24-3.5Z"/><circle cx="31" cy="38" r="2.3"/><circle cx="49" cy="38" r="2.3"/><path class="star-smile" d="M33 47 Q40 53 47 47"/></svg></button>`).join('')}</div><div class="game-progress" aria-hidden="true"><span id="star-count">0</span> de 5 estrellas encendidas</div><p class="game-status" id="game-status" role="status" aria-live="polite">Cada estrella guarda un poquito de magia.</p><button class="button gift-open" id="open-surprise" disabled><span aria-hidden="true">✦</span><span id="gift-button-label">Enciende las estrellas</span></button></section>`;
  if(index===3)return `<section class="scene reveal narration" aria-labelledby="scene-title"><div class="balloon" aria-hidden="true"></div><div class="balloon" aria-hidden="true"></div><div class="balloon" aria-hidden="true"></div><p class="eyebrow">¡La magia eres tú!</p><h1 id="scene-title" tabindex="-1">¡Sorpresa, Nicolás!<br><em>¡Vas a tener<br>un hermanito!</em></h1><p class="lead">Una nueva aventura está por comenzar.</p>${art('bebe','Un bebé de cuento sonríe desde una nube')}${narratorMarkup('revelacion')}</section>`;
  return `<section class="scene heart-scene" aria-labelledby="scene-title"><p class="eyebrow">Hoy, mañana y siempre</p><div class="heart-orbit" aria-hidden="true"><div class="big-heart">♥</div><span class="little-star">✦</span></div><h1 id="scene-title" tabindex="-1">Para Nicolás,<br>con todo el <em>amor de papá.</em></h1><p class="lead">Mi amor por ti nunca cambiará. Siempre serás una parte muy especial de mi vida.</p><p class="signature">Te quiero hasta las estrellas. ♡</p><button class="button" id="restart">Volver a vivir la sorpresa</button></section>`;
}
async function goTo(index, immediate=false) {
  if(transitioning || index<0 || index>4)return;
  transitioning=true; const token=++sceneToken; stopMedia();
  story.querySelector('.scene')?.classList.add('leaving');
  if(!immediate && !reduceMotion)await new Promise(resolve=>setTimeout(resolve,320));
  if(token!==sceneToken)return;
  currentScene=index;story.innerHTML=sceneHTML(index);
  document.querySelectorAll('.chapter-dots i').forEach((dot,i)=>dot.classList.toggle('active',i===index));
  document.body.dataset.scene=String(index);window.scrollTo({top:0,behavior:'instant'});
  if(index!==0)story.querySelector('h1')?.focus({preventScroll:true});
  bindScene(index);transitioning=false;
  if(index===1 || index===3){if(index===3){celebrate();effect('reveal');}startNarration(index===1?'mensaje':'revelacion');}
  else setMusic(index===2 || index===4);
}
function bindScene(index) {
  if(index===0)document.querySelector('#start').onclick=()=>{
    unlockAudio();effect('open');
    if(!content.voiceReady){previewDialog.showModal();return;}
    preview=false;setMusic(true);goTo(1);
  };
  if(index===1 || index===3){
    document.querySelector('#narration-next').onclick=()=>{
      unlockAudio();
      if(narrationDone){goTo(currentScene+1);return;}
      if(preview){const phrases=getPhrases(narrationKey);if(previewCue<phrases.length-1){previewCue++;showPreviewCue();}else goTo(currentScene+1);}
      else if(narrationDone)goTo(currentScene+1);else if(voice.paused)playVoice();
    };
    document.querySelector('#replay').onclick=()=>{unlockAudio();startNarration(index===1?'mensaje':'revelacion');};
    document.querySelector('#read-mode').onclick=()=>{
      voiceSession++;voice.onended=null;voice.ontimeupdate=null;voice.onerror=null;
      voice.pause();story.querySelector('.scene')?.classList.remove('talking');
      document.querySelector('#subtitle').textContent=content.narrations[narrationKey].text;
      document.querySelector('#audio-status').textContent='Papá puede leerte este mensaje a tu ritmo.';
      narrationDone=true;document.querySelector('#narration-next').textContent=currentScene===1?'Descubrir la sorpresa':'Un abrazo de papá';setMusic(true);
    };
  }
  if(index===2)setupGame();
  if(index===4)document.querySelector('#restart').onclick=()=>{preview=false;music.currentTime=0;goTo(0);};
}
function getPhrases(key){return content.narrations[key].text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(s=>s.trim())||[content.narrations[key].text];}
function showPreviewCue(){const phrases=getPhrases(narrationKey);document.querySelector('#subtitle').textContent=phrases[previewCue];document.querySelector('#audio-status').textContent='Vista previa sin narración IA. Papá puede leer el mensaje.';document.querySelector('#narration-next').textContent=previewCue===phrases.length-1?(currentScene===1?'Descubrir la sorpresa':'Un abrazo de papá'):'Seguir leyendo';document.querySelector('#replay').textContent='Leer de nuevo';}
function startNarration(key) {
  voice.pause();narrationKey=key;narrationDone=false;previewCue=0;cueIndex=-1;
  if(preview){showPreviewCue();setMusic(true);return;}
  const data=content.narrations[key];voice.src=data.file;voice.currentTime=0;voice.muted=muted;
  document.querySelector('#subtitle').textContent=data.cues[0]?.text||getPhrases(key)[0];
  voice.ontimeupdate=()=>{const cues=data.cues.length?data.cues:estimatedCues(data.text,voice.duration);const i=cues.findIndex(c=>voice.currentTime>=c.start&&voice.currentTime<c.end);if(i>=0&&i!==cueIndex){cueIndex=i;document.querySelector('#subtitle').textContent=cues[i].text;}};
  voice.onended=()=>{narrationDone=true;story.querySelector('.scene')?.classList.remove('talking');document.querySelector('#audio-status').textContent='';document.querySelector('#narration-next').textContent=currentScene===1?'Descubrir la sorpresa':'Un abrazo de papá';setMusic(true);};
  voice.onerror=()=>{story.querySelector('.scene')?.classList.remove('talking');document.querySelector('#audio-status').textContent='No pudimos cargar la voz. Puedes reintentar o leer con papá.';document.querySelector('#narration-next').textContent='Reintentar audio';setMusic(true);};
  playVoice();
}
function estimatedCues(text,duration){if(!Number.isFinite(duration))return [];const phrases=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[text];let offset=0;return phrases.map(phrase=>{const start=offset/text.length*duration;offset+=phrase.length;return {start,end:offset/text.length*duration,text:phrase.trim()};});}
function playVoice(){const token=sceneToken, request=++voiceSession;setMusic(true,true);voice.play().then(()=>{if(token!==sceneToken||request!==voiceSession)return;story.querySelector('.scene')?.classList.add('talking');document.querySelector('#audio-status').textContent='';document.querySelector('#narration-next').textContent='Escuchando…';}).catch(()=>{if(token!==sceneToken||request!==voiceSession)return;document.querySelector('#audio-status').textContent='Toca el botón para escuchar el mensaje.';document.querySelector('#narration-next').textContent='Escuchar el mensaje';});}
function setupGame(){
  litStars=new Set();
  const phrases=['¡Muy bien! Una estrella ya está brillando.','¡Qué bonito! Sigue encendiendo la magia.','¡Tres estrellas! Tu regalo está despertando.','¡Solo falta una estrella!','¡Lo lograste! Ahora abre tu sorpresa.'];
  document.querySelectorAll('[data-star]').forEach(button=>{
    button.onclick=()=>{
      const star=Number(button.dataset.star);
      if(litStars.has(star)||currentScene!==2)return;
      unlockAudio();litStars.add(star);effect('star');
      button.classList.add('lit');button.setAttribute('aria-pressed','true');button.setAttribute('aria-label',`Estrella ${star+1} encendida`);button.disabled=true;
      document.querySelector(`#star-ray-${star}`).classList.add('lit');
      document.querySelector('#star-count').textContent=String(litStars.size);
      document.querySelector('#game-status').textContent=phrases[litStars.size-1];
      if(litStars.size===5){
        story.querySelector('.constellation').classList.add('complete');
        document.querySelector('#game-instructions').textContent='¡Tu magia ha despertado el regalo!';
        const open=document.querySelector('#open-surprise');open.disabled=false;
        document.querySelector('#gift-button-label').textContent='Abrir mi sorpresa';
        open.classList.add('ready');
      }
    };
  });
  document.querySelector('#open-surprise').onclick=()=>{if(litStars.size===5){unlockAudio();effect('open');goTo(3);}};
}

soundButton.onclick=()=>{muted=!muted;voice.muted=muted;music.muted=muted;soundButton.setAttribute('aria-pressed',String(muted));soundButton.setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido');document.querySelector('#sound-label').textContent=muted?'Sin sonido':'Sonido';if(!muted&&currentScene>0){unlockAudio();setMusic(true,!voice.paused);}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){returnVisible=!voice.paused;voice.pause();music.pause();story.querySelector('.scene')?.classList.remove('talking');}else if(currentScene===1||currentScene===3){if(returnVisible&&!narrationDone){document.querySelector('#audio-status').textContent='Toca para seguir escuchando.';document.querySelector('#narration-next').textContent='Seguir escuchando';}returnVisible=false;}else if(currentScene===2||currentScene===4)setMusic(true);});
window.addEventListener('pagehide',()=>{voice.pause();music.pause();});
document.querySelector('#preview-continue').onclick=()=>{preview=true;previewDialog.close();unlockAudio();goTo(1);};document.querySelector('#preview-cancel').onclick=()=>previewDialog.close();
function stars(){const host=document.querySelector('#stardust');for(let i=0;i<42;i++){const star=document.createElement('i');star.className=`spark ${i%6===0?'cross':''}`;star.style.cssText=`--x:${(i*47.31)%100}%;--y:${(i*23.71)%100}%;--size:${i%6===0?12:2+i%3}px;--duration:${2+i%5}s;--delay:-${i%7}s`;host.append(star);}}
function celebrate(){if(reduceMotion)return;const canvas=document.querySelector('#confetti'),ctx=canvas.getContext('2d');const ratio=Math.min(devicePixelRatio||1,2),width=innerWidth,height=innerHeight;canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);const colors=['#00843D','#A5E8B7','#FFFFFF'];let frame=0;const pieces=Array.from({length:100},(_,i)=>({x:width/2,y:height*.36,vx:(Math.random()-.5)*13,vy:-Math.random()*11-2,r:3+Math.random()*5,rotation:Math.random()*6,color:colors[i%3],type:i%7===0?'♥':i%5===0?'✦':null}));function draw(){ctx.clearRect(0,0,width,height);for(const p of pieces){p.x+=p.vx;p.y+=p.vy;p.vy+=.085;p.vx*=.995;p.rotation+=.04;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,(420-frame)/80);if(p.type){ctx.font=`${p.r*3}px Nunito`;ctx.fillText(p.type,0,0);}else ctx.fillRect(-p.r/2,-p.r,p.r,p.r*1.8);ctx.restore();}frame++;if(frame<420)confettiFrame=requestAnimationFrame(draw);else ctx.clearRect(0,0,width,height);}draw();}
stars();
try{const response=await fetch('js/content.json',{cache:'no-cache'});if(!response.ok)throw Error('content');content=await response.json();if(content.voiceReady && content.voiceCredit){const info=content.voiceCredit;const credit=document.createElement(info.url?'a':'span');if(info.url){credit.href=info.url;credit.rel='noopener noreferrer';credit.target='_blank';}credit.textContent=info.label;credit.className='voice-credit';document.querySelector('.story-footer').append(credit);}await goTo(0,true);}catch{story.innerHTML='<section class="scene"><h1>La magia está descansando</h1><p class="lead">No pudimos cargar el cuento. Revisa tu conexión y vuelve a abrirlo.</p><button class="button" onclick="location.reload()">Volver a intentar</button></section>';}
