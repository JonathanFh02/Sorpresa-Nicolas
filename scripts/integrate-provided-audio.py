"""Integrate the two user-provided audios and local transcription timings; no speech generation."""
from pathlib import Path
import json, hashlib
r=Path(__file__).resolve().parents[1]
c=json.loads((r/'js/content.json').read_text())
lines={
'mensaje':[(2.92,'¡Hola, Nico!'),(4.38,'Hoy tenemos un secreto muy especial para ti.'),(7.28,'Papá y Estefa quieren compartir contigo'),(9.38,'una sorpresa llena de amor.'),(11.54,'Es el comienzo de nuevas aventuras,'),(14.0,'juegos y momentos muy bonitos.'),(16.66,'¿Estás listo para descubrirla?')],
'revelacion':[(2.28,'¡Sorpresa, Nicolás!'),(4.1,'¡Vas a ser hermano mayor!'),(5.94,'Un hermanito está por llegar y, cuando crezca,'),(8.66,'podrán jugar, reír y descubrir muchas cosas juntos.'),(13.1,'Y hay algo que papá quiere que sepas:'),(15.48,'te ama muchísimo.'),(17.62,'Su amor por ti nunca cambiará'),(20.32,'y siempre tendrás un lugar muy especial en su corazón.'),(23.8,'¡Esta nueva aventura también está llena de amor para ti!')]
}
durations={'mensaje':19.96,'revelacion':29.66}
for key,phrases in lines.items():
 c['narrations'][key]['text']=' '.join(t for _,t in phrases)
 c['narrations'][key]['cues']=[{'start':start,'end':phrases[i+1][0] if i+1<len(phrases) else durations[key],'text':text} for i,(start,text) in enumerate(phrases)]
 c['narrations'][key]['duration']=durations[key]
 c['narrations'][key]['timingSource']='Transcripción local automática con marcas de palabra; puntuación revisada.'
 (r/'assets/audio'/f'texto-{key}.txt').write_text(c['narrations'][key]['text']+'\n')
c['voiceReady']=True
c['voiceCredit']={'label':'Audio compartido por papá'}
c['voiceSource']='Archivos facilitados por el usuario: Hola.opus y Sorpresa.opus, convertidos a MP3 sin modificar los originales.'
(r/'js/content.json').write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n')
provenance=[]
for source,key in [('Hola.opus','mensaje'),('Sorpresa.opus','revelacion')]:
 p=r/'assets/audio'/f'{key}.mp3'
 provenance.append({'sourceFile':source,'outputFile':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'durationSeconds':durations[key],'conversion':'Opus mono 48 kHz a MP3 mono 44.1 kHz, libmp3lame q2','transcription':'Procesada localmente; no se enviaron los audios a un servicio externo.'})
(r/'assets/audio/procedencia.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n')
