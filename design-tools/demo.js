const fs = require('fs');
const OUT = process.argv[2];
const read = (f) => fs.readFileSync(f, 'utf8');
const need = (where, s, a, b) => { if (!s.includes(a)) throw new Error(`${where} missing ${a}`); return s.split(a).join(b); };
const parts = (s) => ({
  body: s.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1].replace(/<helmet>[\s\S]*?<\/helmet>/, '').trim(),
  logic: s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1].trim(),
  css: (s.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1],
});

const T = {
  Dk: { ink: '#f1f7ee', mut: '#b7c9b9', acc: '#cbe4a8', accInk: '#142414', card: 'rgba(255,255,255,.07)', bloom: '#1d4a31', welcome: 'green/WelcomeGreenDark', page: '#0b1b13' },
  Br: { ink: '#122018', mut: '#43554a', acc: '#1f5a3d', accInk: '#f4faf0', card: 'rgba(255,255,255,.66)', bloom: '#cfe3c4', welcome: 'green/WelcomeGreenBright', page: '#e7ede6' },
  AmDk: { ink: '#f7f5fa', mut: '#c4c0ce', acc: '#ffbe55', accInk: '#201400', card: 'rgba(255,255,255,.07)', bloom: '#4a3010', welcome: 'glass/WelcomeDark', page: '#0e0d13' },
  AmBr: { ink: '#17151c', mut: '#4d4955', acc: '#ffbe55', accInk: '#201400', card: 'rgba(255,255,255,.66)', bloom: '#ffe0ac', welcome: 'glass/WelcomeBright', page: '#efeae6' },
};
const SCREENS = { home: 'Main', workouts: 'Workouts', routineNew: 'RoutineNew', routineEdit: 'RoutineEdit', sheet: 'Sheet', empty: 'Empty', calories: 'CalDay', analytics: 'AnaOverview', profile: 'ProMain', past: 'PastWorkout' };
const CHECK = '<svg class="tick" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"></path></svg>';

const data = {};
for (const [t, c] of Object.entries(T)) {
  const set = {};
  for (const [key, name] of Object.entries(SCREENS)) set[key] = parts(read(`green/${name}${t}.dc.html`));

  for (const key of ['sheet', 'empty']) {
    let b = set[key].body;
    b = need(key, b, '>✓</button>', `>${CHECK}</button>`);
        set[key].body = b;
  }

  // The colour switch lives in Profile, above Account.
  const choice = (kind, value, label) => `<button data-set="${kind}:${value}" style="flex:1;font:inherit;border:0;border-radius:22px;min-height:44px;cursor:pointer;background:${c.card};color:${c.ink}">${label}</button>`;
  const appearance = `<h2 style="margin:6px 0 0;font-size:14px;color:${c.mut}">Appearance</h2><div style="display:flex;gap:8px;flex:none">${choice('colour', 'green', 'Green')}${choice('colour', 'amber', 'Amber')}</div><div style="display:flex;gap:8px;flex:none">${choice('mode', 'dark', 'Dark')}${choice('mode', 'bright', 'Bright')}</div>`;
  const p = set.profile.body;
  const at = p.lastIndexOf('<h2', p.indexOf('>Account</h2>'));
  if (at < 0) throw new Error('profile: Account heading not found');
  set.profile.body = p.slice(0, at) + appearance + p.slice(at);

  // Workout finished, in this theme's colours.
  let f = read('motion/MotionFinish.dc.html');
  const sky = set.home.body.match(/background:(radial-gradient\([^;"]*)/)[1];
  f = f.replace(/background:radial-gradient\(360px circle at 5% 0%[^;"]*/, () => `background:${sky}`)
    .replace(/#f1f7ee/g, c.ink).replace(/#b7c9b9/g, c.mut).replace(/#cbe4a8/g, c.acc).replace(/#142414/g, c.accInk).replace(/#1d4a31/g, c.bloom).replace(/rgba\(255,255,255,\.07\)/g, c.card).replace(/rgba\(235,255,230,\.16\)/g, 'rgba(128,128,128,.22)');
  set.finished = parts(f);
  set.finished.keyframes = (set.finished.css.match(/@keyframes [^{]+\{(?:[^{}]*\{[^{}]*\})+\}/g) || []).join('');

  // Welcome, without the old dashboard that sat behind its panel.
  const w = read(`${c.welcome}.dc.html`).replace(/Outfit:wght@400;500;600;700/g, 'Geist:wght@300;400;500;600').replace(/Outfit/g, 'Geist');
  set.welcome = parts(w);
  const panel = set.welcome.body.indexOf('<div class="welcome"');
  if (panel < 0) throw new Error('welcome panel not found');
  set.welcome.body = set.welcome.body.slice(panel).replace(/(<\/div>\s*){2}$/, '');

  if (t === 'AmBr') for (const p of Object.values(set)) p.body = p.body.replace(/stroke:#ffbe55/g, 'stroke:#a86400').replace(/(^|[;"\s])color:#ffbe55/g, `$1color:${c.ink}`);

  data[t] = { screens: set, css: set.home.css + set.finished.keyframes + set.welcome.css.replace(/body\{[^}]*\}/g, ''), page: c.page, acc: c.acc, accInk: c.accInk };
}

// Runs in the browser.
function app(DATA) {
  const stage = document.getElementById('stage'), layer = document.getElementById('screen'), top = document.getElementById('welcome'), bar = document.getElementById('bar');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look = { colour: 'green', mode: 'dark' };
  const theme = () => (look.colour === 'amber' ? 'Am' : '') + (look.mode === 'dark' ? 'Dk' : 'Br');
  const comps = {};
  let current = 'home', welcoming = true, running = null, arrived = false;

  const get = (scope, expr) => expr.trim().split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
  const fill = (s, scope) => s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, e) => { const v = get(scope, e); return typeof v === 'function' || v == null ? '' : v; });
  function build(node, scope, into, key) {
    if (node.nodeType === 3) { const t = document.createTextNode(fill(node.textContent, scope)); t._k = key; into.append(t); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName, hole = (a) => (node.getAttribute(a) || '').replace(/[{}]/g, '').trim();
    if (tag === 'sc-if') { if (get(scope, hole('value'))) node.childNodes.forEach((n, i) => build(n, scope, into, key + '.' + i)); return; }
    if (tag === 'sc-for') { (get(scope, hole('list')) || []).forEach((item, j) => node.childNodes.forEach((n, i) => build(n, { ...scope, [node.getAttribute('as')]: item }, into, key + '.' + j + '.' + i))); return; }
    const el = document.createElementNS(node.namespaceURI, tag);
    el._k = key; el._h = {};
    for (const a of node.attributes) {
      if (/^on/i.test(a.name)) { const type = a.name.slice(2).toLowerCase(); el._h[type === 'change' ? 'input' : type] = get(scope, a.value.replace(/[{}]/g, '')); continue; }
      el.setAttribute(a.name, fill(a.value, scope));
    }
    node.childNodes.forEach((n, i) => build(n, scope, el, key + '.' + i));
    into.append(el);
  }
  function listen(el) {
    el._on = el._on || {};
    for (const type in el._h || {}) if (!el._on[type]) { el._on[type] = 1; el.addEventListener(type, (e) => { const fn = el._h[type]; if (fn) { fn(e); settle(); } }); }
  }
  // Update the page in place, so typing keeps focus and transitions still run.
  function patch(old, next, fresh) {
    const byKey = new Map([...old.childNodes].map((n) => [n._k, n]));
    let at = old.firstChild;
    for (const n of [...next.childNodes]) {
      let cur = byKey.get(n._k);
      if (cur && cur.nodeName === n.nodeName) {
        byKey.delete(n._k);
        if (cur.nodeType === 3) { if (cur.data !== n.data) { cur.data = n.data; if (fresh.quiet !== true) animate(old, [{ opacity: 0.2, offset: 0 }], { duration: 200, easing: OUT_EASE }); } }
        else {
          for (const a of [...cur.attributes]) if (!n.hasAttribute(a.name)) cur.removeAttribute(a.name);
          for (const a of [...n.attributes]) if (cur.getAttribute(a.name) !== a.value) { cur.setAttribute(a.name, a.value); if (a.name === 'd' && fresh.quiet !== true) animate(cur, [{ opacity: 0, offset: 0 }], { duration: 240, easing: OUT_EASE }); }
          if (cur.localName === 'input' && cur.value !== (n.getAttribute('value') || '')) cur.value = n.getAttribute('value') || '';
          cur._h = n._h; listen(cur);
          if (!cur.hasAttribute('data-rest')) patch(cur, n, fresh);
        }
      } else {
        cur = n;
        if (cur.nodeType === 1) { [cur, ...cur.querySelectorAll('*')].forEach(listen); fresh.push(cur); }
      }
      if (cur !== at) old.insertBefore(cur, at); else at = at.nextSibling;
    }
    while (at) { const gone = at; at = at.nextSibling; if (fresh.quiet !== true) leave(gone); gone.remove(); }
  }
  const SHARED = ['entries', 'foods', 'kcal', 'split', 'workouts', 'exercises', 'routines', 'weight', 'previous', 'rest'], store = {};
  const sync = (c) => SHARED.forEach((k) => { if (k in c.state) { if (k in store) c.state[k] = store[k]; else store[k] = c.state[k]; } });
  function make(name, keep) {
    class DCLogic { setState(p) { Object.assign(this.state, p); SHARED.forEach((k) => { if (k in p) store[k] = p[k]; }); render(); } }
    const c = new (new Function('DCLogic', 'return ' + DATA[theme()].screens[name].logic)(DCLogic))();
    if (keep) Object.assign(c.state, keep);
    sync(c);
    return c;
  }
  const comp = (name) => comps[name] || (comps[name] = make(name));
  const template = {};
  function draw(into, name, quiet) {
    const id = theme() + name;
    const tpl = template[id] || (template[id] = Object.assign(document.createElement('template'), { innerHTML: DATA[theme()].screens[name].body }));
    const next = document.createElement('div');
    sync(comp(name));
    const values = comp(name).renderVals();
    tpl.content.childNodes.forEach((n, i) => build(n, values, next, name + theme() + '.' + i));
    const fresh = [];
    fresh.quiet = quiet === true;
    patch(into, next, fresh);
    return fresh;
  }
  function animate(el, frames, options) { if (!still) el.animate(frames, { fill: 'backwards', ...options }); }
  const OUT_EASE = 'cubic-bezier(0.23,1,0.32,1)', DRAWER = 'cubic-bezier(0.32,0.72,0,1)';
  const isSheet = (el) => el.nodeType === 1 && [el, ...el.querySelectorAll('*')].some((n) => /border-radius:\s*32px 32px 0(px)? 0/.test(n.getAttribute('style') || ''));
  // A copy of something that is leaving, so it can animate after the page has already changed.
  function ghost(el, frames, duration, keepNav) {
    if (still || !el.isConnected) return;
    const k = stage.getBoundingClientRect().width / 390, a = el.getBoundingClientRect(), o = stage.getBoundingClientRect(), look = getComputedStyle(el);
    if (!a.width) return;
    const copy = el.cloneNode(true);
    copy.removeAttribute('id');
    if (keepNav) { const n = copy.querySelector('nav'); if (n) n.style.visibility = 'hidden'; }
    Object.assign(copy.style, { position: 'absolute', left: (a.left - o.left) / k + 'px', top: (a.top - o.top) / k + 'px', right: 'auto', bottom: 'auto', width: a.width / k + 'px', height: a.height / k + 'px', margin: 0, boxSizing: 'border-box', pointerEvents: 'none', zIndex: 6, font: look.font, color: look.color });
    copy.setAttribute('aria-hidden', 'true');
    stage.append(copy);
    const from = [el, ...el.querySelectorAll('*')], to = [copy, ...copy.querySelectorAll('*')];
    from.forEach((n, i) => { if (n.scrollTop) to[i].scrollTop = n.scrollTop; });
    copy.animate(frames, { duration, easing: OUT_EASE, fill: 'forwards' }).onfinish = () => copy.remove();
  }
  const leave = (el) => { if (el.nodeType === 1) ghost(el, isSheet(el) ? [{ transform: 'none' }, { transform: 'translateY(100%)' }] : [{ opacity: 1 }, { opacity: 0 }], isSheet(el) ? 260 : 140); };
  function entrances(fresh) {
    for (const el of fresh) if (!isSheet(el)) animate(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: OUT_EASE });
    for (const el of fresh) {
      for (const sheet of [el, ...el.querySelectorAll('*')]) {
        if (!/border-radius:\s*32px 32px 0(px)? 0/.test(sheet.getAttribute('style') || '')) continue;
        const h = sheet.querySelector('h2'), button = [...layer.querySelectorAll('main button')].find((b) => b.textContent === 'Start workout');
        if (h && h.textContent === 'Start workout' && button) {
          const k = stage.getBoundingClientRect().width / 390, a = button.getBoundingClientRect(), s = sheet.getBoundingClientRect();
          animate(sheet, [{ clipPath: `inset(${(a.top - s.top) / k}px ${(s.right - a.right) / k}px ${(s.bottom - a.bottom) / k}px ${(a.left - s.left) / k}px round 28px)` }, { clipPath: 'inset(0px 0px 0px 0px round 32px)' }], { duration: 420, easing: DRAWER });
        } else animate(sheet, [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: DRAWER });
      }
    }
  }
  function arrive() {
    arrived = true;
    const main = layer.querySelector('main');
    if (!main) return;
    [...main.querySelectorAll(':scope > header > *, :scope > button, :scope > div > *')].forEach((el, i) => animate(el, [{ opacity: 0, filter: 'blur(10px)', transform: 'translateY(14px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 460, delay: i * 60, easing: OUT_EASE }));
    main.querySelectorAll('[role=img] > div').forEach((el, i) => { el.style.transformOrigin = 'bottom'; animate(el, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 520, delay: 480 + i * 50, easing: OUT_EASE }); });
    const big = [...main.querySelectorAll('header span')].find((s) => s.textContent === '12,400');
    if (big && !still) { const start = performance.now(); const step = (now) => { const p = Math.min(1, (now - start) / 900); big.textContent = Math.round(12400 * (1 - (1 - p) ** 3)).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  }
  function render(quiet) {
    const fresh = draw(layer, current, quiet);
    if (welcoming) draw(top, 'welcome'); else top.textContent = '';
    top.style.display = welcoming ? '' : 'none';
    layer.inert = welcoming;
    const tabs = ['home', 'workouts', 'calories', 'analytics', 'profile'];
    bar.hidden = !(running && tabs.includes(current) && layer.querySelector('nav'));
    if (running) bar.textContent = '▲  ' + (running === 'sheet' ? 'Upper (Arms)' : 'New workout') + '  ·  back to workout';
    layer.querySelectorAll('[data-set]').forEach((b) => { const [k, v] = b.dataset.set.split(':'); const on = look[k] === v; b.setAttribute('aria-pressed', on); b.style.outline = on ? '2px solid ' + DATA[theme()].acc : 'none'; });
    if (quiet !== true) entrances(fresh);
  }
  const TABS = ['home', 'workouts', 'calories', 'analytics', 'profile'], SHEETS = ['past', 'sheet', 'empty', 'routineNew', 'routineEdit'];
  function go(name) {
    const from = current, changed = name !== current;
    current = name;
    const flow = changed && TABS.includes(name) && TABS.includes(from), side = TABS.indexOf(name) > TABS.indexOf(from) ? 1 : -1;
    const spot = () => layer.querySelector('nav [aria-current]');
    const before = flow && spot() ? spot().getBoundingClientRect().left : null;
    // The old screen stays on top or underneath while the new one arrives.
    if (flow) ghost(layer, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -36 * side + 'px)' }], 420, true);
    else if (changed && name !== 'finished') {
      if (SHEETS.includes(from)) ghost(layer, [{ transform: 'none' }, { transform: 'translateY(100%)' }], 280);
      else if (SHEETS.includes(name)) ghost(layer, [{ opacity: 1 }, { opacity: 1 }], 400);
      else ghost(layer, [{ opacity: 1 }, { opacity: 0 }], from === 'finished' ? 320 : 160);
    }
    layer.textContent = '';
    render(true);
    if (name === 'home' && !arrived && !welcoming) return arrive();
    if (!changed || name === 'finished') return;
    // Sheets sit above the old screen's copy while they slide up.
    layer.style.zIndex = SHEETS.includes(name) ? 7 : '';
    if (SHEETS.includes(name)) animate(layer, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400, easing: DRAWER });
    else if (flow) {
      [...(layer.firstElementChild?.children || [])].filter((el) => el.localName !== 'nav').forEach((el) => animate(el, [{ opacity: 0, transform: 'translateX(' + 48 * side + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: DRAWER }));
      const now = spot();
      if (now && before !== null) {
        const dx = (before - now.getBoundingClientRect().left) / (stage.getBoundingClientRect().width / 390);
        animate(now, [{ transform: 'translateX(' + dx + 'px) scale(1)' }, { transform: 'translateX(' + dx * 0.4 + 'px) scale(1.35, 0.85)', offset: 0.35 }, { transform: 'none' }], { duration: 520, easing: DRAWER });
      }
    }
  }
  // Things the separate mockups could not do on their own.
  function settle() {
    if (welcoming && comps.welcome && comps.welcome.state.done) {
      if (!arrived) { arrive(); setTimeout(() => { welcoming = false; render(true); }, 450); }
    }
    if ((current === 'sheet' || current === 'empty') && comps[current].state.open === false) { running = current; comps[current].state.open = true; go('workouts'); }
    if (current === 'finished' && comps.finished.state.done === false) go('home');
    if (current === 'past' && comps.past.state.deleted) { comps.past.state.deleted = false; go(back); }
  }
  const links = { Main: ['home', { view: 'home', day: 0 }], Workouts: ['workouts'], Sheet: ['sheet'], Empty: ['empty'], CalDay: ['calories', { view: 'day' }], CalAdd: ['calories', { view: 'add', meal: 'Lunch', picks: [], query: '' }], AnaOverview: ['analytics', { view: 'page' }], ProMain: ['profile', { view: 'page' }], RoutineNew: ['routineNew'], RoutineEdit: ['routineEdit'], PastWorkout: ['past', { confirming: false, deleted: false, undo: null }] };
  let back = 'workouts';
  function follow(target, id) {
    if (target === 'PastWorkout') { back = current; comp('past').state.open = id; }
    const [name, state] = links[target];
    if (name.startsWith('routine')) delete comps[name];
    if (name === 'sheet' || name === 'empty') { if (running && running !== name) delete comps[running]; running = null; }
    if (state) Object.assign(comp(name).state, state);
    if (name === 'calories') comp(name).state.ago = current === 'home' ? comp('home').state.day : 0;
    go(name);
  }
  stage.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (a) { e.preventDefault(); if (a.dataset.back) return go(back); const m = a.getAttribute('href').match(/^([A-Za-z]+?)(AmDk|AmBr|Dk|Br)?\.dc\.html$/); if (m && links[m[1]]) follow(m[1], a.dataset.id); return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.set) {
      ghost(layer, [{ opacity: 1 }, { opacity: 0 }], 260);
      const [k, v] = b.dataset.set.split(':');
      const kept = Object.entries(comps).map(([n, c]) => [n, c.state]);
      look[k] = v;
      for (const [n, state] of kept) comps[n] = make(n, state);
      paint(); layer.textContent = ''; render(true);
      return;
    }
    const text = b.textContent.trim();
    if (current !== 'sheet' && current !== 'empty') return;
    if (text === 'Finish') { delete comps[current]; running = null; delete comps.finished; go('finished'); const f = comp('finished'); f.renderVals().finish(); }
    else if (b.dataset.discard) { delete comps[current]; running = null; go('workouts'); }
  });
  stage.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.textContent.trim() === 'Delete') ghost(b.closest('[style*="display:flex"]') || b.parentElement, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-100%)', opacity: 0 }], 220);
    const day = { 'Previous day': -24, 'Next day': 24 }[b.getAttribute('aria-label')];
    if (day) requestAnimationFrame(() => { const m = layer.firstElementChild; if (m) animate(m, [{ opacity: 0.3, transform: 'translateX(' + day + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT_EASE }); });
  }, true);
  bar.addEventListener('click', (e) => { e.stopPropagation(); const name = running; running = null; go(name); });
  setInterval(() => {
    const c = (current === 'sheet' || current === 'empty') && comps[current];
    if (c && c.state.resting && !c.state.confirming) { c.state.left = Math.max(0, (c.state.left ?? c.state.rest) - 1); render(true); }
  }, 1000);
  function paint() { const d = DATA[theme()]; document.getElementById('theme').textContent = d.css; document.body.style.background = d.page; bar.style.background = d.acc; bar.style.color = d.accInk; stage.style.setProperty('--wash', d.acc + '40'); }
  function fit() { const s = Math.min(innerWidth / 390, innerHeight / 844, 1.25); stage.style.transform = `translate(-50%,-50%) scale(${s})`; }
  document.getElementById('restart').addEventListener('click', () => location.reload());
  addEventListener('resize', fit); new ResizeObserver(fit).observe(document.documentElement);
  paint(); fit(); render();
}

const SHELL_CSS = `html,body{margin:0;height:100%;overflow:hidden}
#stage{position:absolute;left:50%;top:50%;width:390px;height:844px;overflow:hidden;box-shadow:0 0 0 1px rgba(128,128,128,.35),0 24px 80px rgba(0,0,0,.45);user-select:none;-webkit-user-select:none}
#screen,#welcome{position:absolute;inset:0}
#welcome>*{font-family:'Geist',sans-serif}
#bar{position:absolute;left:24px;right:24px;bottom:96px;height:52px;border:0;border-radius:26px;font:600 15px 'Geist',sans-serif;cursor:pointer;z-index:5;background:#cbe4a8;color:#142414;box-shadow:0 8px 24px rgba(0,0,0,.35)}
#bar[hidden]{display:none}
#stage button,#stage a{transition:transform 160ms cubic-bezier(0.23,1,0.32,1),background-color 160ms ease,color 160ms ease,outline-color 160ms ease}
#bar{animation:barin 300ms cubic-bezier(0.32,0.72,0,1) both}
@keyframes barin{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
#restart{position:fixed;left:12px;top:12px;font:500 13px 'Geist',sans-serif;padding:10px 14px;border:0;border-radius:20px;background:rgba(127,127,127,.35);color:#fff;cursor:pointer}
@media (max-width:600px){#restart{display:none}}
.tick path{stroke-dasharray:24;stroke-dashoffset:0}
button[aria-label="Mark set done"][aria-pressed="true"] .tick path{animation:draw 240ms cubic-bezier(0.23,1,0.32,1) 60ms both}
@keyframes draw{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}
div:has(>button[aria-label="Mark set done"]){background-image:linear-gradient(var(--wash),var(--wash));background-repeat:no-repeat;background-size:0% 100%;transition:background-size 280ms cubic-bezier(0.23,1,0.32,1);border-radius:22px}
div:has(>button[aria-label="Mark set done"][aria-pressed="true"]){background-size:100% 100%}
@media (prefers-reduced-motion:reduce){*{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important}}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fitness tracker demo</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Doto:wght@700&display=swap">
<style id="theme"></style>
<style>${SHELL_CSS}</style>
</head>
<body>
<button id="restart">Restart demo</button>
<div id="stage"><div id="screen"></div><button id="bar" hidden></button><div id="welcome"></div></div>
<script>(${app.toString()})(${JSON.stringify(data).replace(/</g, '\\u003c')});</script>
</body>
</html>
`;
fs.writeFileSync(OUT, html);
console.log('demo', Math.round(html.length / 1024) + ' KB');
