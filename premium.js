/* =====================================================================
   PREMIUM-LAAG — Nederlandse Isolatiegroep
   Plakkende menubalk, voortgangsbalk, 3D-hero met wisselende foto's,
   tellers, interactief 3D-huis, kantelende kaarten en bewegende foto's.
   Geen cookies, geen tracking, geen externe scripts.
   Wordt vóór beweging.js uitgevoerd (beide met defer).
   ===================================================================== */
(function(){
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('p-js');

  function mq(q){ return !!(window.matchMedia && window.matchMedia(q).matches); }
  var RUSTIG = mq('(prefers-reduced-motion: reduce)');
  var MUIS = mq('(hover: hover) and (pointer: fine)');
  var IO = 'IntersectionObserver' in window;
  function $$(s, c){ return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function vh(){ return window.innerHeight || root.clientHeight || 800; }
  function onderVouw(el){ return el.getBoundingClientRect().top > vh() * 0.9; }
  function esc(t){ return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* Eén scroll-lus voor alles wat met scrollen meebeweegt */
  var taken = [], gepland = false;
  function plan(){
    if (gepland) return;
    gepland = true;
    requestAnimationFrame(function(){ gepland = false; for (var i = 0; i < taken.length; i++) taken[i](); });
  }
  window.addEventListener('scroll', plan, {passive: true});
  window.addEventListener('resize', plan);

  /* ---------- 1. Voortgangsbalk bovenin ---------- */
  var balk = doc.createElement('div');
  balk.className = 'p-voortgang'; balk.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(balk);
  taken.push(function(){
    var max = root.scrollHeight - vh();
    var p = max > 0 ? Math.min(1, Math.max(0, (window.scrollY || window.pageYOffset) / max)) : 0;
    balk.style.setProperty('--p', p.toFixed(4));
  });

  /* ---------- 2. Plakkende menubalk (computer) en plakkende kop (mobiel) ---------- */
  var nav = doc.querySelector('.desk-nav');
  var groep = nav && nav.querySelector('.wrap > div');
  if (groep) {
    var mini = doc.createElement('a');
    mini.href = 'index.html'; mini.className = 'p-minilogo'; mini.tabIndex = -1; mini.setAttribute('aria-hidden', 'true');
    mini.innerHTML = '<svg width="36" height="32" viewBox="0 0 72 64" fill="none"><g stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path d="M6 32 L36 7 L66 32" stroke="#0F2A44"/><path d="M15 44 L36 26.5 L57 44" stroke="#1A73B8"/><path d="M24 56 L36 46 L48 56" stroke="#8CC8F2"/></g></svg>';
    groep.insertBefore(mini, groep.firstChild);
  }
  var hb = doc.getElementById('hamburger');
  var kop = hb && hb.parentNode && hb.parentNode.parentNode;
  if (kop && kop !== doc.body && kop.tagName === 'DIV') kop.classList.add('p-kopmobiel');
  taken.push(function(){
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-vast', y > 10 && nav.getBoundingClientRect().top <= 0.5);
    if (kop) kop.classList.toggle('is-vast', y > 10);
  });

  /* ---------- 3. Paginakop en aanvraagblok: 3D-raster op de achtergrond ---------- */
  $$('.pkop, #aanvraag').forEach(function(k){
    var g = doc.createElement('span');
    g.className = 'p-grid3d'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i>';
    k.insertBefore(g, k.firstChild);
  });

  /* ---------- 4. Koppen die woord voor woord omhoog komen ---------- */
  var kopIO = (!RUSTIG && IO) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('p-in'); kopIO.unobserve(e.target); } });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.2}) : null;
  if (kopIO) $$('.sectietitel, .p-huis-kop h2').forEach(function(h){
    if (h.children.length || !onderVouw(h)) return;
    var tekst = h.textContent.replace(/\s+/g, ' ').trim();
    h.setAttribute('aria-label', tekst);
    h.innerHTML = tekst.split(' ').map(function(w, i){
      return '<span class="p-w" aria-hidden="true"><span style="transition-delay:' + Math.min(i * 60, 600) + 'ms">' + esc(w) + '</span></span>';
    }).join(' ');
    h.classList.add('p-split');
    kopIO.observe(h);
  });

  /* ---------- 5. Bewegende foto's: onthullen, parallax en langzaam zoomen ---------- */
  var fotoIO = (!RUSTIG && IO) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('p-in'); fotoIO.unobserve(e.target); } });
  }, {rootMargin: '0px 0px -10% 0px', threshold: 0.12}) : null;
  var fotos = [];
  $$('img.foto, img[data-p-foto]').forEach(function(img){
    if (img.closest('.p-foto')) return;
    var w = doc.createElement('div');
    w.className = 'p-foto';
    w.style.cssText = img.style.cssText;
    w.style.borderRadius = ''; w.style.objectFit = ''; w.style.objectPosition = '';
    if (img.style.objectPosition) img.style.cssText = 'object-position:' + img.style.objectPosition; else img.removeAttribute('style');
    img.classList.remove('foto'); img.removeAttribute('data-p-foto');
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    fotos.push({w: w, img: img});
    if (fotoIO && onderVouw(w)) { w.classList.add('p-wacht'); fotoIO.observe(w); }
  });
  var banden = $$('.p-band').map(function(b){ return {w: b, img: b.querySelector('.p-band-foto')}; }).filter(function(b){ return b.img; });
  if (!RUSTIG && (fotos.length || banden.length)) taken.push(function(){
    var h = vh();
    function zet(o, k){
      var r = o.w.getBoundingClientRect();
      if (r.bottom < -50 || r.top > h + 50) return;
      var p = (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2);   // -1 (boven) tot 1 (onder)
      o.img.style.setProperty('--py', (-p * k * r.height).toFixed(1) + 'px');
    }
    fotos.forEach(function(o){ zet(o, 0.04); });
    banden.forEach(function(o){ zet(o, 0.09); });
  });

  /* ---------- 6. Kaarten kantelen in 3D onder de muis ---------- */
  if (MUIS && !RUSTIG) $$('.dienstkaart, .stapkaart, .artikel, .p-card').forEach(function(k){
    var r = null;
    k.classList.add('p-tilt');
    k.addEventListener('pointerenter', function(){ r = k.getBoundingClientRect(); k.classList.add('is-hover'); });
    k.addEventListener('pointermove', function(e){
      if (!r) r = k.getBoundingClientRect();
      var x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      var y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      k.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      k.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
      k.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      k.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    k.addEventListener('pointerleave', function(){ r = null; k.classList.remove('is-hover'); });
  });

  /* ---------- 7. Hero: 3D-scene, cursorlicht en wisselende foto's ---------- */
  var hero = doc.querySelector('.p-hero');
  if (hero) {
    var scene = hero.querySelector('.p-scene');
    if (MUIS && !RUSTIG && scene) {
      hero.addEventListener('pointermove', function(e){
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        scene.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        scene.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
        hero.style.setProperty('--cx', Math.round(e.clientX - r.left) + 'px');
        hero.style.setProperty('--cy', Math.round(e.clientY - r.top) + 'px');
        hero.classList.add('is-muis');
      });
      hero.addEventListener('pointerleave', function(){
        hero.classList.remove('is-muis');
        scene.style.setProperty('--ry', '0deg'); scene.style.setProperty('--rx', '0deg');
      });
    }

    var slides = $$('.p-slide', hero), dots = hero.querySelector('.p-dots');
    if (slides.length > 1 && dots) {
      var nu = 0, klok = null, inBeeld = true;
      var laad = function(){ slides.forEach(function(s){ if (s.getAttribute('data-src')) { s.src = s.getAttribute('data-src'); s.removeAttribute('data-src'); } }); };
      if (doc.readyState === 'complete') setTimeout(laad, 400); else window.addEventListener('load', function(){ setTimeout(laad, 400); });
      var knoppen = slides.map(function(s, i){
        var b = doc.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', 'Toon foto ' + (i + 1) + ' van ' + slides.length);
        if (i === 0) { b.className = 'is-on'; b.setAttribute('aria-current', 'true'); }
        b.addEventListener('click', function(){ laad(); ga(i); start(); });
        dots.appendChild(b);
        return b;
      });
      var klaar = function(s){ return s.complete && s.naturalWidth > 0 && !s.getAttribute('data-src'); };
      var ga = function(i){
        if (i === nu) return;
        var oud = slides[nu];
        oud.classList.remove('is-on'); oud.classList.add('is-uit');
        setTimeout(function(){ oud.classList.remove('is-uit'); }, 1500);
        slides[i].classList.add('is-on');
        knoppen[nu].classList.remove('is-on'); knoppen[nu].removeAttribute('aria-current');
        knoppen[i].classList.add('is-on'); knoppen[i].setAttribute('aria-current', 'true');
        nu = i;
      };
      var volgende = function(){
        if (!inBeeld || doc.hidden) return;
        var i = (nu + 1) % slides.length;
        if (klaar(slides[i])) ga(i);
      };
      var start = function(){ if (RUSTIG) return; clearInterval(klok); klok = setInterval(volgende, 6000); };
      start();
      if (IO) new IntersectionObserver(function(es){ inBeeld = es[0].isIntersecting; }).observe(hero);
    }
  }

  /* ---------- 8. Tellers die oplopen ---------- */
  var tellers = $$('.p-getal[data-tot]');
  if (tellers.length && !RUSTIG && IO) {
    var tel = function(t){
      var doel = parseInt(t.getAttribute('data-tot'), 10), knoop = t.firstChild, t0 = null, duur = 1500;
      if (!knoop || knoop.nodeType !== 3 || !(doel > 0)) return;
      function stap(ts){
        if (t0 === null) t0 = ts;
        var f = Math.min(1, (ts - t0) / duur), e = 1 - Math.pow(1 - f, 3);
        knoop.nodeValue = String(Math.round(doel * e));
        if (f < 1) requestAnimationFrame(stap);
      }
      knoop.nodeValue = '0';
      requestAnimationFrame(stap);
    };
    var telIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { telIO.unobserve(e.target); tel(e.target); } });
    }, {threshold: 0.6});
    tellers.forEach(function(t){ if (t.firstChild && t.firstChild.nodeType === 3) t.firstChild.nodeValue = '0'; telIO.observe(t); });
  }

  /* ---------- 9. Interactief 3D-huis ---------- */
  var huis = doc.querySelector('.p-huis');
  if (huis) {
    var sectie = huis.closest('section') || huis.parentNode;
    var tabs = $$('.p-tab', sectie), panelen = $$('.p-info', sectie), hots = $$('.h-hot', huis);
    var volgorde = tabs.map(function(t){ return t.getAttribute('data-part'); });
    var balkje = sectie.querySelector('.p-tourbalk span');
    var gekozen = false, tourUit = RUSTIG, stap = 0, geopend = false;

    var kies = function(deel){
      huis.setAttribute('data-actief', deel);
      tabs.forEach(function(t){ t.setAttribute('aria-pressed', String(t.getAttribute('data-part') === deel)); });
      panelen.forEach(function(p){ p.classList.toggle('is-on', p.getAttribute('data-part') === deel); });
      hots.forEach(function(h){ h.classList.toggle('is-on', h.getAttribute('data-part') === deel); });
    };
    var stopTour = function(){ tourUit = true; sectie.classList.add('is-tour-uit'); if (balkje) balkje.classList.remove('is-loop'); };
    var loop = function(){ if (!balkje || tourUit) return; balkje.classList.remove('is-loop'); void balkje.offsetWidth; balkje.classList.add('is-loop'); };
    if (balkje) balkje.addEventListener('animationend', function(){
      if (tourUit) return;
      stap++;
      if (stap >= volgorde.length) { stopTour(); kies(volgorde[0]); return; }
      kies(volgorde[stap]); loop();
    });
    if (tourUit) sectie.classList.add('is-tour-uit');

    var doorGebruiker = function(deel){ gekozen = true; stopTour(); kies(deel); };
    tabs.forEach(function(t){ t.addEventListener('click', function(){ doorGebruiker(t.getAttribute('data-part')); }); });
    huis.addEventListener('click', function(e){
      var d = e.target.closest ? e.target.closest('[data-part]') : null;
      if (d && huis.contains(d)) doorGebruiker(d.getAttribute('data-part'));
    });
    var grid = sectie.querySelector('.p-huis-grid') || sectie;
    grid.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') sectie.classList.add('is-pauze'); });
    grid.addEventListener('pointerleave', function(){ sectie.classList.remove('is-pauze'); });
    sectie.addEventListener('focusin', function(){ stopTour(); });

    var openen = function(){
      if (geopend) return;
      geopend = true;
      huis.classList.add('is-open');
      setTimeout(function(){
        if (!gekozen) kies(volgorde[0] || 'dak');
        setTimeout(loop, 300);
      }, RUSTIG ? 0 : 1500);
    };
    if (IO) {
      new IntersectionObserver(function(es){
        var e = es[0];
        huis.classList.toggle('is-zicht', e.isIntersecting);
        sectie.classList.toggle('is-weg', !e.isIntersecting);
        if (e.isIntersecting && e.intersectionRatio >= 0.3) openen();
      }, {threshold: [0, 0.3, 0.6]}).observe(huis);
    } else { openen(); huis.classList.add('is-zicht'); }

    /* labels precies passend maken zodra het lettertype geladen is */
    var pasLabels = function(){
      $$('.h-hot-label', huis).forEach(function(g){
        var t = g.querySelector('text'), r = g.querySelector('rect');
        try { var w = t.getComputedTextLength(); if (w > 0) r.setAttribute('width', Math.round(w + 24)); } catch (err) {}
      });
    };
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(pasLabels); else setTimeout(pasLabels, 800);
  }

  plan();
})();
