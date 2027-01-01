const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, 'hero');
fs.mkdirSync(out, { recursive: true });

// 60-30-10: ground, tiles, amber. Amber is only ever a fill (dark ink on top), plus small marks on the dark hero.
const AMBER = '#ffb224', AMBER_INK = '#1d1300';
const THEMES = {
  bright: { bg: '#eef0f3', tile: '#ffffff', ink: '#14161b', mut: '#565c68', track: '#e3e6eb', nav: 'rgba(255,255,255,.82)', shadow: '0 1px 2px rgba(20,22,27,.06),0 8px 24px rgba(20,22,27,.08)' },
  dark: { bg: '#0e0f12', tile: '#1a1c21', ink: '#f5f6f8', mut: '#a7adba', track: '#31343d', nav: 'rgba(26,28,33,.82)', shadow: 'inset 0 1px 0 rgba(255,255,255,.05)' },
};
const NUM = "font-family:'Big Shoulders Display',sans-serif;font-weight:800;line-height:.9;font-variant-numeric:tabular-nums";

const ICONS = {
  Home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  Workouts: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  Calories: '<path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 3 3 4 2-2 2-6 1-9z"/>',
  Analytics: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  Profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
};
const icon = (d) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// A weight plate drawn close up, running off the edge of the hero.
const plate = `<svg width="360" height="360" viewBox="0 0 360 360" aria-hidden="true" style="position:absolute;right:-148px;top:-76px">
<defs>
<linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4f5a"/><stop offset=".45" stop-color="#23262d"/><stop offset="1" stop-color="#121318"/></linearGradient>
<linearGradient id="dish" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#101116"/><stop offset="1" stop-color="#343842"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecf2"/><stop offset=".5" stop-color="#787e8a"/><stop offset="1" stop-color="#2c2f37"/></linearGradient>
</defs>
<circle cx="180" cy="180" r="178" fill="url(#face)"/>
<circle cx="180" cy="180" r="172" fill="none" stroke="${AMBER}" stroke-width="5"/>
<circle cx="180" cy="180" r="140" fill="url(#dish)"/>
<circle cx="180" cy="180" r="62" fill="url(#face)"/>
<circle cx="180" cy="180" r="36" fill="url(#steel)"/>
<circle cx="180" cy="180" r="17" fill="#08090b"/>
<text x="112" y="136" text-anchor="middle" font-family="'Big Shoulders Display',sans-serif" font-weight="800" font-size="46" fill="#6d737f">20</text>
</svg>`;

const screen = (c) => {
  const tile = `background:${c.tile};border-radius:24px;box-shadow:${c.shadow};padding:16px;box-sizing:border-box`;
  const label = (t, color = c.mut) => `<div style="font-size:13px;font-weight:700;color:${color}">${t}</div>`;
  const trained = [1, 0, 1, 0, 1, 0, 0];
  const week = `<div role="img" aria-label="Trained Monday, Wednesday and Friday" style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">${'MTWTFSS'.split('').map((d, i) => `<div style="display:flex;flex-direction:column;gap:8px;align-items:center;font-size:12px;font-weight:700;color:${trained[i] ? '#ffffff' : '#b4bac6'}"><div style="width:100%;height:8px;border-radius:4px;background:${trained[i] ? AMBER : 'rgba(255,255,255,.2)'}"></div>${d}</div>`).join('')}</div>`;

  const hero = `<header style="position:relative;flex:none;height:320px;overflow:hidden;color:#ffffff;background:radial-gradient(120% 100% at 85% 0%,#4b4033 0%,#1a1a20 52%,#0c0d10 100%)">
    ${plate}
    <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(9,10,12,.94) 0%,rgba(9,10,12,.7) 42%,rgba(9,10,12,0) 78%)"></div>
    <div style="position:absolute;left:16px;right:16px;top:24px"><h1 style="margin:0;font-size:15px;font-weight:700">Today, Fri 1 Jan</h1></div>
    <div style="position:absolute;left:16px;right:16px;bottom:48px">
      <div style="display:flex;align-items:flex-end;gap:8px;margin-bottom:8px"><span style="${NUM};font-size:96px">12,400</span><span style="font-size:18px;font-weight:700;padding-bottom:6px">kg</span></div>
      <p style="margin:0 0 16px;font-size:14px;color:#d5d9e1">lifted this week in 3 workouts</p>
      ${week}
    </div>
  </header>`;

  const macro = (name, value, pct) => `<div><div style="font-size:12px;color:${c.mut}">${name}</div><div style="font-size:15px;font-weight:700;margin:2px 0 8px">${value}</div><div style="height:6px;border-radius:3px;background:${c.track}">${pct ? `<div style="width:${pct}%;height:6px;border-radius:3px;background:${AMBER}"></div>` : ''}</div></div>`;
  const food = `<section style="${tile};grid-column:1 / -1">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <div>${label('Food today')}<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><span style="${NUM};font-size:48px">1,010</span><span style="font-size:13px;color:${c.mut}">cal left</span></div></div>
      <button class="press" style="font:inherit;font-weight:700;font-size:14px;border:0;cursor:pointer;min-height:48px;padding:0 16px;border-radius:16px;background:${c.track};color:${c.ink}">+ Add food</button>
    </div>
    <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:16px;margin-top:8px">${macro('Protein', '51 / 130 g', 39)}${macro('Carbs', '96 g')}${macro('Fat', '40 g')}</div>
  </section>`;

  const bars = [46, 54, 50, 62, 58, 70];
  const volume = `<section style="${tile};grid-row:span 2;display:flex;flex-direction:column;min-height:0">
    ${label('Volume')}<div style="font-size:12px;color:${c.mut}">last 6 weeks</div>
    <div role="img" aria-label="Weekly volume rising over six weeks" style="flex:1;min-height:0;display:flex;align-items:flex-end;gap:6px;margin-top:16px">${bars.map((v, i) => `<div style="flex:1;height:${Math.round(v / 0.7)}%;border-radius:6px;background:${i === 5 ? AMBER : c.track}"></div>`).join('')}</div>
  </section>`;
  const small = (name, value, extra) => `<section style="${tile};display:flex;flex-direction:column;justify-content:space-between;min-width:0">${label(name)}<div><div style="${NUM};font-size:36px">${value}</div><div style="font-size:12px;color:${c.mut};margin-top:4px">${extra}</div></div></section>`;

  return `${hero}
  <main style="position:relative;flex:1;min-height:0;margin-top:-24px;background:${c.bg};border-radius:24px 24px 0 0;padding:16px 16px 104px;display:flex;flex-direction:column;gap:8px">
    <button class="press" style="flex:none;font:inherit;font-weight:800;font-size:17px;border:0;cursor:pointer;min-height:56px;border-radius:16px;background:${AMBER};color:${AMBER_INK};box-shadow:0 8px 24px rgba(120,80,0,.28)">Start workout</button>
    <div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr) minmax(0,1fr);gap:8px">
      ${food}
      ${volume}
      ${small('Latest record ›', '60 kg', 'Bench press')}
      ${small('Body weight', '69.3 kg', 'Down 0.2 kg')}
    </div>
  </main>
  <nav aria-label="Pages" style="position:absolute;left:24px;right:24px;bottom:16px;height:72px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-radius:36px;background:rgba(19,17,29,.92);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 32px rgba(10,8,20,.32);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)">${Object.keys(ICONS).map((t, i) => `<a class="press" href="#" aria-label="${t}"${i ? '' : ' aria-current="page"'} style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;${i ? 'color:#b9b8c4' : 'background:#f5f4f0;color:#14121c;box-shadow:0 0 0 2px #13111d,0 0 0 4px #f5c27e'}">${icon(ICONS[t])}</a>`).join('')}</nav>`;
};

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=Manrope:wght@500;600;700;800&display=swap">';
const CSS = `body{margin:0}
h1,p{text-wrap:balance}
.press{transition:transform 160ms cubic-bezier(0.23,1,0.32,1)}
.press:active{transform:scale(0.97)}
button:focus-visible,a:focus-visible{outline:3px solid ${AMBER};outline-offset:2px}
::selection{background:${AMBER};color:${AMBER_INK}}
@media (prefers-reduced-motion:reduce){.press{transition:none}.press:active{transform:none}}`;
const root = (c, s) => `width:390px;height:844px;overflow:hidden;background:${c.bg};color:${c.ink};font-family:'Manrope',sans-serif;color-scheme:${s === 'bright' ? 'light' : 'dark'};display:flex;flex-direction:column;position:relative`;
const body = (s) => `<div style="${root(THEMES[s], s)}">\n${screen(THEMES[s])}\n</div>`;

const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const bad = Object.entries(THEMES).flatMap(([s, c]) => [[c.ink, c.bg], [c.ink, c.tile], [c.mut, c.tile], [c.mut, c.bg], [c.ink, c.track], [AMBER_INK, AMBER]].filter(([a, b]) => ratio(a, b) < 4.5).map(([a, b]) => `${s} ${a} on ${b}`));

for (const s of ['bright', 'dark']) {
  const Name = s === 'bright' ? 'Bright' : 'Dark';
  fs.writeFileSync(path.join(out, `Hero${Name}.dc.html`), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Dashboard, ${s}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>${FONTS}<style>${CSS}</style></helmet>
${body(s)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic { renderVals() { return {}; } }
</script>
</body>
</html>
`);
}
// The two gradient ids repeat in one preview document; they are identical, so that is fine.
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><meta charset="utf-8">${FONTS}<style>${CSS}</style><body style="margin:0;padding:24px;background:#8a8a8a;width:max-content;display:flex;gap:24px">${body('bright')}${body('dark')}`);
console.log(bad.length ? bad.join(' | ') : 'contrast passes');
