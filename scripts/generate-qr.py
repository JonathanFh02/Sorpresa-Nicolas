#!/usr/bin/env python3
"""Create and independently decode QR only after a real publication URL exists."""
from pathlib import Path
from urllib.parse import urlparse
import argparse,json,urllib.request
import qrcode, qrcode.image.svg
from PIL import Image
import zxingcpp
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('url');a=p.parse_args()
u=urlparse(a.url)
if u.scheme!='https' or not u.hostname or u.hostname.endswith('tiktok.com'):p.error('Usa la URL HTTPS pública del cuento, no la de TikTok.')
if u.query or u.fragment or u.username:p.error('La URL no debe contener credenciales, consultas ni fragmentos.')
with urllib.request.urlopen(a.url,timeout=25) as r:
 html=r.read().decode('utf-8')
 if r.status!=200 or 'Un mensaje secreto para Nicolás' not in html:raise RuntimeError('La URL no devolvió la página esperada.')
qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H,box_size=12,border=4)
qr.add_data(a.url);qr.make(fit=True)
out=ROOT/'tarjeta';out.mkdir(exist_ok=True)
qr.make_image(fill_color='#06472B',back_color='white').save(out/'qr.png')
qr.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(out/'qr.svg')
svg=(out/'qr.svg').read_text().replace('fill="#000000"','fill="#06472B"')
(out/'qr.svg').write_text(svg)
result=zxingcpp.read_barcode(Image.open(out/'qr.png').convert('RGB'))
if not result or result.text!=a.url:raise RuntimeError('La decodificación independiente del PNG falló.')
(out/'publicacion.json').write_text(json.dumps({'url':a.url,'qrVerificado':True},ensure_ascii=False,indent=2)+'\n')
print('QR PNG y SVG creados. El PNG se decodificó correctamente: '+result.text)
