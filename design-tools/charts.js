// Redraws the Analytics graphs in the plain source screens; restyle.js then themes them.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');

const card = 'background:#1c1c1e;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px;flex:none';
const head = (title, value) => `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><span style="font-weight:600">${title}</span><span style="font-size:13px;color:#a1a1a8">${value}</span></div>`;
const ends = (a, b) => `<div style="display:flex;justify-content:space-between;font-size:12px;color:#a1a1a8"><span>${a}</span><span>${b}</span></div>`;
const grid = (h) => [0, h / 2].map((y) => `<div style="position:absolute;left:0;right:0;top:${y}px;border-top:1px solid #333338"></div>`).join('');

// Bars: rounded data end, flat on the baseline; the tapped one (latest by default) is solid.
const bars = (list, h) => `<div style="position:relative;height:${h}px;border-bottom:1px solid #333338">${grid(h)}<div style="position:absolute;inset:0;display:flex;align-items:flex-end;gap:4px"><sc-for list="{{ ${list} }}" as="b" hint-placeholder-count="6"><button aria-label="{{ b.label }}" onClick="{{ b.pick }}" style="flex:1;height:100%;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:flex-end;justify-content:center"><span style="display:block;width:100%;max-width:32px;height:{{ b.h }};background:#0a6cd6;opacity:{{ b.fade }};border-radius:6px 6px 0 0;transition:height 300ms cubic-bezier(0.23,1,0.32,1),opacity 160ms ease"></span></button></sc-for></div></div>`;

// Line: soft area under a 2px line, with a ringed dot on the tapped point.
const line = (key) => `<svg viewBox="0 0 320 100" width="100%" style="display:block;overflow:visible" role="img" aria-label="{{ ${key}.label }}">
<path d="M0 10H320M0 50H320M0 90H320" style="stroke:rgba(128,128,128,.22);stroke-width:1;fill:none"></path>
<path d="{{ ${key}.area }}" style="fill:#0a6cd6;opacity:.14"></path>
<path d="{{ ${key}.d }}" style="fill:none;stroke:#0a6cd6;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"></path>
<sc-for list="{{ ${key}.dots }}" as="p" hint-placeholder-count="4"><circle cx="{{ p.x }}" cy="{{ p.y }}" r="{{ p.r }}" style="fill:#0a6cd6;stroke:#1c1c1e;stroke-width:2"></circle><circle cx="{{ p.x }}" cy="{{ p.y }}" r="16" onClick="{{ p.pick }}" style="fill:transparent;cursor:pointer"></circle></sc-for>
</svg>`;

const helpers = `const at = (key, n) => (s[key] === undefined || s[key] >= n ? n - 1 : s[key]);
    const columns = (values, key, name) => values.map((v, i) => ({ h: Math.max(4, Math.round(v / Math.max(...values) * 92)) + '%', fade: i === at(key, values.length) ? 1 : 0.38, label: name(v, i), pick: () => this.setState({ [key]: i }) }));
    const curve = (values, key, unit) => {
      if (!values.length) return { d: '', area: '', dots: [], label: '' };
      const min = Math.min(...values), span = Math.max(...values) - min || 1;
      const pts = values.map((v, i) => [Math.round(6 + i * 308 / Math.max(1, values.length - 1)), Math.round(16 + (1 - (v - min) / span) * 64)]);
      const d = 'M' + pts.map((p) => p.join(' ')).join(' L');
      return { d, area: d + ' L' + pts[pts.length - 1][0] + ' 90 L' + pts[0][0] + ' 90 Z', label: 'From ' + values[0] + ' to ' + values[values.length - 1] + ' ' + unit,
        dots: pts.map(([x, y], i) => ({ x, y, r: i === at(key, values.length) ? 5 : 2.5, pick: () => this.setState({ [key]: i }) })) };
    };
    `;

const must = (file, s, re, by) => { if (!re.test(s)) throw new Error(`${file}: ${re} not found`); return s.replace(re, by); };
for (const name of ['AnaOverview', 'AnaList', 'AnaDetail', 'AnaNew']) {
  const file = path.join(src, `${name}.dc.html`);
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes('const columns =')) continue;
  const row = (title) => new RegExp(`<div style="background:#1c1c1e[^"]*"><div style="[^"]*"><span style="font-weight:600">${title}</span>[\\s\\S]*?</sc-for></div></div>`);
  s = must(name, s, row('Training volume'), () => `<div style="${card}">${head('Training volume', '{{ volumeNow }}')}${bars('volume', 96)}${ends('{{ since }}', 'this week')}</div>`);
  s = must(name, s, row('Body weight'), () => `<div style="${card}">${head('Body weight', '{{ weightNow }}')}${line('weightLine')}${ends('{{ since }}', 'now')}</div>`);
  s = must(name, s, row('Progress'), () => `<div style="${card};background:#2c2c2e">${head('Top set', '{{ topNow }}')}${line('topLine')}${ends('6 sessions ago', 'latest')}</div>`);
  s = must(name, s, /return \{(\s*)isPage/, () => `${helpers}return { since: { '1 month': '4 weeks ago', '3 months': '3 months ago', '1 year': '1 year ago' }[s.range],
      volumeNow: data.volume[at('pickV', data.volume.length)] + ' t', weightNow: data.weights[at('pickW', data.weights.length)].toFixed(1) + ' kg', topNow: top ? top[at('pickT', top.length)] + ' kg' : '',
      weightLine: curve(data.weights, 'pickW', 'kg'), topLine: curve(top || [], 'pickT', 'kg'), isPage`);
  s = must(name, s, /volume: bar\(data\.volume, 0\)/, () => "volume: columns(data.volume, 'pickV', (v) => v + ' tonnes')");
  fs.writeFileSync(file, s);
}
console.log('graphs redrawn');
