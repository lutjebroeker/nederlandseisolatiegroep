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
    '.bw-strip', '.sectie video', '#aanvraag .wrap > *'
  ].join(',');

  var hoogte = window.innerHeight || 800;
  var items = Array.prototype.slice.call(document.querySelectorAll(SELECTOR)).filter(function(el){
    // Alleen wat nog onder de vouw staat, zodat er bovenaan niets knippert.
    return el.getBoundingClientRect().top > hoogte * 0.92 && !el.closest('.bw-reveal');
  });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      e.target.classList.add('bw-in');
      io.unobserve(e.target);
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
