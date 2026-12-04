/* Mobiel: nieuwsbrief ingeklapt; de velden verschijnen na een tik op de knop. */
(function(){
  if (!window.matchMedia || !window.matchMedia('(max-width: 760px)').matches) return;
  var f = document.getElementById('nbForm');
  if (!f) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'btn btn-groen m-nb-open'; b.textContent = 'Inschrijven voor de nieuwsbrief';
  b.addEventListener('click', function(){
    f.classList.remove('m-dicht'); b.remove();
    var v = f.querySelector('input'); if (v) v.focus();
  });
  f.insertBefore(b, f.children[1] || null);
  f.classList.add('m-dicht');
})();

/* Mobiel: blokken met kaarten worden een rij om doorheen te swipen, met puntjes eronder. */
(function(){
  var mq = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
  if (!mq || !mq.matches) return;
  var bakken = [];
  function voeg(el, plain){ if (el && bakken.indexOf(el) < 0 && el.children.length > 1) { bakken.push(el); if (plain) el.classList.add('m-plain'); } }
  document.querySelectorAll('.dienstkaart, .artikel').forEach(function(k){ voeg(k.parentNode); });
  document.querySelectorAll('.stappen5, .fotorij').forEach(function(el){ voeg(el); });
  // "Waarom"-blokken: raster van losse tekstblokken met een kopje
  document.querySelectorAll('.sectie div[style*="grid-template-columns"]').forEach(function(g){
    var kids = Array.prototype.slice.call(g.children);
    if (kids.length >= 3 && kids.every(function(c){ return c.tagName === 'DIV' && c.querySelector('h3') && !c.querySelector('form,input'); })) voeg(g, true);
  });
  bakken.forEach(function(bak){
    bak.classList.add('m-swipe');
    var n = bak.children.length, dots = document.createElement('div');
    dots.className = 'm-dots'; dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) (function(i){
      var b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;
      if (i === 0) b.className = 'is-on';
      b.addEventListener('click', function(){ bak.scrollTo({left: bak.children[i].offsetLeft - 18, behavior: 'smooth'}); });
      dots.appendChild(b);
    })(i);
    bak.parentNode.insertBefore(dots, bak.nextSibling);
    var t;
    bak.addEventListener('scroll', function(){
      clearTimeout(t); t = setTimeout(function(){
        var x = bak.scrollLeft + 30, cur = 0;
        for (var i = 0; i < n; i++) if (bak.children[i].offsetLeft - 18 <= x) cur = i;
        if (bak.scrollLeft + bak.clientWidth >= bak.scrollWidth - 4) cur = n - 1;
        Array.prototype.forEach.call(dots.children, function(d, j){ d.classList.toggle('is-on', j === cur); });
      }, 60);
    }, {passive: true});
  });
})();

/* Beweging op de site: elementen zacht laten inschuiven bij scrollen.
   Gedeeld door alle pagina's. Geen cookies, geen tracking, geen externe scripts. */
(function(){
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var kaart = document.querySelector('.hero-kaart');
  if (kaart) kaart.classList.add('bw-load');

  var SELECTOR = [
    '.sectie h2', '.sectietitel', '.dienstkaart', '.stapkaart', '.artikel', '.review-kaart',
    '.fotorij img', 'img.foto', '.zijkaart', '.direct', '.cta', '.dn-item', '.stappen5 > *',
    '.bw-strip', '.sectie video', '#aanvraag .wrap > *', '.p-card', '.p-huis-info', '.p-band'
  ].join(',');

  var hoogte = window.innerHeight || 800;
  var items = Array.prototype.slice.call(document.querySelectorAll(SELECTOR)).filter(function(el){
    // Alleen wat nog onder de vouw staat, zodat er bovenaan niets knippert.
    // Koppen en foto's met een eigen animatie (premium.js) slaan we over.
    return el.getBoundingClientRect().top > hoogte * 0.92 && !el.closest('.bw-reveal') && !el.closest('.m-swipe') && !el.closest('.p-split, .p-foto');
  });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var t = e.target;
      t.classList.add('bw-in');
      io.unobserve(t);
      // Na het inschuiven de vertraging weghalen, zodat aanwijzen en kantelen direct reageren.
      setTimeout(function(){ t.style.transitionDelay = ''; }, 1400);
    });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});

  items.forEach(function(el){
    // Kleine vertraging voor elementen naast elkaar (bijv. kaarten in een rij).
    var buren = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function(c){ return items.indexOf(c) > -1; }) : [];
    var i = buren.indexOf(el);
    if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
    el.classList.add('bw-reveal');
    io.observe(el);
  });
})();
