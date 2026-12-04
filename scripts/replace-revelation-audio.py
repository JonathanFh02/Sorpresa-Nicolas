"""Integrate the complete family recording, with locally measured subtitle timing."""
from pathlib import Path
import json,hashlib
r=Path(__file__).resolve().parents[1]
config=json.loads((r/'js/content.json').read_text());welcome=config['narrations']['mensaje'].copy()
transcript=json.loads((r/'tests/output/transcripcion-hermanito-small.json').read_text())
conversion=json.loads((r/'tests/output/nuevo-hermanito-conversion.json').read_text())
# Discard only a low-confidence transcript artifact after the last detected speech;
# the original audio itself is retained in full.
segments=[s for s in transcript['segments'] if not (s['start']>=74.68 and s['text']=='¡Hola!')]
words=[w for s in segments for w in s['words']]
cues=[];group=[]
for i,w in enumerate(words):
 group.append(w)
 text=' '.join(x['text'] for x in group)
 terminal=w['text'].endswith(('.', '!', '?', ';', ':'))
 comma=w['text'].endswith(',') and len(text)>=35
 if terminal or comma or len(text)>=85 or i==len(words)-1:
  cues.append({'start':round(group[0]['start'],3),'end':round(group[-1]['end'],3),'text':text});group=[]
for i,cue in enumerate(cues):cue['end']=cues[i+1]['start'] if i+1<len(cues) else round(conversion['duration'],3)
config['narrations']['revelacion']={
 'file':'assets/audio/revelacion-v3.mp3',
 'text':' '.join(s['text'] for s in segments),
 'cues':cues,
 'duration':round(conversion['duration'],6),
 'timingSource':'Transcripción local Whisper small con marcas de palabra y revisión de puntuación; audio completo, sin recortes.',
 'leadingTrimSeconds':0,
 'sourceFile':'Hola Hermanito.opus'
}
assert config['narrations']['mensaje']==welcome
config['voiceSource']='Bienvenida: Hola.opus, con el recorte inicial aprobado. Revelación: grabación familiar Hola Hermanito.opus, conservada completa por indicación del usuario. No se clonó ni sintetizó ninguna voz.'
(r/'js/content.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n')
(r/'assets/audio/texto-revelacion.txt').write_text(config['narrations']['revelacion']['text']+'\n')
p=r/'assets/audio/procedencia.json';provenance=json.loads(p.read_text());provenance=[x for x in provenance if not x['outputFile'].startswith('revelacion')]
provenance.append({'sourceFile':'Hola Hermanito.opus','sourceSha256':conversion['sourceSha256'],'outputFile':'revelacion-v3.mp3','sha256':conversion['outputSha256'],'durationSeconds':round(conversion['duration'],6),'leadingTrimSeconds':0,'conversion':'Grabación completa Opus a MP3 mono 44.1 kHz, libmp3lame q2; sin recortar ni alterar la voz','transcription':'Procesada localmente con marcas de palabra; no se enviaron audios a un proveedor externo.','originalPreserved':True})
p.write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n')
print(f'Revelación reemplazada: {conversion["duration"]:.2f} s y {len(cues)} subtítulos. Bienvenida sin cambios.')
