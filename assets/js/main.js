/* Max Motin — portfolio behaviour.
   Header scroll-reveal, full-screen menu + scroll lock, autoplay/looping video. */
(function () {
  'use strict';

  /* ---- sticky header: hidden until the user scrolls UP past 50vh ---- */
  var head = document.querySelector('.mm-head');
  var lastY = window.scrollY || 0;
  function onScroll() {
    if (!head) return;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var vh = window.innerHeight || 800;
    var up = y < lastY;
    var menuOpen = document.body.classList.contains('mm-locked');
    head.classList.toggle('is-shown', up && y > vh * 0.5 && !menuOpen);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- full-screen menu overlay ---- */
  var menu = document.querySelector('.mm-menu');
  function openMenu() {
    if (!menu) return;
    menu.classList.add('is-open');
    document.body.classList.add('mm-locked');
    if (head) head.classList.remove('is-shown');
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    document.body.classList.remove('mm-locked');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.mm-open'), function (b) {
    b.addEventListener('click', openMenu);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.mm-close'), function (b) {
    b.addEventListener('click', closeMenu);
  });
  if (menu) {
    Array.prototype.forEach.call(menu.querySelectorAll('a.mm-nav'), function (a) {
      a.addEventListener('click', closeMenu);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) closeMenu();
  });

  /* ---- muted, looping videos: play/pause purely by viewport visibility,
         so nothing autoplays off-screen at page load (Safari/iOS friendly) ---- */
  function prep(v) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  var autoVids = document.querySelectorAll('video[data-autoplay]');
  Array.prototype.forEach.call(autoVids, prep);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
    }, { threshold: 0.2 });
    Array.prototype.forEach.call(autoVids, function (v) { io.observe(v); });
  } else {
    Array.prototype.forEach.call(autoVids, play);
  }
  // Safari Low-Power / strict autoplay: on first interaction, (re)start any in-view video
  var kicked = false;
  function kick() {
    if (kicked) return; kicked = true;
    var vh = window.innerHeight || 800;
    Array.prototype.forEach.call(autoVids, function (v) {
      var r = v.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) play(v);
    });
  }
  ['touchstart', 'pointerdown', 'click', 'scroll', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, kick, { once: true, passive: true });
  });

  /* ---- hover-to-play thumbnails (desktop): poster at rest, play on card hover;
         touch devices have no hover, so they just keep the still poster ---- */
  Array.prototype.forEach.call(document.querySelectorAll('video[data-hover]'), function (v) {
    prep(v);
    var card = v.closest('a') || v.parentElement;
    card.addEventListener('mouseenter', function () { try { v.currentTime = 0; } catch (e) {} v.style.opacity = '1'; play(v); });
    card.addEventListener('mouseleave', function () { v.style.opacity = '0'; v.pause(); });
  });

  /* ---- film with two cuts: the shape of the window decides which one loads;
         turning the device keeps the second and the sound ---- */
  Array.prototype.forEach.call(document.querySelectorAll('video[data-wide][data-tall]'), function (v) {
    var tall = window.matchMedia('(max-aspect-ratio:1/1)');
    function pick() {
      var base = v.getAttribute(tall.matches ? 'data-tall' : 'data-wide'), at = v.currentTime || 0, was = !v.paused;
      v.poster = base + '-cover.png'; v.src = base + '.mp4?v=21';
      if (at) v.addEventListener('loadedmetadata', function () { v.currentTime = at; if (was) play(v); }, { once: true });
    }
    pick();
    if (tall.addEventListener) tall.addEventListener('change', pick); else if (tall.addListener) tall.addListener(pick);
  });

  /* ---- film player: muted autoplay while in view, click toggles pause,
         a white circle follows the cursor showing the click action, one sound toggle ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.mm-film'), function (film) {
    var v = film.querySelector('video');
    var cur = film.querySelector('.mm-film-cur');
    var snd = film.querySelector('.mm-film-snd');
    if (!v) return;
    // a film with a cover waits for a click, starts from the top with sound and ends on the cover again
    var cover = film.querySelector('.mm-film-cover');
    if (cover) { film.classList.add('is-cover'); v.loop = false; } else prep(v);
    var userPaused = false;
    function sound(on) {
      v.muted = !on; v.defaultMuted = !on;
      if (snd) { snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); }
    }
    function open() {
      film.classList.remove('is-cover'); userPaused = false; sound(true);
      if (v.currentTime) v.currentTime = 0;
      var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { sound(false); play(v); } });
    }
    if (cover) v.addEventListener('ended', function () { film.classList.add('is-cover'); sync(); });
    function sync() {
      film.classList.toggle('is-paused', v.paused);
      if (cur) cur.textContent = v.paused ? 'Play' : 'Pause';
    }
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    sync();

    // play while ≥35% of the film is on screen, pause when it leaves (unless the viewer paused it)
    function check() {
      if (film.classList.contains('is-cover')) return;
      var r = film.getBoundingClientRect(), vh = window.innerHeight || 800;
      var seen = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, vh));
      if (seen >= 0.35) { if (v.paused && !userPaused) play(v); }
      else if (!v.paused) v.pause();
    }
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();

    film.addEventListener('click', function (e) {
      if (snd && snd.contains(e.target)) return;
      if (film.classList.contains('is-cover')) { open(); return; }
      if (v.paused) { userPaused = false; play(v); } else { userPaused = true; v.pause(); }
    });

    if (cur) {
      // statement film: the circle leaves after 2 s without movement, comes back with the mouse, stays while paused
      var idle = 0, calm = film.classList.contains('mm-film-light');
      var wake = function () {
        film.classList.remove('is-idle'); clearTimeout(idle);
        if (calm && !v.paused) idle = setTimeout(function () { film.classList.add('is-idle'); }, 2000);
      };
      v.addEventListener('play', wake); v.addEventListener('pause', wake);
      film.addEventListener('mousemove', function (e) {
        wake();
        var r = film.getBoundingClientRect();
        cur.style.left = (e.clientX - r.left) + 'px';
        cur.style.top = (e.clientY - r.top) + 'px';
        film.classList.add('is-hover');
      });
      film.addEventListener('mouseleave', function () { film.classList.remove('is-hover'); });
    }

    if (snd) {
      snd.addEventListener('mouseenter', function () { film.classList.add('on-btn'); });
      snd.addEventListener('mouseleave', function () { film.classList.remove('on-btn'); });
      snd.addEventListener('click', function (e) {
        e.stopPropagation();
        sound(v.muted);
        if (!v.muted && v.paused) { userPaused = false; play(v); }
      });
    }
  });

  /* ---- contact backdrop: pick ONE of nine at random per load, loop it ---- */
  var cv = document.querySelector('video[data-contact]');
  if (cv) {
    var base = cv.getAttribute('data-contact') || '';
    var list = [
      base + 'contact-house.mp4', base + 'contact-wheel.mp4', base + 'contact-lift.mp4',
      base + 'bg-meditation.mp4', base + 'bg-office.mp4', base + 'bg-loc875.mp4',
      base + 'bg-fish.mp4', base + 'bg-portrait.mp4', base + 'bg-take.mp4'
    ];
    // random each load; just avoid replaying the exact same clip two loads in a row
    var pick = list[Math.floor(Math.random() * list.length)];
    try {
      var last = localStorage.getItem('mm_bg_last');
      if (last && pick === last && list.length > 1) {
        var others = list.filter(function (u) { return u !== last; });
        pick = others[Math.floor(Math.random() * others.length)];
      }
      localStorage.setItem('mm_bg_last', pick);
    } catch (e) {}
    cv.muted = true; cv.defaultMuted = true; cv.playsInline = true; // set BEFORE src for Safari
    cv.src = pick;
    cv.load();
    prep(cv);
    play(cv);
    cv.addEventListener('canplay', function () { play(cv); }, { once: true });
  }
})();
