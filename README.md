# Droguerías Planet Medic’s · propuesta de diseño

Propuesta de página web para Droguerías Planet Medic’s (Villa Olímpica, Pereira). Ver en línea: https://sagudelo01.github.io/propuesta-planet-medics/ Es una **propuesta**: lleva aviso visible y `noindex`. Dirección, horario y teléfono vienen de Google Maps y están por confirmar con el dueño; lo que falta aparece como **[Por confirmar]**.

## Archivos

- `index.html`: contenido.
- `css/estilos.css`: estilos. Cuadrícula de 4, 8 y 12 columnas que comparten todas las secciones.
- `js/app.js`: WhatsApp, horario en vivo, buscador, pedido y animaciones con GSAP (cargado desde cdnjs).
- `img/logo.svg`: **logo provisional**. Reemplázalo por el logo original (cuadrado, fondo transparente) con el mismo nombre, o cambia la ruta en `index.html`.

## Al pasar de propuesta a página definitiva

En `js/app.js`:

- `WHATSAPP`: número que recibe los mensajes (57 + celular, sin `+`). Ahora es el de Santiago; cámbialo por el de la droguería.
- `PREFIJO`: marca los mensajes de la propuesta. Mientras tenga texto, el mensaje de la fórmula dice «[Prueba: no envíe fórmulas reales]» y la página lo aclara junto a los botones. Déjalo en `''` al publicar y ambos avisos desaparecen.
- `HORARIO`: horario de lunes a sábado.

En `index.html`, quita el aviso «Propuesta de diseño» y la etiqueta `noindex`, reemplaza cada «[Por confirmar]» y ajusta las etiquetas `og:` y `vista-previa.jpg` (imagen de 1200×630 para WhatsApp).

## Funciones

- Pedido por WhatsApp con buscador (sin tildes y con sinónimos) y categorías.
- «Repetir mi último pedido», guardado en el navegador del cliente.
- «Enviar foto de la fórmula por WhatsApp».
- Estado «Abierto / Cerrado» con hora de Colombia y festivos (Ley Emiliani).
- Mapa con el punto exacto, botón «Cómo llegar», llamar, compartir y reseñas en Google.
- Animaciones que respetan «reducir movimiento» del sistema; sin JavaScript todo el contenido sigue visible.

Diseño y desarrollo: Santiago Agudelo, Pereira.
