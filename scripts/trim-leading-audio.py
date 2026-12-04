#!/usr/bin/env python3
"""Trim only the measured lead-in of the user recordings, preserving original files."""
from pathlib import Path
import subprocess,json,hashlib
import imageio_ffmpeg
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
config=json.loads((ROOT/'js/content.json').read_text())
ff=imageio_ffmpeg.get_ffmpeg_exe()
if any(n.get('leadingTrimSeconds',0) for n in config['narrations'].values()):
 raise SystemExit('Estos audios ya se recortaron. No se aplicará el desplazamiento de subtítulos dos veces.')
provenance=[]
for name,source,trim in [('mensaje','Hola.opus',2.8),('revelacion','Sorpresa.opus',2.16)]:
 origin=Path('/Users/jonathanflorezhenao/Desktop/Audios')/source
 relative=f'assets/audio/{name}-v2.mp3';target=ROOT/relative
 subprocess.run([ff,'-nostdin','-hide_banner','-loglevel','error','-i',str(origin),'-af',f'atrim=start={trim},asetpts=PTS-STARTPTS','-c:a','libmp3lame','-q:a','2','-ar','44100',str(target)],check=True)
 decoded=subprocess.run([ff,'-nostdin','-loglevel','error','-i',str(target),'-f','f32le','-ac','1','-ar','44100','pipe:1'],capture_output=True,check=True)
 audio=np.frombuffer(decoded.stdout,dtype='<f4');duration=len(audio)/44100
 assert np.isfinite(audio).all() and np.max(np.abs(audio))>.01
 n=config['narrations'][name];n['file']=relative;n['leadingTrimSeconds']=trim;n['duration']=round(duration,6)
 for cue in n['cues']:
  cue['start']=round(max(0,cue['start']-trim),3);cue['end']=round(min(duration,max(0,cue['end']-trim)),3)
 n['timingSource']+=' Marcas desplazadas tras recortar el silencio inicial.'
 provenance.append({'sourceFile':source,'outputFile':target.name,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'durationSeconds':round(duration,6),'leadingTrimSeconds':trim,'conversion':'Opus original a MP3 mono 44.1 kHz, libmp3lame q2; recorte exclusivamente al inicio','transcription':'Procesada localmente; marcas ajustadas por el recorte.','originalPreserved':True})
 print(f'{name}: retirados {trim:.2f} s; duración {duration:.3f} s; primera marca {n["cues"][0]["start"]:.2f} s')
config['voiceSource']='Hola.opus y Sorpresa.opus aportados por el usuario. Silencio inicial recortado con autorización; originales conservados sin modificar.'
(ROOT/'js/content.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n')
(ROOT/'assets/audio/procedencia.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n')
