/* 첫 화면 작은 단추 — 밝게·어둡게(다른 쪽과 같은 기억 'dn-mode') · 언어 고르기 · 메일 주소 복사
 * 움직이는 그림(main.js)이 못 떠도 이 셋은 따로 움직임 */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ── 밝게·어둡게: 처음엔 늘 밝게, 고른 것은 이 브라우저에만 기억 ── */
  var btns = [].slice.call(document.querySelectorAll('[data-mode-toggle]'));
  function cur() { return root.getAttribute('data-mode') === 'dark' ? 'dark' : 'light'; }
  function paint(m) {
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', m === 'dark' ? 'true' : 'false');
      var l = b.querySelector('.mode-t'); if (l) l.textContent = b.getAttribute('data-' + m);
      b.setAttribute('aria-label', b.getAttribute('data-aria') + ': ' + b.getAttribute('data-' + m));
    });
  }
  function set(m) {
    root.setAttribute('data-mode', m);
    try { localStorage.setItem('dn-mode', m); } catch (e) {}
    paint(m);
  }
  paint(cur());
  btns.forEach(function (b) { b.addEventListener('click', function () { set(cur() === 'dark' ? 'light' : 'dark'); }); });

  /* ── 언어 고르기: 다른 쪽과 같은 동작(단추로 열고, 바깥을 누르거나 Esc면 닫힘). 고른 언어 기억('dalnara-lang')·같은 창 이동은 lang.js ── */
  [].slice.call(document.querySelectorAll('.lang')).forEach(function (lg) {
    var b = lg.querySelector('.lang-b'), m = lg.querySelector('.lang-m');
    if (!b || !m) return;
    function set(open) { m.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); lg.classList.toggle('open', open); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(m.hidden); });
    document.addEventListener('click', function (e) { if (!m.hidden && !lg.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
    [].slice.call(m.querySelectorAll('[aria-current]')).forEach(function (x) { x.addEventListener('click', function () { set(false); }); });
  });

  /* ── 머리 줄: 글자를 아주 크게 키운 좁은 화면에서 단추가 화면 밖으로 나가면 '게임' 단추를 숨기고 여백을 줄임(그래도 넘치면 로고도) ── */
  var bar = document.getElementById('bar'), raf = 0;
  function over() { return bar.scrollWidth > bar.clientWidth + 1; }
  function fit() {
    raf = 0;
    bar.classList.remove('tight', 'tighter');
    if (over()) { bar.classList.add('tight'); if (over()) bar.classList.add('tighter'); }
  }
  function later() { if (!raf) raf = requestAnimationFrame(fit); }
  if (bar) {
    fit();
    addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(bar.querySelector('.bar-r'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  }

  /* ── 게임 줄: 손을 올리거나 초점을 두면 넓은 화면 오른쪽 먹 테두리의 화면이 그 게임으로(그림·영상은 고를 때 처음 받음) ── */
  var rowsG = [].slice.call(document.querySelectorAll('.g-row')), view = document.querySelector('.g-view');
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pick(li) {
    if (!view || !li || li.classList.contains('on')) return;
    rowsG.forEach(function (r) { r.classList.toggle('on', r === li); });
    var id = li.getAttribute('data-id');
    [].slice.call(view.querySelectorAll('.g-m')).forEach(function (f) {
      var me = f.getAttribute('data-id') === id, v = f.querySelector('video');
      if (me) {
        [].slice.call(f.querySelectorAll('[data-src]')).forEach(function (x) { x.setAttribute('src', x.getAttribute('data-src')); x.removeAttribute('data-src'); });
        if (v && v.getAttribute('data-poster')) { v.setAttribute('poster', v.getAttribute('data-poster')); v.removeAttribute('data-poster'); }
        if (v && !v.currentSrc) v.load();
        f.hidden = false;
        if (!calm) { f.classList.remove('swap'); void f.offsetWidth; f.classList.add('swap'); }
        if (v && !calm) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else {
        f.hidden = true;
        if (v) v.pause();
      }
    });
    var no = view.querySelector('.g-cap-no'), nm = view.querySelector('.g-cap-n');
    if (no) no.textContent = li.getAttribute('data-no');
    if (nm) nm.textContent = li.getAttribute('data-name');
  }
  rowsG.forEach(function (li) {
    li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pick(li); });
    li.addEventListener('focusin', function () { pick(li); });
  });
  if (rowsG[0] && view) {
    var c0 = view.querySelector('.g-cap-n'); if (c0) c0.textContent = rowsG[0].getAttribute('data-name');
    rowsG[0].classList.add('on');
  }

  /* ── 줄 밑 먹 선: 화면에 들어온 줄부터 그어짐(관찰기가 없는 브라우저는 처음부터 다 그어 둠) ── */
  var lines = [].slice.call(document.querySelectorAll('.g-row, .a-row, .l-list li'));
  if (window.IntersectionObserver && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    lines.forEach(function (l) { io.observe(l); });
  } else lines.forEach(function (l) { l.classList.add('in'); });

  /* ── 메일 주소 복사: 클립보드가 막힌 곳(미리보기 틀 등)에선 주소를 골라 두고 복사 명령으로 ── */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    var txt = b.getAttribute('data-copy'), msg = b.parentNode.querySelector('.copy-msg');
    var src = b.parentNode.querySelector('[data-copy-src]');
    function pick() {
      if (!src) return;
      var r = document.createRange(); r.selectNodeContents(src);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    function done(ok) {
      if (!ok) pick();
      if (msg) { msg.textContent = ''; msg.textContent = b.getAttribute(ok ? 'data-ok' : 'data-pick'); }
    }
    function legacy() {
      var ok = false;
      pick();
      try { ok = document.execCommand('copy'); } catch (er) {}
      done(ok);
    }
    var fp = document.featurePolicy || document.permissionsPolicy;
    var blocked = !navigator.clipboard || (fp && fp.allowsFeature && !fp.allowsFeature('clipboard-write'));
    if (blocked) { legacy(); return; }
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, legacy); } catch (er) { legacy(); }
  });
})();
