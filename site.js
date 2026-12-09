/* Caltis: small, dependency-free. Reveals sections as they scroll in, and loads/plays short
   muted clips only while visible (never on reduced-motion, data-saver or slow connections). */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var lean = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var els = [].slice.call(document.querySelectorAll('.reveal, .demo, .card[data-anim], [data-video]'));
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
    var rb = document.querySelector('.replay');
    if (rb) rb.addEventListener('click', function () {
      clear(); demo.classList.remove('in'); void demo.offsetWidth; demo.classList.add('in');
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
