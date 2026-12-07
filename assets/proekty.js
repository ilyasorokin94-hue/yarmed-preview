/* 07.12.2026: проекты, фото и видео на весь экран по нажатию. Видео без звука: дорожки звука в файле нет, плеер тоже muted */
(function () {
  var lb = document.querySelector('.pjk-lb'); if (!lb) return;
  var im = lb.querySelector('img'), vd = lb.querySelector('video');
  function close() {
    lb.hidden = true; im.removeAttribute('src'); im.hidden = false;
    if (vd) { vd.pause(); vd.removeAttribute('src'); vd.load(); vd.hidden = true; }
    document.documentElement.style.overflow = '';
  }
  function open() { lb.hidden = false; document.documentElement.style.overflow = 'hidden'; }
  document.querySelectorAll('.pjk-ph').forEach(function (b) {
    b.addEventListener('click', function () { im.src = b.getAttribute('data-full'); im.alt = b.querySelector('img').alt; open(); });
  });
  document.querySelectorAll('[data-video]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!vd) return;
      im.hidden = true; vd.hidden = false; vd.muted = true; vd.src = b.getAttribute('data-video');
      open(); var p = vd.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  lb.addEventListener('click', function (e) { if (e.target !== vd) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
