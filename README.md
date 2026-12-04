# Un mensaje secreto para Nicolás

Cuento interactivo estático de cinco escenas, pensado primero para iPhone. HTML, CSS y JavaScript sin compilación, backend, bibliotecas de interfaz, analítica ni voz del navegador.

## Estado real de la entrega

- Implementado: cinco escenas, ilustraciones originales, música original, efectos, confeti, modo silencioso, reinicio, lectura acompañada y reproductor oficial de TikTok con alternativa.
- Probado: recorrido completo en Chromium a 390×844, 375×667 y 1440×900; interacción, botones, eventos del reproductor, limpieza de medios y ausencia de excepciones JavaScript propias. Informe y capturas en `tests/output/` (no versionados).
- Integrados: `Hola.opus` como bienvenida y `Sorpresa.opus` como revelación, facilitados por el usuario y convertidos a MP3; originales sin modificar. Narración y subtítulos adaptados a sus palabras, con marcas obtenidas mediante transcripción local. El usuario confirmó el nombre Estefa.
- Pendiente: aprobación de la escucha por la familia y reproducción real del video y audios en Safari de un iPhone físico.
- Pendiente: autorización de publicación, repositorio remoto, GitHub Pages, URL pública y QR definitivo. No se ha publicado nada.
- Git está instalado. GitHub CLI (`gh`) no está instalado en las rutas estándar. El conector de GitHub consultado está vinculado a `Comunicaciones11`; debe confirmarse la cuenta de publicación cuando corresponda, no se asumió que fuera la cuenta deseada.

El cuento ya usa los MP3 aportados por papá. El aviso de vista previa solo aparecerá si se desactiva `voiceReady` para una revisión sin audio. No atribuimos a un proveedor no confirmado los archivos aportados por el usuario. Los audios de prueba utilizados por las pruebas automatizadas son una sustitución en memoria del navegador de pruebas, nunca archivos MP3 del proyecto.

## Abrir localmente

Desde esta carpeta:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8765`. No abras `index.html` como `file://`: el cuento usa `fetch` para cargar su contenido.

Para probar desde un iPhone en tu misma Wi-Fi puedes servirlo con `--bind 0.0.0.0` y abrir la IP local del Mac con el puerto 8765. Ese servidor es para pruebas, no reemplaza la publicación HTTPS.

## Audios actuales

Los audios activos fueron facilitados por el usuario. `assets/audio/procedencia.json` registra conversión, duración y hashes. No se enviaron a servicios de transcripción: se procesaron localmente para ajustar los subtítulos. Los originales permanecen en su carpeta de origen. Se conserva «Hola, Nico» y el resto del texto del audio, en vez de sustituirlo por el guion anterior.

Los pasos siguientes son opcionales si deseas reemplazarlos en el futuro.

## Voces IA: opción gratuita desde ElevenLabs

1. Entra en https://elevenlabs.io/app/speech-synthesis/text-to-speech con tu cuenta gratuita.
2. Elige una voz sintética autorizada, dulce y expresiva en español latinoamericano. No clones una voz real de un menor. Si tu plan ofrece Voice Design, puedes crear un personaje de cuento enteramente ficticio.
3. Copia `assets/audio/texto-mensaje.txt`, genera, escucha y descarga el primer MP3.
4. Conserva exactamente la misma voz para `assets/audio/texto-revelacion.txt` y descarga el segundo MP3.
5. Integra ambos archivos reales:

```sh
python3 scripts/import-voices.py '/ruta/al/primer.mp3' '/ruta/al/segundo.mp3' --same-synthetic-voice
```

El plan gratuito requiere atribución y uso no comercial; la aplicación muestra crédito a ElevenLabs cuando las voces están activas. Los créditos y el acceso a cada voz dependen de la cuenta. Fuente: https://elevenlabs.io/text-to-speech

La importación de MP3 sin marcas de tiempo distribuye los subtítulos aproximadamente según la duración de cada frase. No equivale a alineación fonética exacta. Para marcas reales del proveedor, usa la opción API siguiente.

## Voces IA: opción API con tiempos precisos

El script solo usa la biblioteca estándar de Python. Solicita la clave con entrada oculta y no la guarda. También acepta `ELEVENLABS_API_KEY` si ya está configurada. Nunca escribas claves en el código, Git o el frontend.

```sh
python3 scripts/generate-voices.py --design
```

Genera tres muestras en `.private/`, que está excluida de Git. Escucha las muestras, elige la que pronuncie Nicolás con naturalidad y luego:

```sh
python3 scripts/generate-voices.py --choose 1 --generate
```

Crea una única voz ficticia y los dos MP3 con ella; incorpora marcas de tiempo reales del proveedor en `js/content.json`. Consume créditos y requiere permisos del proveedor para Voice Design y Text to Speech. Si la cuenta no los permite, se detiene sin cambiar de voz ni proveedor. El resultado no se considera aprobado hasta escucharlo.

Fuentes técnicas:
- https://elevenlabs.io/docs/api-reference/text-to-voice/design/
- https://elevenlabs.io/docs/api-reference/text-to-voice/create/
- https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps

## Video

El enlace corto se resolvió a https://www.tiktok.com/@embarazoybebe_/video/7682774922837511457. El endpoint oficial oEmbed y el reproductor respondieron correctamente por HTTP. En la prueba real en Chromium el reproductor emitió `onPlayerReady`, pero rechazó reproducir con error 2005 `TOO_MANY_REQUESTS`. Por tanto, la reproducción audiovisual real no está validada. La alternativa de enlace original y continuación manual está disponible; para reproducción interna controlada se requiere un MP4 autorizado.

El cuento carga `https://www.tiktok.com/player/v1/7682774922837511457` solo en la escena de video. Detiene la voz y la música antes de cargarlo. Valida origen y ventana de los mensajes de TikTok; avanza al recibir el final después de haber observado reproducción. Siempre ofrece continuar manualmente y abrir el original si el proveedor falla. Al salir destruye el iframe.

Safari puede requerir un toque directamente dentro del reproductor para audio. TikTok puede mostrar su interfaz, enlaces, contenido relacionado y sus propias comunicaciones de red; no añadimos anuncios ni rastreadores propios.

Alternativa preparada para un archivo MP4 que tengas autorización de usar:

1. Guarda el archivo autorizado como `assets/video/sorpresa.mp4`.
2. Cambia `localVideo` a `true` en `js/content.json`.
3. El cuento usará `<video controls playsinline>`, conservará el audio original y avanzará con el evento `ended`.

No se descargó ni realojó el video de TikTok. Documentación: https://developers.tiktok.com/doc/embed-player/

## Música, sonido y accesibilidad

`luz-de-estrellas.wav` es una pequeña composición instrumental original creada para este proyecto con síntesis matemática, no una grabación de terceros. Los destellos, apertura y celebración se sintetizan con Web Audio a volumen bajo. La música baja durante la narración y se detiene durante el video. El control de silencio afecta medios propios y envía mute/unMute al reproductor oficial.

Se usan movimiento reducido, foco de teclado, controles táctiles grandes, estados accesibles, pausa al ocultar la página y rutas relativas. La información que revela la sorpresa se introduce en el DOM solo en la escena correspondiente; título, descripción y vista previa del enlace mantienen el secreto. Como cualquier sitio estático público, el código fuente contiene los textos del cuento.

## Antes de publicar

```sh
python3 scripts/check-ready.py
```

Este control debe pasar. Después: escuchar ambos audios completos, comprobar la reproducción real en iPhone y pedir autorización a papá para publicar el repositorio y la página, como se solicitó. Los MP3 ya están integrados; todavía no se ha autorizado publicar.

Una vez autorizado, con GitHub CLI instalado y autenticado en la cuenta elegida:

```sh
gh auth status
gh repo create NOMBRE_DEL_REPOSITORIO --public --source=. --remote=origin --push
gh api --method POST 'repos/PROPIETARIO/NOMBRE_DEL_REPOSITORIO/pages' --input scripts/pages-source.json
```

Si ya existe el sitio, consulta el estado y actualiza la configuración existente; no repitas la creación a ciegas. `scripts/pages-source.json` configura `main` y la raíz. `.nojekyll` permite servir los archivos directamente. No ejecutes estos pasos antes de la autorización. Documentación: https://docs.github.com/en/rest/pages/pages#create-a-github-pages-site

## QR y tarjeta

El diseño imprimible está en `tarjeta/tarjeta.html`, tamaño A5. Ahora indica claramente que falta el QR; no contiene un QR falso, un enlace local ni uno que dirija a TikTok.

Las dependencias de generación/decodificación ya están en `.venv/`. Cuando la URL publicada responda correctamente:

```sh
.venv/bin/python scripts/generate-qr.py 'https://PROPIETARIO.github.io/NOMBRE_DEL_REPOSITORIO/'
```

El script comprueba la respuesta y el título del cuento, genera `tarjeta/qr.png` y `tarjeta/qr.svg` con la misma matriz QR y decodifica independientemente el PNG para confirmar la URL. La tarjeta carga el PNG cuando existe. Abre la tarjeta desde el servidor e imprime al 100% en A5, o dos unidades en A4.

Si recreas el entorno QR en otro equipo:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install qrcode pillow 'zxing-cpp==2.2.0'
```

## Pruebas

`tests/experience.mjs` usa Playwright. El entorno de esta entrega lo ejecutó con el paquete y Chromium ya presentes en el Mac. Para otro equipo, instala Playwright como herramienta de desarrollo y configura `PLAYWRIGHT_MODULE` y, si es necesario, `CHROMIUM_PATH`.

```sh
node --check js/app.js
node tests/experience.mjs
```

Las pruebas de los eventos de TikTok usan un reproductor simulado; el informe no lo presenta como reproducción real. Las pruebas de `tests/experience.mjs` verifican parte del mecanismo con un WAV de prueba. `tests/real-audio.mjs` utiliza los MP3 auténticos sin sustituirlos: prueba decodificación/reproducción, subtítulos, silencio, volumen de música y el evento nativo de finalización. Las pruebas no valoran subjetivamente la voz. No se ha afirmado compatibilidad verificada en un iPhone físico.
