const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, 'glass');
fs.mkdirSync(out, { recursive: true });

const AMBER = '#ffbe55', AMBER_INK = '#201400';
const THEMES = {
  Bright: {
    base: '#efeae6', ink: '#17151c', mut: '#4d4955', track: 'rgba(23,21,28,.12)',
    glass: 'rgba(255,255,255,.55)', edge: 'rgba(255,255,255,.85)', shadow: '0 8px 32px rgba(70,52,60,.12),inset 0 1px 0 rgba(255,255,255,.7)',
    blobs: ['#ffc987', '#c9c2ee', '#f3b7a6'], plate: 0.14,
  },
  Dark: {
    base: '#0e0d13', ink: '#f7f5fa', mut: '#c4c0ce', track: 'rgba(255,255,255,.16)',
    glass: 'rgba(255,255,255,.08)', edge: 'rgba(255,255,255,.16)', shadow: '0 8px 32px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.10)',
    blobs: ['#8a5214', '#3b2f7a', '#6d2438'], plate: 0.55,
  },
};
const amber = { acc: AMBER, accInk: AMBER_INK, nav: 'rgba(19,17,29,.86)', navLine: '#13111d', ring: '#f5c27e', track2: '#13111d' };
Object.assign(THEMES.Bright, amber);
Object.assign(THEMES.Dark, amber);
const green = { nav: 'rgba(14,34,25,.9)', navLine: '#0e2219', ring: '#a9cf8c' };
THEMES.GreenBright = { ...THEMES.Bright, ...green, base: '#e7ede6', ink: '#122018', mut: '#43554a', track: 'rgba(18,48,32,.13)', blobs: ['#b9d6a4', '#9ec7b4', '#d3dfae'], acc: '#1f5a3d', accInk: '#f4faf0' };
THEMES.GreenDark = { ...THEMES.Dark, ...green, base: '#0b1b13', ink: '#f1f7ee', mut: '#bfd0c1', track: 'rgba(235,255,230,.16)', blobs: ['#3f7350', '#1f5a4a', '#56703a'], acc: '#cbe4a8', accInk: '#142414' };
const SERIF = "font-weight:600;letter-spacing:-.02em;line-height:1";

const ICONS = {
  Home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  Workouts: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  Calories: '<path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 3 3 4 2-2 2-6 1-9z"/>',
  Analytics: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  Profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
};
const icon = (d, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// Soft colour behind the glass, so the frosting has something to blur.
const backdrop = (c) => `<div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;background:${c.base}">
  ${[[-90, -60, 340], [160, 250, 320], [-110, 520, 360]].map(([x, y, s], i) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,${c.blobs[i]} 0%,${c.blobs[i]}00 70%)"></div>`).join('')}
  <svg width="360" height="360" viewBox="0 0 360 360" style="position:absolute;right:-150px;top:-90px;opacity:${c.plate};filter:blur(1.5px)">
    <circle cx="180" cy="180" r="178" fill="#2b2933"/><circle cx="180" cy="180" r="170" fill="none" stroke="${c.acc}" stroke-width="5"/>
    <circle cx="180" cy="180" r="138" fill="#1b1a22"/><circle cx="180" cy="180" r="62" fill="#383541"/><circle cx="180" cy="180" r="34" fill="#a9a5b4"/><circle cx="180" cy="180" r="16" fill="#0b0a0f"/>
  </svg>
</div>`;

const dashboard = (c) => {
  const glass = `background:${c.glass};border:1px solid ${c.edge};border-radius:28px;box-shadow:${c.shadow};backdrop-filter:blur(28px) saturate(1.4);-webkit-backdrop-filter:blur(28px) saturate(1.4);box-sizing:border-box`;
  const tile = `${glass};padding:16px`;
  const label = (t) => `<div style="font-size:13px;font-weight:600;color:${c.mut}">${t}</div>`;
  const trained = [1, 0, 1, 0, 1, 0, 0];
  const week = `<div role="img" aria-label="Trained Monday, Wednesday and Friday" style="display:flex;justify-content:space-between">${'MTWTFSS'.split('').map((d, i) => `<span style="width:40px;height:40px;border-radius:50%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;${trained[i] ? `background:${c.acc};color:${c.accInk}` : `background:${c.glass};border:1px solid ${c.edge};color:${c.mut}`}">${d}</span>`).join('')}</div>`;
  const macro = (name, value, pct) => `<div><div style="font-size:12px;color:${c.mut}">${name}</div><div style="font-size:14px;font-weight:700;margin:2px 0 8px">${value}</div><div style="height:6px;border-radius:3px;background:${c.track}">${pct ? `<div style="width:${pct}%;height:6px;border-radius:3px;background:${c.acc}"></div>` : ''}</div></div>`;
  const bars = [46, 54, 50, 62, 58, 70];
  const small = (name, value, extra) => `<section style="${tile};padding:12px 16px;display:flex;flex-direction:column;justify-content:space-between;min-width:0">${label(name)}<div><div style="${SERIF};font-size:30px">${value}</div><div style="font-size:12px;color:${c.mut};margin-top:2px">${extra}</div></div></section>`;

  return `<div style="position:relative;width:390px;height:844px;overflow:hidden;color:${c.ink}">
${backdrop(c)}
<main style="position:absolute;inset:0;box-sizing:border-box;padding:24px 16px 104px;display:flex;flex-direction:column;gap:8px">
  <header style="flex:none;padding:0 4px 8px">
    <h1 style="margin:0;font-size:14px;font-weight:600;color:${c.mut}">Today, Fri 1 Jan</h1>
    <div style="display:flex;align-items:baseline;gap:8px;margin-top:24px"><span style="${SERIF};font-size:72px">12,400</span><span style="${SERIF};font-size:24px">kg</span></div>
    <p style="margin:4px 0 16px;font-size:14px;color:${c.mut}">lifted this week in 3 workouts</p>
    ${week}
  </header>
  <button class="press" style="flex:none;font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;min-height:56px;border-radius:28px;background:${c.acc};color:${c.accInk};box-shadow:0 8px 24px rgba(10,20,14,.22)">Start workout</button>
  <div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr) minmax(0,1fr);gap:8px">
    <section style="${tile};grid-column:1 / -1">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>${label('Food today')}<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><span style="${SERIF};font-size:36px">1,010</span><span style="font-size:13px;color:${c.mut}">cal left</span></div></div>
        <button class="press" style="font:inherit;font-weight:700;font-size:14px;cursor:pointer;min-height:44px;padding:0 16px;border-radius:22px;background:${c.glass};border:1px solid ${c.edge};color:${c.ink}">+ Add food</button>
      </div>
      <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:16px;margin-top:8px">${macro('Protein', '51 / 130 g', 39)}${macro('Carbs', '96 g')}${macro('Fat', '40 g')}</div>
    </section>
    <section style="${tile};grid-row:span 2;display:flex;flex-direction:column;min-height:0">
      ${label('Volume')}<div style="font-size:12px;color:${c.mut}">last 6 weeks</div>
      <div role="img" aria-label="Weekly volume rising over six weeks" style="flex:1;min-height:0;display:flex;align-items:flex-end;gap:6px;margin-top:12px">${bars.map((v, i) => `<div style="flex:1;height:${Math.round(v / 0.7)}%;border-radius:8px;background:${i === 5 ? c.acc : c.track}"></div>`).join('')}</div>
    </section>
    ${small('Latest record ›', '60 kg', 'Bench press')}
    ${small('Body weight', '69.3 kg', 'Down 0.2 kg')}
  </div>
</main>
<nav aria-label="Pages" style="position:absolute;left:24px;right:24px;bottom:16px;height:72px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-radius:36px;background:${c.nav};border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 32px rgba(10,8,20,.32);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)">${Object.keys(ICONS).map((t, i) => `<a class="press" href="#" aria-label="${t}"${i ? '' : ' aria-current="page"'} style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;${i ? 'color:#c3c2ce' : 'background:#f5f4f0;color:#14121c;box-shadow:0 0 0 2px ${c.navLine},0 0 0 4px ${c.ring}'}">${icon(ICONS[t])}</a>`).join('')}</nav>
</div>`;
};

// First-open screen. Swiping the knob to the end lifts it off the Dashboard.
const welcome = (c) => `<div class="welcome" style="position:absolute;inset:0;color:${c.ink};transform:{{ lift }};opacity:{{ fade }};visibility:{{ shown }}">
${backdrop({ ...c, plate: 0 })}
<svg width="320" height="320" viewBox="0 0 320 320" aria-hidden="true" style="position:absolute;left:35px;top:56px;filter:drop-shadow(0 24px 32px rgba(10,8,20,.35))">
  <circle cx="160" cy="160" r="156" fill="#2b2933"/><circle cx="160" cy="160" r="148" fill="none" stroke="${c.acc}" stroke-width="6"/><circle cx="160" cy="160" r="120" fill="#1b1a22"/><circle cx="160" cy="160" r="54" fill="#383541"/><circle cx="160" cy="160" r="30" fill="#c2bfcb"/><circle cx="160" cy="160" r="14" fill="#0b0a0f"/>
</svg>
<div style="position:absolute;left:16px;right:16px;bottom:16px;box-sizing:border-box;padding:32px 16px 16px;border-radius:36px;background:${c.glass};border:1px solid ${c.edge};box-shadow:${c.shadow};backdrop-filter:blur(28px) saturate(1.4);-webkit-backdrop-filter:blur(28px) saturate(1.4)">
  <h2 style="margin:0 8px;${SERIF};font-size:48px;line-height:1.05">Ready when you are.</h2>
  <p style="margin:16px 8px 32px;font-size:15px;line-height:1.5;color:${c.mut}">No account needed.</p>
  <div style="position:relative;height:72px;border-radius:36px;background:${c.navLine}">
    <span aria-hidden="true" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-left:32px;font-weight:700;font-size:15px;color:#f7f5fa;opacity:{{ hint }}">Swipe to get started</span>
    <button class="knob" aria-label="Get started" onPointerDown="{{ down }}" onPointerMove="{{ move }}" onPointerUp="{{ up }}" onClick="{{ tap }}" style="position:absolute;left:8px;top:8px;width:56px;height:56px;border-radius:50%;border:0;padding:0;cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;background:${c.acc};color:${c.accInk};transform:{{ knob }};transition:{{ ease }}">${icon('<path d="M5 12h14M13 6l6 6-6 6"/>')}</button>
  </div>
</div>
</div>`;

// The track is 326px wide and the knob 56px with 8px either side, so it travels 254px.
const LOGIC = `class Component extends DCLogic {
  state = { x: 0, dragging: false, done: false };
  renderVals() {
    const s = this.state, max = 254;
    return {
      knob: 'translateX(' + s.x + 'px)',
      ease: s.dragging ? 'none' : 'transform 220ms cubic-bezier(0.23,1,0.32,1)',
      hint: Math.max(0, 1 - s.x / 120),
      lift: s.done ? 'translateY(-100%)' : 'translateY(0)',
      fade: s.done ? 0 : 1,
      shown: s.done ? 'hidden' : 'visible',
      down: (e) => {
        // Measured against the knob itself, so a zoomed canvas does not change the travel.
        this.scale = e.currentTarget.getBoundingClientRect().width / 56 || 1;
        this.start = e.clientX;
        this.moved = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        this.setState({ dragging: true });
      },
      move: (e) => {
        if (!this.state.dragging) return;
        const x = Math.min(max, Math.max(0, (e.clientX - this.start) / this.scale));
        if (x > 4) this.moved = true;
        this.setState({ x });
      },
      up: () => {
        const done = this.state.x > max * 0.7;
        this.setState({ dragging: false, x: done ? max : 0, done });
      },
      // A tap or the keyboard also starts, for anyone who cannot swipe.
      tap: () => { if (!this.moved) this.setState({ x: max, done: true }); this.moved = false; },
    };
  }
}`;

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap">';
const css = (c) => `body{margin:0}
h1,h2,p{text-wrap:balance}
.press{transition:transform 160ms cubic-bezier(0.23,1,0.32,1)}
.press:active{transform:scale(0.97)}
.welcome{transition:transform 450ms cubic-bezier(0.32,0.72,0,1),opacity 450ms ease,visibility 450ms}
button:focus-visible,a:focus-visible{outline:3px solid ${c.acc};outline-offset:3px}
::selection{background:${c.acc};color:${c.accInk}}
@media (prefers-reduced-motion:reduce){.press,.knob{transition:none!important}.press:active{transform:none}.welcome{transform:none!important;transition:opacity 250ms ease,visibility 250ms}}`;
const root = (s) => `position:relative;width:390px;height:844px;overflow:hidden;font-family:'Outfit',sans-serif;color-scheme:${s.endsWith('Bright') ? 'light' : 'dark'}`;

const dc = (title, body, logic, c) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>${FONTS}<style>${css(c)}</style></helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
${logic}
</script>
</body>
</html>
`;

class DCLogic { setState(p) { Object.assign(this.state, p); } }
const Cls = new Function('DCLogic', 'return ' + LOGIC)(DCLogic);
const fake = { getBoundingClientRect: () => ({ width: 56 }), setPointerCapture() {} };
const swipe = (dx) => {
  const i = new Cls();
  i.renderVals().down({ clientX: 0, pointerId: 1, currentTarget: fake });
  i.renderVals().move({ clientX: dx });
  i.renderVals().up();
  i.renderVals().tap();
  return i.state.done;
};
const results = [swipe(250), swipe(60)];

const previews = {};
for (const s of Object.keys(THEMES)) {
  const c = THEMES[s];
  const home = `<div style="${root(s)}">\n${dashboard(c)}\n</div>`;
  const first = `<div style="${root(s)}">\n${dashboard(c)}\n${welcome(c)}\n</div>`;
  fs.writeFileSync(path.join(out, `Glass${s}.dc.html`), dc(`Glass Dashboard, ${s.toLowerCase()}`, home, 'class Component extends DCLogic { renderVals() { return {}; } }', c));
  fs.writeFileSync(path.join(out, `Welcome${s}.dc.html`), dc(`Welcome, ${s.toLowerCase()}`, first, LOGIC, c));
  const vals = new Cls().renderVals();
  previews[s] = [first.replace(/\{\{ (\w+) \}\}/g, (m, k) => (typeof vals[k] === 'function' ? '' : String(vals[k]))), home];
}
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><meta charset="utf-8">${FONTS}<style>${css(THEMES.Bright)}</style><body style="margin:0;padding:24px;background:#8a8a8a;display:grid;grid-template-columns:repeat(4,390px);gap:24px;width:max-content">${[0, 1].map((n) => Object.values(previews).map((p) => p[n]).join('')).join('')}`);
console.log('long swipe starts:', results[0], '| short swipe starts:', results[1]);

// One Dashboard holding all four themes, with an Appearance sheet to switch between them.
const half = '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>';
const variant = (key, c) => {
  const green = key.startsWith('Green'), bright = key.endsWith('Bright');
  const option = (label, on, click, dot) => `<button class="press" onClick="{{ ${click} }}" aria-pressed="${on}" style="flex:1;font:inherit;font-weight:600;font-size:15px;cursor:pointer;min-height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;gap:8px;${on ? `background:${c.acc};color:${c.accInk};border:1px solid ${c.acc}` : `background:transparent;color:${c.ink};border:1px solid ${c.mut}`}">${dot ? `<span aria-hidden="true" style="width:14px;height:14px;border-radius:50%;background:${dot};border:2px solid currentColor"></span>` : ''}${label}</button>`;
  const group = (title, a, b) => `<div style="font-size:13px;font-weight:600;color:${c.mut};margin:16px 0 8px">${title}</div><div style="display:flex;gap:8px">${a}${b}</div>`;
  return `<sc-if value="{{ is${key} }}" hint-placeholder-val="{{ ${key === 'GreenDark'} }}">
<div style="${root(key)};color:${c.ink}">
${dashboard(c)}
<button class="press" aria-label="Appearance" onClick="{{ show }}" style="position:absolute;right:20px;top:16px;width:44px;height:44px;border-radius:50%;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:${c.glass};border:1px solid ${c.edge};color:${c.ink};backdrop-filter:blur(20px)">${icon(half, 22)}</button>
<sc-if value="{{ open }}" hint-placeholder-val="{{ false }}">
<div style="position:absolute;inset:0;display:flex;flex-direction:column">
  <button onClick="{{ close }}" aria-label="Close" style="flex:1;border:0;background:rgba(6,8,8,.5);cursor:pointer"></button>
  <div style="background:${c.base};border-radius:32px 32px 0 0;border-top:1px solid ${c.edge};padding:12px 16px 24px">
    <div style="width:40px;height:5px;border-radius:3px;background:${c.track};margin:0 auto 12px"></div>
    <h2 style="margin:0;font-size:22px;font-weight:600">Appearance</h2>
    ${group('Colour', option('Amber', !green, 'amber', '#ffbe55'), option('Green', green, 'green', '#3f7350'))}
    ${group('Brightness', option('Bright', bright, 'bright'), option('Dark', !bright, 'dark'))}
  </div>
</div>
</sc-if>
</div>
</sc-if>`;
};
const SWITCH = `class Component extends DCLogic {
  state = { colour: 'Green', mode: 'Dark', open: false };
  renderVals() {
    const s = this.state, key = (s.colour === 'Green' ? 'Green' : '') + s.mode;
    const v = {
      open: s.open,
      show: () => this.setState({ open: true }),
      close: () => this.setState({ open: false }),
      amber: () => this.setState({ colour: 'Amber' }),
      green: () => this.setState({ colour: 'Green' }),
      bright: () => this.setState({ mode: 'Bright' }),
      dark: () => this.setState({ mode: 'Dark' }),
    };
    ['Bright', 'Dark', 'GreenBright', 'GreenDark'].forEach((k) => { v['is' + k] = k === key; });
    return v;
  }
}`;
fs.writeFileSync(path.join(out, 'Switch.dc.html'), dc('Switch colour and brightness', Object.entries(THEMES).map(([k, c]) => variant(k, c)).join('\n'), SWITCH, THEMES.GreenDark));

const Sw = new (new Function('DCLogic', 'return ' + SWITCH)(DCLogic))();
const which = () => Object.entries(Sw.renderVals()).filter(([k, v]) => k.startsWith('is') && v).map(([k]) => k).join();
const seen = [which()];
for (const step of ['amber', 'bright', 'green', 'dark']) { Sw.renderVals()[step](); seen.push(which()); }
console.log(seen.join(' > '));
