"""Creates only original instrumental music; this script does NOT synthesize speech."""
from pathlib import Path
import urllib.request, re, math, wave
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
req=urllib.request.Request('https://fonts.googleapis.com/css2?family=Nunito:wght@400..900&display=swap',headers={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'})
css=urllib.request.urlopen(req).read().decode()
urls=re.findall(r'url\((https://[^)]+\.woff2)\)',css)
if not urls: raise RuntimeError('No WOFF2 available')
# Last Google Fonts subset is latin (Spanish accents also included).
(ROOT/'assets/fonts/nunito.woff2').write_bytes(urllib.request.urlopen(urls[-1]).read())
license_url='https://raw.githubusercontent.com/google/fonts/main/ofl/nunito/OFL.txt'
(ROOT/'assets/fonts/OFL.txt').write_bytes(urllib.request.urlopen(license_url).read())
sr=22050; duration=32; y=np.zeros(sr*duration,dtype=np.float64)
# Original eight-bar music-box lullaby. A-minor/F/C/G voicings; no quoted melody.
chords=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]]
melody=[76,72,69,72,77,76,72,69,79,76,72,67,74,71,67,71]
def note(start,midi,length,level,pad=False):
 f=440*2**((midi-69)/12); t=np.arange(int(length*sr))/sr
 env=(1-np.exp(-t/.015))*np.exp(-t/(1.1 if not pad else 3))
 signal=(np.sin(2*np.pi*f*t)+.18*np.sin(2*np.pi*f*2*t)+.06*np.sin(2*np.pi*f*3*t))*env*level
 i=int(start*sr); count=min(len(signal),len(y)-i)
 if count>0:y[i:i+count]+=signal[:count]
for bar in range(8):
 chord=chords[bar%4]
 for beat in range(8):note(bar*4+beat*.5,chord[beat%4]+12,2.4,.045)
 for m in chord[:3]:note(bar*4,m,4,.025,True)
 for beat in range(2):note(bar*4+beat*2,melody[bar*2+beat],3,.05)
fade=np.minimum(np.arange(len(y))/sr/1.3,(len(y)-1-np.arange(len(y)))/sr/2)
y*=np.clip(fade,0,1); y=np.clip(y,-.7,.7)
with wave.open(str(ROOT/'assets/audio/luz-de-estrellas.wav'),'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes())
print('Fuente local y música instrumental original creadas. No se generaron voces.')
