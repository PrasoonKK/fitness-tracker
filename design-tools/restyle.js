const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');
const out = path.join(__dirname, 'green');
fs.mkdirSync(out, { recursive: true });

const NAMES = ['Main', 'DashStart', 'DashWeight', 'Workouts', 'RoutineNew', 'RoutineEdit', 'Sheet', 'Shrunk', 'Empty', 'CalDay', 'CalAdd', 'CalNew', 'AnaOverview', 'AnaList', 'AnaDetail', 'AnaNew', 'ProMain', 'ProGoal', 'ProAi', 'ProDelete', 'PastWorkout', 'HomeFirst', 'WorkFirst', 'CalFirst', 'AnaFirst', 'FoodEdit', 'ExerciseEdit', 'RestTimer', 'Discard'];
const THEMES = {
  Dk: {
    scheme: 'dark', base: '#0b1b13', blobs: ['rgba(63,115,80,.55)', 'rgba(31,90,74,.55)', 'rgba(86,112,58,.45)'],
    ink: '#f1f7ee', mut: '#b7c9b9', card: 'rgba(255,255,255,.07)', field: 'rgba(255,255,255,.11)', line: 'rgba(235,255,230,.16)', handle: 'rgba(235,255,230,.32)',
    acc: '#cbe4a8', accRgb: 'rgb(203, 228, 168)', accInk: '#142414', danger: '#ff9d94', done: '#2f8f57', pill: 'rgba(14,34,25,.92)', pillLine: '#0e2219', ring: '#a9cf8c', plate: '#1b1a22',
  },
  Br: {
    scheme: 'light', base: '#e7ede6', blobs: ['rgba(185,214,164,.85)', 'rgba(158,199,180,.7)', 'rgba(211,223,174,.8)'],
    ink: '#122018', mut: '#43554a', card: 'rgba(255,255,255,.66)', field: 'rgba(18,48,32,.08)', line: 'rgba(18,48,32,.14)', handle: 'rgba(18,48,32,.28)',
    acc: '#1f5a3d', accRgb: 'rgb(31, 90, 61)', accInk: '#f4faf0', danger: '#b3261e', done: '#1f7a48', pill: 'rgba(14,34,25,.92)', pillLine: '#0e2219', ring: '#a9cf8c',
  },
};

Object.assign(THEMES, {
  AmDk: { ...THEMES.Dk, base: '#0e0d13', blobs: ['rgba(138,82,20,.55)', 'rgba(59,47,122,.55)', 'rgba(109,36,56,.45)'], ink: '#f7f5fa', mut: '#c4c0ce', line: 'rgba(255,255,255,.16)', handle: 'rgba(255,255,255,.32)', acc: '#ffbe55', accRgb: 'rgb(255, 190, 85)', accInk: '#201400', pill: 'rgba(19,17,29,.92)', pillLine: '#13111d', ring: '#f5c27e' },
  AmBr: { ...THEMES.Br, base: '#efeae6', blobs: ['rgba(255,201,135,.8)', 'rgba(201,194,238,.75)', 'rgba(243,183,166,.75)'], ink: '#17151c', mut: '#4d4955', field: 'rgba(23,21,28,.08)', line: 'rgba(23,21,28,.14)', handle: 'rgba(23,21,28,.28)', acc: '#ffbe55', accRgb: 'rgb(255, 190, 85)', accInk: '#201400', pill: 'rgba(19,17,29,.92)', pillLine: '#13111d', ring: '#f5c27e' },
});

const ICONS = {
  Home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  Workouts: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  Calories: '<path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 3 3 4 2-2 2-6 1-9z"/>',
  Analytics: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  Profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
};
const TARGETS = { Home: 'Main', Workouts: 'Workouts', Calories: 'CalDay', Analytics: 'AnaOverview', Profile: 'ProMain' };
const icon = (d) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const sky = (c) => `radial-gradient(360px circle at 5% 0%,${c.blobs[0]},transparent 70%),radial-gradient(320px circle at 105% 45%,${c.blobs[1]},transparent 70%),radial-gradient(360px circle at 0% 95%,${c.blobs[2]},transparent 70%),${c.base}`;
const must = (file, s, a, b) => {
  if (!s.includes(a)) throw new Error(`${file} missing: ${a}`);
  return s.replace(a, () => b);
};

// The floating pill from the user's picture, linking the five pages.
const pill = (c, f, current) => `<nav aria-label="Pages" style="flex:none;box-sizing:border-box;height:72px;margin:8px 24px 16px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-radius:36px;background:${c.pill};border:1px solid rgba(255,255,255,.16)">${Object.keys(ICONS).map((t) => `<a href="${f(TARGETS[t])}" aria-label="${t}"${t === current ? ' aria-current="page"' : ''} style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;${t === current ? `background:#f5f4f0;color:#14121c;box-shadow:0 0 0 2px ${c.pillLine},0 0 0 4px ${c.ring}` : 'color:#c5d1c8'}">${icon(ICONS[t])}</a>`).join('')}</nav>`;

// The Dashboard is the approved glass design, keeping the old screen's links and buttons.
const home = (c, f) => {
  const card = `background:${c.card};border:1px solid ${c.line};border-radius:28px;box-sizing:border-box`;
  const tile = `${card};padding:16px`;
  const label = (t) => `<div style="font-size:13px;font-weight:600;color:${c.mut}">${t}</div>`;
  const macro = (name, value, pct) => `<div><div style="font-size:12px;color:${c.mut}">${name}</div><div style="font-size:14px;font-weight:700;margin:2px 0 8px">${value}</div><div style="height:6px;border-radius:3px;background:${c.line}">${pct ? `<div style="width:${pct};height:6px;border-radius:3px;background:${c.acc}"></div>` : ''}</div></div>`;
  const small = `${tile};padding:12px 16px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;min-width:0;text-align:left;text-decoration:none;color:${c.ink};font:inherit`;
  const big = (n) => `font-weight:300;letter-spacing:-.045em;line-height:1;font-size:${n}px`;
  const plate = `<svg width="360" height="360" viewBox="0 0 360 360" aria-hidden="true" style="position:absolute;right:-150px;top:-90px;pointer-events:none;opacity:${c.scheme === 'dark' ? 0.55 : 0.14}"><circle cx="180" cy="180" r="178" fill="#2b2933"/><circle cx="180" cy="180" r="170" fill="none" stroke="${c.acc}" stroke-width="5"/><circle cx="180" cy="180" r="138" fill="#1b1a22"/><circle cx="180" cy="180" r="62" fill="#383541"/><circle cx="180" cy="180" r="34" fill="#a9a5b4"/><circle cx="180" cy="180" r="16" fill="#0b0a0f"/></svg>`;
  return `${plate}<main style="position:relative;flex:1;min-height:0;box-sizing:border-box;padding:24px 16px 0;display:flex;flex-direction:column;gap:8px">
  <header style="flex:none;padding:0 4px 8px">
    <h1 style="margin:0;font-size:14px;font-weight:600;color:${c.mut}">{{ dayTitle }}</h1>
    <sc-if value="{{ notFirst }}" hint-placeholder-val="{{ true }}"><div style="display:flex;align-items:baseline;gap:8px;margin-top:20px"><span style="${big(72)}">{{ lifted }}</span><span style="${big(24)}">kg</span></div><sc-if value="{{ noLink }}" hint-placeholder-val="{{ true }}"><p style="margin:4px 0 16px;font-size:14px;color:${c.mut}">{{ liftedText }}</p></sc-if><sc-if value="{{ canOpen }}" hint-placeholder-val="{{ false }}"><a href="${f('PastWorkout')}" data-id="{{ openId }}" style="display:flex;align-items:center;min-height:38px;margin-bottom:2px;font-size:14px;font-weight:600;color:${c.ink};text-decoration:none">{{ liftedText }} ›</a></sc-if></sc-if><sc-if value="{{ first }}" hint-placeholder-val="{{ false }}"><p style="margin:20px 0 16px;max-width:260px;${big(38)};line-height:1.1">Let’s log your first workout.</p></sc-if>
    <div style="display:flex;justify-content:space-between"><sc-for list="{{ week }}" as="d" hint-placeholder-count="7"><button onClick="{{ d.pick }}" aria-label="{{ d.label }}" aria-pressed="{{ d.on }}" data-trained="{{ d.trained }}" style="width:44px;height:44px;padding:0;border-radius:50%;cursor:pointer;font:inherit;font-size:13px;font-weight:700">{{ d.letter }}</button></sc-for></div>
  </header>
  <button onClick="{{ openStart }}" style="flex:none;font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;min-height:56px;border-radius:28px;background:${c.acc};color:${c.accInk}">Start workout</button>
  <div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr) minmax(0,1fr);gap:8px">
    <section style="${tile};grid-column:1 / -1">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <a href="${f('CalDay')}" style="text-decoration:none;color:${c.ink}">${label('{{ foodLabel }} ›')}<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><span style="${big(36)}">{{ left }}</span><span style="font-size:13px;color:${c.mut}">{{ leftWord }}</span></div></a>
        <a href="${f('CalAdd')}" style="text-decoration:none;font-weight:700;font-size:14px;min-height:44px;display:flex;align-items:center;padding:0 16px;border-radius:22px;background:${c.field};color:${c.ink}">+ Add food</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:8px">${macro('Protein', '{{ protein }}', '{{ proteinBar }}')}${macro('Carbs', '{{ carbs }}', '{{ carbsBar }}')}${macro('Fat', '{{ fat }}', '{{ fatBar }}')}</div>
    </section>
    <section style="${tile};grid-row:span 2;display:flex;flex-direction:column;min-height:0">
      ${label('Volume')}<div style="font-size:12px;color:${c.mut}">last 6 weeks</div>
      <sc-if value="{{ notFirst }}" hint-placeholder-val="{{ true }}"><div role="img" aria-label="Weekly volume rising over six weeks" style="flex:1;min-height:0;display:flex;align-items:flex-end;gap:6px;margin-top:12px">${[46, 54, 50, 62, 58, 70].map((v, i) => `<div style="flex:1;height:${Math.round(v / 0.7)}%;border-radius:8px;background:${i === 5 ? c.acc : c.line}"></div>`).join('')}</div></sc-if><sc-if value="{{ first }}" hint-placeholder-val="{{ false }}"><div style="font-size:13px;color:${c.mut};margin-top:12px;line-height:1.5">Shows after your first workout.</div></sc-if>
    </section>
    <a href="${f('AnaOverview')}" style="${small}">${label('Latest record ›')}<sc-if value="{{ notFirst }}" hint-placeholder-val="{{ true }}"><div><div style="${big(30)}">60 kg</div><div style="font-size:12px;color:${c.mut};margin-top:2px">Bench press</div></div></sc-if><sc-if value="{{ first }}" hint-placeholder-val="{{ false }}"><div style="font-size:13px;color:${c.mut}">None yet</div></sc-if></a>
    <button onClick="{{ openWeight }}" style="${small};cursor:pointer">${label('Body weight')}<div><div style="${big(30)}">{{ weight }} kg {{ trend }}</div><div style="font-size:12px;color:${c.mut};margin-top:2px">Tap to log</div></div></button>
  </div>
</main>`;
};

const paint = (c, style) => {
  const sheet = style.includes('border-radius:20px 20px 0 0');
  let s = style.replace(/background:#000\b/g, `background:${sky(c)}`);
  s = s.replace(/background:#1c1c1e/g, sheet ? `background:${sky(c)}` : `background:${c.card}`);
  s = s.replace(/background:(#2c2c2e|#3a3a3c|#444448|#333338)/g, `background:${c.field}`).replace(/background:#55555c/g, `background:${c.handle}`);
  s = s.replace(/solid #333338/g, `solid ${c.line}`);
  s = s.replace(/stroke:#1c1c1e/g, `stroke:${c.base}`);
  s = s.replace(/color:#a1a1a8/g, `color:${c.mut}`).replace(/color:#5aa9ff/g, `color:${c.acc}`).replace(/color:#ff8a80/g, `color:${c.danger}`).replace(/(^|;|\s)color:#fff\b/g, `$1color:${c.ink}`);
  return s;
};

const theme = (c, s) => {
  // Static styles first, then the colours the screen's script hands out.
  s = s.replace(/style="([^"]*)"/g, (m, st) => `style="${paint(c, st)}"`);
  s = s.replace(/#0a6cd6/g, c.acc).replace(/#5aa9ff/g, c.acc).replace(/#1f8f4e/g, c.done)
    .replace(/'#1c1c1e'/g, `'${c.card}'`).replace(/'(#2c2c2e|#3a3a3c|#444448|#333338|#55555c)'/g, `'${c.field}'`)
    .replace(/'#a1a1a8'/g, `'${c.mut}'`).replace(/'#fff'/g, `'${c.ink}'`);
  s = s.replace(/border-radius:20px 20px 0 0/g, 'border-radius:32px 32px 0 0').replace(/border-radius:14px/g, 'border-radius:28px').replace(/border-radius:10px/g, 'border-radius:22px').replace(/border-radius:8px/g, 'border-radius:14px');
  s = s.replace(/font-family:system-ui,sans-serif/g, `font-family:'Geist',sans-serif;color-scheme:${c.scheme}`);
  s = s.replace(/style="([^"]*)"/g, (m, st) => {
    const size = +(st.match(/font-size:(\d+)px/) || [])[1];
    let out = st.replace(/font-weight:700/g, 'font-weight:600');
    if (size >= 28) out = out.replace(/font-weight:\d00/, 'font-weight:300') + (out.includes('font-weight') ? '' : ';font-weight:400');
    return `style="${out}"`;
  });
  return s;
};

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Doto:wght@700&display=swap">';
// Anything filled with the accent or red takes readable text, whether styled in the page or by its script.
const css = (c) => `body{margin:0}
a{color:${c.ink}}
button[data-trained="yes"]{background:${c.acc};color:${c.accInk};border:0}
button[data-trained="no"]{background:${c.card};color:${c.mut};border:1px solid ${c.line}}
button[data-trained][aria-pressed="true"]{outline:2px solid ${c.ink};outline-offset:2px}
h1,h2{font-weight:500;letter-spacing:-.025em}
button,input{font-family:inherit}
*{scrollbar-width:none}
[style*="background:${c.acc}"],[style*="background: ${c.accRgb}"]{color:${c.accInk}!important}
[style*="background:#c62828"],[style*="background: rgb(198, 40, 40)"]{color:#fff!important}
input::placeholder{color:${c.mut}}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid ${c.acc};outline-offset:2px}
button,a{transition:transform 160ms cubic-bezier(0.23,1,0.32,1)}
button:active{transform:scale(0.97)}
@media (prefers-reduced-motion:reduce){button,a{transition:none}button:active{transform:none}}`;

const boards = {};
for (const [t, c] of Object.entries(THEMES)) {
  const f = (n) => `${n}${t}.dc.html`;
  for (const name of NAMES) {
    const file = `${name}.dc.html`;
    let s = fs.readFileSync(path.join(src, file), 'utf8');
    const nav = s.match(/<nav [\s\S]*?<\/nav>/);
    const current = nav && nav[0].match(/aria-current="page"[^>]*>(\w+)</);
    if (nav && !current) throw new Error(`${file}: current tab unknown`);
    if (nav) s = s.replace(nav[0], () => '@@NAV@@');
    s = theme(c, s);
    if (name === 'Main' || name === 'HomeFirst' || name.startsWith('Dash')) {
      const from = s.indexOf('<div style="flex:1;min-height:0;');
      const to = s.indexOf('@@NAV@@');
      if (from < 0 || to < from) throw new Error(`${file}: home content not found`);
      s = s.replace('overflow:hidden;', 'overflow:hidden;position:relative;');
      s = s.slice(0, s.indexOf('<div style="flex:1;min-height:0;')) + home(c, (n) => `${n}.dc.html`) + '\n' + s.slice(s.indexOf('@@NAV@@'));
    }
    if (nav) s = s.replace('@@NAV@@', () => pill(c, (n) => `${n}.dc.html`, current[1]));
    s = s.replace(/<helmet>[\s\S]*?<\/helmet>/, () => `<helmet>${FONTS}<style>${css(c)}</style></helmet>`);
    s = s.replace(/href="(\w+)\.dc\.html"/g, (m, n) => `href="${f(n)}"`);
    if (!/<helmet>/.test(s)) throw new Error(`${file}: no helmet`);
    const left = s.match(/#(1c1c1e|2c2c2e|0a6cd6|a1a1a8|333338|111113)/g);
    if (left) throw new Error(`${file}: old colours left ${left.slice(0, 3)}`);
    fs.writeFileSync(path.join(out, f(name)), s);
    boards[f(name)] = { name, t };
  }
}
fs.writeFileSync(path.join(out, 'boards.json'), JSON.stringify(boards));

// Preview: a small stand-in for the canvas runtime, to see every screen on screen.
const preview = (t) => {
  const screens = NAMES.map((name) => {
    const s = fs.readFileSync(path.join(out, `${name}${t}.dc.html`), 'utf8');
    return { name, body: s.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1].replace(/<helmet>[\s\S]*?<\/helmet>/, ''), logic: s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1] };
  });
  const runtime = `
  const DATA = ${JSON.stringify(screens).replace(/</g, '\\u003c')};
  class DCLogic { constructor(){this.props={};} setState(p){Object.assign(this.state,p);} }
  const get=(sc,e)=>e.trim().split('.').reduce((o,k)=>o==null?o:o[k], sc);
  const fill=(str,sc)=>str.replace(/\\{\\{\\s*([\\w.]+)\\s*\\}\\}/g,(m,e)=>{const v=get(sc,e);return typeof v==='function'||v==null?'':v});
  const walk=(node,sc,into)=>{
    if(node.nodeType===3){into.append(fill(node.textContent,sc));return;}
    if(node.nodeType!==1)return;
    const tag=node.tagName.toLowerCase(), hole=(a)=>(node.getAttribute(a)||'').replace(/[{}]/g,'').trim();
    if(tag==='sc-if'){ if(get(sc,hole('value'))) node.childNodes.forEach(n=>walk(n,sc,into)); return; }
    if(tag==='sc-for'){ (get(sc,hole('list'))||[]).forEach(item=>node.childNodes.forEach(n=>walk(n,{...sc,[node.getAttribute('as')]:item},into))); return; }
    const el=document.createElementNS(node.namespaceURI,node.localName);
    for(const a of node.attributes){ if(/^on/i.test(a.name))continue; el.setAttribute(a.name,fill(a.value,sc)); }
    node.childNodes.forEach(n=>walk(n,sc,el)); into.append(el);
  };
  for(const d of DATA){
    const cell=document.createElement('div'); cell.dataset.name=d.name; document.body.append(cell);
    const C=new Function('DCLogic','return '+d.logic.trim())(DCLogic); const vals=new C().renderVals();
    const tpl=document.createElement('template'); tpl.innerHTML=d.body; tpl.content.childNodes.forEach(n=>walk(n,vals,cell));
  }`;
  return `<!doctype html><meta charset="utf-8">${FONTS}<style>${css(THEMES[t])}</style><body style="margin:0;padding:24px;background:#888;display:grid;grid-template-columns:repeat(6,390px);grid-auto-rows:844px;gap:24px;width:max-content"><script>${runtime}</script>`;
};
for (const t of Object.keys(THEMES)) fs.writeFileSync(path.join(out, `preview${t}.html`), preview(t));
console.log(Object.keys(boards).length, 'screens built');
