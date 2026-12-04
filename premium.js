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
  var balkCSS = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));   // dan doet de browser het zelf
  if (!balkCSS) taken.push(function(){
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

      /* swipen met vinger of muis: de foto schuift mee, de volgende of vorige schuift erin */
      var frame = hero.querySelector('.p-frame');
      if (frame) {
        slides.forEach(function(s){ s.setAttribute('draggable', 'false'); });
        var veeg = null;
        var zetX = function(el, x){ el.style.translate = (x === null) ? '' : (x.toFixed(1) + 'px 0'); };
        frame.addEventListener('pointerdown', function(e){
          if (e.button !== 0 || (veeg && veeg.glijdt) || e.target.closest('.p-dots')) return;
          laad();
          veeg = {x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, bezig: false, lx: e.clientX, lt: performance.now(), v: 0, r: 0, buur: null,
                  w: frame.getBoundingClientRect().width || 400};
        });
        frame.addEventListener('pointermove', function(e){
          if (!veeg || e.pointerId !== veeg.id || veeg.glijdt) return;
          var dx = e.clientX - veeg.x, dy = e.clientY - veeg.y;
          if (!veeg.bezig) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            if (Math.abs(dy) > Math.abs(dx)) { veeg = null; return; }   // verticaal vegen = gewoon scrollen
            veeg.bezig = true; frame.classList.add('is-veeg'); clearInterval(klok);
            try { frame.setPointerCapture(e.pointerId); } catch (err) {}
          }
          var r = dx < 0 ? 1 : -1;   // 1 = volgende foto (naar links vegen), -1 = vorige
          if (r !== veeg.r) {
            if (veeg.buur) { veeg.buur.classList.remove('is-buur'); zetX(veeg.buur, null); }
            veeg.r = r; veeg.buur = slides[(nu + r + slides.length) % slides.length]; veeg.buur.classList.add('is-buur');
          }
          veeg.dx = dx;
          zetX(slides[nu], dx); zetX(veeg.buur, dx + r * veeg.w);
          var tn = performance.now();
          if (tn > veeg.lt) { veeg.v = (e.clientX - veeg.lx) / (tn - veeg.lt); veeg.lx = e.clientX; veeg.lt = tn; }
        });
        var loslaten = function(e){
          if (!veeg || (e && e.pointerId !== veeg.id) || veeg.glijdt) return;
          var v = veeg;
          if (!v.bezig) { veeg = null; return; }
          var huidig = slides[nu], buur = v.buur, r = v.r;
          var verder = e && e.type === 'pointerup' && (Math.abs(v.dx) > v.w * 0.18 || (Math.abs(v.v) > 0.4 && (v.v < 0) === (r > 0)));
          var afronden = function(){
            frame.classList.add('is-stil'); frame.classList.remove('is-glij', 'is-veeg');
            if (verder) {
              huidig.classList.remove('is-on'); buur.classList.add('is-on');
              knoppen[nu].classList.remove('is-on'); knoppen[nu].removeAttribute('aria-current');
              nu = slides.indexOf(buur);
              knoppen[nu].classList.add('is-on'); knoppen[nu].setAttribute('aria-current', 'true');
            }
            buur.classList.remove('is-buur'); zetX(huidig, null); zetX(buur, null);
            void frame.offsetWidth;   // eerst zonder overgang terugzetten
            frame.classList.remove('is-stil');
            veeg = null; start();
          };
          v.glijdt = true;
          if (RUSTIG) { afronden(); return; }
          frame.classList.add('is-glij');
          requestAnimationFrame(function(){
            zetX(huidig, verder ? -r * v.w : 0); zetX(buur, verder ? 0 : r * v.w);
            setTimeout(afronden, 430);
          });
        };
        frame.addEventListener('pointerup', loslaten);
        frame.addEventListener('pointercancel', loslaten);
      }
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

  /* ---------- 9. Isolatie uitgelegd: stap voor stap door het doorgesneden huis ---------- */
  var iu = doc.querySelector('.iu');
  if (iu) {
    var DELEN = ['dak', 'muren', 'glas', 'vloer', 'bodem'];
    var KNOP = ['Isoleer het dak', 'Isoleer de spouwmuur', 'Plaats isolatieglas', 'Isoleer de vloer', 'Isoleer de bodem', 'Bekijk het resultaat', 'Opnieuw bekijken'];
    var STATUS = ['Warmte lekt weg', '1 van 5 geïsoleerd', '2 van 5 geïsoleerd', '3 van 5 geïsoleerd', '4 van 5 geïsoleerd', 'Alles geïsoleerd', 'De warmte blijft binnen'];
    var chips = $$('.iu-stap', iu), panelen = $$('.iu-paneel', iu), labels = $$('.iu-label', iu), segm = $$('.iu-meter-balk i', iu), matBlok = $$('.iu-mat-blok', iu);
    var vorige = iu.querySelector('.iu-vorige'), volgende = iu.querySelector('.iu-volgende');
    var volgTekst = iu.querySelector('.iu-volgende-tekst'), status = iu.querySelector('.iu-status-tekst');
    var chipRij = iu.querySelector('.iu-stappen');
    var stap = 0;
    var keuzeNaam = {};   // gekozen materiaal per onderdeel
    var matKeuze = {}, drie = null;   // drie = het echte 3D-model, zodra dat geladen is

    var zetMateriaal = function(knop){
      var deel = knop.getAttribute('data-deel'), mat = knop.getAttribute('data-mat');
      $$('.iu-mat-knop[data-deel="' + deel + '"]', iu).forEach(function(k){ k.setAttribute('aria-pressed', String(k === knop)); });
      if (deel === 'glas') { iu.classList.toggle('glas-triple', mat === 'triple'); }
      else { iu.style.setProperty('--iu-mat-' + deel, 'url(#' + mat + ')'); }
      var uitleg = knop.closest('.iu-mat').querySelector('.iu-mat-uitleg');
      if (uitleg) uitleg.textContent = knop.getAttribute('data-uitleg');
      keuzeNaam[deel] = knop.textContent.trim();
      matKeuze[deel] = mat;
      if (drie) drie.materiaal(deel, mat);
      var li = iu.querySelector('.iu-keuze li[data-deel="' + deel + '"] strong');
      if (li) li.textContent = keuzeNaam[deel];
    };
    $$('.iu-mat-knop[aria-pressed="true"]', iu).forEach(zetMateriaal);

    var zet = function(n){
      stap = (n + 7) % 7;
      var klaar = Math.min(stap, 5);
      iu.setAttribute('data-stap', stap);
      iu.style.setProperty('--iu-niveau', klaar);
      DELEN.forEach(function(d, i){ iu.classList.toggle('iso-' + d, i < klaar); });
      chips.forEach(function(c, i){
        c.classList.toggle('is-on', i === stap);
        c.classList.toggle('is-klaar', i > 0 && i <= 5 && i < stap);
        if (i === stap) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
      });
      panelen.forEach(function(p, i){ p.classList.toggle('is-on', i === stap); });
      matBlok.forEach(function(m){ m.classList.toggle('is-on', +m.getAttribute('data-stap') === stap); });
      labels.forEach(function(l){
        var i = +l.getAttribute('data-stap');
        l.classList.toggle('is-on', i === stap);
        l.classList.toggle('is-klaar', i <= klaar && i !== stap);
      });
      segm.forEach(function(m, i){ m.classList.toggle('is-uit', i >= 5 - klaar); });
      if (status) status.textContent = STATUS[stap];
      if (volgTekst) volgTekst.textContent = KNOP[stap];
      if (drie) drie.stap(stap);
      if (vorige) vorige.disabled = stap === 0;
      var c = chips[stap];
      if (c && chipRij) chipRij.scrollTo({left: c.parentNode.offsetLeft - (chipRij.clientWidth - c.parentNode.offsetWidth) / 2, behavior: RUSTIG ? 'auto' : 'smooth'});
    };
    /* op de telefoon: na een tik blijft het huis in beeld, zodat u ziet wat er verandert */
    var beeldIu = iu.querySelector('.iu-beeld');
    var inBeeld = function(){
      if (!beeldIu || window.innerWidth > 760) return;
      var r = beeldIu.getBoundingClientRect(), kop = 76;
      if (r.top < kop - 10 || r.bottom > window.innerHeight - 80) window.scrollBy({top: r.top - kop, behavior: RUSTIG ? 'auto' : 'smooth'});
    };
    var gebruikt = function(){ iu.classList.add('is-gebruikt'); setTimeout(inBeeld, 30); };
    if (volgende) volgende.addEventListener('click', function(){ gebruikt(); zet(stap + 1); });
    if (vorige) vorige.addEventListener('click', function(){ gebruikt(); if (stap > 0) zet(stap - 1); });
    chips.forEach(function(c){ c.addEventListener('click', function(){ gebruikt(); zet(+c.getAttribute('data-stap')); }); });
    labels.forEach(function(l){ l.addEventListener('click', function(){ gebruikt(); zet(+l.getAttribute('data-stap')); }); });
    $$('.iu-mat-knop', iu).forEach(function(k){ k.addEventListener('click', function(){ gebruikt(); zetMateriaal(k); }); });
    zet(0);

    if (IO) new IntersectionObserver(function(es){ iu.classList.toggle('is-zicht', es[0].isIntersecting); }, {rootMargin: '80px 0px'}).observe(iu);
    else iu.classList.add('is-zicht');

    /* echt 3D-model dat u 360 graden rond kunt draaien (three.js, zelf gehost).
       Wordt pas geladen als dit blok bijna in beeld is; lukt het niet, dan blijft de tekening staan. */
    var zweef = iu.querySelector('.iu-zweef');
    var webgl = (function(){
      try {
        var c = doc.createElement('canvas'), gl = window.WebGL2RenderingContext && c.getContext('webgl2');
        if (gl && gl.getExtension('WEBGL_lose_context')) gl.getExtension('WEBGL_lose_context').loseContext();   // testcontext meteen opruimen
        return !!gl;
      }
      catch (err) { return false; }
    })();
    if (zweef && webgl && 'noModule' in doc.createElement('script')) {
      var houder3d = doc.createElement('div'); houder3d.className = 'iu-3d';
      var hint = doc.createElement('div'); hint.className = 'iu-draaihint'; hint.setAttribute('aria-hidden', 'true');
      hint.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>Sleep om het huis rond te draaien';
      zweef.appendChild(houder3d); zweef.appendChild(hint);
      window.NIG_IU = {
        houder: houder3d, labels: labels, rustig: RUSTIG,
        klaar: function(api){
          drie = api; iu.classList.add('iu-is-3d');
          Object.keys(matKeuze).forEach(function(d){ api.materiaal(d, matKeuze[d]); });
          api.stap(stap);
        },
        kies: function(n){ if (n >= 1 && n <= 5) { gebruikt(); zet(n); } },
        gedraaid: function(){ iu.classList.add('iu-gedraaid'); }
      };
      var laad3d = function(){
        if (laad3d.gedaan) return; laad3d.gedaan = true;
        var sc = doc.createElement('script'); sc.type = 'module'; sc.src = '/js/huis3d.js'; doc.head.appendChild(sc);
      };
      if (IO) { var lio = new IntersectionObserver(function(es){ if (es[0].isIntersecting) { laad3d(); lio.disconnect(); } }, {rootMargin: '700px 0px'}); lio.observe(iu); }
      else laad3d();
    }

    /* met de muis kantelt het huis een beetje mee (alleen de tekening, niet het 3D-model) */
    var beeld = iu.querySelector('.iu-beeld'), drijf = iu.querySelector('.iu-drijf');
    if (MUIS && !RUSTIG && beeld && drijf) {
      beeld.addEventListener('pointermove', function(e){
        var r = beeld.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        drijf.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
        drijf.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
        beeld.classList.add('is-muis');
      });
      beeld.addEventListener('pointerleave', function(){
        beeld.classList.remove('is-muis');
        drijf.style.setProperty('--ry', '0deg'); drijf.style.setProperty('--rx', '0deg');
      });
    }
  }

  /* ---------- 10. 3D-fotoring: draaien met vinger of muis, tik voor groot ---------- */
  var fr = doc.querySelector('.fr');
  if (fr) {
    var ring = fr.querySelector('.fr-ring'), kaarten = $$('.fr-kaart', fr), N = kaarten.length, STAP = 360 / N;
    var sectieFr = fr.closest('section') || fr.parentNode;
    var naamKnop = sectieFr.querySelector('.fr-naam');
    var groot = sectieFr.querySelector('.fr-groot'), grootImg = groot && groot.querySelector('img'), grootTxt = groot && groot.querySelector('figcaption');
    var hoek = 0, snelheid = 0, doel = null, sleep = null, rust = 0, inBeeldFr = true, boven = false, laatste = -1, tVorig = 0;
    var breedte = function(){ return kaarten[0].getBoundingClientRect().width || 200; };
    var voorste = function(){ return ((Math.round(-hoek / STAP) % N) + N) % N; };
    var teken = function(){
      ring.style.setProperty('--hoek', hoek.toFixed(3) + 'deg');
      var v = voorste();
      if (v !== laatste) {
        laatste = v;
        if (naamKnop) naamKnop.textContent = kaarten[v].getAttribute('data-naam');
      }
    };
    var naarKaart = function(i){ doel = -i * STAP; var d = doel - hoek; d = ((d + 180) % 360 + 360) % 360 - 180; doel = hoek + d; rust = 2600; };
    var loopFr = function(t){
      var dt = Math.min(48, t - (tVorig || t)); tVorig = t;
      if (!sleep) {
        if (doel !== null) {
          var d = doel - hoek; hoek += d * Math.min(1, dt * 0.009);
          if (Math.abs(d) < 0.05) { hoek = doel; doel = null; }
        } else if (Math.abs(snelheid) > 0.002) {
          hoek += snelheid * dt; snelheid *= Math.pow(0.94, dt / 16);
          if (Math.abs(snelheid) <= 0.002) naarKaart(voorste());
        } else if (rust > 0) {
          rust -= dt;
        } else if (!RUSTIG && !boven && inBeeldFr && !doc.hidden) {
          hoek -= dt * 0.0075;
        }
        teken();
      }
      requestAnimationFrame(loopFr);
    };
    requestAnimationFrame(loopFr);
    if (IO) new IntersectionObserver(function(es){ inBeeldFr = es[0].isIntersecting; }).observe(fr);

    /* slepen en swipen */
    fr.addEventListener('pointerdown', function(e){
      if (e.button !== 0) return;
      sleep = {x: e.clientX, y: e.clientY, hoek: hoek, t: performance.now(), vx: 0, lx: e.clientX, lt: performance.now(), bewogen: false, id: e.pointerId, doelKaart: e.target.closest('.fr-kaart')};
      doel = null; snelheid = 0;
    });
    fr.addEventListener('pointermove', function(e){
      if (!sleep || e.pointerId !== sleep.id) return;
      var dx = e.clientX - sleep.x;
      if (!sleep.bewogen && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - sleep.y)) {
        sleep.bewogen = true; fr.classList.add('is-sleep');
        try { fr.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!sleep.bewogen) return;
      var perPx = STAP / (breedte() * 1.1);
      hoek = sleep.hoek + dx * perPx;
      var nu = performance.now(), ddt = nu - sleep.lt;
      if (ddt > 0) { sleep.vx = (e.clientX - sleep.lx) * perPx / ddt; sleep.lx = e.clientX; sleep.lt = nu; }
      teken();
    });
    var los = function(e){
      if (!sleep || (e && e.pointerId !== sleep.id)) return;
      var s0 = sleep; sleep = null; fr.classList.remove('is-sleep');
      rust = 2600;
      if (s0.bewogen) { snelheid = Math.max(-0.6, Math.min(0.6, s0.vx)); if (Math.abs(snelheid) <= 0.002) naarKaart(voorste()); }
      else if (s0.doelKaart && e && e.type === 'pointerup') { var i = kaarten.indexOf(s0.doelKaart); if (i === voorste()) open(i); else naarKaart(i); }
    };
    fr.addEventListener('pointerup', los);
    fr.addEventListener('pointercancel', los);
    fr.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') boven = true; });
    fr.addEventListener('pointerleave', function(){ boven = false; });
    var links = sectieFr.querySelector('.fr-links'), rechts = sectieFr.querySelector('.fr-rechts');
    if (links) links.addEventListener('click', function(){ naarKaart((voorste() - 1 + N) % N); });
    if (rechts) rechts.addEventListener('click', function(){ naarKaart((voorste() + 1) % N); });
    if (naamKnop) naamKnop.addEventListener('click', function(){ open(voorste()); });

    /* foto groot bekijken */
    var nuGroot = 0, terugFocus = null;
    var toon = function(i){
      nuGroot = (i + N) % N;
      var img = kaarten[nuGroot].querySelector('img');
      grootImg.src = img.currentSrc || img.src; grootImg.alt = img.alt;
      grootTxt.textContent = kaarten[nuGroot].getAttribute('data-naam');
    };
    /* de foto groeit vloeiend uit de ring naar groot beeld en terug (View Transitions) */
    var VT = !!doc.startViewTransition && !RUSTIG;
    var overgang = function(van, naar, wijzig){
      if (!VT || !van || !naar) { wijzig(); return; }
      van.style.viewTransitionName = 'fr-foto';
      var t;
      try {
        t = doc.startViewTransition(function(){
          van.style.viewTransitionName = '';
          wijzig();
          naar.style.viewTransitionName = 'fr-foto';
          return naar.decode ? naar.decode().catch(function(){}) : null;
        });
      } catch (err) { van.style.viewTransitionName = ''; wijzig(); return; }
      var schoon = function(){ naar.style.viewTransitionName = ''; van.style.viewTransitionName = ''; };
      t.finished.then(schoon, schoon);
    };
    var open = function(i){
      if (!groot || !groot.hidden) return;
      terugFocus = doc.activeElement;
      overgang(kaarten[i].querySelector('img'), grootImg, function(){
        toon(i); groot.hidden = false; root.style.overflow = 'hidden';
        var sl = groot.querySelector('.fr-sluit'); if (sl) sl.focus();
      });
    };
    var sluit = function(){
      if (groot.hidden) return;
      var terug = nuGroot === voorste() ? kaarten[nuGroot].querySelector('img') : null;
      overgang(terug ? grootImg : null, terug, function(){
        groot.hidden = true; root.style.overflow = '';
        if (terugFocus && terugFocus.focus) terugFocus.focus();
      });
      naarKaart(nuGroot);
    };
    if (groot) {
      groot.querySelector('.fr-sluit').addEventListener('click', sluit);
      groot.querySelector('.fr-groot-links').addEventListener('click', function(){ toon(nuGroot - 1); });
      groot.querySelector('.fr-groot-rechts').addEventListener('click', function(){ toon(nuGroot + 1); });
      groot.addEventListener('click', function(e){ if (e.target === groot) sluit(); });
      doc.addEventListener('keydown', function(e){
        if (groot.hidden) return;
        if (e.key === 'Escape') sluit();
        else if (e.key === 'ArrowLeft') toon(nuGroot - 1);
        else if (e.key === 'ArrowRight') toon(nuGroot + 1);
      });
      var gx = null;
      groot.addEventListener('pointerdown', function(e){ gx = e.clientX; });
      groot.addEventListener('pointerup', function(e){
        if (gx === null) return;
        var dx = e.clientX - gx; gx = null;
        if (Math.abs(dx) > 50) toon(nuGroot + (dx < 0 ? 1 : -1));
      });
    }
  }

  /* ---------- 12. Klein knopje rechtsonder met onze kanalen (Facebook, Instagram, WhatsApp, YouTube) ----------
     Tik erop en de vier kanalen schuiven omhoog. Geen pop-up, niets onthouden. */
  (function(){
    var KANALEN = [
      {naam: 'Facebook', tekst: 'Volg ons op Facebook', url: 'https://www.facebook.com/profile.php?id=61596782371164', kleur: '#1877F2',
       ico: '<path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.3h-2.6C11.6 2.3 10 4 10 6.7v1.8H7.5v3.3H10V21.7h4v-9.9h2.6l.4-3.3z" fill="#fff"/>'},
      {naam: 'Instagram', tekst: 'Volg ons op Instagram', url: 'https://www.instagram.com/nederlandseisolatiegroep/', kleur: 'linear-gradient(45deg,#F9A825,#E1306C 50%,#833AB4)',
       ico: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="#fff"/>'},
      {naam: 'WhatsApp', tekst: 'App ons, 24/7', url: 'https://wa.me/31685235975', kleur: '#25D366',
       ico: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M9 8.3c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.6.9-.5.3-1.6.6-3.5-.5a10 10 0 0 1-3.6-3.6c-1.1-1.9-.8-3-.5-3.5z" fill="#fff"/>'},
      {naam: 'YouTube', tekst: 'Bekijk onze video\'s', url: 'https://www.youtube.com/@nederlandseisolatiegroep', kleur: '#FF0000',
       ico: '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="#fff" stroke-width="2"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff"/>'}
    ];
    var svg = function(k){ return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">' + k.ico + '</svg>'; };
    var w = doc.createElement('div');
    w.className = 'p-kanalen';
    w.innerHTML = '<ul class="p-kanalen-lijst" id="p-kanalen-lijst">' + KANALEN.map(function(k, i){
        return '<li style="--i:' + (KANALEN.length - 1 - i) + '"><a href="' + k.url + '" target="_blank" rel="noopener" aria-label="' + k.naam + ': ' + k.tekst + '" tabindex="-1">' +
          '<span class="p-kanalen-naam">' + k.naam + '</span><span class="p-kanalen-ico" style="background:' + k.kleur + '">' + svg(k) + '</span></a></li>';
      }).join('') + '</ul>' +
      '<button type="button" class="p-kanalen-knop" aria-expanded="false" aria-controls="p-kanalen-lijst" aria-label="Volg ons: Facebook, Instagram, WhatsApp en YouTube">' +
      KANALEN.map(function(k, i){ return '<span class="p-kanalen-wissel' + (i === 0 ? ' is-on' : '') + '" style="background:' + k.kleur + '">' + svg(k) + '</span>'; }).join('') +
      '<svg class="p-kanalen-dicht" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    doc.body.appendChild(w);
    var knop = w.querySelector('.p-kanalen-knop'), links = $$('a', w);
    var zet = function(open){
      w.classList.toggle('is-open', open); knop.setAttribute('aria-expanded', open ? 'true' : 'false');
      links.forEach(function(a){ a.tabIndex = open ? 0 : -1; });
    };
    knop.addEventListener('click', function(){ zet(!w.classList.contains('is-open')); });
    /* het knopje wisselt rustig tussen de vier kanalen */
    var wissels = $$('.p-kanalen-wissel', w), nr = 0;
    if (!RUSTIG && wissels.length > 1) setInterval(function(){
      if (doc.hidden || w.classList.contains('is-open')) return;
      wissels[nr].classList.remove('is-on'); nr = (nr + 1) % wissels.length; wissels[nr].classList.add('is-on');
    }, 2600);
    doc.addEventListener('click', function(e){ if (!w.contains(e.target)) zet(false); });
    doc.addEventListener('keydown', function(e){ if (e.key === 'Escape' && w.classList.contains('is-open')) { zet(false); knop.focus(); } });
  })();

  /* ---------- 11. Volgende pagina alvast klaarzetten (Speculation Rules) ----------
     Wijst u een link aan (computer) of staat hij in beeld (mobiel), dan laadt de browser
     die pagina alvast op de achtergrond. Klikken opent hem dan direct. Alleen eigen pagina's. */
  try {
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      var regels = doc.createElement('script');
      regels.type = 'speculationrules';
      regels.textContent = JSON.stringify({prerender: [{
        where: {and: [{href_matches: '/*'}, {not: {selector_matches: '[target], [download], [rel~="nofollow"]'}}]},
        eagerness: 'moderate'
      }]});
      doc.head.appendChild(regels);
    }
  } catch (err) {}

  plan();
})();
