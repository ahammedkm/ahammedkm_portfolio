(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (reduced) root.classList.add('reduced');

  // nav
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  function onScroll() { nav.classList.toggle('is-stuck', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });

  // split hero letters
  document.querySelectorAll('.chars').forEach(function (el) {
    var t = el.textContent; el.setAttribute('aria-hidden', 'true'); el.textContent = '';
    t.split('').forEach(function (c) {
      var s = document.createElement('span'); s.className = 'char'; s.textContent = c; el.appendChild(s);
    });
  });
  // split manifesto words
  var man = document.getElementById('manifesto');
  var words = man.textContent.trim().split(/\s+/);
  man.textContent = '';
  words.forEach(function (w, i) {
    var s = document.createElement('span'); s.className = 'w'; s.textContent = w;
    man.appendChild(s); if (i < words.length - 1) man.appendChild(document.createTextNode(' '));
  });

  // counters fallback value
  function setCounters(v) {
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = v ? el.dataset.count : 0; });
  }

  if (reduced || !window.gsap || !window.ScrollTrigger) {
    setCounters(true);
    document.querySelectorAll('.manifesto__text .w').forEach(function (w) { w.style.opacity = 1; });
    document.querySelectorAll('.reveal').forEach(function (r) { r.style.opacity = 1; r.style.transform = 'none'; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -60 }); }
      });
    });
  }

  // hero intro
  gsap.from('.hero .char', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.05, delay: 0.1 });
  gsap.from('.hero__tag', { scale: 0, rotate: -20, duration: .7, ease: 'back.out(2)', delay: .9 });
  gsap.from('.hero__photo', { scale: .6, opacity: 0, duration: 1, ease: 'power3.out', delay: .4 });
  gsap.from('.hero__meta,.hero__foot', { opacity: 0, y: 20, duration: .8, delay: .8, stagger: .15 });

  // manifesto word scrub
  gsap.to('.manifesto__text .w', {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  // reveals
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .12 }); }
  });

  // counters
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var o = { v: 0 }, end = +el.dataset.count;
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () {
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
    } });
  });

  // horizontal work scroll (desktop)
  ScrollTrigger.matchMedia({
    '(min-width: 900px)': function () {
      var track = document.getElementById('workTrack');
      var dist = function () { return track.scrollWidth - window.innerWidth + 40; };
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: '.work', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 }
      });
    }
  });

  // magnetic buttons + cursor (fine pointers)
  if (window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 });
      });
      b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }); });
    });
    var cur = document.querySelector('.cursor');
    var xTo = gsap.quickTo(cur, 'left', { duration: .25 }), yTo = gsap.quickTo(cur, 'top', { duration: .25 });
    window.addEventListener('mousemove', function (e) { cur.classList.add('on'); xTo(e.clientX); yTo(e.clientY); });
    document.querySelectorAll('a,button,summary,.proj,.card').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('big'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
