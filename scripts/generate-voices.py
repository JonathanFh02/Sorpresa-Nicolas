#!/usr/bin/env python3
"""Optional ElevenLabs generation. API key is read invisibly and only kept in memory."""
import argparse, base64, getpass, json, os, re, sys, urllib.request, urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PRIVATE=ROOT/'.private'
DESCRIPTION=('A completely fictional, fully synthetic cartoon baby boy character voice, not based on any real person. '
 'Very sweet, soft, light and high-pitched but natural and clearly intelligible. Warm Latin American Spanish, '
 'gentle Colombian-neutral accent. Joyful, affectionate, expressive, with a smile and playful musical intonation. '
 'Speak slowly with reassuring pauses, suitable for a five-year-old listener. Clean studio recording. No crying, no babbling, no background music.')
def call(endpoint, data, key):
 req=urllib.request.Request('https://api.elevenlabs.io/v1/'+endpoint,data=json.dumps(data).encode(),headers={'xi-api-key':key,'Content-Type':'application/json'})
 try:
  with urllib.request.urlopen(req,timeout=180) as response:return json.load(response)
 except urllib.error.HTTPError as exc:
  # Never echo request headers, API key or arbitrary server body.
  raise RuntimeError(f'ElevenLabs respondió HTTP {exc.code}. Revisa permisos, créditos y acceso a la voz/modelo. No se cambió de proveedor.') from None

def aligned_cues(alignment):
 chars=alignment['characters'];starts=alignment['character_start_times_seconds'];ends=alignment['character_end_times_seconds']
 result=[];begin=0
 for i,c in enumerate(chars):
  if c in '.!?' or i==len(chars)-1:
   text=''.join(chars[begin:i+1]).strip()
   if text:result.append({'start':round(starts[begin],3),'end':round(ends[i],3),'text':text})
   begin=i+1
 for i in range(len(result)-1):result[i]['end']=result[i+1]['start']
 return result

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--design',action='store_true',help='Generate three synthetic voice previews, never clone a real voice')
 parser.add_argument('--choose',type=int,choices=[1,2,3],help='Save an approved preview as a voice')
 parser.add_argument('--generate',action='store_true',help='Generate both final MP3s with the saved voice')
 args=parser.parse_args()
 if not any([args.design,args.choose,args.generate]):parser.print_help();return
 key=os.environ.get('ELEVENLABS_API_KEY') or getpass.getpass('Clave ElevenLabs (oculta; no se guardará): ')
 if not key.strip():raise RuntimeError('No se ingresó una clave.')
 PRIVATE.mkdir(exist_ok=True,mode=0o700)
 config=json.loads((ROOT/'js/content.json').read_text())
 if args.design:
  print('Generando muestras de una voz ficticia. Esta operación consume créditos de ElevenLabs.')
  data=call('text-to-voice/design',{'voice_description':DESCRIPTION,'model_id':'eleven_multilingual_ttv_v2','text':config['narrations']['mensaje']['text'],'seed':42},key)
  previews=[]
  for i,p in enumerate(data['previews'],1):
   (PRIVATE/f'voz-{i}.mp3').write_bytes(base64.b64decode(p['audio_base_64'],validate=True))
   previews.append({'generated_voice_id':p['generated_voice_id']})
  (PRIVATE/'voice-previews.json').write_text(json.dumps(previews))
  print('Muestras en .private/voz-1.mp3, voz-2.mp3 y voz-3.mp3. Escúchalas antes de elegir.')
 if args.choose:
  previews=json.loads((PRIVATE/'voice-previews.json').read_text())
  result=call('text-to-voice',{'voice_name':'Cuento Nicolas - voz ficticia','voice_description':DESCRIPTION,'generated_voice_id':previews[args.choose-1]['generated_voice_id']},key)
  (PRIVATE/'voice.json').write_text(json.dumps({'voice_id':result['voice_id']}))
  print('Voz sintética elegida y guardada en tu cuenta. No se ha clonado ninguna voz.')
 if args.generate:
  voice_id=json.loads((PRIVATE/'voice.json').read_text())['voice_id']
  outputs={}
  for name,narration in config['narrations'].items():
   print('Generando '+name+'…')
   data=call(f'text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128',{'text':narration['text'],'model_id':'eleven_multilingual_v2','voice_settings':{'stability':.45,'similarity_boost':.75,'style':.45,'speed':.88}},key)
   audio=base64.b64decode(data['audio_base64'],validate=True)
   if len(audio)<1000:raise RuntimeError('Audio vacío o inválido.')
   alignment=data.get('normalized_alignment') or data.get('alignment')
   if not alignment:raise RuntimeError('El proveedor no devolvió la alineación de subtítulos.')
   outputs[name]=(audio,aligned_cues(alignment))
  # Activate only after both requests succeeded.
  for name,(audio,cues) in outputs.items():
   (ROOT/config['narrations'][name]['file']).write_bytes(audio)
   config['narrations'][name]['cues']=cues
  config['voiceReady']=True
  config['voiceCredit']={'label':'Voz sintética: ElevenLabs','url':'https://elevenlabs.io'}
  (ROOT/'js/content.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n')
  print('Ambos MP3 y sus subtítulos temporizados están integrados. Falta escuchar y aprobar su calidad.')
if __name__=='__main__':
 try:main()
 except (RuntimeError,OSError,KeyError,ValueError) as exc:sys.exit(str(exc))
