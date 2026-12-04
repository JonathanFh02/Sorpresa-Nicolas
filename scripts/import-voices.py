#!/usr/bin/env python3
"""Integrates genuine MP3 downloads made with the same authorized synthetic voice."""
import argparse, json, shutil, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('mensaje',type=Path);p.add_argument('revelacion',type=Path)
p.add_argument('--same-synthetic-voice',action='store_true',help='Confirm both files use the same authorized synthetic voice')
a=p.parse_args()
if not a.same_synthetic_voice:sys.exit('Confirma la misma voz sintética con --same-synthetic-voice; no uses la voz clonada de un menor.')
for source in [a.mensaje,a.revelacion]:
 if source.suffix.lower()!='.mp3' or not source.is_file() or source.stat().st_size<1000:sys.exit('Se requieren dos archivos MP3 reales y no vacíos.')
for source in [a.mensaje,a.revelacion]:
 with source.open('rb') as f: header=f.read(3)
 if not (header.startswith(b'ID3') or (len(header)>1 and header[0]==255 and header[1]&224==224)):sys.exit('El archivo no tiene una cabecera MP3 válida: '+source.name)
config=json.loads((ROOT/'js/content.json').read_text())
for name,source in [('mensaje',a.mensaje),('revelacion',a.revelacion)]:
 target=ROOT/config['narrations'][name]['file']
 if source.resolve()!=target.resolve():shutil.copy2(source,target)
 config['narrations'][name]['cues']=[]
config['voiceReady']=True
config['voiceCredit']={'label':'Voz sintética: ElevenLabs','url':'https://elevenlabs.io'}
(ROOT/'js/content.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n')
print('MP3 integrados. Sin marcas del proveedor, los subtítulos se distribuyen aproximadamente según la duración. Verifica el audio completo.')
