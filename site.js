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
