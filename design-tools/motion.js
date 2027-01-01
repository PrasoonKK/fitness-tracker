const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, 'motion');
fs.mkdirSync(out, { recursive: true });

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Doto:wght@700&display=swap">';
const ink = '#f1f7ee', mut = '#b7c9b9', acc = '#cbe4a8', accInk = '#142414', card = 'rgba(255,255,255,.07)', line = 'rgba(235,255,230,.16)';
const sky = 'radial-gradient(360px circle at 5% 0%,rgba(63,115,80,.55),transparent 70%),radial-gradient(320px circle at 105% 45%,rgba(31,90,74,.55),transparent 70%),radial-gradient(360px circle at 0% 95%,rgba(86,112,58,.45),transparent 70%),#0b1b13';
const tile = `background:${card};border:1px solid ${line};border-radius:28px;box-sizing:border-box;padding:16px`;
const btn = `font:inherit;font-weight:600;font-size:16px;border:0;cursor:pointer;min-height:56px;border-radius:28px;background:${acc};color:${accInk}`;
const OUT = 'cubic-bezier(0.23,1,0.32,1)', DRAWER = 'cubic-bezier(0.32,0.72,0,1)';

// Each keyframe exists twice (A and B): switching the name replays it.
const twice = (name, body) => `@keyframes ${name}A{${body}}@keyframes ${name}B{${body}}`;
const CSS = `body{margin:0}
button{font-family:inherit;transition:transform 160ms ${OUT}}
button:active{transform:scale(0.97)}
input:focus-visible,button:focus-visible{outline:3px solid ${acc};outline-offset:2px}
${twice('focus', 'from{opacity:0;filter:blur(10px);transform:translateY(14px)}to{opacity:1;filter:blur(0);transform:none}')}
${twice('pop', 'from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:none}')}
${twice('roll', 'from{transform:translateY(0)}to{transform:translateY(var(--to))}')}
${twice('growX', 'from{transform:scaleX(0)}to{transform:scaleX(1)}')}
${twice('growY', 'from{transform:scaleY(0)}to{transform:scaleY(1)}')}
@media (prefers-reduced-motion:reduce){*{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important;transition-delay:0ms!important}}`;

const anim = (name, ms, delay, ease = OUT) => `animation:${name}{{ k }} ${ms}ms ${ease} ${delay}ms both`;
const rise = (delay, ms = 460) => anim('focus', ms, delay);
// Odometer: each digit is a column of 0-9 that rolls up to its value.
const roll = (text, delay) => `<span aria-label="${text}" role="img" style="display:inline-flex;height:1em;overflow:hidden;line-height:1">${[...text].map((ch, i) => /\d/.test(ch)
  ? `<span aria-hidden="true" style="position:relative;height:1em"><span style="visibility:hidden">${ch}</span><span style="position:absolute;left:0;top:0;display:flex;flex-direction:column;--to:-${ch}em;${anim('roll', 900, delay + i * 45)}">${'0123456789'.split('').map((d) => `<span style="height:1em">${d}</span>`).join('')}</span></span>`
  : `<span aria-hidden="true">${ch}</span>`).join('')}</span>`;
const replay = `<button onClick="{{ replay }}" style="position:absolute;right:16px;top:16px;z-index:9;font-size:13px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid ${line};background:rgba(14,34,25,.85);color:${ink};cursor:pointer">Replay</button>`;

const page = (title, body, logic) => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>${FONTS}<style>${CSS}</style></helmet>
<div style="width:390px;height:844px;position:relative;overflow:hidden;background:${sky};color:${ink};font-family:'Geist',sans-serif;color-scheme:dark">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script>
${logic}
</script>
</body>
</html>
`;

// 1. Opening the app
const macro = (name, value, pct, d) => `<div><div style="font-size:12px;color:${mut}">${name}</div><div style="font-size:14px;font-weight:600;margin:2px 0 8px">${value}</div><div style="height:6px;border-radius:3px;background:${line}">${pct ? `<div style="width:${pct}%;height:6px;border-radius:3px;background:${acc};transform-origin:left;${anim('growX', 700, d)}"></div>` : ''}</div></div>`;
const light = (n) => `font-weight:300;letter-spacing:-.045em;line-height:1;font-size:${n}px`;
const arrive = page('Opening the app', `${replay}
<div style="padding:24px 16px;display:flex;flex-direction:column;gap:8px">
  <div style="padding:0 4px 8px">
    <div style="font-size:14px;color:${mut};${rise(0)}">Today, Fri 1 Jan</div>
    <div style="display:flex;align-items:baseline;gap:8px;margin-top:20px;${rise(60)}"><span style="${light(80)}">${roll('12,400', 120)}</span><span style="${light(24)}">kg</span></div>
    <p style="margin:4px 0 16px;font-size:14px;color:${mut};${rise(120)}">lifted this week in 3 workouts</p>
    <div style="display:flex;justify-content:space-between">${[...'MTWTFSS'].map((d, i) => `<span style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;${[0, 2, 4].includes(i) ? `background:${acc};color:${accInk}` : `background:${card};color:${mut}`};${anim('pop', 260, 200 + i * 45)}">${d}</span>`).join('')}</div>
  </div>
  <button style="${btn};${rise(240)}">Start workout</button>
  <div style="${tile};${rise(300)}"><div style="font-size:13px;color:${mut}">Food today</div><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0 12px"><span style="${light(40)}">${roll('1,010', 360)}</span><span style="font-size:13px;color:${mut}">cal left</span></div><div style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:16px">${macro('Protein', '51 / 130 g', 39, 600)}${macro('Carbs', '96 g')}${macro('Fat', '40 g')}</div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;height:236px">
    <div style="${tile};display:flex;flex-direction:column;${rise(360)}"><div style="font-size:13px;color:${mut}">Volume</div><div style="flex:1;display:flex;align-items:flex-end;gap:6px;margin-top:12px">${[46, 54, 50, 62, 58, 70].map((v, i) => `<div style="flex:1;height:${Math.round(v / 0.7)}%;border-radius:8px;background:${i === 5 ? acc : line};transform-origin:bottom;${anim('growY', 520, 480 + i * 50)}"></div>`).join('')}</div></div>
    <div style="display:grid;grid-template-rows:1fr 1fr;gap:8px">
      <div style="${tile};${rise(420)}"><div style="font-size:13px;color:${mut}">Latest record</div><div style="${light(32)};margin-top:16px">60 kg</div><div style="font-size:12px;color:${mut}">Bench press</div></div>
      <div style="${tile};${rise(480)}"><div style="font-size:13px;color:${mut}">Body weight</div><div style="${light(32)};margin-top:16px">69.3 kg</div></div>
    </div>
  </div>
</div>`, `class Component extends DCLogic {
  state = { n: 0 };
  renderVals() { return { k: this.state.n % 2 ? 'B' : 'A', replay: () => this.setState({ n: this.state.n + 1 }) }; }
}`);

// 2. Start workout: the button grows into the sheet
const items = ['Empty workout', 'Upper (Arms)', 'Upper (Back)', 'Upper (Chest)'];
const sheet = page('Start workout', `
<div style="position:absolute;inset:0;padding:24px 16px;transform:scale({{ backScale }});opacity:{{ backOpacity }};transition:transform 420ms ${DRAWER},opacity 420ms ${DRAWER}">
  <div style="font-size:14px;color:${mut}">Today, Fri 1 Jan</div>
  <div style="${light(80)};margin-top:20px">12,400</div>
  <p style="margin:4px 0;font-size:14px;color:${mut}">lifted this week in 3 workouts</p>
  <div style="${tile};position:absolute;left:16px;right:16px;top:596px;height:224px"><div style="font-size:13px;color:${mut}">Food today</div><div style="${light(40)};margin-top:8px">1,010</div></div>
</div>
<button onClick="{{ open }}" style="${btn};position:absolute;left:16px;right:16px;top:516px;height:56px">Start workout</button>
<div style="position:absolute;inset:0;background:#16291e;clip-path:{{ clip }};opacity:{{ opacity }};visibility:{{ vis }};transition:{{ move }};box-sizing:border-box;padding:56px 16px 16px;display:flex;flex-direction:column;gap:8px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0;font-size:32px;font-weight:400;letter-spacing:-.03em">Start workout</h2><button onClick="{{ close }}" style="font-size:14px;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:${card};color:${ink};cursor:pointer">Close</button></div>
  <sc-for list="{{ rows }}" as="row" hint-placeholder-count="4"><div style="min-height:64px;display:flex;align-items:center;padding:0 20px;border-radius:28px;background:${card};border:1px solid ${line};opacity:{{ row.opacity }};transform:translateY({{ row.y }});filter:blur({{ row.blur }});transition:opacity 260ms ${OUT} {{ row.delay }},transform 260ms ${OUT} {{ row.delay }},filter 260ms ${OUT} {{ row.delay }}">{{ row.name }}</div></sc-for>
</div>`, `class Component extends DCLogic {
  state = { open: false };
  renderVals() {
    const o = this.state.open;
    return {
      open: () => this.setState({ open: true }), close: () => this.setState({ open: false }),
      clip: o ? 'inset(28px 0px 0px 0px round 32px)' : 'inset(516px 16px 272px 16px round 28px)',
      opacity: o ? 1 : 0, vis: o ? 'visible' : 'hidden', backScale: o ? 0.95 : 1, backOpacity: o ? 0.4 : 1,
      move: o ? 'clip-path 420ms ${DRAWER},opacity 100ms ease,visibility 0s' : 'clip-path 280ms ${DRAWER},opacity 120ms ease 160ms,visibility 0s 280ms',
      rows: ${JSON.stringify(items)}.map((name, i) => ({ name, opacity: o ? 1 : 0, y: o ? '0px' : '14px', blur: o ? '0px' : '8px', delay: o ? (140 + i * 50) + 'ms' : '0ms' })),
    };
  }
}`);

// 3. Ticking a set, then resting
const box = (hole, set, label, mode, width) => `<input aria-label="${label}" inputmode="${mode}" value="{{ s.${hole} }}" onChange="{{ s.${set} }}" onFocus="{{ pick }}" style="position:relative;width:${width}px;height:48px;box-sizing:border-box;padding:0;border:0;border-radius:16px;background:rgba(255,255,255,.11);color:${ink};font-family:inherit;font-size:24px;font-weight:300;text-align:center">`;
const unit = (t) => `<span style="position:relative;font-size:14px;color:${mut}">${t}</span>`;
const tick = page('Tick a set', `
<div style="padding:24px 16px">
  <h2 style="margin:0 0 4px;font-size:32px;font-weight:400;letter-spacing:-.03em">Bench press</h2>
  <p style="margin:0 0 20px;font-size:14px;color:${mut}">Tap a number to change it, then tick</p>
  <div style="display:flex;flex-direction:column;gap:8px">
    <sc-for list="{{ sets }}" as="s" hint-placeholder-count="3"><div style="position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 20px;min-height:68px;box-sizing:border-box;border-radius:28px;background:${card};border:1px solid ${line}">
      <div style="position:absolute;inset:0;background:rgba(63,143,87,.45);transform-origin:left;transform:scaleX({{ s.wash }});transition:transform 280ms ${OUT}"></div>
      <span style="position:relative;width:16px;color:${mut}">{{ s.n }}</span>${box('kg', 'setKg', 'Weight in kg', 'decimal', 76)}${unit('kg ×')}${box('reps', 'setReps', 'Reps', 'numeric', 60)}${unit('reps')}<span style="flex:1"></span>
      <button onClick="{{ s.toggle }}" aria-label="Done" aria-pressed="{{ s.done }}" style="position:relative;width:52px;height:52px;border-radius:50%;border:1px solid ${line};background:{{ s.fill }};color:${accInk};cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:transform 160ms ${OUT},background-color 180ms ease"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="{{ s.stroke }}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7" style="stroke-dasharray:22;stroke-dashoffset:{{ s.dash }};transition:stroke-dashoffset 240ms ${OUT} 60ms"></path></svg></button>
    </div></sc-for>
  </div>
</div>
<div style="position:absolute;left:16px;right:16px;bottom:24px;overflow:hidden;border-radius:32px;background:${acc};color:${accInk};padding:16px 24px;display:flex;align-items:center;justify-content:space-between;transform:translateY({{ restY }});visibility:{{ restVis }};transition:transform 420ms ${DRAWER},visibility 0s {{ restHide }}">
  <span style="font-weight:600">Rest</span><span style="font-family:'Doto',monospace;font-weight:700;font-size:44px;line-height:1">{{ mins }}<span style="font-family:'Geist',sans-serif;font-weight:500">:</span>{{ secs }}</span>
  <button onClick="{{ skip }}" style="font-size:14px;font-weight:600;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:rgba(20,36,20,.12);color:${accInk};cursor:pointer">Skip</button>
</div>`, `class Component extends DCLogic {
  state = { done: [false, false, false], kg: ['40', '50', '60'], reps: ['10', '8', '6'], left: 0 };
  rest() {
    clearInterval(this.timer);
    this.setState({ left: 90 });
    this.timer = setInterval(() => { if (this.state.left <= 1) clearInterval(this.timer); this.setState({ left: Math.max(0, this.state.left - 1) }); }, 1000);
  }
  renderVals() {
    const { done, left, kg, reps } = this.state;
    const edit = (key, i) => (e) => { const next = this.state[key].slice(); next[i] = e.target.value; this.setState({ [key]: next }); };
    return {
      pick: (e) => e.target.select(),
      sets: done.map((d, i) => ({ n: i + 1, kg: kg[i], reps: reps[i], setKg: edit('kg', i), setReps: edit('reps', i), done: d, wash: d ? 1 : 0, fill: d ? '${acc}' : 'transparent', stroke: d ? '${accInk}' : '${mut}', dash: d ? 0 : 22,
        toggle: () => { const next = done.slice(); next[i] = !d; this.setState({ done: next }); if (!d) this.rest(); } })),
      restY: left ? '0px' : '140%', restVis: left ? 'visible' : 'hidden', restHide: left ? '0s' : '420ms',
      mins: Math.floor(left / 60), secs: String(left % 60).padStart(2, '0'),
      skip: () => { clearInterval(this.timer); this.setState({ left: 0 }); },
    };
  }
}`);

// 4. Finishing a workout
const stat = (v, l, d) => `<div style="${tile};padding:12px 16px;${rise(d)}"><div style="${light(32)}">${v}</div><div style="font-size:12px;color:${mut};margin-top:4px">${l}</div></div>`;
const finish = page('Workout finished', `
<div style="padding:24px 16px">
  <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:24px;font-weight:400;letter-spacing:-.03em">Upper (Arms)</h2><button onClick="{{ finish }}" style="${btn};min-height:48px;padding:0 24px">Finish</button></div>
  <p style="font-size:14px;color:${mut}">48:12, 14 sets. Tap Finish.</p>
</div>
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}">
  <div style="position:absolute;left:266px;top:-32px;width:160px;height:160px;border-radius:50%;background:#1d4a31;animation:bloom{{ k }} 620ms ${DRAWER} both"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(300px circle at 50% 28%,rgba(203,228,168,.34),transparent 70%),radial-gradient(360px circle at 100% 100%,rgba(63,143,87,.5),transparent 70%);animation:fade{{ k }} 700ms ease 300ms both"></div>
  <div style="position:absolute;inset:0;box-sizing:border-box;padding:88px 16px 24px;display:flex;flex-direction:column;gap:8px">
    <h2 style="margin:0;text-align:center;font-size:20px;font-weight:400;${rise(320)}">Workout saved</h2>
    <div style="text-align:center;margin:32px 0 4px;${light(104)};${rise(380)}">${roll('4,250', 440)}</div>
    <p style="margin:0 0 40px;text-align:center;color:${mut};${rise(440)}">kg lifted</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${stat('48', 'minutes', 620)}${stat('14', 'sets', 680)}${stat('3', 'exercises', 740)}</div>
    <div style="border-radius:28px;background:${acc};color:${accInk};padding:16px 20px;${rise(960, 520)}"><div style="font-weight:600">New record</div><div style="font-size:14px">Bench press, 60 kg</div></div>
    <button onClick="{{ reset }}" style="${btn};margin-top:auto;${rise(1040)}">Done</button>
  </div>
</sc-if>`, `class Component extends DCLogic {
  state = { done: false, n: 0 };
  renderVals() {
    return { done: this.state.done, k: this.state.n % 2 ? 'B' : 'A',
      finish: () => this.setState({ done: true, n: this.state.n + 1 }), reset: () => this.setState({ done: false }) };
  }
}`).replace('button:focus-visible', `${twice('bloom', 'from{transform:scale(0);opacity:0}20%{opacity:1}to{transform:scale(12);opacity:1}')}${twice('fade', 'from{opacity:0}to{opacity:1}')}button:focus-visible`);

const boards = { MotionOpen: arrive, MotionStart: sheet, MotionTick: tick, MotionFinish: finish };
for (const [n, html] of Object.entries(boards)) fs.writeFileSync(path.join(out, `${n}.dc.html`), html);

// Preview: a small stand-in for the canvas runtime that handles taps.
const data = Object.entries(boards).map(([name, s]) => ({ name, body: s.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1].replace(/<helmet>[\s\S]*?<\/helmet>/, ''), logic: s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1] }));
const css = (finish.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
const runtime = `
const DATA=${JSON.stringify(data).replace(/</g, '\\u003c')};
const get=(sc,e)=>e.trim().split('.').reduce((o,k)=>o==null?o:o[k],sc);
const fill=(str,sc)=>str.replace(/\\{\\{\\s*([\\w.]+)\\s*\\}\\}/g,(m,e)=>{const v=get(sc,e);return typeof v==='function'||v==null?'':v});
const walk=(node,sc,into)=>{
  if(node.nodeType===3){into.append(fill(node.textContent,sc));return;}
  if(node.nodeType!==1)return;
  const tag=node.tagName.toLowerCase(),hole=(a)=>(node.getAttribute(a)||'').replace(/[{}]/g,'').trim();
  if(tag==='sc-if'){if(get(sc,hole('value')))node.childNodes.forEach(n=>walk(n,sc,into));return;}
  if(tag==='sc-for'){(get(sc,hole('list'))||[]).forEach(item=>node.childNodes.forEach(n=>walk(n,{...sc,[node.getAttribute('as')]:item},into)));return;}
  const el=document.createElementNS(node.namespaceURI,node.localName);
  for(const a of node.attributes){ if(/^on/i.test(a.name)){el.addEventListener(a.name.slice(2).toLowerCase(),get(sc,a.value.replace(/[{}]/g,'')));continue;} el.setAttribute(a.name,fill(a.value,sc)); }
  node.childNodes.forEach(n=>walk(n,sc,el));into.append(el);
};
window.cells={};
for(const d of DATA){
  const cell=document.createElement('div');document.body.append(cell);
  class DCLogic{setState(p){Object.assign(this.state,p);this.draw();}draw(){const t=document.createElement('template');t.innerHTML=d.body;const v=this.renderVals();cell.textContent='';t.content.childNodes.forEach(n=>walk(n,v,cell));}}
  const c=new (new Function('DCLogic','return '+d.logic.trim())(DCLogic))();c.draw();window.cells[d.name]=c;
}`;
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><meta charset="utf-8">${FONTS}<style>${css}</style><body style="margin:0;padding:24px;background:#888;display:flex;gap:24px;width:max-content;color:#fff"><script>${runtime}</script>`);
console.log('built');
