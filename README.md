# Un mensaje secreto para Nicolás

Cuento interactivo estático de cinco escenas, pensado primero para iPhone. HTML, CSS y JavaScript sin compilación, backend, bibliotecas de interfaz, analítica ni voz del navegador.

## Estado real de la entrega

- Implementado: cinco escenas, ilustraciones originales, música original, efectos, confeti, modo silencioso, reinicio, lectura acompañada y juego de cinco estrellas con revelación al completar.
- Probado: recorrido completo en Chromium a 390×844, 375×667 y 1440×900; interacción, botones, avance y reinicio del juego, limpieza de medios y ausencia de excepciones JavaScript propias. Informe y capturas en `tests/output/` (no versionados).
- Integrados: `Hola.opus` como bienvenida y `Hola Hermanito.opus` como revelación, facilitados por el usuario y convertidos a MP3; originales sin modificar. La bienvenida conserva el recorte inicial de 2,80 s. La nueva revelación es la grabación familiar completa de 75,71 s, sin recortes, conforme a la elección del usuario. Narración y subtítulos adaptados a sus palabras, con marcas obtenidas mediante transcripción local. El usuario confirmó el nombre Estefa.
- Pendiente: aprobación de la escucha por la familia y prueba del juego y los audios en Safari de un iPhone físico.
- Publicado con autorización del usuario en https://jonathanfh02.github.io/Sorpresa-Nicolas/
- Repositorio: https://github.com/JonathanFh02/Sorpresa-Nicolas
- QR definitivo PNG/SVG verificado por decodificación independiente; tarjeta A5 disponible en PDF, PNG y HTML en `tarjeta/`.
- Git está instalado. GitHub CLI se preparó localmente en `.private/tools/gh` (excluido de Git), con el binario oficial verificado por SHA-256. El usuario autenticó `JonathanFh02` y autorizó la publicación. Las credenciales permanecen en el llavero del Mac, no en el proyecto.

El cuento ya usa los MP3 aportados por papá. El aviso de vista previa solo aparecerá si se desactiva `voiceReady` para una revisión sin audio. No atribuimos a un proveedor no confirmado los archivos aportados por el usuario. Los audios de prueba utilizados por las pruebas automatizadas son una sustitución en memoria del navegador de pruebas, nunca archivos MP3 del proyecto.

## Abrir localmente

Desde esta carpeta:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8765`. No abras `index.html` como `file://`: el cuento usa `fetch` para cargar su contenido.

Para probar desde un iPhone en tu misma Wi-Fi puedes servirlo con `--bind 0.0.0.0` y abrir la IP local del Mac con el puerto 8765. Ese servidor es para pruebas, no reemplaza la publicación HTTPS.

## Audios actuales

Los audios activos fueron facilitados por el usuario. `assets/audio/procedencia.json` registra conversión, recorte, duración y hashes. Los archivos activos son `mensaje-v2.mp3` y `revelacion-v3.mp3`. La revelación tiene nuevos subtítulos con tiempos medidos localmente y mantiene la grabación completa, incluida la frase sobre mamá que el usuario eligió conservar. No se enviaron a servicios de transcripción: se procesaron localmente para ajustar los subtítulos. Los originales permanecen en su carpeta de origen. Se conserva «Hola, Nico» y el resto del texto del audio, en vez de sustituirlo por el guion anterior.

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

## Juego de estrellas

La tercera escena es un juego local: Nicolás toca cinco estrellas grandes para iluminar una constelación alrededor de su regalo. Puede hacerlo en cualquier orden, sin reloj, penalizaciones ni necesidad de arrastrar. Cada estrella solo cuenta una vez y responde con luz y un sonido suave. También se puede usar teclado.

El botón «Abrir mi sorpresa» permanece desactivado hasta encender las cinco. Cuando se pulsa, aparece «¡Sorpresa, Nicolás! ¡Vas a tener un hermanito!» y se reproduce el MP3 de la revelación. El estado del juego se reinicia al volver a vivir el cuento. Se respeta la preferencia de movimiento reducido.

El juego sustituyó por completo al video: no hay iframe, contenido remoto, enlaces a TikTok ni dependencia de ese proveedor.

## Música, sonido y accesibilidad

`luz-de-estrellas.wav` es una pequeña composición instrumental original creada para este proyecto con síntesis matemática, no una grabación de terceros. Los destellos, apertura y celebración se sintetizan con Web Audio a volumen bajo. La música baja durante la narración y acompaña suavemente el juego. El control de silencio afecta la música, la narración y los efectos.

Se usan movimiento reducido, foco de teclado, controles táctiles grandes, estados accesibles, pausa al ocultar la página y rutas relativas. La información que revela la sorpresa se introduce en el DOM solo en la escena correspondiente; título, descripción y vista previa del enlace mantienen el secreto. Como cualquier sitio estático público, el código fuente contiene los textos del cuento.

## Antes de publicar

```sh
python3 scripts/check-ready.py
```

Este control debe pasar. Después: escuchar ambos audios completos, comprobar los audios y el juego en iPhone y pedir autorización a papá para publicar el repositorio y la página, como se solicitó. Los MP3 están integrados, el usuario aprobó la revisión y autorizó publicar. La publicación ya se completó; estas instrucciones quedan como referencia para futuras actualizaciones.

Una vez autorizado, con GitHub CLI instalado y autenticado en la cuenta elegida:

```sh
gh auth status
gh repo create NOMBRE_DEL_REPOSITORIO --public --source=. --remote=origin --push
gh api --method POST 'repos/PROPIETARIO/NOMBRE_DEL_REPOSITORIO/pages' --input scripts/pages-source.json
```

Si ya existe el sitio, consulta el estado y actualiza la configuración existente; no repitas la creación a ciegas. `scripts/pages-source.json` configura `main` y la raíz. `.nojekyll` permite servir los archivos directamente. No ejecutes estos pasos antes de la autorización. Documentación: https://docs.github.com/en/rest/pages/pages#create-a-github-pages-site

## QR y tarjeta

La tarjeta definitiva está en `tarjeta/tarjeta-nicolas.pdf` (A5 de una página), `tarjeta/tarjeta-nicolas.png` y `tarjeta/tarjeta.html`. El QR de `tarjeta/qr.png` y `tarjeta/qr.svg` dirige a https://jonathanfh02.github.io/Sorpresa-Nicolas/, no a una dirección local.

Las dependencias de generación/decodificación están en `.venv/`. El QR ya se generó y verificó; para regenerarlo:

```sh
.venv/bin/python scripts/generate-qr.py 'https://jonathanfh02.github.io/Sorpresa-Nicolas/'
```

El script comprueba la respuesta y el título del cuento, genera `tarjeta/qr.png` y `tarjeta/qr.svg` con la misma matriz QR y decodifica independientemente el PNG para confirmar la URL. La tarjeta HTML carga el PNG verificado. Abre la tarjeta desde el servidor e imprime al 100% en A5, o dos unidades en A4.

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

Las pruebas de `tests/experience.mjs` verifican parte del mecanismo con un WAV de prueba. `tests/real-audio.mjs` utiliza los MP3 auténticos sin sustituirlos: prueba decodificación/reproducción, subtítulos, silencio, volumen de música y el evento nativo de finalización. Las pruebas no valoran subjetivamente la voz. No se ha afirmado compatibilidad verificada en un iPhone físico.

## Verificación de la publicación

`tests/public-site.mjs` recorre la URL pública en pantalla móvil, comprueba las cinco escenas, el bloqueo del regalo hasta completar el juego, la revelación y el reinicio. Se verificaron los hashes de ambos MP3 descargados del sitio público contra los archivos locales. Los informes y las imágenes de verificación están en `tests/output/` (excluidos de Git).
