# Jiva Gym — Página web

Página web de **Jiva Gym** (La Chorrera, Panamá): planes, beneficios, tienda (Coffee, Suplementos, Merch), horario y ubicación, y pase de prueba gratis con código QR.

Es un sitio estático (HTML, CSS y JavaScript, sin dependencias que instalar), listo para publicarse en Cloudflare Pages, Netlify o GitHub Pages.

## Estructura

```
index.html          Página principal
css/styles.css      Estilos
js/main.js          Animaciones, pase de prueba y efectos de scroll
assets/logo/        Logo de Jiva Gym (SVG y PNG de 3000 px)
assets/img/         Texturas de fondo
```

## Ver en local

Abre `index.html` en el navegador.

## Pendiente antes de publicar

- Número de WhatsApp real de Jiva en los botones (hoy abren WhatsApp sin contacto).
- Fotos reales: tira "Esto es Jiva", tarjetas de "Entrena en Jiva Gym", foto del local y productos de la tienda.
- Videos cortos para las tarjetas de "Entrena en Jiva Gym" (se reproducen al pasar el cursor; van en el atributo `data-video`).
- Mapa real de Google Maps en la sección de ubicación.
- Confirmar dirección y horario con el dueño.

## Lista de interesados (pases de prueba)

Cada pase de prueba que alguien genera puede guardarse automáticamente en una Hoja de Google del gimnasio (nombre, WhatsApp, día, hora, meta y código).

1. Sigue los pasos que están al inicio de `extras/lista-interesados.gs`.
2. Pega la URL `/exec` en `js/main.js` → `var LEADS_URL='...'`.

Mientras `LEADS_URL` esté vacío, la web funciona igual y no envía nada.

## Dominio propio (ej. jivagym.com)

1. Comprar el dominio (Cloudflare o Namecheap, unos $10–15 al año).
2. En el DNS del dominio, crear:
   - Registros `A` para `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Registro `CNAME` para `www` → `aphillips7.github.io`
3. En GitHub: Settings → Pages → Custom domain → escribir el dominio y activar **Enforce HTTPS**.
4. Cambiar `https://aphillips7.github.io/Jiva-gym/` por el dominio nuevo en `index.html` (etiquetas `og:`, `canonical` y datos de Google).

## Vista previa al compartir

`assets/img/og-jiva-recepcion.jpg` (1200×630) es la imagen que aparece al mandar el link por WhatsApp, Facebook o Instagram.
