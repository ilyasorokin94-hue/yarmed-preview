/* Страница «О компании» (04.12.2026): появление блоков, счётчики, линия пути, параллакс видео, просмотр писем.
   Битрикс: подключить на странице /about/ после script.js шаблона. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;
  if (!reduce && 'IntersectionObserver' in window) doc.classList.add('js-ok');

  // счётчики: от data-from до data-count
  function count(el) {
    var to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = null, dur = 1400;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // появление при прокрутке; соседи в одной сетке появляются по очереди
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  rv.forEach(function (el) {
    var sib = [].slice.call(el.parentNode.children).filter(function (x) { return x.classList.contains('rv'); });
    el.style.setProperty('--d', (Math.min(sib.indexOf(el), 5) * 0.08) + 's');
  });
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  var tl = document.querySelector('.ok-tl');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('on');
        e.target.querySelectorAll('[data-count]').forEach(count);
        if (e.target.hasAttribute('data-count')) count(e.target);
        if (tl && tl.contains(e.target)) {
          var on = tl.querySelectorAll('li.on').length, all = tl.children.length;
          tl.style.setProperty('--p', Math.round(on / all * 100) + '%');
        }
        io.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (el) { io.observe(el); });
    nums.forEach(function (el) { if (!el.closest('.rv')) io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('on'); });
    if (tl) tl.style.setProperty('--p', '100%');
  }

  // видео в «телефоне»: играет, только когда видно; лёгкий параллакс
  var vid = document.querySelector('.ok-vid'), ph = document.querySelector('[data-par]');
  if (vid) {
    if (reduce) { vid.removeAttribute('loop'); vid.setAttribute('controls', ''); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { vid.preload = 'auto'; var p = vid.play(); if (p && p.catch) p.catch(function () { vid.setAttribute('controls', ''); }); }
          else vid.pause();
        });
      }, { threshold: 0.3 }).observe(vid);
    }
  }
  // ролики в проектах: играют, только когда видны
  var vs = [].slice.call(document.querySelectorAll('.ok-v'));
  if (reduce) vs.forEach(function (v) { v.removeAttribute('loop'); v.setAttribute('controls', ''); });
  else if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { v.setAttribute('controls', ''); }); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    vs.forEach(function (v) { vio.observe(v); });
  }
  if (ph && !reduce) {
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        ph.style.transform = 'translateY(' + (y * -0.08) + 'px) rotate(' + (3 - y * 0.004) + 'deg)';
        tick = false;
      });
    }, { passive: true });
  }

  // просмотр письма
  var lb = document.getElementById('okLb');
  if (lb && lb.showModal) {
    var im = lb.querySelector('img'), cap = lb.querySelector('p b'), pdf = lb.querySelector('p a');
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-let]');
      if (!b) return;
      im.src = b.dataset.let; im.alt = 'Благодарственное письмо: ' + b.dataset.cap; cap.textContent = b.dataset.cap;
      if (b.dataset.pdf) { pdf.href = b.dataset.pdf; pdf.hidden = false; } else pdf.hidden = true;
      lb.showModal();
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });
  }
})();

/* 04.12.2026 (Илья): листалка отзывов на телефоне: счётчик, точки, стрелки, свайп */
(function () {
  document.querySelectorAll('.ok-ya-row').forEach(function (row) {
    var cards = row.querySelectorAll('.ok-ya'); var n = cards.length; if (n < 2) return;
    var nav = document.createElement('div'); nav.className = 'ok-ya-nav';
    nav.innerHTML = '<span class="ok-ya-cnt" aria-live="polite">1 / ' + n + '</span><span class="ok-ya-dots">' + Array(n + 1).join('<i></i>') +
      '</span><span class="ok-ya-ar"><button type="button" aria-label="Предыдущий отзыв">←</button><button type="button" aria-label="Следующий отзыв">→</button></span>';
    row.after(nav);
    var cnt = nav.querySelector('.ok-ya-cnt'), dots = nav.querySelectorAll('.ok-ya-dots i'), bt = nav.querySelectorAll('button');
    function cur() { var x = row.scrollLeft, best = 0, d = 1e9; cards.forEach(function (c, i) { var e = Math.abs(c.offsetLeft - row.offsetLeft - 16 - x); if (e < d) { d = e; best = i; } }); if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) best = n - 1; return best; }
    function upd() {
      nav.hidden = row.scrollWidth <= row.clientWidth + 4;
      var i = cur(); cnt.textContent = (i + 1) + ' / ' + n;
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      bt[0].disabled = i === 0; bt[1].disabled = i === n - 1;
    }
    function go(d) { var i = Math.max(0, Math.min(n - 1, cur() + d)); row.scrollTo({ left: cards[i].offsetLeft - row.offsetLeft - 16, behavior: 'smooth' }); }
    bt[0].addEventListener('click', function () { go(-1); }); bt[1].addEventListener('click', function () { go(1); });
    row.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd); upd();
  });
})();
