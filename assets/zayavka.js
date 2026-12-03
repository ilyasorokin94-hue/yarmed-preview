/* ---------- \u0417\u0430\u044f\u0432\u043a\u0438 \u0441 \u0441\u0430\u0439\u0442\u0430: \u043e\u0434\u043d\u0430 \u0442\u043e\u0447\u043a\u0430 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0438 \u0434\u043b\u044f \u0432\u0441\u0435\u0445 \u0444\u043e\u0440\u043c ----------
   \u041a\u041f \u0438 \u0441\u0447\u0451\u0442 (\u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u041a\u041f, \u0448\u0442\u043e\u0440\u043a\u0430 \u0438 \u0444\u043e\u0440\u043c\u044b \u0433\u043b\u0430\u0432\u043d\u043e\u0439), \u0437\u0432\u043e\u043d\u043e\u043a, \u0440\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430, \u0432\u043e\u043f\u0440\u043e\u0441, \u0440\u0435\u043c\u043e\u043d\u0442, \u043b\u0438\u0446\u0435\u043d\u0437\u0438\u044f.
   \u0410\u0434\u0440\u0435\u0441 \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u0447\u0438\u043a\u0430 \u0431\u0435\u0440\u0451\u0442\u0441\u044f \u0438\u0437 <meta name="ym-lead" content="/local/ajax/zayavka.php"> (\u0441\u0442\u0430\u0432\u0438\u0442 \u0448\u0430\u0431\u043b\u043e\u043d \u0411\u0438\u0442\u0440\u0438\u043a\u0441\u0430).
   \u0411\u0435\u0437 \u043d\u0435\u0433\u043e (\u043f\u0440\u0435\u0432\u044c\u044e \u043d\u0430 GitHub Pages) \u0437\u0430\u044f\u0432\u043a\u0430 \u043d\u0438\u043a\u0443\u0434\u0430 \u043d\u0435 \u0443\u0445\u043e\u0434\u0438\u0442: \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u00ab\u0417\u0430\u043f\u0440\u043e\u0441 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u00bb \u0447\u0435\u0441\u0442\u043d\u043e \u043f\u0438\u0448\u0435\u0442, \u0447\u0442\u043e \u044d\u0442\u043e \u043f\u0440\u0435\u0432\u044c\u044e.
   \u0421\u0435\u0440\u0432\u0435\u0440 \u0441\u0430\u043c \u043f\u0435\u0440\u0435\u0441\u0447\u0438\u0442\u044b\u0432\u0430\u0435\u0442 \u043f\u043e\u0437\u0438\u0446\u0438\u0438 \u0438 \u0446\u0435\u043d\u044b \u043f\u043e \u043a\u0430\u0442\u0430\u043b\u043e\u0433\u0443: \u0446\u0435\u043d\u0435 \u0438\u0437 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 \u043d\u0435 \u0432\u0435\u0440\u0438\u043c. */
(function () {
  'use strict';
  const meta = n => { const m = document.querySelector('meta[name="' + n + '"]'); return m ? m.content : ''; };
  const LEAD = meta('ym-lead'), METRIKA = +meta('ym-metrika') || 0, SENT = meta('ym-sent') || '/kp/sent/';
  const T0 = Date.now();
  const $ = (s, r) => (r || document).querySelector(s);
  const goal = g => { try { if (METRIKA && typeof window.ym === 'function') window.ym(METRIKA, 'reachGoal', g); } catch (e) {} };

  /* \u0444\u043e\u0440\u043c\u0430 \u0437\u0430\u044f\u0432\u043a\u0438 = \u0435\u0441\u0442\u044c \u043f\u043e\u043b\u0435 \u043a\u043e\u043d\u0442\u0430\u043a\u0442\u0430 \u0438 \u0444\u043b\u0430\u0436\u043e\u043a \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u044f */
  const isLead = f => f && f.tagName === 'FORM' && !!f.querySelector('[name=contact], input[type=tel]') && !!f.querySelector('[name=ok], [id$="-ok"]');
  const HP = 'ym_hp';
  function prep(f) {
    if (f._ym) return; f._ym = 1;
    if (!f.querySelector('[name=' + HP + ']')) {
      const w = document.createElement('div');
      w.setAttribute('aria-hidden', 'true');
      w.style.cssText = 'position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden';
      w.innerHTML = '<label>\u041e\u0441\u0442\u0430\u0432\u044c\u0442\u0435 \u044d\u0442\u043e \u043f\u043e\u043b\u0435 \u043f\u0443\u0441\u0442\u044b\u043c <input type="text" name="' + HP + '" tabindex="-1" autocomplete="off"></label>';
      f.appendChild(w);
    }
  }
  const scan = () => document.querySelectorAll('form').forEach(f => { if (isLead(f)) prep(f); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();

  function kindOf(f) {
    if (f.id === 'callForm') return '\u0417\u0432\u043e\u043d\u043e\u043a';
    if (f.id === 'projForm') return '\u0420\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430';
    if (f.dataset.req) return f.dataset.req;
    const t = f.querySelector('[name=type]:checked');
    return t && t.value === '\u0421\u0447\u0451\u0442' ? '\u0421\u0447\u0451\u0442' : '\u041a\u041f';
  }
  const SELF = '\u0421\u043f\u0438\u0441\u043e\u043a \u043d\u0430 \u043f\u043e\u0447\u0442\u0443';   // \u043f\u043e\u0441\u0435\u0442\u0438\u0442\u0435\u043b\u044c \u0448\u043b\u0451\u0442 \u0441\u0435\u0431\u0435 \u0441\u043f\u0438\u0441\u043e\u043a \u0438\u0437 \u0438\u0437\u0431\u0440\u0430\u043d\u043d\u043e\u0433\u043e \u0438\u043b\u0438 \u041a\u041f (03.12.2026)
  const withList = k => k === '\u041a\u041f' || k === '\u0421\u0447\u0451\u0442' || k === '\u0420\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430' || k === SELF;
  const val = (f, sels) => { for (const s of sels) { const el = f.querySelector(s); if (el && el.value && el.value.trim()) return el.value.trim(); } return ''; };
  const checked = (f, sels) => sels.some(s => !!f.querySelector(s + ':checked'));
  const digits = s => String(s).replace(/\D/g, '');
  const noPfx = s => (/^\+7\s*$/.test(s) ? '' : s);
  const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const isPhone = s => { const d = digits(s); return d.length >= 10 && d.length <= 15; };

  function utm() {
    const q = new URLSearchParams(location.search), o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'].forEach(k => { if (q.get(k)) o[k] = q.get(k).slice(0, 200); });
    try {
      const saved = JSON.parse(sessionStorage.getItem('ym-utm') || '{}');
      if (Object.keys(o).length) sessionStorage.setItem('ym-utm', JSON.stringify(o)); else return saved;
    } catch (e) {}
    return o;
  }
  utm();

  function collect(f) {
    const kind = kindOf(f);
    const src = window.YM ? (f.dataset.src === 'fav' ? window.YM.fav() : window.YM.kp()) : [];
    const items = withList(kind) ? src.map(x => ({ id: x.id, qty: x.qty || 1, name: x.name, price: x.price || null, url: x.url })) : [];
    return {
      kind, items,
      contact: noPfx(val(f, ['[name=contact]', '#c-phone', '#k-phone', '#f-phone', 'input[type=tel]', 'input[type=email]'])),
      name: val(f, ['[name=name]', '#c-name']),
      clinic: val(f, ['[name=clinic]', '#k-clinic', '#f-clinic']),
      what: val(f, ['[name=what]', '#k-what', '#f-what', '[name=problem]']),
      lease: checked(f, ['[name=lease]', '#k-lease', '#f-lease']),
      ok: checked(f, ['[name=ok]', '[id$="-ok"]']),
      extra: { city: val(f, ['[name=city]']), area: val(f, ['[name=area]']), stage: val(f, ['[name=stage]']), service: val(f, ['[name=kind]']), problem: f.querySelector('[name=problem]') && f.querySelector('[name=what]') ? val(f, ['[name=problem]']) : '' },
      page: location.pathname, title: document.title.split(' | ')[0], ref: document.referrer.slice(0, 300), utm: utm(),
      dt: Date.now() - T0, [HP]: val(f, ['[name=' + HP + ']'])
    };
  }

  function status(f, text, bad) {
    let st = $('.status', f);
    if (!st) { st = document.createElement('p'); st.className = 'status'; st.setAttribute('role', 'status'); f.appendChild(st); }
    st.innerHTML = text; st.classList.toggle('err', !!bad);
  }
  function markBad(f, sel) {
    const el = f.querySelector(sel); if (!el) return;
    el.classList.add('bad'); el.focus();
    el.addEventListener('input', () => el.classList.remove('bad'), { once: true });
  }
  function fallback() {
    const tel = $('a[href^="tel:"]'), tg = $('a[href*="t.me/"]');
    return (tel ? ` \u043f\u043e\u0437\u0432\u043e\u043d\u0438\u0442\u0435 <a href="${tel.getAttribute('href')}">${tel.textContent.trim() || '\u043d\u0430\u043c'}</a>` : '') +
      (tg ? `${tel ? ' \u0438\u043b\u0438' : ''} \u043d\u0430\u043f\u0438\u0448\u0438\u0442\u0435 \u0432 <a href="${tg.getAttribute('href')}" target="_blank" rel="noopener">Telegram</a>` : '');
  }

  function check(f, d) {
    if (d.kind === SELF && !d.items.length) return ['\u0421\u043f\u0438\u0441\u043e\u043a \u043f\u0443\u0441\u0442: \u0434\u043e\u0431\u0430\u0432\u044c\u0442\u0435 \u043e\u0431\u043e\u0440\u0443\u0434\u043e\u0432\u0430\u043d\u0438\u0435 \u0432 \u0438\u0437\u0431\u0440\u0430\u043d\u043d\u043e\u0435 \u0438\u043b\u0438 \u0441\u043f\u0438\u0441\u043e\u043a \u041a\u041f.', '[name=contact]'];
    if (d.kind === SELF && !isEmail(d.contact)) return ['\u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u043f\u043e\u0447\u0442\u0443: \u043d\u0430 \u043d\u0435\u0451 \u043f\u0440\u0438\u0448\u043b\u0451\u043c \u0441\u043f\u0438\u0441\u043e\u043a.', '[name=contact]'];
    if (withList(d.kind) && d.kind !== '\u0420\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430' && !d.items.length && d.what.length < 3) return ['\u0414\u043e\u0431\u0430\u0432\u044c\u0442\u0435 \u043e\u0431\u043e\u0440\u0443\u0434\u043e\u0432\u0430\u043d\u0438\u0435 \u0432 \u0441\u043f\u0438\u0441\u043e\u043a \u0438\u043b\u0438 \u043e\u043f\u0438\u0448\u0438\u0442\u0435, \u0447\u0442\u043e \u043d\u0443\u0436\u043d\u043e \u043f\u043e\u0434\u043e\u0431\u0440\u0430\u0442\u044c.', '[name=what], #k-what, #f-what'];
    if (!d.contact) return ['\u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d, \u0447\u0442\u043e\u0431\u044b \u043c\u044b \u043c\u043e\u0433\u043b\u0438 \u043e\u0442\u0432\u0435\u0442\u0438\u0442\u044c.', '[name=contact], input[type=tel]'];
    if (!isPhone(d.contact) && !isEmail(d.contact)) return ['\u041f\u0440\u043e\u0432\u0435\u0440\u044c\u0442\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d: \u043d\u0443\u0436\u043d\u043e 10 \u0446\u0438\u0444\u0440 \u043f\u043e\u0441\u043b\u0435 +7.', '[name=contact], input[type=tel]'];
    if (!d.ok) return ['\u041e\u0442\u043c\u0435\u0442\u044c\u0442\u0435 \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u0435 \u043d\u0430 \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u043a\u0443 \u0434\u0430\u043d\u043d\u044b\u0445.', '[name=ok], [id$="-ok"]'];
    return null;
  }

  function done(d, no, demo, f) {
    if (d.kind === SELF) {   // \u043e\u0441\u0442\u0430\u0451\u043c\u0441\u044f \u043d\u0430 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0435: \u0441\u043f\u0438\u0441\u043e\u043a \u043d\u0435 \u043e\u0447\u0438\u0449\u0430\u0435\u043c
      goal('lead_self');
      if (f) { f._busy = false; f._idem = null; const b = f.querySelector('[type=submit]'); if (b) { b.disabled = false; b.textContent = b.dataset.t || b.textContent; } }
      status(f, demo ? '\u042d\u0442\u043e \u043f\u0440\u0435\u0432\u044c\u044e \u0441\u0430\u0439\u0442\u0430: \u043f\u0438\u0441\u044c\u043c\u043e \u043d\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u043e. \u041d\u0430 yarmed.com \u0441\u043f\u0438\u0441\u043e\u043a \u043f\u0440\u0438\u0434\u0451\u0442 \u043d\u0430 \u0443\u043a\u0430\u0437\u0430\u043d\u043d\u0443\u044e \u043f\u043e\u0447\u0442\u0443.'
        : '\u0413\u043e\u0442\u043e\u0432\u043e: \u0441\u043f\u0438\u0441\u043e\u043a \u043f\u0440\u0438\u0434\u0451\u0442 \u043d\u0430 ' + d.contact.replace(/[<>&"]/g, '') + '. \u0415\u0441\u043b\u0438 \u043f\u0438\u0441\u044c\u043c\u0430 \u043d\u0435\u0442 \u0447\u0435\u0440\u0435\u0437 \u043d\u0435\u0441\u043a\u043e\u043b\u044c\u043a\u043e \u043c\u0438\u043d\u0443\u0442, \u043f\u0440\u043e\u0432\u0435\u0440\u044c\u0442\u0435 \u043f\u0430\u043f\u043a\u0443 \u00ab\u0421\u043f\u0430\u043c\u00bb.');
      return;
    }
    const rec = { no, at: new Date().toISOString(), type: d.kind, items: d.items, what: d.what, clinic: d.clinic, contact: d.contact, lease: d.lease, from: d.title, demo: !!demo };
    if (d.kind === '\u0420\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430') rec.project = [d.extra.city, d.extra.area ? d.extra.area + ' \u043c\u00b2' : '', d.extra.stage].filter(Boolean).join(', ');
    try { localStorage.setItem('ym-sent', JSON.stringify(rec)); } catch (e) {}
    if ((d.kind === '\u041a\u041f' || d.kind === '\u0421\u0447\u0451\u0442') && window.YM) window.YM.clearKp();
    goal({ '\u041a\u041f': 'lead_kp', '\u0421\u0447\u0451\u0442': 'lead_invoice', '\u0417\u0432\u043e\u043d\u043e\u043a': 'lead_call', '\u0420\u0430\u0441\u0447\u0451\u0442 \u043f\u0440\u043e\u0435\u043a\u0442\u0430': 'lead_project' }[d.kind] || 'lead_form');
    location.href = SENT + (SENT.indexOf('?') < 0 ? '?' : '&') + 'no=' + encodeURIComponent(no);
  }

  async function send(f) {
    const d = collect(f);
    const err = check(f, d);
    if (err) { status(f, err[0], true); markBad(f, err[1]); return; }
    const btn = f.querySelector('[type=submit]');
    if (f._busy) return;
    f._busy = true; if (btn) { btn.disabled = true; btn.dataset.t = btn.dataset.t || btn.textContent; btn.textContent = '\u041e\u0442\u043f\u0440\u0430\u0432\u043b\u044f\u0435\u043c\u2026'; }
    status(f, '');
    const unlock = () => { f._busy = false; if (btn) { btn.disabled = false; btn.textContent = btn.dataset.t; } };
    if (!LEAD) { done(d, '\u042f\u041c-' + String(Date.now()).slice(-6), true, f); return; }
    f._idem = f._idem || (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    const ctl = 'AbortController' in window ? new AbortController() : null;
    const timer = setTimeout(() => ctl && ctl.abort(), 20000);
    try {
      const r = await fetch(LEAD, {
        method: 'POST', credentials: 'same-origin', signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json', 'X-YM-Form': '1', 'X-YM-Idem': f._idem },
        body: JSON.stringify(Object.assign({ idem: f._idem, sessid: (window.BX && window.BX.bitrix_sessid) ? window.BX.bitrix_sessid() : '' }, d))
      });
      clearTimeout(timer);
      let j = null; try { j = await r.json(); } catch (e) {}
      if (r.ok && j && j.ok) { done(d, j.no, false, f); return; }
      unlock();
      if (j && j.field) markBad(f, j.field === 'contact' ? '[name=contact], input[type=tel]' : j.field === 'ok' ? '[name=ok], [id$="-ok"]' : '[name=' + j.field + ']');
      status(f, (j && j.message ? j.message : '\u041d\u0435 \u043f\u043e\u043b\u0443\u0447\u0438\u043b\u043e\u0441\u044c \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0437\u0430\u043f\u0440\u043e\u0441.') + (r.status >= 500 || r.status === 429 || !j ? ' \u0421\u043f\u0438\u0441\u043e\u043a \u0441\u043e\u0445\u0440\u0430\u043d\u0451\u043d. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437 \u0438\u043b\u0438' + fallback() + '.' : ''), true);
    } catch (e) {
      clearTimeout(timer); unlock();
      status(f, '\u041d\u0435\u0442 \u0441\u0432\u044f\u0437\u0438 \u0441 \u0441\u0430\u0439\u0442\u043e\u043c. \u0421\u043f\u0438\u0441\u043e\u043a \u0441\u043e\u0445\u0440\u0430\u043d\u0451\u043d: \u043f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437 \u0447\u0435\u0440\u0435\u0437 \u043c\u0438\u043d\u0443\u0442\u0443 \u0438\u043b\u0438' + fallback() + '.', true);
    }
  }

  /* \u0440\u0430\u043d\u044c\u0448\u0435 \u0432\u0441\u0435\u0445 \u043f\u0440\u0435\u0436\u043d\u0438\u0445 \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u0447\u0438\u043a\u043e\u0432 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u044b: \u043e\u043d\u0438 \u0442\u043e\u043b\u044c\u043a\u043e \u043f\u043e\u043a\u0430\u0437\u044b\u0432\u0430\u043b\u0438 \u043c\u0430\u043a\u0435\u0442 */
  window.addEventListener('submit', e => {
    const f = e.target;
    if (!isLead(f)) return;
    prep(f);
    e.preventDefault(); e.stopImmediatePropagation();
    send(f);
  }, true);

  /* \u0446\u0435\u043b\u0438 \u041c\u0435\u0442\u0440\u0438\u043a\u0438: \u0442\u043e\u0432\u0430\u0440 \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d \u0432 \u041a\u041f */
  if (window.YM && window.YM.addKp) {
    const add = window.YM.addKp;
    window.YM.addKp = function () { const n = add.apply(this, arguments); if (n) goal('kp_add'); return n; };
  }

  /* \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u00ab\u0417\u0430\u043f\u0440\u043e\u0441 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u00bb: \u043d\u043e\u043c\u0435\u0440 \u0438\u0437 \u0430\u0434\u0440\u0435\u0441\u0430, \u0435\u0441\u043b\u0438 \u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u0434\u0430\u043b \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c; \u043f\u043e\u043c\u0435\u0442\u043a\u0430 \u043d\u0430 \u043f\u0440\u0435\u0432\u044c\u044e */
  if (document.body && document.body.dataset.page === 'sent') {
    let r = null; try { r = JSON.parse(localStorage.getItem('ym-sent') || 'null'); } catch (e) {}
    const no = new URLSearchParams(location.search).get('no');
    const el = $('#sentNo');
    if (el && no && (!r || r.no !== no)) el.textContent = no;
    if (r && r.demo) {
      const p = document.createElement('p'); p.className = 'sent-demo';
      p.style.cssText = 'margin:12px 0;padding:10px 14px;border-radius:10px;background:#FFF6DB;color:#5c4a00;font-size:.9rem';
      p.textContent = '\u042d\u0442\u043e \u043f\u0440\u0435\u0432\u044c\u044e \u0441\u0430\u0439\u0442\u0430: \u0437\u0430\u043f\u0440\u043e\u0441 \u0441\u043e\u0445\u0440\u0430\u043d\u0451\u043d \u0442\u043e\u043b\u044c\u043a\u043e \u0432 \u0432\u0430\u0448\u0435\u043c \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435, \u043c\u0435\u043d\u0435\u0434\u0436\u0435\u0440\u0443 \u043e\u043d \u043d\u0435 \u0443\u0448\u0451\u043b. \u041d\u0430 yarmed.com \u0437\u0430\u044f\u0432\u043a\u0430 \u043f\u0440\u0438\u0434\u0451\u0442 \u043d\u0430 \u043f\u043e\u0447\u0442\u0443 \u043e\u0442\u0434\u0435\u043b\u0430 \u043f\u0440\u043e\u0434\u0430\u0436 \u0438 \u0432 CRM.';
      const card = $('#sentCard'); if (card && card.parentNode) card.parentNode.insertBefore(p, card);
    }
  }

  /* 03.12.2026 (\u0418\u043b\u044c\u044f): \u0432 \u043f\u043e\u043b\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430 \u00ab+7\u00bb \u0441\u0442\u043e\u0438\u0442 \u0441\u0440\u0430\u0437\u0443, \u0447\u0435\u043b\u043e\u0432\u0435\u043a \u043d\u0430\u0431\u0438\u0440\u0430\u0435\u0442 \u0442\u043e\u043b\u044c\u043a\u043e \u0446\u0438\u0444\u0440\u044b: +7 916 123-45-67 */
  const PFX = '+7 ';
  const fmtTel = v => {
    let d;
    if (/^\s*\+7/.test(v)) d = v.replace(/^\s*\+7/, '').replace(/\D/g, '');
    else { d = v.replace(/\D/g, ''); if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1); }
    d = d.slice(0, 10);
    let s = PFX + d.slice(0, 3);
    if (d.length > 3) s += ' ' + d.slice(3, 6);
    if (d.length > 6) s += '-' + d.slice(6, 8);
    if (d.length > 8) s += '-' + d.slice(8, 10);
    return s;
  };
  const isTel = el => el && el.tagName === 'INPUT' && el.type === 'tel' && !el.dataset.free;
  const telPrep = el => {
    if (!isTel(el) || el._tel) return; el._tel = 1;
    el.setAttribute('value', PFX); if (!el.value || el.value === '+7') el.value = PFX;
    el.setAttribute('inputmode', 'tel'); el.setAttribute('maxlength', '16');
    if (el.placeholder === '+7') el.removeAttribute('placeholder');
  };
  const telScan = () => document.querySelectorAll('input[type=tel]').forEach(telPrep);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', telScan); else telScan();
  document.addEventListener('focusin', e => { const el = e.target; if (!isTel(el)) return; telPrep(el); if (!el.value) el.value = PFX; requestAnimationFrame(() => { try { el.setSelectionRange(el.value.length, el.value.length); } catch (x) {} }); });
  document.addEventListener('input', e => {
    const el = e.target; if (!isTel(el)) return; telPrep(el);
    const atEnd = el.selectionStart >= el.value.length - 1, v = fmtTel(el.value);
    if (v !== el.value) { el.value = v; if (atEnd) try { el.setSelectionRange(v.length, v.length); } catch (x) {} }
  });
  document.addEventListener('keydown', e => {
    const el = e.target; if (!isTel(el)) return;
    if ((e.key === 'Backspace' && el.selectionStart <= PFX.length && el.selectionEnd <= PFX.length) || (e.key === 'Delete' && el.selectionStart < PFX.length - 1)) e.preventDefault();
  });
  new MutationObserver(() => telScan()).observe(document.documentElement, { childList: true, subtree: true });
})();
