/* ═══════════════════════════════════════════════════════════
   Kukin · interacciones y animaciones
   - Sin GSAP o sin movimiento, todo el contenido queda visible.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var motion = function () { return root.classList.contains('motion'); };
  var lenis = null;

  // Registra solo los plugins que esta página cargó (el pie de página decide cuáles)
  if (hasGsap) {
    ['ScrollTrigger', 'SplitText', 'Flip', 'Draggable', 'InertiaPlugin', 'DrawSVGPlugin', 'MotionPathPlugin'].forEach(function (n) {
      if (typeof window[n] !== 'undefined') window.gsap.registerPlugin(window[n]);
    });
  }

  function listo() { root.classList.add('listo'); }

  /* ── Menú móvil ─────────────────────────────────── */
  var btn = $('.nav-toggle');
  var menu = $('#menu');
  if (btn && menu) {
    var cerrar = function () { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); };
    btn.addEventListener('click', function () {
      var abierto = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { cerrar(); btn.focus(); } });
  }

  /* ── Cabeceras internas: stickers y banda ───────── */
  var cab = $('.page-head');
  if (cab) {
    cab.insertAdjacentHTML('beforeend',
      '<span class="sticker ph ph1" aria-hidden="true">🥑</span><span class="sticker ph ph2" aria-hidden="true">🌿</span><span class="sticker ph ph3" aria-hidden="true">🍋</span>');
    var ingr = ['Jitomate', 'Chile poblano', 'Frijoles', 'Tortillas', 'Cilantro', 'Aguacate', 'Limón', 'Queso fresco', 'Epazote', 'Nopales'];
    cab.insertAdjacentHTML('afterend', '<div class="marquee" aria-hidden="true"><div class="marquee-track">' +
      ingr.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div>');
  }

  /* ── Marca elementos que aparecen al hacer scroll ─ */
  [
    '.story-intro .lead', '.hfeat-head .link-arrow', '.recetario-head p', '.tabs', '.tab-panel',
    '.faq-grid .lead', '.faq-grid .link-arrow', '.faq details', '.naat-copy .lead', '.naat-card',
    '.feat-em', '.feat-copy .lead', '.feat-copy .ticks li', '.tl-body', '.dl-card', '.contact-copy .lead',
    '.contact-copy .ticks li', '.contact-place', '.form-card', '.jump', '.cierre p', '.cierre .cta-group'
  ].forEach(function (sel) { $$(sel).forEach(function (el) { el.setAttribute('data-reveal', ''); }); });
  $$('.feat-visual').forEach(function (el) { el.setAttribute('data-reveal', 'wipe'); });

  $$('[data-reveal]').forEach(function (el) {
    var n = 0, s = el.previousElementSibling;
    while (s && n < 6) { if (s.hasAttribute('data-reveal')) n++; s = s.previousElementSibling; }
    el.style.setProperty('--i', n);
  });

  function revelarTodo() { $$('[data-reveal]').forEach(function (el) { el.classList.add('in'); }); }
  // Con GSAP, las apariciones las maneja ScrollTrigger.batch (más abajo); esto es el respaldo sin GSAP
  var conScrollTrigger = hasGsap && motion();
  if (conScrollTrigger) {
    /* ScrollTrigger.batch se crea en conGsap() */
  } else if ('IntersectionObserver' in window && motion()) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else {
    revelarTodo();
  }

  /* ── Frases que se iluminan palabra por palabra ── */
  var frases = $$('.scrub-words').map(function (el) {
    var palabras = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = palabras.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    return { el: el, ws: $$('.w', el), resp: el.parentNode.querySelector('.dolor-resp') };
  });
  frases.forEach(function (f) { if (f.resp) f.resp.setAttribute('data-pop', ''); });

  /* ── Teléfono fijo que cambia de pantalla ───────── */
  var track = $('.story-track');
  var story = null;
  if (track) {
    story = {
      steps: $$('.story-step', track),
      dots: $$('.story-dots i', track),
      screens: $$('.phone-story .screen', track),
      idx: -1
    };
  }

  function animarBarras(screen) {
    if (!motion() || !screen.animate) return;
    $$('.sc-bar i', screen).forEach(function (b, i) {
      b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 900, delay: 250 + i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    $$('.pantry li, .rc, .ls li, .step-card, .ck-actions, .sc-suggest', screen).forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 120 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }

  function activarPaso(i) {
    if (!story || i === story.idx) return;
    var prev = story.idx;
    story.idx = i;
    story.steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    story.dots.forEach(function (d, k) { d.classList.toggle('on', k <= i); });
    story.screens.forEach(function (sc, k) {
      sc.classList.remove('was-on');
      if (k === prev) sc.classList.add('was-on');
      sc.classList.toggle('is-on', k === i);
    });
    var scr = story.screens[i];
    if (scr && prev !== -1) animarBarras(scr);
  }

  /* ── Temporizador de la pantalla de cocina ──────── */
  var timers = $$('.js-timer');
  var segs = 600;
  if (timers.length) {
    setInterval(function () {
      if (!motion()) return;
      segs = segs <= 0 ? 600 : segs - 1;
      var t = Math.floor(segs / 60) + ':' + String(segs % 60).padStart(2, '0');
      timers.forEach(function (el) { el.textContent = t; });
    }, 1000);
  }

  /* ── Línea de tiempo ────────────────────────────── */
  var timeline = $('.timeline');

  /* ── Scroll: barra de progreso, frases, historia, línea ── */
  var navbar = $('.navbar');
  var bar = document.createElement('div');
  bar.className = 'progress';
  if (navbar) navbar.appendChild(bar);

  // Respaldo sin GSAP. Con GSAP, todo esto lo hace ScrollTrigger y no se mide nada en cada scroll.
  function onScroll() {
    if (conScrollTrigger) return;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    root.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (navbar) navbar.classList.toggle('scrolled', y > 10);

    frases.forEach(function (f) {
      var r = f.el.getBoundingClientRect();
      var p = (vh * 0.82 - r.top) / (r.height + vh * 0.3);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * f.ws.length);
      f.ws.forEach(function (w, k) { w.classList.toggle('on', k < n); });
      if (f.resp && p >= 0.98) f.resp.classList.add('pop');
    });

    if (story && story.steps.length) {
      var r2 = track.getBoundingClientRect();
      var stage = track.querySelector('.story-stage');
      var recorrido = r2.height - stage.offsetHeight;
      var prog = recorrido > 0 ? (-r2.top) / recorrido : 0;
      var i = Math.max(0, Math.min(story.steps.length - 1, Math.floor(prog * story.steps.length)));
      activarPaso(i);
    }

    if (timeline) {
      var r3 = timeline.getBoundingClientRect();
      var p3 = (vh * 0.6 - r3.top) / r3.height;
      p3 = Math.max(0, Math.min(1, p3));
      timeline.style.setProperty('--tl', p3.toFixed(4));
      $$('li', timeline).forEach(function (li) {
        li.classList.toggle('lit', li.getBoundingClientRect().top < vh * 0.6);
      });
    }

    $$('[data-reveal]:not(.in)').forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add('in');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ── Pestañas (estudiante / mamá) ───────────────── */
  var tablist = $('.tabs');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);
    var ink = $('.tab-ink', tablist);
    var moverTinta = function () {
      var sel = $('[aria-selected="true"]', tablist);
      if (!sel || !ink) return;
      ink.style.width = sel.offsetWidth + 'px';
      ink.style.transform = 'translateX(' + sel.offsetLeft + 'px)';
    };
    var elegir = function (tab, enfocar) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        if (on) {
          panel.hidden = false;
          panel.classList.add('in');
          if (motion()) { panel.classList.remove('entering'); void panel.offsetWidth; panel.classList.add('entering'); }
        } else {
          panel.hidden = true;
        }
      });
      if (enfocar) tab.focus();
      moverTinta();
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { elegir(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(k + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(k - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); elegir(n, true); }
      });
    });
    moverTinta();
    window.addEventListener('resize', moverTinta);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moverTinta);
  }

  /* ── Demo interactiva: ¿qué tienes en tu cocina? ── */
  var demo = $('.demo');
  if (demo) {
    var chips = $$('.dchip', demo);
    var lista = $('.demo-list', demo);
    var nombres = {};
    chips.forEach(function (c) { nombres[c.getAttribute('data-ing')] = c.getAttribute('data-nombre'); });
    var recs = $$('.drec', demo).map(function (li, k) {
      return {
        li: li, k: k, ings: li.getAttribute('data-ings').split(','),
        pctEl: li.querySelector('.drec-pct'), bar: li.querySelector('.sc-bar i'),
        falta: li.querySelector('.drec-falta'), pct: parseInt(li.querySelector('.drec-pct').textContent, 10) || 0, faltan: []
      };
    });
    var carrito = [];
    var cartBox = $('.demo-cart', demo);
    var cartItems = $('.demo-cart-items', demo);
    var cartN = $('.js-cart-n', demo);
    var VISIBLES = 6;

    var contar = function (el, de, a) {
      if (!motion() || de === a) { el.textContent = a + '%'; return; }
      var t0 = performance.now();
      (function f(t) {
        var p = Math.min(1, (t - t0) / 600);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(de + (a - de) * e) + '%';
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    };

    var pintar = function (animar) {
      var tengo = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).map(function (c) { return c.getAttribute('data-ing'); });
      $('.js-count', demo).textContent = tengo.length;
      var usarFlip = animar && motion() && typeof window.Flip !== 'undefined';
      var estado = usarFlip ? window.Flip.getState(recs.map(function (r) { return r.li; })) : null;
      var primero = {};
      if (animar && motion() && !usarFlip) recs.forEach(function (r) { if (!r.li.hidden) primero[r.k] = r.li.getBoundingClientRect().top; });

      recs.forEach(function (r) {
        var antes = r.pct;
        r.faltan = r.ings.filter(function (i) { return tengo.indexOf(i) === -1; });
        r.pct = Math.round((r.ings.length - r.faltan.length) / r.ings.length * 100);
        r.bar.style.width = r.pct + '%';
        r.bar.style.setProperty('--w', r.pct + '%');
        contar(r.pctEl, antes, r.pct);
        r.li.classList.toggle('full', r.faltan.length === 0);
        r.falta.textContent = r.faltan.length === 0 ? '¡Tienes todo! Ya puedes cocinarla.' : 'Te falta: ' + r.faltan.map(function (i) { return nombres[i].toLowerCase(); }).join(', ');
      });

      var orden = recs.slice().sort(function (a, b) { return b.pct - a.pct || a.faltan.length - b.faltan.length || a.k - b.k; });
      orden.forEach(function (r, i) { lista.appendChild(r.li); r.li.hidden = i >= VISIBLES; });
      $('.js-full', demo).textContent = recs.filter(function (r) { return r.faltan.length === 0; }).length;

      if (usarFlip) {
        // Flip: cada receta se desliza de su lugar anterior al nuevo; las que entran aparecen con un pop
        window.Flip.from(estado, {
          duration: 0.65, ease: 'power3.inOut', nested: true,
          onEnter: function (els) { return gsap.fromTo(els, { opacity: 0, scale: 0.92, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)', delay: 0.15 }); }
        });
      } else if (animar && motion() && lista.animate) {
        orden.forEach(function (r) {
          if (r.li.hidden) return;
          var ahora = r.li.getBoundingClientRect().top;
          if (primero[r.k] === undefined) {
            r.li.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
          } else if (primero[r.k] !== ahora) {
            r.li.animate([{ transform: 'translateY(' + (primero[r.k] - ahora) + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
          }
        });
      }
    };

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        pintar(true);
      });
    });
    $('.js-demo-todo', demo).addEventListener('click', function () { chips.forEach(function (c) { c.setAttribute('aria-pressed', 'true'); }); pintar(true); });
    $('.js-demo-nada', demo).addEventListener('click', function () { chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); }); pintar(true); });

    recs.forEach(function (r) {
      r.li.querySelector('.drec-add').addEventListener('click', function () {
        var nuevos = r.faltan.filter(function (i) { return carrito.indexOf(i) === -1; });
        cartBox.hidden = false;
        nuevos.forEach(function (i, n) {
          carrito.push(i);
          var li = document.createElement('li');
          li.textContent = nombres[i];
          cartItems.appendChild(li);
          if (motion() && li.animate) li.animate([{ opacity: 0, transform: 'translateY(-14px) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: n * 70, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
        });
        cartN.textContent = carrito.length;
        if (hasGsap) setTimeout(function () { window.ScrollTrigger.refresh(); }, 650);
        if (motion() && cartN.animate) cartN.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      });
    });

    pintar(false);
  }

  /* ── FAQ con apertura animada ───────────────────── */
  $$('.faq details, .dl-help').forEach(function (d) {
    var sum = d.querySelector('summary');
    var cuerpo = d.querySelector('.faq-a, ol');
    if (!sum || !cuerpo || !cuerpo.animate) return;
    sum.addEventListener('click', function (e) {
      if (!motion()) return;
      e.preventDefault();
      if (d.open) {
        var h = cuerpo.offsetHeight;
        var a = cuerpo.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
        cuerpo.style.overflow = 'hidden';
        a.onfinish = function () { d.open = false; cuerpo.style.overflow = ''; };
      } else {
        d.open = true;
        var h2 = cuerpo.offsetHeight;
        cuerpo.style.overflow = 'hidden';
        var b = cuerpo.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
        b.onfinish = function () { cuerpo.style.overflow = ''; };
      }
    });
  });

  /* ── Formulario de contacto ─────────────────────── */
  var form = $('.contact-form');
  if (form) {
    // Mismas reglas y mensajes que el servidor (src/models/mensajeModel.js)
    var problema = function (campo) {
      var v = campo.value.trim();
      var min = parseInt(campo.getAttribute('minlength'), 10) || 0;
      if (campo.name === 'nombre' && !v) return 'Escribe tu nombre.';
      if (campo.name === 'correo') {
        if (!v) return 'Escribe tu correo electrónico.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Escribe un correo válido, por ejemplo: nombre@correo.com';
      }
      if (campo.name === 'tema' && !v) return 'Elige de qué se trata tu mensaje.';
      if (campo.name === 'mensaje' && v.length < min) return 'Cuéntanos un poco más (mínimo ' + min + ' caracteres).';
      return '';
    };
    var validar = function (campo) {
      var f = campo.closest('.field');
      var msg = problema(campo);
      var ok = msg === '';
      f.classList.toggle('invalid', !ok);
      campo.setAttribute('aria-invalid', ok ? 'false' : 'true');
      var err = f.querySelector('.field-err');
      if (err) {
        if (!ok) err.textContent = msg;
        if (ok) campo.removeAttribute('aria-describedby'); else campo.setAttribute('aria-describedby', err.id);
      }
      return ok;
    };
    var campos = $$('input, select, textarea', form);
    campos.forEach(function (c) {
      c.addEventListener('blur', function () { if (c.value !== '') validar(c); });
      c.addEventListener('change', function () { if (c.tagName === 'SELECT') validar(c); });
      c.addEventListener('input', function () { if (c.closest('.field').classList.contains('invalid')) validar(c); });
    });
    // Contador de caracteres del mensaje
    var areaMensaje = $('#mensaje', form), cuenta = $('.js-cuenta', form);
    if (areaMensaje && cuenta) areaMensaje.addEventListener('input', function () { cuenta.textContent = areaMensaje.value.length; });
    form.addEventListener('submit', function (e) {
      var malos = campos.filter(function (c) { return !validar(c); });
      if (malos.length) { e.preventDefault(); malos[0].focus(); return; }
      var b = form.querySelector('button[type="submit"]');
      if (b) { b.disabled = true; b.firstChild.textContent = 'Enviando… '; }
    });
  }

  /* ── Botones magnéticos ─────────────────────────── */
  function magnetos() {
    if (!finePointer) return;
    $$('.magnet').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (!motion()) return;
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25;
        var y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1), background-color .25s, color .25s, box-shadow .3s';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 600);
      });
    });
  }
  magnetos();

  /* ── Teléfono del hero: inclinación y stickers con profundidad (quickTo: solo transformaciones) ── */
  var visual = $('.hero-visual');
  var phoneHero = $('.phone-hero');
  if (visual && phoneHero && finePointer && hasGsap) {
    var g = window.gsap;
    g.set(phoneHero, { transformPerspective: 1000 });
    var giroY = g.quickTo(phoneHero, 'rotationY', { duration: 0.6, ease: 'power3' });
    var giroX = g.quickTo(phoneHero, 'rotationX', { duration: 0.6, ease: 'power3' });
    var stickersMouse = $$('.st', visual).map(function (s) {
      return {
        d: parseFloat(s.getAttribute('data-depth')) || 1,
        x: g.quickTo(s, 'xPercent', { duration: 0.8, ease: 'power3' }),
        y: g.quickTo(s, 'yPercent', { duration: 0.8, ease: 'power3' })
      };
    });
    var cajaVisual = null;
    visual.addEventListener('pointerenter', function () { cajaVisual = visual.getBoundingClientRect(); });
    visual.addEventListener('pointermove', function (e) {
      if (!motion()) return;
      var r = cajaVisual || (cajaVisual = visual.getBoundingClientRect());
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      giroY(px * 12); giroX(-py * 10);
      stickersMouse.forEach(function (s) { s.x(px * 30 * s.d); s.y(py * 30 * s.d); });
    });
    visual.addEventListener('pointerleave', function () {
      cajaVisual = null;
      giroY(0); giroX(0);
      stickersMouse.forEach(function (s) { s.x(0); s.y(0); });
    });
    window.addEventListener('scroll', function () { cajaVisual = null; }, { passive: true });
  }

  /* ── Bandas: avanzan solas y se aceleran con el scroll ── */
  var bandas = $$('.marquee').map(function (m) {
    var tr = m.querySelector('.marquee-track');
    return { m: m, tr: tr, n: tr.children.length, dir: m.classList.contains('rev') ? 1 : -1, x: 0, hover: false };
  });
  function periodo(b) { return b.tr.children[b.n] ? b.tr.children[b.n].offsetLeft - b.tr.children[0].offsetLeft : 0; }
  function llenar() {
    bandas.forEach(function (b) {
      if (!b.tr.children[b.n]) for (var k = 0; k < b.n; k++) b.tr.appendChild(b.tr.children[k].cloneNode(true));
      var p = periodo(b), guard = 0;
      while (p > 0 && b.tr.scrollWidth < window.innerWidth + p && guard++ < 10) {
        for (var i = 0; i < b.n; i++) b.tr.appendChild(b.tr.children[i].cloneNode(true));
      }
    });
  }
  if (bandas.length) {
    bandas.forEach(function (b) {
      b.m.addEventListener('mouseenter', function () { b.hover = true; });
      b.m.addEventListener('mouseleave', function () { b.hover = false; });
    });
    llenar();
    window.addEventListener('resize', llenar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(llenar);
    var vel = 0, ultimaY = window.scrollY, antes = performance.now();
    var paso = function (ahora) {
      var dt = Math.min(ahora - antes, 50) / 1000; antes = ahora;
      var dy = window.scrollY - ultimaY; ultimaY = window.scrollY;
      var objetivo = (!motion() || dt <= 0) ? 0 : Math.max(-900, Math.min(900, dy / dt * 0.4));
      vel += (objetivo - vel) * 0.12;
      bandas.forEach(function (b) {
        var p = periodo(b);
        if (motion() && !b.hover && p > 0) {
          b.x += b.dir * (70 + Math.abs(vel)) * dt;
          b.x = ((b.x % p) - p) % p;
        }
        b.tr.style.transform = 'translate3d(' + b.x.toFixed(2) + 'px,0,0)';
      });
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  /* ── Botón para pausar animaciones ──────────────── */
  var toggle = $('.motion-toggle');
  function pintarToggle() {
    if (!toggle) return;
    var off = !motion();
    toggle.querySelector('span').textContent = off ? 'Activar animaciones' : 'Pausar animaciones';
    toggle.setAttribute('aria-pressed', off ? 'true' : 'false');
  }
  if (toggle) {
    pintarToggle();
    toggle.addEventListener('click', function () {
      var off = motion();
      try { localStorage.setItem('kukin-sin-movimiento', off ? '1' : '0'); } catch (e) {}
      // Recargamos para que todo quede en su estado final (o se monte de nuevo) sin piezas a medias
      location.reload();
    });
  }

  /* ═══════════ Cocina interactiva del recetario ═══════════ */
  function iniciarJuego(juego, platosEls) {
    var gsap = window.gsap;
    var RECETAS = [];
    try { RECETAS = JSON.parse(juego.getAttribute('data-recetas')) || []; } catch (e) { return; }
    juego.hidden = false;

    var caja = $('.juego-box', juego);
    var tapa = $('.ld-tapa', caja), cuerpo = $('.ld-cuerpo', caja);
    var vapor = $$('.ld-vapor path', caja), burbujas = $$('.ld-burbujas circle', caja);
    var gotas = $$('.olla-splash i', caja), confeti = $$('.olla-boom i', caja);
    var dentro = $('.juego-dentro', juego), estado = $('.juego-estado', juego), cartel = $('.juego-platillo', juego);
    var bCocinar = $('.js-cocinar', juego), bVaciar = $('.js-vaciar', juego);
    var tokens = $$('.ing-token', juego);
    var progreso = $('.juego-progreso'), nCocinados = $('.js-cocinados'), bReiniciar = $('.js-reiniciar');
    if (progreso) progreso.hidden = false;

    var enOlla = [], ocupado = false, tapaArriba = false, receta = null, ultimoArrastre = 0;
    var cocinados = [];
    try { cocinados = JSON.parse(localStorage.getItem('kukin-cocinados') || '[]'); } catch (e) { cocinados = []; }
    var tokenDe = function (id) { return juego.querySelector('.ing-token[data-ing="' + id + '"]'); };
    var nombreDe = function (id) { var t = tokenDe(id); return t ? t.getAttribute('data-nombre') : id; };
    var platoDe = function (nombre) { return platosEls.filter(function (p) { return p.getAttribute('data-plato') === nombre; })[0]; };

    gsap.set(tapa, { transformOrigin: '30% 100%' });
    gsap.set(cuerpo, { transformOrigin: '50% 100%' });
    gsap.set(vapor, { strokeDasharray: 60, strokeDashoffset: 60, opacity: 0 });
    gsap.set(burbujas, { opacity: 0, transformOrigin: '50% 50%' });

    // Burbujas mientras haya algo en la olla
    var burbujeo = gsap.timeline({ paused: true, repeat: -1 });
    burbujas.forEach(function (b, i) {
      burbujeo.fromTo(b, { y: 0, scale: 0.4, opacity: 0 }, { y: -46, scale: 1, opacity: 1, duration: 0.6, ease: 'power1.out' }, i * 0.35)
        .to(b, { opacity: 0, duration: 0.3 }, i * 0.35 + 0.6);
    });

    // Recetario: marca los platillos ya cocinados
    var pintarProgreso = function () {
      platosEls.forEach(function (p) { p.classList.toggle('cocinado', cocinados.indexOf(p.getAttribute('data-plato')) > -1); });
      if (nCocinados) nCocinados.textContent = cocinados.length;
      if (bReiniciar) bReiniciar.hidden = cocinados.length === 0;
    };
    pintarProgreso();

    // Qué se puede cocinar con lo que hay en la olla (misma idea que la app: porcentaje de ingredientes)
    var evaluar = function () {
      receta = null;
      bVaciar.disabled = enOlla.length === 0 || ocupado;
      if (!enOlla.length) {
        estado.innerHTML = cocinados.length >= RECETAS.length
          ? '¡Completaste el recetario! 🎉 Puedes seguir cocinando lo que quieras.'
          : 'Arrastra ingredientes a la olla o tócalos.';
        bCocinar.disabled = true;
        return;
      }
      var completas = RECETAS.filter(function (r) { return r.ings.every(function (i) { return enOlla.indexOf(i) > -1; }); })
        .sort(function (a, b) { return b.ings.length - a.ings.length; });
      if (completas.length) {
        receta = completas[0];
        estado.innerHTML = '¡Ya sale <b>' + receta.nombre + '</b> ' + receta.emoji + '! Dale a cocinar.';
      } else {
        var mejor = null, mejorPct = 0;
        RECETAS.forEach(function (r) {
          var tengo = r.ings.filter(function (i) { return enOlla.indexOf(i) > -1; }).length;
          var pct = tengo / r.ings.length;
          if (tengo > 0 && pct > mejorPct) { mejor = r; mejorPct = pct; }
        });
        if (mejor) {
          var faltan = mejor.ings.filter(function (i) { return enOlla.indexOf(i) === -1; }).map(function (i) { return nombreDe(i).toLowerCase(); });
          estado.innerHTML = 'Para <b>' + mejor.nombre + '</b> te falta: ' + faltan.join(', ') + '.';
        } else {
          estado.innerHTML = 'Con esto todavía no sale nada. Prueba con otros ingredientes.';
        }
      }
      bCocinar.disabled = !receta || ocupado;
    };

    var abrirTapa = function () {
      if (tapaArriba) return;
      tapaArriba = true;
      gsap.to(tapa, { y: -50, x: -24, rotate: -22, duration: 0.45, ease: 'back.out(1.7)', overwrite: true });
      burbujeo.play();
    };
    var cerrarTapa = function () {
      if (!tapaArriba) return;
      tapaArriba = false;
      gsap.to(tapa, { y: 0, x: 0, rotate: 0, duration: 0.45, ease: 'bounce.out', overwrite: true });
      burbujeo.pause(); gsap.to(burbujas, { opacity: 0, duration: 0.2 });
    };
    var salpicar = function () {
      gsap.fromTo(cuerpo, { scaleY: 1, scaleX: 1 }, { scaleY: 0.92, scaleX: 1.05, duration: 0.09, yoyo: true, repeat: 1 });
      gsap.fromTo(gotas, { x: 0, y: 0, scale: 1, opacity: 1 }, {
        x: function (k) { return (k - 2.5) * 22; }, y: function (k) { return -36 - (k % 3) * 14; },
        scale: 0.3, opacity: 0, duration: 0.4, ease: 'power2.out'
      });
    };
    var bocaEnPantalla = function () {
      var r = caja.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.42 };
    };

    // Un ingrediente vuela de donde está hasta la olla
    var meter = function (token) {
      if (ocupado || token.classList.contains('en-olla')) return;
      var id = token.getAttribute('data-ing');
      var r0 = token.getBoundingClientRect(), boca = bocaEnPantalla();
      var vuela = document.createElement('span');
      vuela.className = 'ing-vuela';
      vuela.setAttribute('aria-hidden', 'true');
      vuela.textContent = token.getAttribute('data-emoji');
      document.body.appendChild(vuela);
      token.classList.add('en-olla');
      gsap.set(token, { x: 0, y: 0 });
      enOlla.push(id);
      abrirTapa();
      gsap.set(vuela, { x: r0.left + 20, y: r0.top + r0.height / 2 });
      var tl = gsap.timeline({ onComplete: function () {
        vuela.remove();
        salpicar();
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'dentro-chip';
        chip.setAttribute('data-ing', id);
        chip.setAttribute('aria-label', 'Sacar ' + nombreDe(id) + ' de la olla');
        chip.textContent = token.getAttribute('data-emoji');
        chip.addEventListener('click', function () { sacar(id); });
        dentro.appendChild(chip);
        gsap.from(chip, { scale: 0, duration: 0.4, ease: 'back.out(2.5)' });
        evaluar();
      } });
      tl.to(vuela, { x: boca.x, duration: 0.55, ease: 'power1.inOut' }, 0)
        .to(vuela, { y: boca.y - 90, duration: 0.3, ease: 'power2.out' }, 0)
        .to(vuela, { y: boca.y, duration: 0.25, ease: 'power2.in' }, 0.3)
        .to(vuela, { rotate: gsap.utils.random(-200, 200), duration: 0.55 }, 0)
        .to(vuela, { scale: 0.3, opacity: 0, duration: 0.12 }, 0.47);
    };

    var sacar = function (id) {
      if (ocupado) return;
      enOlla = enOlla.filter(function (i) { return i !== id; });
      var chip = dentro.querySelector('.dentro-chip[data-ing="' + id + '"]');
      if (chip) gsap.to(chip, { scale: 0, duration: 0.2, onComplete: function () { chip.remove(); } });
      var t = tokenDe(id);
      if (t) { t.classList.remove('en-olla'); gsap.from(t, { scale: 0.4, duration: 0.45, ease: 'back.out(2.4)' }); }
      if (!enOlla.length) cerrarTapa();
      evaluar();
    };

    var vaciar = function () {
      enOlla.slice().forEach(sacar);
    };

    // Rellena la charola con todos los ingredientes
    var recargar = function () {
      enOlla = [];
      $$('.dentro-chip', dentro).forEach(function (c) { c.remove(); });
      var vuelven = tokens.filter(function (t) { return t.classList.contains('en-olla'); });
      vuelven.forEach(function (t) { t.classList.remove('en-olla'); gsap.set(t, { x: 0, y: 0 }); });
      gsap.from(vuelven, { scale: 0, rotate: -30, duration: 0.5, ease: 'back.out(2.2)', stagger: 0.05 });
    };

    // ¡A cocinar! Se tapa, tiembla, explota y el platillo vuela al recetario
    var cocinar = function () {
      if (!receta || ocupado) return;
      ocupado = true;
      var hecho = receta;
      bCocinar.disabled = true; bVaciar.disabled = true;
      estado.innerHTML = 'Cocinando <b>' + hecho.nombre + '</b>…';
      tapaArriba = true; cerrarTapa();

      var grande = document.createElement('span');
      grande.className = 'juego-plato-grande';
      grande.setAttribute('aria-hidden', 'true');
      grande.textContent = hecho.emoji;
      caja.parentNode.appendChild(grande);
      gsap.set(grande, { opacity: 0, scale: 0.3, y: 40 });
      cartel.textContent = '¡' + hecho.nombre + '!';

      var tl = gsap.timeline({ onComplete: terminar });
      tl.to(caja, { rotate: 3, duration: 0.06, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0.4)
        .to(tapa, { y: -6, duration: 0.06, yoyo: true, repeat: 9 }, 0.4)
        .fromTo(vapor, { strokeDashoffset: 60, opacity: 0 }, { strokeDashoffset: 0, opacity: 0.9, duration: 0.6, stagger: 0.1 }, 0.5)
        // explosión
        .to(caja, { scale: 1.15, duration: 0.12, ease: 'power2.out' }, 1.15)
        .to(tapa, { y: -260, x: 50, rotate: 240, opacity: 0, duration: 0.8, ease: 'power2.out' }, 1.2)
        .to(vapor, { opacity: 0, duration: 0.3 }, 1.2)
        .fromTo(confeti, { x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }, {
          x: function (k) { return Math.cos(k / confeti.length * Math.PI * 2) * gsap.utils.random(120, 220); },
          y: function (k) { return Math.sin(k / confeti.length * Math.PI * 2) * gsap.utils.random(90, 170) - 40; },
          rotate: function () { return gsap.utils.random(-360, 360); }, opacity: 0, scale: 0.4, duration: 1.1, ease: 'expo.out'
        }, 1.2)
        .to(caja, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .4)' }, 1.27)
        .to(grande, { opacity: 1, scale: 1.15, y: window.innerWidth < 921 ? -30 : -90, duration: 0.6, ease: 'back.out(2)' }, 1.25)
        .fromTo(cartel, { opacity: 0, scale: 0.4, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.4)' }, 1.35)
        .add(function () { recargar(); }, 1.6)
        // la tapa regresa desde arriba
        .fromTo(tapa, { y: -120, x: 0, rotate: 0, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'bounce.out', immediateRender: false }, 2.2);

      // el platillo vuela hasta su lugar en el recetario
      var destino = platoDe(hecho.nombre);
      tl.add(function () {
        if (!destino) return;
        var a = grande.getBoundingClientRect(), b = destino.getBoundingClientRect();
        gsap.to(grande, {
          x: '+=' + ((b.left + 34) - (a.left + a.width / 2)), y: '+=' + ((b.top + b.height / 2) - (a.top + a.height / 2)),
          scale: 0.35, duration: 0.85, ease: 'power2.inOut',
          onComplete: function () {
            grande.remove();
            if (cocinados.indexOf(hecho.nombre) === -1) cocinados.push(hecho.nombre);
            try { localStorage.setItem('kukin-cocinados', JSON.stringify(cocinados)); } catch (e) {}
            pintarProgreso();
            gsap.fromTo(destino, { scale: 1.18 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .45)' });
          }
        });
      }, 2.1)
        .to(cartel, { opacity: 0, y: -20, duration: 0.4 }, 2.7)
        .to({}, { duration: 0.4 }, 2.9);

      function terminar() {
        if (grande.parentNode) grande.remove();
        gsap.set(vapor, { strokeDashoffset: 60, opacity: 0 });
        ocupado = false;
        evaluar();
        if (cocinados.length >= RECETAS.length) estado.innerHTML = '¡Completaste el recetario! 🎉 Puedes seguir cocinando lo que quieras.';
        else estado.innerHTML = '¡Listo, <b>' + hecho.nombre + '</b>! Ya está en tu recetario. ¿Qué cocinamos ahora?';
      }
    };

    // Eventos: tocar un ingrediente, arrastrarlo, tocar la olla, botones
    tokens.forEach(function (t) {
      t.addEventListener('click', function () { if (Date.now() - ultimoArrastre < 350) return; meter(t); });
    });
    // Arrastrar solo con mouse; en pantallas táctiles se toca (así la charola se puede deslizar)
    if (finePointer && typeof window.Draggable !== 'undefined') {
      window.Draggable.create(tokens, {
        type: 'x,y', dragClickables: true, minimumMovement: 6, zIndexBoost: true,
        onPress: function () { if (ocupado) this.endDrag(); },
        onDrag: function () { caja.classList.toggle('recibe', this.hitTest(caja, '20%')); },
        onDragEnd: function () {
          ultimoArrastre = Date.now();
          var cae = this.hitTest(caja, '20%');
          caja.classList.remove('recibe');
          if (cae && !ocupado) meter(this.target);
          else gsap.to(this.target, { x: 0, y: 0, duration: 0.5, ease: 'back.out(1.6)' });
        }
      });
    }
    caja.addEventListener('click', cocinar);
    caja.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cocinar(); } });
    bCocinar.addEventListener('click', cocinar);
    bVaciar.addEventListener('click', vaciar);
    if (bReiniciar) bReiniciar.addEventListener('click', function () {
      cocinados = [];
      try { localStorage.removeItem('kukin-cocinados'); } catch (e) {}
      pintarProgreso(); evaluar();
    });
    evaluar();
  }

  /* ═══════════ GSAP: secuencia inicial, textos y scroll ═══════════ */
  function conGsap() {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    var hasSplit = typeof window.SplitText !== 'undefined';
    if (hasSplit) gsap.registerPlugin(window.SplitText);

    // Scroll suave
    if (typeof window.Lenis !== 'undefined') {
      lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -90 } });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { if (lenis) lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    var EXPO = 'expo.out';

    var introDelay = 0;
    // Mientras la pantalla de carga está arriba, las entradas esperan y arrancan al salir
    var cargando = root.classList.contains('cargando') && !!$('.loader');
    var alSalir = [];
    var arrancar = function (anim) { if (cargando) { anim.pause(); alSalir.push(anim); } return anim; };
    if (cargando && lenis) lenis.stop();

    // Títulos grandes: letras que suben al cargar
    $$('.split-chars').forEach(function (el, k) {
      if (!hasSplit) return;
      window.SplitText.create(el, {
        type: 'words,chars', mask: 'words', wordsClass: 'split-mask', autoSplit: true,
        onSplit: function (self) {
          gsap.set(el, { visibility: 'visible' });
          return arrancar(gsap.from(self.chars, { yPercent: 115, rotate: 6, duration: 1.15, ease: EXPO, stagger: 0.022, delay: introDelay + 0.15 + k * 0.12 }));
        }
      });
    });

    // Títulos de sección: líneas que suben al entrar
    $$('.split').forEach(function (el) {
      if (!hasSplit) return;
      window.SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-mask', autoSplit: true,
        onSplit: function (self) {
          gsap.set(el, { visibility: 'visible' });
          return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: EXPO, stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        }
      });
    });

    // Secuencia del hero
    var hero = $('.hero');
    if (hero) {
      var tl = arrancar(gsap.timeline({ defaults: { ease: EXPO }, delay: introDelay }));
      gsap.set(['.hero-phone-wrap', '.hero .st', '.hero-sub', '.hero .lead', '.hero .cta-group', '.hero-note'], { visibility: 'visible' });
      tl.from('.hero-blob', { scale: 0.6, opacity: 0, duration: 1.6 }, 0)
        .from('.hero-phone-wrap', { yPercent: 40, rotate: 8, opacity: 0, duration: 1.5 }, 0.2)
        .from('.hero-sub', { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1 }, 0.55)
        .from('.hero .lead', { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1 }, 0.65)
        .from('.hero .cta-group .btn', { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.75)
        .from('.hero-note', { opacity: 0, duration: 0.8 }, 0.95)
        .from('.hero .st', { scale: 0, rotate: -40, duration: 1.1, ease: 'back.out(2.2)', stagger: 0.07 }, 0.7)
        .from('.fc-noti', { x: -40, opacity: 0, scale: 0.9, duration: 1 }, 1.15)
        .from('.fc-wa', { x: 40, opacity: 0, scale: 0.9, duration: 1 }, 1.3);

      // Al bajar, el teléfono se aleja y los stickers flotan a distintas velocidades
      // Usa "y" en píxeles (no yPercent) para no chocar con la entrada, que anima yPercent y rotate
      gsap.fromTo('.hero-phone-wrap', { y: 0, scale: 1 }, { y: 90, scale: 0.94, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      $$('.hero .st').forEach(function (s) {
        var d = parseFloat(s.getAttribute('data-depth')) || 1;
        gsap.to(s, { y: -140 * d, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      });
      gsap.to('.hero-copy', { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'center top', end: 'bottom top', scrub: true } });
    }

    // ── Scroll con ScrollTrigger (en orden de arriba hacia abajo de la página) ──
    // Barra de progreso y sombra del menú: un solo trigger para toda la página
    ST.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        root.style.setProperty('--p', self.progress.toFixed(4));
        if (navbar) navbar.classList.toggle('scrolled', self.scroll() > 10);
      }
    });

    // Frases del problema: las palabras se encienden con el scroll
    frases.forEach(function (f) {
      var ultimo = -1;
      ST.create({
        trigger: f.el, start: 'top 82%', end: 'bottom 52%',
        onUpdate: function (self) {
          var n = Math.round(self.progress * f.ws.length);
          if (n === ultimo) return;
          ultimo = n;
          f.ws.forEach(function (w, k) { w.classList.toggle('on', k < n); });
        }
      });
    });

    // Celular de la historia: el paso activo sale del progreso del scroll
    if (story && story.steps.length) {
      var escena = track.querySelector('.story-stage');
      ST.create({
        trigger: track, start: 'top top',
        end: function () { return '+=' + Math.max(1, track.offsetHeight - escena.offsetHeight); },
        onUpdate: function (self) {
          activarPaso(Math.max(0, Math.min(story.steps.length - 1, Math.floor(self.progress * story.steps.length))));
        }
      });
      activarPaso(0);
    }

    // Respuestas de los dolores: aparecen con rebote
    $$('[data-pop]').forEach(function (el) {
      gsap.from(el, { scale: 0.6, opacity: 0, rotate: -6, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
    });
    var fin = $('.dolores-fin');
    if (fin) gsap.from(fin, { scale: 0.85, ease: 'none', scrollTrigger: { trigger: fin, start: 'top bottom', end: 'center center', scrub: true } });

    // Teléfono de la historia: sube y se endereza al llegar
    var ph = $('.story-phone');
    if (ph) gsap.from(ph, { y: 120, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'top 20%', scrub: true } });

    // Funciones: pista horizontal fija en escritorio
    var mm = gsap.matchMedia();
    var hfeat = $('.hfeat');
    if (hfeat) {
      mm.add('(min-width: 921px)', function () {
        var trk = $('.hfeat-track', hfeat);
        hfeat.classList.add('is-pinned');
        var dist = function () { return Math.max(0, trk.scrollWidth - window.innerWidth); };
        // Las tarjetas se inclinan según la velocidad del scroll y regresan solas al frenar
        var cartas = $$('.hcard', trk);
        var inclinar = gsap.quickSetter(cartas, 'skewX', 'deg');
        var limite = gsap.utils.clamp(-9, 9);
        var proxy = { skew: 0 };
        var tw = gsap.to(trk, {
          x: function () { return -dist(); }, ease: 'none',
          scrollTrigger: {
            trigger: hfeat.querySelector('.hfeat-pin'), start: 'top top', end: function () { return '+=' + dist(); },
            pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: function (self) {
              var skew = limite(self.getVelocity() / -260);
              if (Math.abs(skew) > Math.abs(proxy.skew)) {
                proxy.skew = skew;
                gsap.to(proxy, { skew: 0, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: function () { inclinar(proxy.skew); } });
              }
            }
          }
        });
        $$('.hcard', trk).forEach(function (c) {
          gsap.from(c.querySelector('.hcard-em'), { rotate: -30, scale: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left 95%', end: 'left 60%', scrub: true } });
        });
        return function () { hfeat.classList.remove('is-pinned'); };
      });
      mm.add('(max-width: 920px)', function () {
        $$('.hcard', hfeat).forEach(function (c) {
          gsap.from(c, { y: 50, opacity: 0, duration: 1, ease: EXPO, scrollTrigger: { trigger: hfeat, start: 'top 75%', once: true } });
        });
      });
    }

    // Campos de color que se expanden al entrar (recetario y cierre)
    $$('.recetario-field, .cierre-field').forEach(function (f) {
      gsap.fromTo(f, { clipPath: 'inset(6% 5% 6% 5% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'top 35%', scrub: true } });
    });

    // Platillos que caen como stickers
    var platos = $$('.plato');
    if (platos.length) {
      gsap.from(platos, { y: -70, rotate: function () { return gsap.utils.random(-12, 12); }, opacity: 0, duration: 0.9, ease: 'back.out(1.8)', stagger: { each: 0.04, from: 'random' }, scrollTrigger: { trigger: '.platos', start: 'top 85%', once: true } });
    }

    // ── Cocina interactiva: meter ingredientes a la olla y cocinar platillos del recetario ──
    var juego = $('.juego');
    if (juego) iniciarJuego(juego, platos);

    // Visuales de funciones: parallax suave dentro del recuadro
    $$('.feat-visual').forEach(function (v) {
      var a = v.querySelector('.mini-tilt, .noti');
      var b = v.querySelector('.mini-pop, .noti-2');
      if (a) gsap.fromTo(a, { y: 60 }, { y: -30, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (b) gsap.fromTo(b, { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Teléfono de descarga
    if ($('.phone-dl')) gsap.from('.phone-dl', { yPercent: 30, rotate: -8, opacity: 0, duration: 1.5, ease: EXPO, delay: 0.3 });

    // Palabra gigante del pie
    var fw = $('.footer-word');
    if (fw && hasSplit) {
      window.SplitText.create(fw, {
        type: 'chars', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.chars, { yPercent: 45, rotate: function (i) { return (i % 2 ? 1 : -1) * 6; }, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: fw, start: 'top bottom', end: 'bottom 85%', scrub: true } });
        }
      });
    }

    // Cursor seguidor (solo mouse)
    if (finePointer) {
      var cur = document.createElement('div');
      cur.className = 'cursor';
      cur.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cur);
      var cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' });
      var cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
      window.addEventListener('pointermove', function (e) { cur.classList.add('on'); cx(e.clientX); cy(e.clientY); }, { passive: true });
      document.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
      document.addEventListener('pointerover', function (e) {
        var t = e.target;
        cur.classList.toggle('ver', !!t.closest('.hcard'));
        cur.classList.toggle('big', !t.closest('.hcard') && !!t.closest('a, button, summary, [role="tab"], label, input, textarea'));
      });
    }

    // Demo: entra con las tarjetas escalonadas
    if ($('.demo')) {
      gsap.from('.demo-card', { y: 60, opacity: 0, duration: 1.1, ease: EXPO, stagger: 0.12, scrollTrigger: { trigger: '.demo-grid', start: 'top 82%', once: true } });
      gsap.from('.dchip', { scale: 0.6, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: { each: 0.025, from: 'random' }, scrollTrigger: { trigger: '.demo-chips', start: 'top 85%', once: true } });
    }

    // Pantalla de carga: progreso real y, al terminar, el visitante cocina (scroll, toque o teclado)
    if (cargando) {
      root.classList.add('carga-js');
      var ld = $('.loader'), ldPct = $('.js-ld-pct'), ldBar = $('.ld-bar i'), ldMsg = $('.ld-msg');
      var ldCarga = $('.ld-carga', ld), ldCocina = $('.ld-cocina', ld), ldN = $('.js-ld-n', ld);
      var box = $('.ld-box', ld), tapa = $('.ld-tapa', ld), cuerpo = $('.ld-cuerpo', ld);
      var vapor = $$('.ld-vapor path', ld), burbujas = $$('.ld-burbujas circle', ld);
      var gotas = $$('.olla-splash i', ld), confeti = $$('.olla-boom i', ld);
      var sts = $$('.ld-st', ld), listoEl = $('.olla-listo', ld), skip = $('.ld-skip', ld);
      var prog = { v: 0 }, salio = false, cocinando = false, explotando = false;
      var pintarProg = function () {
        ldPct.textContent = Math.round(prog.v * 100) + '%';
        ldBar.style.transform = 'scaleX(' + prog.v.toFixed(3) + ')';
      };
      var avanzar = function (a, dur, fin) { gsap.to(prog, { v: a, duration: dur || 0.7, ease: 'power2.out', overwrite: true, onUpdate: pintarProg, onComplete: fin }); };

      // Salida: el telón sube y arranca la página
      var salir = function () {
        if (salio) return;
        salio = true;
        quitarEntradas();
        var out = gsap.timeline({ onComplete: function () {
          root.classList.remove('cargando', 'carga-js');
          ld.remove();
          if (lenis) lenis.start();
          ST.refresh();
        } });
        out.to([ld.querySelector('.ld-in'), skip], { y: -50, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0)
          .to(ld, { clipPath: 'inset(0 0 100% 0)', duration: 0.95, ease: 'expo.inOut' }, 0.1)
          .call(function () { alSalir.forEach(function (a) { a.play(); }); }, null, 0.4);
      };
      skip.addEventListener('click', salir);

      // La cocina (se controla con el avance del visitante)
      var boca = function () { return { x: box.offsetLeft + box.offsetWidth / 2, y: box.offsetTop + box.offsetHeight * 0.44 }; };
      var centro = function (s) { return { x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight / 2 }; };
      var PASO = 0.8, INICIO = 0.5;
      var cocina = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      cocina.to(tapa, { y: -58, x: -26, rotate: -24, duration: 0.5, ease: 'back.out(1.6)' }, 0);
      sts.forEach(function (s, i) {
        var t = INICIO + i * PASO;
        cocina.to(s, {
          x: function () { return boca().x - centro(s).x; },
          y: function () { return boca().y - centro(s).y; },
          scale: 0.4, rotate: (i % 2 ? 1 : -1) * 160, duration: 0.6, ease: 'power2.in'
        }, t)
          .to(s, { opacity: 0, duration: 0.08 }, t + 0.56)
          .to(cuerpo, { scaleY: 0.92, scaleX: 1.05, duration: 0.08, yoyo: true, repeat: 1 }, t + 0.58)
          .fromTo(gotas, { x: 0, y: 0, scale: 1, opacity: 1 }, {
            x: function (k) { return (k - 2.5) * 24; }, y: function (k) { return -40 - (k % 3) * 14; },
            scale: 0.3, opacity: 0, duration: 0.35, immediateRender: false
          }, t + 0.58);
      });
      var finIngr = INICIO + (sts.length - 1) * PASO + 0.7;
      cocina.to(tapa, { y: 0, x: 0, rotate: 0, duration: 0.5, ease: 'bounce.out' }, finIngr)
        .to(box, { rotate: 3, duration: 0.06, yoyo: true, repeat: 7 }, finIngr + 0.5)
        .to(tapa, { y: -6, duration: 0.06, yoyo: true, repeat: 7 }, finIngr + 0.5)
        .to(vapor, { strokeDashoffset: 0, opacity: 0.9, duration: 0.6, stagger: 0.1 }, finIngr + 0.6);
      cocina.eventCallback('onUpdate', function () {
        var n = Math.max(0, Math.min(sts.length, Math.floor((cocina.time() - INICIO - 0.56) / PASO) + 1));
        if (ldN.textContent !== String(n)) {
          ldN.textContent = n;
          if (ldN.animate) ldN.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        }
      });

      // ¡Explota! Los ingredientes salen disparados y sube el telón
      var explotar = function () {
        if (explotando) return;
        explotando = true;
        var boom = gsap.timeline({ onComplete: salir });
        boom.to(ldCocina, { opacity: 0, y: 10, duration: 0.25 }, 0)
          .to(box, { scale: 1.18, duration: 0.14, ease: 'power2.out' }, 0)
          .to(tapa, { y: -360, x: 70, rotate: 280, opacity: 0, duration: 1, ease: 'power2.out' }, 0.1)
          .fromTo(confeti, { x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }, {
            x: function (k) { return Math.cos(k / confeti.length * Math.PI * 2) * gsap.utils.random(170, 300); },
            y: function (k) { return Math.sin(k / confeti.length * Math.PI * 2) * gsap.utils.random(130, 240) - 50; },
            rotate: function () { return gsap.utils.random(-360, 360); },
            opacity: 0, scale: 0.4, duration: 1.2, ease: 'expo.out', immediateRender: false
          }, 0.12)
          .to(box, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .4)' }, 0.16)
          .set(sts, { x: function (k, s) { return boca().x - centro(s).x; }, y: function (k, s) { return boca().y - centro(s).y; }, opacity: 1, scale: 0.5 }, 0.12)
          .to(sts, {
            x: function (k) { return Math.cos((k / sts.length) * Math.PI * 2 - Math.PI / 2) * gsap.utils.random(420, 620); },
            y: function (k) { return Math.sin((k / sts.length) * Math.PI * 2 - Math.PI / 2) * gsap.utils.random(320, 460); },
            scale: 1.3, rotate: function () { return gsap.utils.random(-540, 540); }, duration: 1.1, ease: 'power3.out', stagger: 0.03
          }, 0.14)
          .fromTo(listoEl, { opacity: 0, scale: 0.4, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(2.4)' }, 0.25)
          .to({}, { duration: 0.35 });
      };

      // Entradas: rueda del mouse, dedo, teclado o toque en la olla
      var objetivo = 0, terminando = false;
      // Momento en que cae el sexto ingrediente: desde ahí la olla se tapa y explota sola
      var umbralUltimo = (INICIO + (sts.length - 1) * PASO + 0.6) / cocina.duration();
      var empujar = function (d) {
        if (!cocinando || explotando || salio || terminando) return;
        objetivo = Math.max(0, Math.min(1, objetivo + d));
        if (objetivo >= umbralUltimo) {
          terminando = true;
          var tl1 = gsap.timeline({ onComplete: explotar });
          tl1.to(cocina, { progress: umbralUltimo, duration: 0.4, ease: 'power2.out', overwrite: true })
            .to(cocina, { progress: 1, duration: (1 - umbralUltimo) * cocina.duration(), ease: 'none' });
          return;
        }
        gsap.to(cocina, { progress: objetivo, duration: 0.55, ease: 'power2.out', overwrite: true });
      };
      var unPaso = PASO / cocina.duration();
      var onWheel = function (e) { e.preventDefault(); empujar(e.deltaY / 1100); };
      var touchY = null;
      var onTouchStart = function (e) { touchY = e.touches[0].clientY; };
      var onTouchMove = function (e) { if (touchY === null) return; e.preventDefault(); var y = e.touches[0].clientY; empujar((touchY - y) / 520); touchY = y; };
      var onKey = function (e) {
        var enBoton = e.target && e.target.closest && e.target.closest('button, a');
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || ((e.key === ' ' || e.key === 'Enter') && !enBoton)) { e.preventDefault(); empujar(unPaso); }
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); empujar(-unPaso); }
        else if (e.key === 'Escape') salir();
      };
      var onTap = function () { empujar(unPaso); };
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('keydown', onKey);
      box.addEventListener('click', onTap);
      function quitarEntradas() {
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('keydown', onKey);
        box.removeEventListener('click', onTap);
      }

      // Cuando termina de cargar: se cambia la barra por la invitación a cocinar
      var aCocinar = function () {
        if (cocinando || salio) return;
        cocinando = true;
        gsap.set(tapa, { animation: 'none', transformOrigin: '30% 100%' });
        gsap.set(vapor, { animation: 'none', strokeDasharray: 60, strokeDashoffset: 60, opacity: 0 });
        gsap.set(burbujas, { animation: 'none', opacity: 0 });
        gsap.set(cuerpo, { transformOrigin: '50% 100%' });
        ldMsg.textContent = '¡Ya está caliente!';
        gsap.timeline()
          .to(ldCarga, { opacity: 0, y: -10, duration: 0.3, delay: 0.35 })
          .call(function () { ldCarga.hidden = true; ldCocina.hidden = false; })
          .fromTo(ldCocina, { opacity: 0, y: 14, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' });
      };

      var minimo = new Promise(function (r) { setTimeout(r, 1700); });
      var cargaPagina = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { window.addEventListener('load', r, { once: true }); });
      var fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      avanzar(0.55, 0.9);
      fuentes.then(function () { if (!cocinando) avanzar(0.8, 0.8); });
      Promise.all([minimo, cargaPagina, fuentes]).then(function () { avanzar(1, 0.5, aCocinar); });
      setTimeout(function () { avanzar(1, 0.3, aCocinar); }, 6000);
    }

    // ── Cómo funciona: camino curvo que se dibuja con el scroll y un chile que lo recorre ──
    if (timeline) {
      var pasosTl = $$('li', timeline);
      pasosTl.forEach(function (li) {
        ST.create({ trigger: li, start: 'top 60%', onEnter: function () { li.classList.add('lit'); }, onLeaveBack: function () { li.classList.remove('lit'); } });
      });
      if (typeof window.DrawSVGPlugin !== 'undefined' && typeof window.MotionPathPlugin !== 'undefined') {
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'camino');
        svg.setAttribute('aria-hidden', 'true');
        var base = document.createElementNS(NS, 'path'); base.setAttribute('class', 'camino-base');
        var trazo = document.createElementNS(NS, 'path'); trazo.setAttribute('class', 'camino-trazo');
        svg.appendChild(base); svg.appendChild(trazo);
        var viajero = document.createElement('span');
        viajero.className = 'camino-chile'; viajero.setAttribute('aria-hidden', 'true'); viajero.textContent = '🌶️';
        timeline.prepend(svg); timeline.appendChild(viajero);
        timeline.classList.add('con-camino');

        // Curva en "S" que pasa por el centro de cada bolita de paso
        var trazarCamino = function () {
          var dot = timeline.querySelector('.tl-dot');
          var cx = dot.offsetLeft + dot.offsetWidth / 2;
          var amp = window.innerWidth < 600 ? 16 : 34;
          var puntos = pasosTl.map(function (li) { var d = li.querySelector('.tl-dot'); return li.offsetTop + d.offsetTop + d.offsetHeight / 2; });
          var dd = 'M' + cx + ' ' + puntos[0];
          for (var k = 1; k < puntos.length; k++) {
            var y0 = puntos[k - 1], y1 = puntos[k], dy = y1 - y0, lado = k % 2 ? 1 : -1;
            dd += ' C' + (cx + amp * lado) + ' ' + (y0 + dy * 0.35) + ' ' + (cx - amp * lado) + ' ' + (y0 + dy * 0.65) + ' ' + cx + ' ' + y1;
          }
          svg.setAttribute('width', timeline.offsetWidth);
          svg.setAttribute('height', timeline.offsetHeight);
          base.setAttribute('d', dd); trazo.setAttribute('d', dd);
        };
        trazarCamino();
        ST.addEventListener('refreshInit', trazarCamino);

        var recorrido = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: timeline, start: 'top 60%', end: 'bottom 60%', scrub: 0.8, invalidateOnRefresh: true }
        });
        recorrido.fromTo(trazo, { drawSVG: '0%' }, { drawSVG: '100%' }, 0)
          .to(viajero, { motionPath: { path: trazo, align: trazo, alignOrigin: [0.5, 0.5], autoRotate: false }, rotate: 360 * 2 }, 0);
      }
    }

    // Apariciones al hacer scroll: un batch de ScrollTrigger en lugar de medir en cada scroll
    ST.batch('[data-reveal]', {
      start: 'top 92%', once: true,
      onEnter: function (els) { els.forEach(function (el) { el.classList.add('in'); }); }
    });

    // Recalcular cuando cargan fuentes
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }

  try {
    if (hasGsap && motion()) conGsap();
    else root.classList.remove('cargando');
  } catch (err) {
    root.classList.remove('cargando');
    if (window.console) console.warn('Animaciones desactivadas:', err);
  }
  listo();
  onScroll();
})();
