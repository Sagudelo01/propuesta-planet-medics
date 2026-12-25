/* Droguerías Planet Medic’s · propuesta de diseño */
(() => {
  'use strict';

  // ===== Configuración =====
  // Número que recibe los mensajes de WhatsApp: 57 + celular, sin "+" ni espacios.
  // Mientras sea propuesta es el de Santiago Agudelo; al aprobarla, cambiarlo por el de la droguería.
  const WHATSAPP = '573234215427';
  // Marca los mensajes enviados desde la propuesta. Dejarlo en '' al publicar con el número de la droguería.
  const PREFIJO = '[Propuesta Planet Medic’s]\n';
  // Mientras PREFIJO tenga texto, el mensaje de la fórmula advierte que es una prueba y la página lo aclara junto al botón.
  const PRUEBA_FORMULA = PREFIJO ? '[Prueba: no envíe fórmulas reales]\n' : '';
  const NEGOCIO = 'Droguerías Planet Medic’s';
  const HORARIO = { abre: 8 * 60, cierra: 20 * 60 }; // lunes a sábado; domingo cerrado; festivos por confirmar
  const CLAVE_ULTIMO = 'planetmedics:ultimo-pedido';
  const MENSAJES = {
    general: `Hola, ${NEGOCIO}. Quiero hacer un pedido.`,
    formula: `${PRUEBA_FORMULA}Hola, quiero consultar la disponibilidad de los medicamentos de mi fórmula médica. Les envío la foto.`,
    inyectologia: 'Hola, quiero información sobre el servicio de inyectología.',
    domicilio: 'Hola, ¿hacen domicilios? ¿A qué zonas y con qué valor?',
    servicios: 'Hola, ¿qué servicios ofrecen en la droguería?',
    pregunta: 'Hola, tengo una pregunta:',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const g = window.gsap;
  const animar = Boolean(g && window.ScrollTrigger) && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (animar) g.registerPlugin(ScrollTrigger);
  else document.documentElement.classList.add('lista');

  const wa = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(PREFIJO + texto)}`;
  $$('[data-wa]').forEach((a) => {
    a.href = wa(MENSAJES[a.dataset.wa] || MENSAJES.general);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $$('[data-solo-propuesta]').forEach((el) => { el.hidden = !PREFIJO; });
  $$('[data-sin-propuesta]').forEach((el) => { el.hidden = Boolean(PREFIJO); });

  const toast = $('#toast');
  let toastTimer;
  const avisar = (texto) => {
    toast.textContent = texto;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
  };
  const anuncio = document.createElement('p');
  anuncio.className = 'sr';
  anuncio.setAttribute('aria-live', 'polite');
  document.body.append(anuncio);

  // ===== Abierto o cerrado (hora de Colombia, UTC−5, y festivos por Ley Emiliani) =====
  const DIA = 864e5;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const pascua = (y) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), gg = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - gg + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  };
  const festivosDe = (y) => {
    const fecha = (mes, dia) => Date.UTC(y, mes - 1, dia);
    const lunes = (t) => t + ((8 - new Date(t).getUTCDay()) % 7) * DIA;
    const p = pascua(y);
    return new Set([
      fecha(1, 1), fecha(5, 1), fecha(7, 20), fecha(8, 7), fecha(12, 8), fecha(12, 25),
      ...[[1, 6], [3, 19], [6, 29], [8, 15], [10, 12], [11, 1], [11, 11]].map(([mes, dia]) => lunes(fecha(mes, dia))),
      p - 3 * DIA, p - 2 * DIA, p + 43 * DIA, p + 64 * DIA, p + 71 * DIA,
    ]);
  };
  const esFestivo = (t) => festivosDe(new Date(t).getUTCFullYear()).has(t);
  const hora = (min) => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'a. m.' : 'p. m.'}`;
  const aLas = (min) => `${(Math.floor(min / 60) % 12 || 12) === 1 ? 'a la' : 'a las'} ${hora(min)}`;

  const estadoActual = () => {
    const ahora = new Date(Date.now() - 5 * 36e5);
    const hoy = Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate());
    const minuto = ahora.getUTCHours() * 60 + ahora.getUTCMinutes();
    const dia = new Date(hoy).getUTCDay();
    if (esFestivo(hoy)) return { clase: 'pendiente', titulo: 'Hoy es festivo.', detalle: 'Horario de festivos [Por confirmar]', fila: 'festivo' };
    const fila = dia === 0 ? 'domingo' : 'semana';
    if (dia !== 0 && minuto >= HORARIO.abre && minuto < HORARIO.cierra) return { clase: 'abierto', titulo: 'Abierto ahora.', detalle: `Cierra hoy ${aLas(HORARIO.cierra)}`, fila };
    if (dia !== 0 && minuto < HORARIO.abre) return { clase: 'cerrado', titulo: 'Cerrado ahora.', detalle: `Abre hoy ${aLas(HORARIO.abre)}`, fila };
    for (let d = 1; d <= 7; d++) {
      const t = hoy + d * DIA;
      const cual = d === 1 ? 'mañana' : `el ${DIAS[new Date(t).getUTCDay()]}`;
      if (esFestivo(t)) return { clase: 'cerrado', titulo: 'Cerrado ahora.', detalle: `${cual[0].toUpperCase()}${cual.slice(1)} es festivo: horario [Por confirmar]`, fila };
      if (new Date(t).getUTCDay() !== 0) return { clase: 'cerrado', titulo: 'Cerrado ahora.', detalle: `Abre ${cual} ${aLas(HORARIO.abre)}`, fila };
    }
    return { clase: 'cerrado', titulo: 'Cerrado ahora.', detalle: '', fila };
  };
  const pintarEstado = () => {
    const e = estadoActual();
    $$('[data-estado]').forEach((el) => {
      el.classList.remove('abierto', 'cerrado', 'pendiente');
      el.classList.add(e.clase);
      $('.estado__titulo', el).textContent = e.titulo;
      $('.estado__detalle', el).textContent = e.detalle;
    });
    $$('[data-fila]').forEach((li) => li.classList.toggle('hoy', li.dataset.fila === e.fila));
  };
  pintarEstado();
  setInterval(pintarEstado, 60e3);

  // ===== Productos y buscador =====
  const lista = $('#productos-lista');
  const productos = $$('.producto', lista);
  const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const catalogo = new Map();
  const textos = new Map();
  productos.forEach((li) => {
    const nombre = $('h3', li).textContent;
    li.dataset.nombre = nombre;
    catalogo.set(nombre, li);
    textos.set(li, normalizar(`${nombre} ${$('p', li).textContent} ${li.dataset.claves || ''} ${li.dataset.cat}`));
    $('.btn-agregar', li).setAttribute('aria-label', `Agregar ${nombre} al pedido`);
  });

  const q = $('#q');
  const chips = $$('.chips button');
  const vacio = $('#vacio');
  let categoria = 'todos';
  let refresco;
  const filtrar = () => {
    const texto = q.value.trim();
    const terminos = normalizar(texto).split(/\s+/).filter(Boolean);
    const nuevos = [];
    let visibles = 0;
    productos.forEach((li) => {
      const ok = (categoria === 'todos' || li.dataset.cat === categoria) && terminos.every((t) => textos.get(li).includes(t));
      if (ok) {
        visibles++;
        if (li.hidden) nuevos.push(li);
      }
      li.hidden = !ok;
    });
    vacio.hidden = visibles > 0;
    if (!visibles) {
      $('#vacio-q').textContent = texto;
      $('#vacio-wa').href = wa(`Hola, ¿tienen ${texto}?`);
    }
    $('#resultado').textContent = visibles ? `${visibles} ${visibles === 1 ? 'producto' : 'productos'}` : `Sin resultados para ${texto}`;
    if (animar) {
      if (nuevos.length) g.fromTo(nuevos, { autoAlpha: 0, y: 18, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: 'power2.out', stagger: .04, overwrite: 'auto' });
      if (!vacio.hidden) g.fromTo(vacio, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });
      clearTimeout(refresco);
      refresco = setTimeout(() => ScrollTrigger.refresh(), 200);
    }
  };
  q.addEventListener('input', filtrar);
  chips.forEach((b) => b.addEventListener('click', () => {
    categoria = b.dataset.cat;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    filtrar();
  }));
  $('#buscador-rapido').addEventListener('submit', (e) => {
    e.preventDefault();
    q.value = $('#q-rapido').value;
    categoria = 'todos';
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === 'todos')));
    filtrar();
    $('#productos').scrollIntoView({ behavior: animar ? 'smooth' : 'auto' });
  });

  // ===== Pedido =====
  const pedido = new Map();
  const botonPedido = $('#abrir-pedido');
  const contador = $('#contador');
  const carrito = $('#carrito');
  const fondo = $('#carrito-fondo');
  const listaCarrito = $('#carrito-lista');
  const enviar = $('#enviar-pedido');
  const total = () => [...pedido.values()].reduce((a, b) => a + b, 0);
  const plural = (n) => `${n} ${n === 1 ? 'producto' : 'productos'}`;

  const pintarContador = () => {
    const n = total();
    contador.textContent = n;
    contador.toggleAttribute('data-vacio', n === 0);
    botonPedido.setAttribute('aria-label', n ? `Mi pedido: ${plural(n)}` : 'Mi pedido, vacío');
  };
  const pintarTarjetas = () => productos.forEach((li) => {
    const n = pedido.get(li.dataset.nombre) || 0;
    const cant = $('.producto__cant', li);
    cant.hidden = n === 0;
    cant.textContent = `×${n}`;
  });
  const pintarCarrito = () => {
    listaCarrito.replaceChildren(...[...pedido].map(([nombre, n]) => {
      const img = $('.producto__img', catalogo.get(nombre));
      const li = document.createElement('li');
      li.className = 'item';
      li.dataset.nombre = nombre;
      li.innerHTML = `<span class="item__img" style="--c:${img.style.getPropertyValue('--c')}">${$('svg', img).outerHTML}</span><span class="item__nombre"></span><span class="paso"><button type="button" data-cambio="-1"><svg aria-hidden="true"><use href="#i-menos"/></svg></button><output></output><button type="button" data-cambio="1"><svg aria-hidden="true"><use href="#i-mas"/></svg></button></span>`;
      $('.item__nombre', li).textContent = nombre;
      $('output', li).textContent = n;
      $('[data-cambio="-1"]', li).setAttribute('aria-label', `Uno menos: ${nombre}`);
      $('[data-cambio="1"]', li).setAttribute('aria-label', `Uno más: ${nombre}`);
      return li;
    }));
    const sinNada = pedido.size === 0;
    listaCarrito.hidden = sinNada;
    $('#carrito-vacio').hidden = !sinNada;
    $('#carrito-pie').hidden = sinNada;
    const lineas = [...pedido].map(([nombre, n]) => `• ${nombre} × ${n}`).join('\n');
    enviar.href = wa(`Hola, ${NEGOCIO}. Quiero hacer este pedido:\n${lineas}\n\n¿Me confirman precio y disponibilidad?`);
  };

  const leerUltimo = () => {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_ULTIMO));
      const items = (datos && Array.isArray(datos.items) ? datos.items : [])
        .filter(([nombre, n]) => catalogo.has(nombre) && Number.isInteger(n) && n > 0);
      return items.length ? items : null;
    } catch (err) {
      return null;
    }
  };
  const pintarRepetir = () => {
    const hay = Boolean(leerUltimo());
    $$('[data-repetir]').forEach((b) => { b.hidden = !hay; });
  };
  const actualizar = () => {
    pintarContador();
    pintarTarjetas();
    pintarCarrito();
    pintarRepetir();
  };

  const latido = () => {
    if (!animar) return;
    g.fromTo(botonPedido, { scale: 1 }, { scale: 1.1, duration: .16, yoyo: true, repeat: 1, ease: 'power1.out', overwrite: 'auto' });
    g.fromTo(contador, { scale: .4 }, { scale: 1, duration: .45, ease: 'back.out(3)', overwrite: 'auto' });
  };
  // El producto "vuela" hasta el botón Mi pedido
  const volar = (origen) => new Promise((listo) => {
    const a = origen.getBoundingClientRect();
    const b = botonPedido.getBoundingClientRect();
    const clon = origen.cloneNode(true);
    $('.producto__cant', clon).remove();
    clon.classList.add('volador');
    Object.assign(clon.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(clon);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    g.timeline({ onComplete: () => { clon.remove(); listo(); } })
      .to(clon, { x: dx, duration: .75, ease: 'power1.in' }, 0)
      .to(clon, { y: dy, duration: .75, ease: 'power3.out' }, 0)
      .to(clon, { scale: .12, duration: .75, ease: 'power2.in' }, 0)
      .to(clon, { autoAlpha: 0, duration: .18 }, .6);
  });

  lista.addEventListener('click', (e) => {
    const b = e.target.closest('.btn-agregar');
    if (!b) return;
    const li = b.closest('.producto');
    const nombre = li.dataset.nombre;
    pedido.set(nombre, (pedido.get(nombre) || 0) + 1);
    pintarTarjetas();
    pintarCarrito();
    anuncio.textContent = `${nombre} agregado. ${plural(total())} en tu pedido.`;
    if (!animar) {
      pintarContador();
      return avisar(`Agregado: ${nombre}`);
    }
    volar($('.producto__img', li)).then(() => {
      pintarContador();
      latido();
    });
  });

  let focoPrevio = null;
  const esHoja = () => matchMedia('(max-width: 47.99rem)').matches;
  const abrirCarrito = () => {
    if (!carrito.hidden) return;
    focoPrevio = document.activeElement;
    pintarCarrito();
    carrito.hidden = false;
    fondo.hidden = false;
    document.body.classList.add('sin-scroll');
    botonPedido.setAttribute('aria-expanded', 'true');
    if (animar) {
      g.fromTo(fondo, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, overwrite: 'auto' });
      g.fromTo(carrito, esHoja() ? { xPercent: 0, yPercent: 100 } : { xPercent: 100, yPercent: 0 }, { xPercent: 0, yPercent: 0, duration: .5, ease: 'power3.out', overwrite: 'auto' });
      g.from($$('.item, .carrito__vacio > *, .carrito__pie > *', carrito), { autoAlpha: 0, y: 14, duration: .35, stagger: .04, delay: .15, ease: 'power2.out' });
    }
    $('#cerrar-pedido').focus();
  };
  const cerrarCarrito = () => {
    if (carrito.hidden) return;
    const fin = () => {
      carrito.hidden = true;
      fondo.hidden = true;
      document.body.classList.remove('sin-scroll');
      botonPedido.setAttribute('aria-expanded', 'false');
      if (focoPrevio && document.contains(focoPrevio)) focoPrevio.focus({ preventScroll: true });
    };
    if (!animar) return fin();
    g.to(fondo, { autoAlpha: 0, duration: .25, overwrite: 'auto' });
    g.to(carrito, { ...(esHoja() ? { yPercent: 100 } : { xPercent: 100 }), duration: .35, ease: 'power2.in', overwrite: 'auto', onComplete: fin });
  };
  botonPedido.addEventListener('click', abrirCarrito);
  $('#cerrar-pedido').addEventListener('click', cerrarCarrito);
  fondo.addEventListener('click', cerrarCarrito);
  $$('[data-cerrar-pedido]').forEach((a) => a.addEventListener('click', cerrarCarrito));
  document.addEventListener('keydown', (e) => {
    if (carrito.hidden) return;
    if (e.key === 'Escape') cerrarCarrito();
    if (e.key !== 'Tab') return;
    const focos = $$('a[href], button', carrito).filter((el) => el.offsetParent !== null);
    const primero = focos[0];
    const ultimo = focos[focos.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });

  listaCarrito.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cambio]');
    if (!b) return;
    const fila = b.closest('.item');
    const nombre = fila.dataset.nombre;
    const n = (pedido.get(nombre) || 0) + Number(b.dataset.cambio);
    const enfocar = () => {
      const mismo = $(`.item[data-nombre="${CSS.escape(nombre)}"] [data-cambio="${b.dataset.cambio}"]`, listaCarrito);
      (mismo || (pedido.size ? $('[data-cambio]', listaCarrito) : $('#cerrar-pedido'))).focus();
    };
    if (n > 0) {
      pedido.set(nombre, n);
      actualizar();
      return enfocar();
    }
    pedido.delete(nombre);
    if (!animar) { actualizar(); return enfocar(); }
    g.to(fila, { autoAlpha: 0, x: 30, height: 0, paddingTop: 0, paddingBottom: 0, duration: .3, ease: 'power2.in', onComplete: () => { actualizar(); enfocar(); } });
  });
  $('#vaciar-pedido').addEventListener('click', () => {
    pedido.clear();
    actualizar();
    $('#cerrar-pedido').focus();
  });
  enviar.addEventListener('click', () => {
    if (!pedido.size) return;
    try { localStorage.setItem(CLAVE_ULTIMO, JSON.stringify({ fecha: Date.now(), items: [...pedido] })); } catch (err) { /* sin almacenamiento */ }
    pintarRepetir();
  });
  $$('[data-repetir]').forEach((b) => b.addEventListener('click', () => {
    const items = leerUltimo();
    if (!items) return;
    pedido.clear();
    items.forEach(([nombre, n]) => pedido.set(nombre, n));
    actualizar();
    if (carrito.hidden) abrirCarrito();
    else enviar.focus();
    avisar('Cargamos tu último pedido');
  }));

  // ===== Compartir =====
  $$('[data-compartir]').forEach((b) => b.addEventListener('click', async () => {
    const datos = { title: NEGOCIO, text: `${NEGOCIO} · Villa Olímpica, Pereira`, url: location.href.split('#')[0] };
    if (navigator.share) {
      try { await navigator.share(datos); } catch (err) { /* cancelado */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(datos.url);
      avisar('Enlace copiado');
    } catch (err) {
      avisar('Copia el enlace desde la barra de direcciones');
    }
  }));

  // ===== Cabecera con sombra y WhatsApp flotante al bajar =====
  const cabecera = $('#cabecera');
  const fab = $('.fab');
  const alDesplazar = () => cabecera.classList.toggle('con-sombra', scrollY > 8);
  addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();
  new IntersectionObserver(([e]) => {
    fab.classList.toggle('visible', !e.isIntersecting && e.boundingClientRect.top < 0);
  }).observe($('.hero__cta'));

  // ===== Preguntas frecuentes =====
  $$('.faq details').forEach((d) => {
    const resp = $('.faq__resp', d);
    $('summary', d).addEventListener('click', (e) => {
      if (!animar) return;
      e.preventDefault();
      if (d.open) {
        g.to(resp, { height: 0, autoAlpha: 0, duration: .3, ease: 'power2.inOut', overwrite: 'auto', onComplete: () => { d.open = false; g.set(resp, { clearProps: 'all' }); } });
      } else {
        d.open = true;
        g.fromTo(resp, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: .4, ease: 'power2.out', overwrite: 'auto', clearProps: 'height' });
      }
    });
  });

  actualizar();

  if (!animar) return;

  // ===== Animaciones (solo si el usuario no pidió movimiento reducido) =====
  const titulo = $('.hero__titulo');
  titulo.setAttribute('aria-label', 'Planet Medic’s');
  $$('.linea', titulo).forEach((linea) => {
    linea.setAttribute('aria-hidden', 'true');
    linea.innerHTML = [...linea.textContent].map((c) => `<span class="letra">${c}</span>`).join('');
  });

  // Entrada de la portada por partes
  document.documentElement.classList.add('lista');
  g.timeline({ defaults: { ease: 'power3.out' } })
    .from('.cabecera__in > *', { y: -16, autoAlpha: 0, duration: .5, stagger: .08 })
    .from('.hero__mapa', { autoAlpha: 0, scale: .94, duration: 1.4, ease: 'power2.out' }, 0)
    .from('.curita-deco', { scale: 0, rotation: -60, autoAlpha: 0, duration: .9, stagger: .09, ease: 'back.out(1.6)' }, .35)
    .from('.hero__sup', { y: 18, autoAlpha: 0, duration: .5 }, .15)
    .from('.hero__titulo .letra', { yPercent: 115, duration: .75, stagger: .028 }, .25)
    .fromTo('.hero__script', { clipPath: 'inset(-30% 100% -30% 0)' }, { clipPath: 'inset(-30% 0% -30% 0)', duration: .9, ease: 'power2.inOut', clearProps: 'clipPath' }, .75)
    .from('.hero__lead', { y: 22, autoAlpha: 0, duration: .6 }, .9)
    .from('.hero__cta > *', { y: 18, autoAlpha: 0, duration: .5, stagger: .08 }, 1)
    .from('.hero__panel', { x: 48, autoAlpha: 0, duration: .9 }, .5)
    .from('.hero__panel > *', { y: 16, autoAlpha: 0, duration: .5, stagger: .08 }, .7);

  // Curitas que flotan suavemente; se pausan cuando la portada no está en pantalla
  const flotar = $$('.curita-deco').map((el, i) => g.to(el, {
    y: i % 2 ? 14 : -14, rotation: i % 2 ? -8 : 8, duration: 5 + i, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 + i * .2,
  }));
  ScrollTrigger.create({
    trigger: '.hero', start: 'top bottom', end: 'bottom top',
    onToggle: (st) => flotar.forEach((t) => (st.isActive ? t.resume() : t.pause())),
  });
  g.to('.hero__mapa', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.seccion__mapa').forEach((mapa) => {
    g.fromTo(mapa, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: mapa.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Secciones que aparecen al bajar
  const aparecen = $$('[data-aparece]');
  g.set(aparecen, { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch(aparecen, {
    start: 'top 90%',
    once: true,
    onEnter: (lote) => g.to(lote, { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .08, overwrite: 'auto' }),
  });

  // Conversación de ejemplo en la sección de fórmula
  g.timeline({ scrollTrigger: { trigger: '.chat', start: 'top 75%', once: true } })
    .from('.chat .burbuja', { autoAlpha: 0, y: 14, scale: .9, transformOrigin: '100% 100%', duration: .45, stagger: .45, ease: 'back.out(1.6)' }, .3)
    .from('.chat .escribiendo', { autoAlpha: 0, y: 10, duration: .35 }, '+=.3');

  // Tarjetas que reaccionan al pasar el mouse
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach((el) => {
      g.set(el, { transformPerspective: 900 });
      const rx = g.quickTo(el, 'rotationX', { duration: .5, ease: 'power3' });
      const ry = g.quickTo(el, 'rotationY', { duration: .5, ease: 'power3' });
      const sc = g.quickTo(el, 'scale', { duration: .5, ease: 'power3' });
      let r = null;
      el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); sc(1.02); });
      el.addEventListener('pointermove', (e) => {
        if (!r) return;
        ry(((e.clientX - r.left) / r.width - .5) * 7);
        rx(-((e.clientY - r.top) / r.height - .5) * 7);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); sc(1); r = null; });
    });
  }

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
