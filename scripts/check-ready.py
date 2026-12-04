#!/usr/bin/env python3
"""Publication gate: fail rather than publish an incomplete surprise."""
from pathlib import Path
import json, sys
r=Path(__file__).resolve().parents[1]
c=json.loads((r/'js/content.json').read_text())
errors=[]
if not c['voiceReady']:errors.append('Faltan las voces IA reales y su activación.')
for n in c['narrations'].values():
 p=r/n['file']
 if not p.exists() or p.stat().st_size<1000:errors.append('Falta '+n['file'])
for f in ['assets/images/regalo.webp','assets/images/bebe.webp','assets/fonts/nunito.woff2','assets/audio/luz-de-estrellas.wav']:
 if not (r/f).is_file():errors.append('Falta '+f)
if c['localVideo'] and not (r/'assets/video/sorpresa.mp4').is_file():errors.append('Activaste el video local pero falta el MP4 autorizado.')
if errors:sys.exit('\n'.join(errors))
print('Recursos presentes. Antes de publicar: audición de ambos MP3, prueba de video en iPhone y autorización de papá.')
