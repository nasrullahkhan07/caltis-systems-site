/* Caltis: small, dependency-free. Reveals sections as they scroll in, and loads/plays short
   muted clips only while visible (never on reduced-motion, data-saver or slow connections). */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var lean = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var els = [].slice.call(document.querySelectorAll('.reveal, .card[data-anim], [data-video]'));
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }
  function start(el) {
    if (lean || !(el.dataset.webm || el.dataset.mp4)) return;
    var v = el._v;
    if (!v) {
      v = el._v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
      v.setAttribute('aria-hidden', 'true');
      var img = el.querySelector('img');
      if (img) v.poster = img.currentSrc || img.src;
      [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (t) {
        if (!el.dataset[t[0]]) return;
        var s = document.createElement('source'); s.src = el.dataset[t[0]]; s.type = t[1]; v.appendChild(s);
      });
      v.addEventListener('playing', function () { v.classList.add('on'); });
      v.addEventListener('error', function () { v.remove(); el._v = null; }, true);
      el.appendChild(v);
    }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var t = e.target, isVideo = t.hasAttribute('data-video');
      if (e.isIntersecting) {
        t.classList.add('in');
        if (isVideo) start(t); else io.unobserve(t);
      } else if (isVideo && t._v) { t._v.pause(); }
    });
  }, { threshold: 0.2 });
  els.forEach(function (e) { io.observe(e); });
})();

/* Example: linked highlights and replay. Offer: audit steps diagram. */
(function () {
  var demo = document.querySelector('#example .demo');
  if (demo) {
    var es = [].slice.call(demo.querySelectorAll('.entry[data-link]'));
    var all = [].slice.call(demo.querySelectorAll('.entry[class*="k-"]'));
    function clear() { demo.classList.remove('focus'); all.forEach(function (x) { x.classList.remove('hl'); }); }
    es.forEach(function (e) {
      function on() { clear(); demo.classList.add('focus'); e.classList.add('hl'); e.dataset.link.split(' ').forEach(function (i) { var t = all[+i]; if (t) t.classList.add('hl'); }); }
      e.addEventListener('mouseenter', on); e.addEventListener('focus', on);
      e.addEventListener('mouseleave', clear); e.addEventListener('blur', clear);
    });
  }
  var flow = document.getElementById('flow');
  if (flow) {
    var text = [
      'We call your main line around midday and log whether a person picks up.',
      'We call once more after closing and log what happens: voicemail, an answering service, or nothing.',
      'We log whether any text reply reached the caller, and how fast.',
      'You get the log on one page. If there is a gap, we show how Lead Rescue would close it.'
    ];
    var st = [].slice.call(flow.querySelectorAll('.step')), det = flow.querySelector('.detail');
    function sel(n, focus) {
      st.forEach(function (b, i) {
        b.classList.toggle('on', i === n); b.classList.toggle('done', i < n);
        b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1;
      });
      flow.style.setProperty('--p', n / 3);
      det.textContent = text[n]; det.setAttribute('aria-labelledby', 'st' + n);
      det.classList.remove('swap'); void det.offsetWidth; det.classList.add('swap');
      if (focus) st[n].focus();
    }
    st.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(i); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, n = i;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % 4;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i + 3) % 4;
        else return;
        ev.preventDefault(); sel(n, true);
      });
    });
  }
})();

/* Polish pass: intro, live logo, menu, dial, example loop, film, phone demo. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav');

  /* Intro: mark builds in the centre, then glides into the navbar logo (first visit per tab session). */
  var intro = document.getElementById('intro');
  if (root.classList.contains('intro') && intro) {
    var t0 = Date.now(), done = false;
    var finish = function () {
      if (done) return; done = true;
      var from = intro.querySelector('.intro-mark').getBoundingClientRect();
      var to = nav.querySelector('.mark .rays').getBoundingClientRect();
      var s = to.width / from.width;
      var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      intro.classList.add('fly');
      intro.querySelector('.intro-mark').style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
      setTimeout(function () {
        root.classList.remove('intro');
        try { sessionStorage.setItem('caltis-intro', '1'); } catch (e) {}
      }, 880);
    };
    var go = function () { setTimeout(finish, Math.max(0, 1700 - (Date.now() - t0))); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
    setTimeout(finish, 3500); /* never hold the page longer than this */
    intro.addEventListener('click', finish);
  }

  /* Nav: "Systems" folds away after a little scroll. */
  var compact = false;
  function onScroll() {
    var c = scrollY > 80;
    if (c !== compact) { compact = c; nav.classList.toggle('compact', c); }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (mb && menu) {
    var setMenu = function (open) {
      mb.setAttribute('aria-expanded', open); menu.hidden = !open;
      mb.querySelector('.menu-txt').textContent = open ? 'Close' : 'Menu';
      document.body.classList.toggle('menu-open', open);
    };
    mb.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
  }

  /* Calibration dial (How it works): ring turns as it passes through the screen and leans toward the pointer, then settles. */
  var dial = document.querySelector('.dial');
  if (dial && !reduce) {
    var deg = dial.querySelector('.dial-deg'), txt = dial.querySelector('.dial-txt'), svg = dial.querySelector('.dial-svg');
    var lean = 0, scrollA = 0, timer;
    var paint = function () {
      var a = lean + scrollA;
      svg.style.setProperty('--ring', a.toFixed(1) + 'deg');
      svg.style.setProperty('--tilt', (-a * 0.35).toFixed(1) + 'deg');
      deg.textContent = (a >= 0 ? '+' : '') + a.toFixed(1) + '\u00B0';
      var off = Math.abs(a) > 0.4;
      dial.classList.toggle('adjust', off); txt.textContent = off ? 'Adjusting' : 'Calibrated';
      clearTimeout(timer);
      if (off) timer = setTimeout(function () { lean = 0; scrollA = 0; paint(); }, 1200);
    };
    addEventListener('scroll', function () {
      var r = dial.getBoundingClientRect(), mid = (r.top + r.height / 2) / innerHeight - 0.5;
      if (mid > -1 && mid < 1) { scrollA = mid * 40; paint(); }
    }, { passive: true });
    dial.addEventListener('pointermove', function (e) {
      var r = dial.getBoundingClientRect();
      lean = ((e.clientX - r.left) / r.width - 0.5) * 24; paint();
    });
    dial.addEventListener('pointerleave', function () { lean = 0; paint(); });
  }

  /* Hero headline: after a pause, the last words back up and retype, then return to the locked line. */
  var tw = document.querySelector('.type-txt'), h1 = document.querySelector('.hero h1');
  if (tw && !reduce) {
    /* First load: the whole line types out once, letter by letter (no layout shift: letters are revealed, not inserted). */
    var ci = 0;
    [document.querySelector('.type-a'), tw].forEach(function (el) {
      el.innerHTML = el.textContent.split('').map(function (ch) {
        return '<span class="ch" style="--c:' + (ci++) + '">' + (ch === ' ' ? ' ' : ch.replace('&', '&amp;').replace('<', '&lt;')) + '</span>';
      }).join('');
    });
    h1.classList.add('typed');
    var words = ['your business.', 'your shop.', 'your crew.', 'your hours.'], wi = 0;
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var cyc = async function () {
      await wait(ci * 55 + 300 + 4000);
      for (;;) {
        var cur = words[wi], next = words[(wi + 1) % words.length];
        h1.classList.add('typing-on');
        for (var n = cur.length; n > 5; n--) { tw.textContent = cur.slice(0, n - 1); await wait(45); }
        await wait(250);
        for (var m = 6; m <= next.length; m++) { tw.textContent = next.slice(0, m); await wait(85); }
        wi = (wi + 1) % words.length;
        await wait(wi === 0 ? 5200 : 1900);
        if (wi === 0) h1.classList.remove('typing-on');
        if (wi === 0) await wait(1800);
      }
    };
    cyc();
  }

  /* Cinema mode: the film rides in the floating panel from hero to Problem. */
  var floatEl = document.getElementById('float'), filmFig = document.querySelector('.film');
  var cineOK = matchMedia('(min-width:1024px) and (prefers-reduced-motion: no-preference)').matches && window.CSS && CSS.supports('animation-timeline', 'view()');
  if (floatEl && filmFig && cineOK) { floatEl.appendChild(filmFig); document.querySelector('.problem').classList.add('cine'); }

  /* Example: plays when in view, holds, fades, and plays again. Pauses off screen. */
  var demo = document.querySelector('#example .demo');
  if (demo) {
    if (reduce || !('IntersectionObserver' in window)) demo.classList.add('in');
    else {
      var loopT, vis = false;
      var cycle = function () {
        if (!vis) return;
        demo.classList.remove('out', 'in'); void demo.offsetWidth; demo.classList.add('in');
        loopT = setTimeout(function () {
          demo.classList.add('out');
          loopT = setTimeout(cycle, 700);
        }, 9500);
      };
      new IntersectionObserver(function (en) {
        var v = en[0].isIntersecting;
        if (v && !vis) { vis = true; cycle(); }
        else if (!v && vis) { vis = false; clearTimeout(loopT); }
      }, { threshold: 0.3 }).observe(demo);
    }
  }

  /* Story film: muted loop while on screen. Sound button (or a tap on the film) turns sound on and starts it
     from the beginning so the narration makes sense. Reduced motion or data saver: waits for a tap. */
  var fig = document.querySelector('.film'), film = document.getElementById('film');
  if (fig && film) {
    var conn = navigator.connection || {}, auto = !reduce && !conn.saveData, heard = false;
    var snd = fig.querySelector('.film-sound'), play = fig.querySelector('.film-play');
    var sync = function () {
      fig.classList.toggle('paused', film.paused);
      snd.textContent = film.muted ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', String(!film.muted));
    };
    film.addEventListener('play', sync); film.addEventListener('pause', sync); film.addEventListener('volumechange', sync); sync();
    var start = function () { film.preload = 'auto'; var p = film.play(); if (p && p.catch) p.catch(sync); };
    var toggleSound = function () {
      if (film.muted) {
        film.muted = false; film.volume = 1;
        if (!heard) { heard = true; film.currentTime = 0; }
        start();
      } else film.muted = true;
    };
    play.addEventListener('click', start);
    snd.addEventListener('click', toggleSound);
    film.addEventListener('click', function () { if (film.paused) start(); else toggleSound(); });
    if (auto && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else film.pause(); }, { threshold: 0.35 }).observe(film);
    }
  }

  /* Closing phone: missed call, text-back, the visitor taps a reply, the owner gets the alert. Loops. */
  var ph = document.getElementById('phone');
  if (ph) {
    var chat = ph.querySelector('.chat'), typing = ph.querySelector('.typing'), chips = ph.querySelector('.chips');
    var toast = ph.querySelector('.toast'), toastTxt = ph.querySelector('.toast-txt');
    var T = [], running = false, phVis = false;
    var later = function (f, ms) { T.push(setTimeout(f, reduce ? 0 : ms)); };
    var say = function (cls, text) { var b = document.createElement('div'); b.className = 'bubble ' + cls; b.textContent = text; chat.appendChild(b); };
    var reset = function () {
      T.forEach(clearTimeout); T = [];
      [].slice.call(chat.querySelectorAll('.bubble,.delivered')).forEach(function (b) { b.remove(); });
      chips.hidden = true; typing.classList.remove('on'); toast.classList.remove('on');
    };
    var answer = function (r) {
      chips.hidden = true; say('caller', r); var d = document.createElement('p'); d.className = 'delivered'; d.textContent = 'Delivered'; chat.appendChild(d);
      later(function () { toastTxt.textContent = 'Missed caller replied: “' + r + '”'; toast.classList.add('on'); }, 600);
      later(function () { toast.classList.remove('on'); typing.classList.add('on'); }, 2900);
      later(function () { typing.classList.remove('on'); say('shop', 'Got it. We will call you back shortly.'); }, 4000);
      if (!reduce) later(function () { if (phVis) run(); else running = false; }, 10000);
    };
    var run = function () {
      running = true; reset();
      later(function () { typing.classList.add('on'); }, 700);
      later(function () { typing.classList.remove('on'); say('shop', 'Hi, you just called [Shop]. We’re on a job and missed you. Need a repair or a quote? Reply here. Reply STOP to opt out.'); }, 1900);
      later(function () { chips.hidden = false; }, 2700);
      if (!reduce) later(function () { answer(chips.querySelector('button').dataset.r); }, 7500); /* auto-pick if nobody taps */
    };
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      T.forEach(clearTimeout); T = []; answer(b.dataset.r);
    });
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (en) {
        phVis = en[0].isIntersecting;
        if (phVis && !running) run();
      }, { threshold: 0.4 }).observe(ph);
    } else run();
  }
})();
