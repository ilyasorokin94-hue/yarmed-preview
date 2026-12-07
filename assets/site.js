window.LMIN = 100000;
/* ---------- Список «КП» и избранное: общее для главной и остальных страниц макета ----------
   Позиция списка: { id, name, kind, note, price (число или null, если цену уточнит менеджер), img, url, qty }.
   Хранится в браузере посетителя (localStorage), без регистрации. На Битриксе это корзина модуля «Интернет-магазин». */
(function () {
  const mem = {};
  const KEYS = { kp: 'ym-kp', fav: 'ym-fav', sent: 'ym-sent' };
  const read = k => { try { const v = localStorage.getItem(KEYS[k]); if (v) return JSON.parse(v); } catch (e) {} return mem[k] || (k === 'sent' ? null : []); };
  const write = (k, v) => { mem[k] = v; try { localStorage.setItem(KEYS[k], JSON.stringify(v)); } catch (e) {} dispatchEvent(new CustomEvent('ymstore', { detail: k })); };
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  /* тот же пример расчёта, что на главной: аванс 10 %, 36 месяцев */
  const lease = (price, n = 36, adv = 0.1, rate = 0.18) => { const s = price * (1 - adv); return Math.round(s * (1 / n + 0.014152) / 100) * 100; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const word = (n, one, few, many) => { const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many); };

  const YM = window.YM = {
    rub, lease, esc, word,
    kp: () => read('kp'),
    fav: () => read('fav'),
    inKp: id => read('kp').some(x => x.id === id),
    inFav: id => read('fav').some(x => x.id === id),
    /* добавить позиции; уже лежащие в списке не дублируются. Возвращает, сколько добавилось новых */
    addKp(items) {
      const A = window.YMALIAS || {}; items = items.map(it => A[it.id] ? Object.assign({}, it, A[it.id]) : it);
      const list = read('kp'); let added = 0;
      items.forEach(it => { if (!list.some(x => x.id === it.id)) { list.push(Object.assign({ qty: 1 }, it)); added++; } });
      write('kp', list); return added;
    },
    removeKp(id) { write('kp', read('kp').filter(x => x.id !== id)); },
    setQty(id, q) { write('kp', q < 1 ? read('kp').filter(x => x.id !== id) : read('kp').map(x => x.id === id ? Object.assign({}, x, { qty: Math.min(99, q) }) : x)); },
    clearKp() { write('kp', []); },
    toggleFav(it) {
      if ((window.YMALIAS || {})[it.id]) it = Object.assign({}, it, window.YMALIAS[it.id]);
      const list = read('fav'), on = list.some(x => x.id === it.id);
      write('fav', on ? list.filter(x => x.id !== it.id) : list.concat([it])); return !on;
    },
    setFav(list) { write('fav', list); },
    sum: list => list.reduce((a, x) => a + (x.price || 0) * (x.qty || 1), 0),
    unpriced: list => list.filter(x => !x.price).length,
    /* отправленный запрос: страница «Запрос отправлен» показывает его номер и состав */
    send(req) {
      const no = 'ЯМ-' + String(Date.now()).slice(-6);
      write('sent', Object.assign({ no, at: new Date().toISOString() }, req));
      return no;
    },
    sent: () => read('sent'),
    /* счётчики в шапке и нижней панели: любой элемент с data-cnt="kp" или data-cnt="fav" */
    paint() {
      const n = { kp: read('kp').length, fav: read('fav').length };
      document.querySelectorAll('[data-cnt]').forEach(c => { const v = n[c.dataset.cnt] || 0; c.textContent = v; c.hidden = !v; });
    }
  };
  addEventListener('ymstore', () => YM.paint());
  /* другая вкладка поменяла список: обновляем счётчики и здесь */
  addEventListener('storage', e => { if (Object.values(KEYS).includes(e.key)) dispatchEvent(new CustomEvent('ymstore', { detail: 'other' })); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => YM.paint()); else YM.paint();
})();
/* ---------- Страницы макета: КП, избранное, «Запрос отправлен», заглушки разделов ---------- */
(function () {
  const YM = window.YM, P = window.PRODUCTS || [], $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const byId = id => P.find(p => p.id === id);
  const item = p => ({ id: p.id, name: p.brand + ' ' + p.model, kind: p.kind || '', price: p.price || null, img: p.img, url: p.url });
  const ext = u => /^https?:/.test(u || '') ? ' target="_blank" rel="noopener"' : '';
  const page = document.body.dataset.page;

  /* общее: лист «Связаться», всплывающая подсказка, кнопки «в КП» на заглушках */
  const cs = $('#contactSheet');
  document.addEventListener('click', e => {
    if (e.target.closest('[data-contact]')) { e.preventDefault(); cs.showModal(); }
    if (cs.open && (e.target === cs || e.target.closest('[data-close]'))) cs.close();
    const k = e.target.closest('[data-ids]');
    if (k) { const t = k.dataset.kit || '', list = k.dataset.ids.split(',').map(byId).filter(Boolean).map(p => Object.assign(item(p), t ? { kind: (p.kind || '') + ', ' + t } : {})); const n = YM.addKp(list); toast(n ? 'В КП: +' + YM.word(n, 'позиция', 'позиции', 'позиций') : 'Комплект уже в КП'); }
    const a = e.target.closest('[data-add]');
    if (a) { const v = JSON.parse(a.dataset.add), list = [].concat(v); if (!Array.isArray(v)) { const A = window.YMALIAS || {}, ids = [v.id, (A[v.id] || {}).id].filter(Boolean); if (ids.some(i => YM.inKp(i))) { ids.forEach(i => YM.removeKp(i)); toast('Убрано из КП'); return; } } const n = YM.addKp(list); toast(n ? (list.length > 1 ? 'В КП: +' + YM.word(n, 'позиция', 'позиции', 'позиций') : 'Добавлено в КП') : 'Уже в КП'); }
  });
  let tt;
  function toast(text) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `<span>${YM.esc(text)}</span><a href="/kp/">Открыть КП</a>`;
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- КП ---------- */
  if (page === 'kp') {
    const list = $('#kpList'), empty = $('#kpEmpty'), withBox = $('#kpWith'), form = $('#kpForm');
    const WITH = {
      ustanovka: ['kompressor-lifedent-sa075', 'nakonechnik-nsk-s-max-m600l', 'avtoklav-castellini-c22', 'rentgen-myray-zen-x-hd'],
      avtoklav: ['avtoklav-melag-melatherm-10', 'kompressor-lifedent-sa075'],
      rentgen: ['rentgen-vatech-ezsensor-hd', 'rentgen-myray-zen-x-hd'],
      any: ['kompressor-lifedent-sa075', 'avtoklav-castellini-c22', 'nakonechnik-nsk-s-max-m600l', 'rentgen-vatech-ezsensor-hd']
    };
    if (location.hash === '#lease') form.lease.checked = true;
    function draw() {
      const items = YM.kp(), sum = YM.sum(items), un = YM.unpriced(items);
      empty.hidden = !!items.length;
      list.innerHTML = items.map(x => `<article class="kpi" data-id="${YM.esc(x.id)}">
        <a class="kpi-im" href="${YM.esc(x.url)}"${ext(x.url)}><img src="${YM.esc(x.img)}" alt=""></a>
        <div class="kpi-tx"><a class="kpi-nm" href="${YM.esc(x.url)}"${ext(x.url)}>${YM.esc(x.name)}</a><small>${YM.esc(x.kind)}</small></div>
        <div class="kpi-q" aria-label="Количество"><button type="button" data-q="-1" aria-label="Меньше">−</button><span>${x.qty || 1}</span><button type="button" data-q="1" aria-label="Больше">+</button></div>
        <div class="kpi-pr">${x.price ? `<b>${YM.rub(x.price * (x.qty || 1))}</b><small>${(x.qty || 1) > 1 ? YM.rub(x.price) + ' за шт.' : (x.price >= LMIN ? 'в лизинг от\u00a0' + YM.rub(YM.lease(x.price)) + '/\u2060мес' : '')}</small>` : '<span class="ask">Цену уточнит менеджер</span>'}</div>
        <button class="kpi-x" type="button" data-rm aria-label="Убрать из списка">✕</button></article>`).join('');
      $('#kpN').textContent = items.length ? 'В списке ' + YM.word(items.length, 'позиция', 'позиции', 'позиций') : 'Список пуст';
      $('#kpSum').textContent = sum ? YM.rub(sum) : items.length ? 'по запросу' : '—';
      $('#kpLease').textContent = sum >= LMIN ? 'в лизинг от\u00a0' + YM.rub(YM.lease(sum)) + '/\u2060мес, пример: аванс 10 %, 36 месяцев' : '';
      $('#kpUn').textContent = un && sum ? 'Без цены ' + YM.word(un, 'позиция', 'позиции', 'позиций') + ': её уточнит менеджер' : '';
      /* счёт только когда у всех позиций есть цена */
      const inv = $('#optInv'), canInv = items.length && !un;
      inv.classList.toggle('off', !canInv); inv.querySelector('input').disabled = !canInv;
      if (!canInv && inv.querySelector('input').checked) form.type.value = 'КП';
      $('#invHint').textContent = !items.length ? 'Сначала добавьте оборудование в список' : un ? 'Недоступен: цену части позиций уточнит менеджер' : 'Для юрлица по ценам сайта, без переписки';
      $('#whatL').firstChild.textContent = items.length ? 'Комментарий к запросу' : 'Что нужно подобрать';
      /* «С этим берут»: из того, чего ещё нет в списке */
      const has = new Set(items.map(x => x.id)), kinds = new Set(items.map(x => String(x.id).split('-')[0]));
      const ids = [...new Set([].concat(...['ustanovka', 'avtoklav', 'rentgen'].filter(k => kinds.has(k)).map(k => WITH[k]), items.length ? [] : WITH.any))].filter(id => !has.has(id));
      const sug = (ids.length ? ids : WITH.any.filter(id => !has.has(id))).map(byId).filter(Boolean).slice(0, 4);
      withBox.hidden = !sug.length;
      $('.kp-with-row', withBox).innerHTML = sug.map(p => `<div class="sug"><img src="${YM.esc(p.img)}" alt="" loading="lazy"><b>${YM.esc(p.brand + ' ' + p.model)}</b><small>${YM.esc(p.kind || '')}</small><span>${YM.rub(p.price)}</span><button type="button" data-sug="${p.id}">+ В КП</button></div>`).join('');
      $('#kpWithT').textContent = items.length ? 'С этим берут' : 'Чаще всего берут';
    }
    list.addEventListener('click', e => {
      const row = e.target.closest('.kpi'); if (!row) return;
      const id = row.dataset.id, x = YM.kp().find(i => i.id === id); if (!x) return;
      const q = e.target.closest('[data-q]'); if (q) YM.setQty(id, (x.qty || 1) + Number(q.dataset.q));
      if (e.target.closest('[data-rm]')) YM.removeKp(id);
    });
    withBox.addEventListener('click', e => { const b = e.target.closest('[data-sug]'); if (b) { const p = byId(b.dataset.sug); if (p) YM.addKp([item(p)]); } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const st = $('.status', form);
      if (!YM.kp().length && form.what.value.trim().length < 3) { st.textContent = 'Добавьте оборудование в список или опишите, что нужно подобрать.'; return; }
      if (form.contact.value.trim().length < 5) { st.textContent = 'Укажите телефон или почту, чтобы мы могли ответить.'; return; }
      if (!form.ok.checked) { st.textContent = 'Отметьте согласие на обработку данных.'; return; }
      YM.send({ type: form.type.value, items: YM.kp(), what: form.what.value.trim(), clinic: form.clinic.value.trim(), contact: form.contact.value.trim(), lease: form.lease.checked, from: 'страница КП' });
      YM.clearKp(); location.href = '/kp/sent/';
    });
    addEventListener('ymstore', draw); draw();
  }

  /* ---------- Избранное ---------- */
  if (page === 'fav' || page === 'favorites') {
    const grid = $('#favGrid'), empty = $('#favEmpty'), bar = $('#favBar'), msg = $('#favMsg');
    const HEART = '<svg class="ico" style="width:20px;height:20px"><use href="#i-heart"/></svg>';
    /* ссылка от коллеги: ?ids=… показывает его список и предлагает сохранить */
    const shared = (new URLSearchParams(location.search).get('ids') || '').split(',').map(byId).filter(Boolean).map(item);
    if (shared.length) {
      const box = $('#favShared'); box.hidden = false;
      $('b', box).textContent = 'Список от коллеги: ' + YM.word(shared.length, 'позиция', 'позиции', 'позиций');
      $('[data-save]', box).addEventListener('click', () => {
        const mine = YM.fav(); YM.setFav(mine.concat(shared.filter(s => !mine.some(m => m.id === s.id))));
        history.replaceState(null, '', location.pathname); box.hidden = true; msg.textContent = 'Список сохранён в вашем избранном';
      });
    }
    function draw() {
      const items = YM.fav();
      empty.hidden = !!items.length; bar.hidden = !items.length;
      grid.innerHTML = items.map(x => { const on = YM.inKp(x.id); return `<article class="fc" data-id="${YM.esc(x.id)}">
        <button class="fav-x" type="button" data-unfav aria-label="Убрать из избранного">${HEART}</button>
        <a href="${YM.esc(x.url)}"${ext(x.url)}><img src="${YM.esc(x.img)}" alt="" loading="lazy"></a>
        <a class="fc-nm" href="${YM.esc(x.url)}"${ext(x.url)}>${YM.esc(x.name)}</a><small>${YM.esc(x.kind)}</small>
        <span class="fc-pr">${x.price ? YM.rub(x.price) : 'цена по запросу'}</span>${x.price >= LMIN ? `<span class="fc-lz">в лизинг от\u00a0${YM.rub(YM.lease(x.price))}/\u2060мес</span>` : ''}
        <div class="fc-acts"><button class="btn ${on ? 'line on' : 'grad'}" type="button" data-tokp>${on ? 'В КП ✓' : 'В КП'}</button><button class="hrt" type="button" data-unfav aria-label="Убрать из избранного">${HEART}</button></div></article>`; }).join('');
    }
    grid.addEventListener('click', e => {
      const c = e.target.closest('.fc'); if (!c) return;
      const x = YM.fav().find(i => i.id === c.dataset.id); if (!x) return;
      if (e.target.closest('[data-unfav]')) YM.toggleFav(x);
      if (e.target.closest('[data-tokp]')) { YM.inKp(x.id) ? YM.removeKp(x.id) : YM.addKp([x]); }
    });
    $('#favAll').addEventListener('click', () => { const n = YM.addKp(YM.fav()); toast(n ? 'В КП: +' + YM.word(n, 'позиция', 'позиции', 'позиций') : 'Избранное уже в КП'); });
    $('#favShare').addEventListener('click', () => {
      const ids = YM.fav().map(x => x.id).filter(byId);
      const url = location.href.split(/[?#]/)[0] + '?ids=' + ids.join(',');
      const done = () => { msg.textContent = 'Ссылка скопирована. Её можно отправить владельцу клиники или врачу.'; };
      if (navigator.share) navigator.share({ title: 'Оборудование ЯрМед', url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => { msg.textContent = url; });
      else msg.textContent = url;
    });
    addEventListener('ymstore', draw); draw();
  }

  /* ---------- Запрос отправлен ---------- */
  if (page === 'sent') {
    const r = YM.sent();
    if (!r) { $('#sentNo').closest('p').textContent = 'Здесь появится подтверждение, когда вы отправите запрос.'; $('#sentCard').hidden = true; }
    else {
      $('#sentNo').textContent = r.no;
      $('#sentH').textContent = r.type === 'Звонок' ? 'Заявка на звонок принята' : r.type === 'Расчёт проекта' ? 'Запрос на расчёт отправлен' : 'Запрос отправлен';
      const rows = [['Что прислать', r.type === 'Счёт' ? 'Счёт на оплату' : r.type === 'КП' ? 'Коммерческое предложение' : r.type], ['Клиника или ИНН', r.clinic], ['Контакт', r.contact], ['Запрос', r.what], ['Расчёт лизинга', r.lease ? 'нужен' : ''], ['Проект', r.project]].filter(x => x[1]);
      const items = r.items || [], sum = YM.sum(items);
      $('#sentCard').innerHTML = `<dl>${rows.map(x => `<dt>${x[0]}</dt><dd>${YM.esc(x[1])}</dd>`).join('')}</dl>` + items.map(x => `<div class="sent-it"><img src="${YM.esc(x.img)}" alt=""><span>${YM.esc(x.name)}${(x.qty || 1) > 1 ? ' × ' + x.qty : ''}</span><em>${x.price ? YM.rub(x.price * (x.qty || 1)) : 'по запросу'}</em></div>`).join('')
        + (sum ? `<div class="sent-it"><span></span><span><b>Итого</b></span><em>${YM.rub(sum)}</em></div>` : '');
    }
  }

  /* ---------- Расчёт проекта (услуга «под ключ»): своя форма, список КП прикладывается ---------- */
  const pf = $('#projForm');
  if (pf) {
    const att = $('#projKp'), n = YM.kp().length;
    if (n) att.textContent = 'К заявке приложим ваш список КП: ' + YM.word(n, 'позиция', 'позиции', 'позиций') + '.';
    pf.addEventListener('submit', e => {
      e.preventDefault();
      const st = $('.status', pf);
      if (pf.contact.value.trim().length < 5) { st.textContent = 'Укажите телефон или почту, чтобы мы могли ответить.'; return; }
      if (!pf.ok.checked) { st.textContent = 'Отметьте согласие на обработку данных.'; return; }
      const project = [pf.city.value.trim(), pf.area.value ? pf.area.value + ' м²' : '', pf.stage.value].filter(Boolean).join(', ');
      YM.send({ type: 'Расчёт проекта', items: YM.kp(), project, contact: pf.contact.value.trim(), from: 'страница «Стоматология под ключ»' });
      location.href = '/kp/sent/';
    });
  }

  /* ---------- Лизинг: примеры платежа ---------- */
  $$('[data-lease]').forEach(el => { el.textContent = 'от ' + YM.rub(YM.lease(Number(el.dataset.lease))) + '/\u2060мес'; });
})();
/* ---------- Шаблоны каталога: фильтр раздела, избранное, галерея и исполнения карточки ----------
   На Битриксе фильтр делает компонент bitrix:catalog.smart.filter, здесь та же логика в браузере. */
(function () {
  const YM = window.YM, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  /* избранное: кнопки с data-fav на списке и в карточке */
  function paintFav() { $$('[data-fav]').forEach(b => { const it = JSON.parse(b.dataset.fav); b.setAttribute('aria-pressed', YM.inFav(it.id) ? 'true' : 'false'); }); }
  function paintKp() { $$('[data-add]').forEach(b => { const it = JSON.parse(b.dataset.add); const on = YM.inKp(it.id); b.classList.toggle('on', on); if (b.dataset.l) b.lastChild.textContent = on ? 'В списке КП ✓' : b.dataset.l; }); }
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]');
    if (f) { e.preventDefault(); YM.toggleFav(JSON.parse(f.dataset.fav)); }
  });
  $$('[data-add]').forEach(b => { b.dataset.l = b.textContent; b.textContent = ''; b.append(document.createTextNode(b.dataset.l)); });
  addEventListener('ymstore', () => { paintFav(); paintKp(); });
  paintFav(); paintKp();

  /* ---------- раздел и подборки: фильтр ---------- */
  const grid = $('#grid');
  if (grid) {
    const cards = $$('.kc', grid), form = $('#flt'), cnt = $('#cntT'), more = $('#more'), chosen = $('#chosen'), sort = $('#sort');
    const PAGE = +grid.dataset.page || 18; let shown = PAGE;
    const PR = {}; $$('input[name=price]', form).forEach(i => (PR[i.value] = [+i.dataset.min, +i.dataset.max]));
    const get = () => { const v = {}; $$('input:checked', form).forEach(i => (v[i.name] = v[i.name] || []).push(i.value)); return v; };
    const fits = (c, v, skip) => Object.keys(v).every(k => {
      if (k === skip) return true;
      const d = c.dataset;
      if (k === 'price') return v[k].some(r => +d.pr > 0 && +d.pr >= PR[r][0] && +d.pr < PR[r][1]);
      return v[k].some(x => (d[k] || '').split(' ').includes(x));
    });
    function run(keep) {
      const v = get();
      if (!keep) shown = PAGE;
      /* сортировка */
      const s = sort.value, arr = cards.slice().sort((a, b) => s === 'asc' ? a.dataset.pr - b.dataset.pr : s === 'desc' ? b.dataset.pr - a.dataset.pr : a.dataset.rank - b.dataset.rank);
      arr.forEach(c => grid.appendChild(c));
      const help = $('.help', grid); if (help) grid.insertBefore(help, arr.filter(c => fits(c, v))[6] || null);
      let n = 0;
      arr.forEach(c => { const ok = fits(c, v); if (ok) n++; c.hidden = !ok || n > shown; });
      $('.empty-f', grid).hidden = !!n;
      cnt.textContent = YM.word(n, 'модель', 'модели', 'моделей');
      more.hidden = n <= shown; more.querySelector('span').textContent = Math.min(PAGE, n - shown);
      /* счётчики у пунктов: сколько будет, если отметить */
      $$('.fo', form).forEach(l => { const i = $('input', l), k = i.name; const m = cards.filter(c => fits(c, Object.assign({}, v, { [k]: [i.value] }), null) ).length; l.querySelector('small').textContent = m; l.classList.toggle('off', !m && !i.checked); });
      chosen.innerHTML = $$('input:checked', form).map(i => `<button type="button" data-un="${i.name}:${i.value}">${YM.esc(i.closest('.fo').dataset.t)} ✕</button>`).join('');
      $('#fgo span').textContent = n;
    }
    form.addEventListener('change', () => run());
    sort.addEventListener('change', () => run(true));
    chosen.addEventListener('click', e => { const b = e.target.closest('[data-un]'); if (!b) return; const [k, val] = b.dataset.un.split(':'); const i = $(`input[name="${k}"][value="${val}"]`, form); if (i) { i.checked = false; run(); } });
    $('#freset').addEventListener('click', () => { $$('input:checked', form).forEach(i => (i.checked = false)); run(); });
    more.addEventListener('click', () => { shown += PAGE; run(true); });
    /* телефон: фильтр во весь экран */
    const fb = $('#fbtn'); if (!$('fieldset', form)) fb.hidden = true;
    fb.addEventListener('click', () => { form.classList.add('open'); document.body.style.overflow = 'hidden'; });
    $$('[data-fclose]').forEach(b => b.addEventListener('click', () => { form.classList.remove('open'); document.body.style.overflow = ''; grid.scrollIntoView({ block: 'start' }); }));
    run();
  }

  /* ---------- карточка: галерея ---------- */
  const main = $('#pdMain');
  if (main) {
    $$('.pd-th [data-src]').forEach(b => b.addEventListener('click', () => { main.src = b.dataset.src; $$('.pd-th [aria-current]').forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); }));
  }

  /* ---------- карточка: исполнение меняет цену, лизинг и то, что кладём в КП ---------- */
  const vf = $('#pdVar');
  if (vf) {
    const buy = $$('[data-buy]');
    const set = () => {
      const i = $('input:checked', vf), it = JSON.parse(i.dataset.item);
      $$('[data-price]').forEach(el => (el.textContent = it.price ? YM.rub(it.price) : 'Цена по запросу'));
      $$('[data-lz]').forEach(el => (el.textContent = it.price >= (window.LMIN || 100000) ? 'в лизинг от\u00a0' + YM.rub(YM.lease(it.price)) + '/\u2060мес' : ''));
      buy.forEach(b => { b.dataset.add = JSON.stringify(it); });
      $$('[data-fav].pd-fav').forEach(b => { b.dataset.fav = JSON.stringify(it); });
      paintFav(); paintKp();
    };
    vf.addEventListener('change', set); set();
  }

  /* ---------- карточка: подсветка пункта меню разделов и нижняя панель покупки ---------- */
  const nav = $('.pd-nav');
  if (nav && 'IntersectionObserver' in window) {
    const links = $$('a', nav), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.pd-sec').forEach(s => io.observe(s));
    const bb = $('.buybar'), box = $('.pd-buy');
    if (bb && box) new IntersectionObserver(es => bb.classList.toggle('hide', es[0].isIntersecting)).observe(box);
  }
})();
/* ---------- поиск по каталогу: общий движок (04.12.2026) ----------
   Работает по индексу window.YMS (/assets/ymsearch.js): p — товары, s — разделы, b — бренды.
   Строка товара: [название, вид, бренд, адрес, превью, цена, фото плитки, страна, код позиции КП, вид для КП, «от», раздел, подраздел].
   Понимает: окончания («автоклавы», «установок»), бренды кириллицей («стерн вебер», «майрей»),
   частые синонимы («кт», «кресло», «стерилизатор»), запрос в другой раскладке («fdnjrkfd» → «автоклав»),
   модель с пробелом или дефисом («s 380», «sw17»). Используют: окно поиска на внутренних страницах,
   выпадающий поиск главной и страница результатов /search/. */
(function () {
  if (window.YMFIND) return;
  const fold = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[\u00e0-\u024f]/g, c => c.normalize('NFD')[0]);   /* ä → a, кириллицу («й») не трогаем */
  /* «s 380», «sw-17» → «s380», «sw17»: модель ищется слитно и раздельно */
  const glue = s => s.replace(/(^|\s)([a-z]{1,4}) (?=\d)/g, '$1$2');
  const norm = s => fold(s).replace(/&/g, ' ').replace(/[^a-zа-я0-9]+/g, ' ').trim();
  const STOP = new Set('для и с со на в во по от до к из под над а или the of'.split(' '));
  /* бренды и слова кириллицей → как в каталоге */
  const ALIAS = {
    'стерн': 'stern', 'штерн': 'stern', 'вебер': 'weber', 'вeбер': 'weber', 'майрей': 'myray', 'майрэй': 'myray', 'мирей': 'myray', 'майрай': 'myray',
    'кастеллини': 'castellini', 'кастелини': 'castellini', 'каво': 'kavo', 'нск': 'nsk', 'мелаг': 'melag', 'меркурий': 'mercury', 'меркури': 'mercury',
    'дюрр': 'durr', 'дюр': 'durr', 'дрегер': 'drager', 'драгер': 'drager', 'лайфдент': 'lifedent', 'ревилайн': 'revyline', 'эйтис': 'eighteeth',
    'восон': 'woson', 'вузон': 'woson', 'сирона': 'sirona', 'дентсплай': 'dentsply', 'генорей': 'genoray', 'генорэй': 'genoray', 'ромакс': 'romax',
    'эком': 'ekom', 'евронда': 'euronda', 'эуронда': 'euronda', 'хакори': 'hakori', 'миндрей': 'mindray', 'антос': 'anthos', 'ватек': 'vatech',
    'ватеч': 'vatech', 'зумакс': 'zumax', 'руньес': 'runyes', 'раньес': 'runyes', 'саешин': 'saeshin', 'каттани': 'cattani', 'катани': 'cattani',
    'моком': 'mocom', 'карестрим': 'carestream', 'кэрстрим': 'carestream', 'морита': 'morita', 'ньютом': 'newtom', 'цейс': 'zeiss',
    'цейсс': 'zeiss', 'вудпекер': 'woodpecker', 'планмека': 'planmeca', 'актеон': 'acteon', 'медит': 'medit', 'филипс': 'philips', 'ультрадент': 'ultradent',
    'эмс': 'ems', 'гиперион': 'hyperion', 'хиперион': 'hyperion', 'скема': 'skema', 'эскема': 'skema', 'зен': 'zen', 'пана': 'pana', 'макс': 'max',
    'шайнинг': 'shining', 'медерго': 'medergo', 'бова': 'bowa', 'аджакс': 'ajax', 'аякс': 'ajax', 'тоси': 'tosi', 'шиллер': 'schiller',
    'ойропа': 'europa', 'европа': 'europa', 'мастерторк': 'mastertorque', 'мастер': 'master', 'лакс': 'lux', 'люкс': 'lux',
  };
  /* синонимы: слово находит товар, если в нём есть любое из перечисленного */
  const SYN = {
    'кт': ['томограф', 'кт'], 'клкт': ['томограф', 'клкт'], '3д': ['3d', 'томограф'], 'кресло': ['установк', 'кресл'], 'юнит': ['установк'],
    'стерилизатор': ['автоклав', 'стерилизатор'], 'бормашина': ['микромотор', 'установк'], 'турбина': ['турбин'], 'опг': ['ортопантомограф'],
    'пантомограф': ['ортопантомограф', 'пантомограф'], 'панорамный': ['ортопантомограф', 'панорам'], 'визиограф': ['радиовизиограф', 'визиограф'],
    'слюноотсос': ['аспирац', 'слюноотсос'], 'отсос': ['аспирац', 'отсасыват'], 'сканер': ['сканер'], 'лупы': ['луп'], 'лупа': ['луп'],
    'скалер': ['скалер'], 'эндомотор': ['эндомотор'], 'компрессор': ['компрессор'], 'рентген': ['рентген', 'томограф', 'ортопантомограф', 'визиограф'],
  };
  const EN = 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.`', RU = 'йцукенгшщзхъфывапролджэячсмитьбюё';
  const swap = (s, a, b) => s.split('').map(ch => { const i = a.indexOf(ch); return i < 0 ? ch : b[i]; }).join('');
  const stem = w => /\d/.test(w) || w.length <= 4 ? w : w.slice(0, Math.max(4, Math.ceil(w.length * 0.75)));

  let SRC = null, ROWS = [];
  function load() {
    const S = window.YMS; if (!S || S === SRC) return; SRC = S;
    ROWS = (S.p || []).map((r, i) => {
      const nm = norm(r[0]), all = glue(norm([r[0], r[1], r[2], r[11] || ''].join(' ')));
      return { r, i, nm: ' ' + glue(nm) + ' ' + nm + ' ', kind: ' ' + norm(r[1] + ' ' + (r[11] || '')) + ' ', all: ' ' + all + ' ' + norm([r[0], r[2]].join(' ')) + ' ', brand: fold(r[2]) };
    });
  }
  /* слово запроса → варианты, любой из которых должен найтись */
  function alts(w) {
    if (ALIAS[w]) return [ALIAS[w]];   /* бренд кириллицей: ищем только латинское написание, иначе «стерн» найдёт «стерилизацию» */
    const out = new Set([w]);
    (SYN[w] || SYN[stem(w)] || []).forEach(x => out.add(x));
    Object.keys(SYN).forEach(k => { if (k.length > 4 && w.length > 4 && stem(w) === stem(k)) SYN[k].forEach(x => out.add(x)); });
    return [...out].map(stem);
  }
  /* насколько хорошо слово находится в тексте: 3 — целое слово, 2 — начало слова, 1 — внутри модели (цифры) */
  function hit(text, a) {
    let best = 0;
    for (const s of a) {
      if (text.includes(' ' + s + ' ')) return 3;
      if (text.includes(' ' + s)) best = Math.max(best, 2);
      else if (/\d/.test(s) && s.length > 1 && text.includes(s)) best = Math.max(best, 1);
    }
    return best;
  }
  const PRIO = { 'stern weber': 3, 'myray': 2, 'castellini': 1 };
  function run(q) {
    const words = glue(norm(q)).split(' ').filter(w => w && !STOP.has(w));
    const sig = words.filter(w => w.length > 1 || /\d/.test(w));
    const use = (sig.length ? sig : words);
    if (!use.length) return null;
    const A = use.map(alts), wantAnthos = use.some(w => w.startsWith('anth') || w.startsWith('антос'));
    const scored = [];
    for (const x of ROWS) {
      let s = 0, n = 0, inName = 0, inKind = 0;
      A.forEach(a => { const h = hit(x.all, a); if (h) { n++; s += h; if (hit(x.nm, a)) inName++; if (hit(x.kind, a)) inKind++; } });
      /* вид товара важнее упоминания в названии: «установка» — сначала установки, а не компрессоры «для установок» */
      if (n) scored.push({ x, n, s: s + inName * 2 + inKind * 3 });
    }
    const full = scored.filter(o => o.n === A.length);
    const list = full.length ? full : (A.length > 1 ? scored.filter(o => o.n >= A.length - 1) : []);
    list.sort((a, b) => b.n - a.n || b.s - a.s
      || (b.x.r[5] > 0) - (a.x.r[5] > 0)
      || (!wantAnthos && ((a.x.brand === 'anthos') - (b.x.brand === 'anthos')))
      || (PRIO[b.x.brand] || 0) - (PRIO[a.x.brand] || 0)
      || a.x.i - b.x.i);
    const ok = name => { const t = ' ' + norm(name) + ' '; return A.every(a => hit(t, a)); };
    const S = SRC || { s: [], b: [] };
    return { prods: list.map(o => o.x.r), partial: !full.length && list.length > 0, words: use,
             secs: (S.s || []).filter(r => ok(r[0])).slice(0, 6), brands: (S.b || []).filter(r => ok(r[0])).slice(0, 4) };
  }
  /* поиск с подстраховкой: если ничего нет, пробуем другую раскладку */
  function find(q) {
    load();
    const r = run(q); if (!r) return null;
    if (r.prods.length || r.secs.length || r.brands.length) return Object.assign(r, { q });
    const f = fold(q), alt = /[a-z]/.test(f) && !/[а-я]/.test(f) ? swap(f, EN, RU) : /[а-я]/.test(f) && !/[a-z]/.test(f) ? swap(f, RU, EN) : '';
    if (alt) { const r2 = run(alt); if (r2 && (r2.prods.length || r2.secs.length || r2.brands.length)) return Object.assign(r2, { q: alt, fixed: true }); }
    return Object.assign(r, { q });
  }
  /* запрос в другой раскладке для поиска главной (у неё своя выдача) */
  function fix(q) {
    load(); const r = run(q); if (r && (r.prods.length || r.secs.length || r.brands.length)) return q;
    const x = find(q); return x && x.fixed ? x.q : q;
  }
  window.YMFIND = { find, fix, norm, alts, hit, stem, ready: () => { load(); return ROWS.length > 0; } };
})();
/* ---------- Новый сайт: меню каталога, поиск, сцена раздела, фильтр брендов по стране ----------
   На Битриксе: меню каталога — bitrix:menu (шаблон yarmed_mega), поиск — bitrix:search.title. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const YM = window.YM;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- меню каталога ---------- */
  const mega = $('#mega'), mbtn = $('#megaBtn');
  if (mega && window.YMMEGA && !mega.children.length) mega.innerHTML = window.YMMEGA;
  if (mega) {
    const open = on => { mega.hidden = !on; mbtn && mbtn.setAttribute('aria-expanded', on ? 'true' : 'false'); document.body.classList.toggle('mg-open', on); };
    // 03.12.2026: на компьютере кнопка «Каталог» открывает блок как на главной (#cdrop), панель #mega остаётся для телефона
    const cd = $('#cdrop');
    // 03.12.2026 (Илья): и на компьютере, и на телефоне каталог открывается как на главной: разделы с фото и ценами (#cdrop)
    const openCd = on => { cd.hidden = !on; mbtn && mbtn.setAttribute('aria-expanded', on ? 'true' : 'false'); document.body.classList.toggle('cd-open', on); if (on) cd.scrollTop = 0; };
    if (cd) {
      const tog = e => { e.preventDefault(); e.stopPropagation(); openCd(cd.hidden); };
      mbtn && mbtn.addEventListener('click', tog);
      $$('[data-mega]').forEach(b => b.addEventListener('click', tog));
      $$('[data-cd-close]', cd).forEach(b => b.addEventListener('click', () => openCd(false)));
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cd.hidden) { openCd(false); mbtn && mbtn.focus(); } });
      document.addEventListener('click', e => { if (e.isTrusted && !cd.hidden && !e.target.closest('#cdrop')) openCd(false); });
    } else {
      mbtn && mbtn.addEventListener('click', () => open(mega.hidden));
      $$('[data-mega]').forEach(b => b.addEventListener('click', () => { open(mega.hidden); scrollTo({ top: 0 }); }));
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mega.hidden) open(false); });
    document.addEventListener('click', e => { if (!mega.hidden && !e.target.closest('#mega, #megaBtn, [data-mega]')) open(false); });
    const show = i => { $$('.mg-i', mega).forEach(a => a.toggleAttribute('aria-current', a.dataset.pane === i)); $$('.mg-p', mega).forEach(p => (p.hidden = p.dataset.p !== i)); };
    $$('.mg-i', mega).forEach(a => {
      a.addEventListener('mouseenter', () => { if (matchMedia('(min-width: 1024px)').matches) show(a.dataset.pane); });
      a.addEventListener('focus', () => show(a.dataset.pane));
    });
  }

  /* ---------- поиск по каталогу ---------- */
  const dlg = $('#srch'), q = $('#srchQ'), res = $('#srchRes'), hint = $('#srchHint');
  let S = { p: [], s: [], b: [] }, P = [];
  const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
  const ymsUse = () => { if (window.YMS && S !== window.YMS) { S = window.YMS; P = S.p.map(r => ({ r, k: norm(r[0] + ' ' + r[1] + ' ' + r[2]) })); } };
  const ymsLoad = () => {   /* индекс каталога грузится, только когда открывают поиск (skorost.py) */
    ymsUse(); if (window.YMS || ymsLoad.on || !dlg || !dlg.dataset.idx) return; ymsLoad.on = 1;
    const el = document.createElement('script'); el.src = dlg.dataset.idx; el.async = true;
    el.onload = () => { ymsUse(); if (q && q.value) draw(); }; el.onerror = () => { ymsLoad.on = 0; };
    document.head.appendChild(el);
  };
  function find(text) {
    ymsLoad();
    const words = norm(text).split(' ').filter(Boolean);
    if (!words.length) return null;
    /* 04.12.2026: общий движок поиска (/assets/ymfind.js): окончания, бренды кириллицей, раскладка */
    if (window.YMFIND && window.YMS) { const r = window.YMFIND.find(text); return { secs: r.secs.slice(0, 4), brands: r.brands.slice(0, 3), prods: r.prods.slice(0, 7), total: r.prods.length, q: r.q, fixed: r.fixed }; }
    const hit = k => words.every(w => k.includes(w));
    const secs = S.s.filter(r => hit(norm(r[0]))).slice(0, 4), brands = S.b.filter(r => hit(norm(r[0]))).slice(0, 3);
    const prods = P.filter(x => hit(x.k)).slice(0, 8).map(x => x.r);
    return { secs, brands, prods, total: P.filter(x => hit(x.k)).length };
  }
  function draw() {
    const r = find(q.value);
    hint.hidden = !!r;
    if (!r) { res.innerHTML = ''; return; }
    if (!r.secs.length && !r.brands.length && !r.prods.length) { res.innerHTML = `<p class="sr-none">Ничего не нашли по «${YM.esc(q.value)}». Напишите модель иначе или <button type="button" data-contact>спросите менеджера</button>: подберём аналог.</p>`; return; }
    const chips = r.brands.map(b => `<a class="sr-chip b" href="${b[1]}">${YM.esc(b[0])}</a>`).concat(r.secs.map(s => `<a class="sr-chip" href="${s[1]}">${YM.esc(s[0])}</a>`)).join('');
    res.innerHTML = (chips ? `<div class="sr-chips">${chips}</div>` : '') + `<div class="sr-list">` + r.prods.map(p => `<a class="sr-p" href="${p[3]}">${p[4] ? `<img src="${p[4]}" alt="" loading="lazy">` : '<span></span>'}<span><b>${YM.esc(p[0])}</b><small>${YM.esc(p[2] || '')}, ${YM.esc(p[1])}</small></span><em>${p[5] ? YM.rub(p[5]) : 'по запросу'}</em></a>`).join('') + `</div>` + (r.fixed ? `<p class="sr-more">Показаны результаты по запросу «${YM.esc(r.q)}»</p>` : '')
      + `<a class="sr-all" href="/search/?q=${encodeURIComponent(q.value.trim())}"><b>${r.total > r.prods.length ? 'Все результаты: ' + r.total : 'Открыть результаты списком'}</b><span>с ценами и фильтром по виду</span></a>`;
  }
  if (dlg) {
    $$('[data-search]').forEach(b => b.addEventListener('pointerenter', ymsLoad, { once: true }));
    $$('[data-search]').forEach(b => b.addEventListener('click', () => { ymsLoad(); dlg.showModal(); setTimeout(() => q.focus(), 30); }));
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); if (e.target.closest('[data-contact]')) dlg.close(); });
    q.addEventListener('input', draw);
    /* Enter: страница результатов со всеми найденными моделями */
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && q.value.trim()) { e.preventDefault(); location.href = '/search/?q=' + encodeURIComponent(q.value.trim()); } });
    $$('button', hint).forEach(b => b.addEventListener('click', () => { q.value = b.textContent; draw(); q.focus(); }));
  }

  /* ---------- сцена на первом экране раздела: передний план сменяется сам, лёгкий параллакс ---------- */
  $$('[data-stage]').forEach(st => {
    const items = $$('.st-i', st); if (items.length < 2) { items.forEach(i => i.classList.add('front')); return; }
    let cur = 0, t;
    const cap = $('.st-tag', st);
    const set = i => {
      cur = i; items.forEach((el, j) => { const pos = (j - i + items.length) % items.length; el.dataset.pos = pos; });
      if (cap && cap.getAttribute('href') !== items[i].getAttribute('href')) {
        cap.classList.add('swap');
        setTimeout(() => { cap.href = items[i].getAttribute('href'); cap.querySelector('b').textContent = items[i].dataset.cap; cap.querySelector('span').textContent = items[i].dataset.pr; cap.classList.remove('swap'); }, 250);
      }
    };
    set(0);
    const go = () => { t = setTimeout(() => { set((cur + 1) % items.length); go(); }, 4200); };
    if (!reduce) go();
    items.forEach((el, j) => el.addEventListener('mouseenter', () => { clearTimeout(t); set(j); }));
    st.addEventListener('mouseleave', () => { if (!reduce) { clearTimeout(t); go(); } });
    if (!reduce) st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); st.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); st.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); });
  });

  /* ---------- 03.12.2026 верх раздела «по кругу»: модели сами сдвигаются по кольцу, листаются пальцем ----------
     Передняя карточка открывает товар, боковая сначала выезжает вперёд. ?hero=lenta: те же карточки лентой,
     ?pauza=1000: другая пауза между шагами (мс). Автопрокрутка стоит, пока блок не виден, под курсором и после касания. */
  $$('[data-orb]').forEach(orb => {
    const ring = $('.orb-ring', orb), cards = $$('.orb-c', orb), dots = $$('.orb-d', orb), n = cards.length;
    if (n < 2) return;
    const qs = new URLSearchParams(location.search);
    const mode = orb.dataset.mode = qs.get('hero') === 'lenta' ? 'lenta' : 'krug';
    const HOLD = Math.min(8000, Math.max(500, +qs.get('pauza') || 1700)), MOVE = 700, IDLE = 5000;
    orb.style.setProperty('--hold', HOLD + 'ms');
    let a = 0, from = 0, to = 0, t0 = 0, raf = 0, spr = 0, timer = 0, W = 0, H = 0, CW = 0, seen = true, idleUntil = 0;
    let drag = false, moved = false, pid = null, sx = 0, sy = 0, sa = 0, lx = 0, lt = 0, vx = 0;
    const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const memo = cards.map(() => ({}));
    let pend = 0;
    const placeSoon = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; place(); }); };
    const mod = i => ((i % n) + n) % n;
    const near = d => { d = mod(d); return d > n / 2 ? d - n : d; };
    const radius = () => Math.min(W * .37, CW * 1.05);
    const step = () => mode === 'krug' ? radius() * .9 : CW + 14;
    const measure = () => { W = ring.clientWidth; H = ring.clientHeight; CW = cards[0].offsetWidth; };
    const place = () => {
      const R = radius();
      for (let i = 0; i < n; i++) {
        let r = mod(i - a); if (r > n / 2) r -= n;
        let x, y, s, o, f, t, ry = 0;
        if (mode === 'krug') {
          const th = r * 2 * Math.PI / n, c = Math.cos(th);
          // 03.12.2026 (Илья): кольцо наклонено, дальние карточки выглядывают сверху, справа чуть ниже, чем слева
          f = (c + 1) / 2; x = Math.sin(th) * R; y = -(1 - c) * H * .15 + Math.sin(th) * H * .035; ry = -Math.sin(th) * 30;
          s = 1 / (1 + .62 * (1 - c)); o = .5 + .5 * Math.pow(f, .7); t = Math.max(0, Math.min(1, 1.9 - Math.abs(r)));   // дальние меньше и выше
        } else {
          const ar = Math.abs(r);
          f = 1 - Math.min(ar, 1); x = r * (CW + 14); y = 0; s = 1 - .08 * Math.min(ar, 1); o = ar > 1.5 ? Math.max(0, 1 - (ar - 1.5) * 2) : 1; t = 1;
        }
        const el = cards[i], m = memo[i];      // в кадре меняем только transform и opacity; остальное, когда правда изменилось
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) perspective(900px) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
        const os = o.toFixed(2); if (m.o !== os) { el.style.opacity = os; m.o = os; }
        const z = 10 + Math.round(f * 20); if (m.z !== z) { el.style.zIndex = z; m.z = z; }
        const ts = (Math.round(t * 5) / 5).toFixed(1); if (m.t !== ts) { el.style.setProperty('--t', ts); m.t = ts; }
      }
      const cur = mod(Math.round(a));
      dots.forEach((d, j) => d.classList.toggle('on', j === cur));
    };
    const stop = () => { clearTimeout(timer); orb.classList.remove('run'); };
    const schedule = () => {
      stop();
      if (reduce || !seen || drag || raf) return;
      const wait = idleUntil - Date.now();
      if (wait > 0) { timer = setTimeout(schedule, wait); return; }
      void orb.offsetWidth; orb.classList.add('run');          // полоска у точки: сколько до следующего шага
      timer = setTimeout(() => go(Math.round(to) + 1), HOLD);
    };
    const tick = now => {
      const p = Math.min(1, (now - t0) / MOVE);
      a = from + (to - from) * ease(p); place();
      if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; a = to; schedule(); }
    };
    const go = target => {
      stop(); cancelAnimationFrame(raf); raf = 0; if (spr) { cancelAnimationFrame(spr); spr = 0; }
      from = a; to = target;
      if (reduce) { a = to; place(); return; }
      t0 = performance.now(); raf = requestAnimationFrame(tick);
    };
    const user = () => { idleUntil = Date.now() + IDLE; };
    const front = () => mod(Math.round(a));

    /* 03.12.2026 (Илья): палец — карточки идут за пальцем 1:1, лёгкий флик листает (с инерцией, до 3 моделей),
       отпустил — пружина доводит до ближайшей карточки, продолжая скорость пальца, без рывка и остановки.
       Касание сразу ставит автоповорот на паузу (IDLE после жеста), вертикальная прокрутка страницы не мешает. */
    let sv = 0, st = 0, caught = false;
    const samples = [];
    const halt = () => { cancelAnimationFrame(raf); raf = 0; cancelAnimationFrame(spr); spr = 0; };
    const spring = (target, v0) => {                 // v0 — скорость в карточках за мс
      stop(); halt(); to = target; sv = v0 * 1000; st = performance.now();
      if (reduce) { a = to; place(); schedule(); return; }
      const K = 210, C = 2 * Math.sqrt(K) * .92;     // почти критическое затухание: мягко, без отскока
      const f = now => {
        let dt = Math.min(.05, (now - st) / 1000); st = now;
        while (dt > 0) { const h = Math.min(dt, 1 / 240); sv += (-K * (a - to) - C * sv) * h; a += sv * h; dt -= h; }
        if (Math.abs(a - to) < .0015 && Math.abs(sv) < .02) { a = to; place(); spr = 0; schedule(); return; }
        place(); spr = requestAnimationFrame(f);
      };
      spr = requestAnimationFrame(f);
    };
    const velocity = () => {                         // по последним ~100 мс, а не по одному событию: флик читается ровно
      const now = performance.now();
      while (samples.length > 1 && now - samples[0][1] > 100) samples.shift();
      if (samples.length < 2) return 0;
      const [x0, t0_] = samples[0], [x1, t1] = samples[samples.length - 1];
      return t1 - t0_ > 0 ? (x1 - x0) / (t1 - t0_) : 0;
    };
    ring.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.pointerType === 'mouse') return;   // мышь кольцо не тянет: на компьютере только стрелки, точки и клик по карточке
      pid = e.pointerId; sx = lx = e.clientX; sy = e.clientY; vx = 0; lt = performance.now();
      drag = true; moved = false; samples.length = 0; samples.push([e.clientX, lt]);
      stop(); user();
      caught = !!(raf || spr) && Math.abs(a - Math.round(a)) > .02;
      if (raf || spr) { halt(); a = Math.round(a * 1000) / 1000; }   // поймали на ходу — карточки замирают под пальцем, касание ничего не открывает
      sa = a;
    });
    ring.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== pid) return;
      const dx = e.clientX - sx;
      if (!moved) {
        if (Math.abs(dx) < 6 && Math.abs(e.clientY - sy) < 6) return;
        if (Math.abs(e.clientY - sy) > Math.abs(dx)) { drag = false; if (Math.round(a) !== a) spring(Math.round(a), 0); else schedule(); return; }   // вертикальная прокрутка страницы
        moved = true; halt(); sa = a; sx = e.clientX;
        try { ring.setPointerCapture(pid); } catch (err) {}
      }
      const now = performance.now(); lx = e.clientX; lt = now; samples.push([e.clientX, now]); if (samples.length > 20) samples.shift();
      a = sa - (e.clientX - sx) / step(); placeSoon();
    });
    const end = e => {
      if (!drag || (e && e.pointerId !== pid)) return;
      drag = false;
      if (e) samples.push([e.clientX, performance.now()]);
      if (!moved) { if (Math.round(a) !== a) spring(Math.round(a), 0); else schedule(); return; }
      const v = -velocity() / step();                // карточек за мс; плюс — вперёд
      const proj = a + v * 260;                      // куда «докатится» по инерции
      let k = Math.round(proj);
      if (k === Math.round(sa) && Math.abs(v) > .0012) k += v > 0 ? 1 : -1;   // лёгкий флик тоже листает
      k = Math.max(Math.round(sa) - 3, Math.min(Math.round(sa) + 3, k));
      user(); spring(k, v);
    };
    ring.addEventListener('pointerup', end);
    ring.addEventListener('pointercancel', e => { if (!drag || e.pointerId !== pid) return; drag = false; user(); spring(Math.round(a), moved ? -velocity() / step() : 0); });
    let mouse = false;   // наведение мышью движение не останавливает (Илья, 03.12.2026)
    ring.addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; }, true);
    cards.forEach((c, j) => {
      c.addEventListener('dragstart', e => e.preventDefault());
      c.addEventListener('click', e => {
        if (moved || caught) { e.preventDefault(); moved = false; caught = false; return; }
        if (j !== front() && !mouse) { e.preventDefault(); user(); go(Math.round(a) + near(j - front())); }   // мышью сразу открывается та карточка, по которой кликнули
      });
      c.addEventListener('focus', () => { if (c.matches(':focus-visible') && j !== front()) { user(); go(Math.round(a) + near(j - front())); } });
    });
    $$('.orb-ar', orb).forEach(b => b.addEventListener('click', () => { user(); go(Math.round(raf ? to : a) + +b.dataset.d); }));
    dots.forEach((d, j) => d.addEventListener('click', () => { user(); go(Math.round(a) + near(j - front())); }));
    orb.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); user(); go(Math.round(raf ? to : a) + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) schedule(); else stop(); }, { threshold: .4 }).observe(ring);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
    addEventListener('resize', () => { measure(); place(); });
    measure(); place(); schedule();
  });

  /* ---------- бренды: фильтр по стране ---------- */
  const chips = $('#bchips');
  if (chips) chips.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    $$('.chip', chips).forEach(x => x.classList.toggle('on', x === b));
    $$('.bgrid .bc').forEach(c => (c.hidden = b.dataset.c && c.dataset.country !== b.dataset.c));
  });

  /* ---------- формы заявок (ремонт, лицензия, вопрос): на Битриксе bitrix:form.result.new, после отправки «Запрос отправлен» ---------- */
  $$('form[data-req]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const st = $('.status', f), c = f.contact;
    c.classList.remove('bad');
    if (c.value.trim().length < 5) { c.classList.add('bad'); st.textContent = 'Укажите телефон, чтобы мы могли ответить.'; c.focus(); return; }
    if (!f.ok.checked) { st.textContent = 'Отметьте согласие на обработку данных.'; return; }
    const what = $$('input:not([type=checkbox]):not([name=contact]), select, textarea', f).map(i => i.value.trim()).filter(Boolean).join('; ');
    YM.send({ type: f.dataset.req, items: [], what, contact: c.value.trim(), from: document.title.split(' | ')[0] });
    location.href = '/kp/sent/';
  }));

  /* ---------- калькулятор лизинга: модель лизинговой компании-партнёра (сверено 19.11.2026, см. tekst/otvety.py) ----------
     платёж = (цена − аванс) × (1 / срок + месячное удорожание), с НДС; экономия по налогам до 1/3 суммы договора */
  $$('[data-calc]').forEach(box => {
    const inp = n => $(`input[name=${n}]`, box), put = (n, v) => $$(`[data-o=${n}]`, box).forEach(o => (o.textContent = v));
    const k = +box.dataset.rate || 0.014152;
    const calc = () => {
      const price = +inp('price').value, adv = +inp('adv').value / 100, term = +inp('term').value;
      const pay = Math.round(price * (1 - adv) * (1 / term + k)), total = pay * term + price * adv, tax = total / 3;
      put('price', YM.rub(price)); put('adv', Math.round(adv * 100) + ' %'); put('term', term + ' мес.');
      put('pay', YM.rub(pay)); put('advr', YM.rub(price * adv)); put('total', YM.rub(total)); put('tax', YM.rub(tax)); put('cost', YM.rub(total - tax));
      $$('.cl-pick button', box).forEach(b => b.classList.toggle('on', +b.dataset.p === price));
    };
    $$('input', box).forEach(i => i.addEventListener('input', calc));
    $$('.cl-pick button', box).forEach(b => b.addEventListener('click', () => { inp('price').value = b.dataset.p; calc(); }));
    calc();
  });

  /* ---------- ленты: стрелки на компьютере ---------- */
  $$('.hrail, .rail').forEach(r => {
    if (r.scrollWidth <= r.clientWidth + 8) return;
    const w = document.createElement('div'); w.className = 'rail-nav';
    w.innerHTML = '<button type="button" aria-label="Назад">‹</button><button type="button" aria-label="Вперёд">›</button>';
    r.after(w);
    const [a, b] = w.children;
    a.addEventListener('click', () => r.scrollBy({ left: -r.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }));
    b.addEventListener('click', () => r.scrollBy({ left: r.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }));
  });
})();

/* 26.11.2026: ролик производителя открывается по клику, без загрузки YouTube заранее.
   04.12.2026: ролик со своего сервера (data-mp4) играет обычным плеером браузера */
document.addEventListener('click', function (e) {
  var m = e.target.closest && e.target.closest('[data-mp4]');
  if (m) {
    var v = document.createElement('video');
    v.src = m.getAttribute('data-mp4'); v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
    var im = m.querySelector('img'); if (im) v.poster = im.getAttribute('src');
    v.setAttribute('aria-label', m.getAttribute('aria-label') || 'Видео');
    m.replaceWith(v); var pr = v.play && v.play(); if (pr && pr.catch) pr.catch(function () {});
    return;
  }
  var b = e.target.closest && e.target.closest('[data-yt]');
  if (!b) return;
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.title = b.getAttribute('aria-label') || 'Видео';
  b.replaceWith(f);
});

/* 03.12.2026: уведомление о cookie (один раз, запоминается в браузере) */
function ymCkb() {
  var b = document.getElementById('ckb'); if (!b) return;
  var seen = false; try { seen = localStorage.getItem('ym_ckb') === '1'; } catch (e) {}
  if (!seen) b.hidden = false;
  var ok = document.getElementById('ckbOk');
  if (ok) ok.addEventListener('click', function () { b.hidden = true; try { localStorage.setItem('ym_ckb', '1'); } catch (e) {} });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ymCkb); else setTimeout(ymCkb, 0);

/* ---------- 03.12.2026 (Илья): избранное и список КП — «Запросить КП» и «Отправить себе на почту» ---------- */
(function () {
  const YM = window.YM; if (!YM) return;
  const req = document.getElementById('favReq');
  if (req) req.addEventListener('click', () => { YM.addKp(YM.fav()); });   // всё избранное в список КП, дальше обычная форма запроса
  const sync = () => {
    const f = document.getElementById('favMail'), k = document.getElementById('kpMail');
    if (f) f.hidden = !YM.fav().length;
    if (k) k.hidden = !YM.kp().length;
  };
  addEventListener('ymstore', sync); sync();
})();

/* 03.12.2026 (Илья): поиск на телефоне статичный: результаты не ездят вбок, список кончается над клавиатурой и при вводе начинается сверху */
(() => {
  const mq = matchMedia('(max-width: 960px)'), vv = window.visualViewport;
  const drops = () => [...document.querySelectorAll('.hx3 .hx-drop, .hx-search.open .hx-drop, #srchRes')].filter(d => d.offsetParent);
  const fit = () => {
    if (!mq.matches) return;
    const bottom = vv ? vv.height + vv.offsetTop : innerHeight;
    drops().forEach(d => { const top = d.getBoundingClientRect().top; d.style.maxHeight = Math.max(160, Math.round(bottom - top - 10)) + 'px'; });
  };
  document.addEventListener('input', e => {
    if (!mq.matches || !e.target.closest('.hx-search, #srch')) return;
    requestAnimationFrame(() => { drops().forEach(d => { d.scrollTop = 0; d.scrollLeft = 0; }); fit(); });
  }, true);
  document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('.hx-search, #srch')) { fit(); setTimeout(fit, 400); } });
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
})();

/* 03.12.2026 (Илья): «Как выбрать» на телефоне — стопка карточек: отступ под шапку, нижняя карточка чуть уменьшается, когда на неё наезжает следующая */
(() => {
  const lists = [...document.querySelectorAll('.choose2, .steps, .ok-val-g, .ok-cards')];
  if (!lists.length) return;
  const mq = matchMedia('(max-width: 760px)');
  let raf = 0;
  const top = () => {
    const h = document.querySelector('header.hdr, .hdr, header');
    const b = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
    document.documentElement.style.setProperty('--stk-top', Math.round(b + 12) + 'px');
  };
  const run = () => {
    raf = 0;
    lists.forEach(ol => {
      const li = [...ol.children];
      li.forEach((x, i) => {
        const n = li[i + 1];
        const on = (ol.matches('.ok-val-g, .ok-cards') ? matchMedia('(max-width: 600px)').matches : mq.matches) && n && n.getBoundingClientRect().top < x.getBoundingClientRect().bottom - 24;
        x.classList.toggle('under', !!on);
      });
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  top(); run();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { top(); ask(); });
})();

/* 04.12.2026 (Илья): в списке КП товар убирается не мгновенно — карточка краснеет, «Убрано из КП», затем плавно сжимается */
(() => {
  const busy = new Set();
  document.addEventListener('click', e => {
    const b = e.target.closest('.kpi [data-rm], .kpi [data-q="-1"]');
    if (!b || !window.YM || !YM.kp) return;
    const row = b.closest('.kpi'), id = row.dataset.id, x = YM.kp().find(i => i.id === id);
    if (!x) return;
    if (b.matches('[data-q]') && (x.qty || 1) > 1) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy.has(id)) return; busy.add(id);
    row.style.maxHeight = row.offsetHeight + 'px';
    row.classList.add('rm-go');
    requestAnimationFrame(() => row.classList.add('rm-1'));
    setTimeout(() => row.classList.add('rm-2'), 650);
    setTimeout(() => { busy.delete(id); YM.removeKp(id); }, 1400);
  }, true);
})();

/* Вёрстка 03.12.2026: если длинное слово не влезло в свою плитку или строку, только этому элементу
   включаем перенос по слогам (класс ym-hy), остальные заголовки переносятся по словам как обычно.
   Проверяется заново после загрузки шрифтов, поворота экрана и кликов (раскрытие панелей). */
(function () {
  var SKIP = /^(SCRIPT|STYLE|SVG|IMG|INPUT|TEXTAREA|SELECT|OPTION|VIDEO|PICTURE|SOURCE|BR|USE|PATH|IFRAME)$/i;
  function clear(s) { return s === 'rgba(0, 0, 0, 0)' || s === 'transparent'; }
  // ближайшая видимая рамка: фон, граница или обрезка; в прокручиваемой ленте и в скрытой панели не проверяем
  function frame(e) {
    for (var a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      var s = getComputedStyle(a);
      if (s.overflowX === 'auto' || s.overflowX === 'scroll' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.1) return null;
      if (s.overflowX !== 'visible' || !clear(s.backgroundColor) || s.backgroundImage !== 'none' || parseFloat(s.borderRightWidth) > 0) return a;
      var p = a.parentElement, ps = p && getComputedStyle(p);   // ячейка сетки из нескольких колонок: дальше соседняя колонка
      if (ps && ps.display.indexOf('grid') >= 0 && ps.gridTemplateColumns.split(' ').length > 1) return a;
      if (ps && ps.display.indexOf('flex') >= 0 && ps.flexDirection.indexOf('row') === 0 && p.children.length > 1) return a;
    }
    return null;
  }
  function fit() {
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (SKIP.test(e.tagName)) continue;
      if (e.classList.contains('ym-hy')) e.classList.remove('ym-hy');   // перепроверяем: место могло появиться
      var t = false;
      for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && /[^\s ]{6,}/.test(c.nodeValue)) { t = true; break; }
      if (!t) continue;
      var w = e.clientWidth;
      if (!w) continue;
      var s = getComputedStyle(e);
      if (s.whiteSpace.indexOf('nowrap') >= 0 || s.whiteSpace === 'pre' || s.textOverflow === 'ellipsis' || s.overflowX !== 'visible' ||
          s.position === 'absolute' || s.position === 'fixed' || s.writingMode.indexOf('vertical') === 0) continue;
      var over = e.scrollWidth > w + 1;              // слово шире самого элемента
      if (!over) {                                   // элемент шире своей рамки (колонку сетки раздвинуло слово)
        var f = frame(e);
        if (f) {
          var fr = f.getBoundingClientRect(), fs = getComputedStyle(f), er = e.getBoundingClientRect();
          over = er.right > fr.right - parseFloat(fs.borderRightWidth) - parseFloat(fs.paddingRight) + 1 && er.left < fr.right;
        }
      }
      if (over) e.classList.add('ym-hy');
    }
    if (mo) mo.takeRecords();                        // свои правки классов не считаем
  }
  // блоки, которые проявляются при прокрутке, раскрытые панели: проверяем, когда сменился класс
  // смена классов в кольце моделей и других каруселях (каждые 2 с) не повод пересчитывать всю страницу: из-за этого кольцо подтормаживало
  var mo = window.MutationObserver ? new MutationObserver(function (rs) {
    for (var k = 0; k < rs.length; k++) { var t = rs[k].target; if (!(t.closest && t.closest('[data-orb], [data-stage], .marq, .tabbar'))) { clearTimeout(tm); tm = setTimeout(fit, 600); return; } }
  }) : null;
  var tm;
  function later() { clearTimeout(tm); tm = setTimeout(fit, 150); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fit(); later(); }); else { fit(); later(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  window.addEventListener('load', function () { later(); setTimeout(fit, 1500); });
  window.addEventListener('resize', later);
  if (mo) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'open', 'hidden', 'aria-expanded'], subtree: true });
  window.ymFit = fit;
})();
