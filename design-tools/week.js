const fs = require('fs');
const patch = (file, pairs) => {
  let s = fs.readFileSync(file, 'utf8');
  for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${file}: missing ${a}`); s = s.replace(a, () => b); }
  fs.writeFileSync(file, s);
};
let r = fs.readFileSync('restyle.js', 'utf8');
const from = r.indexOf('    <div role="img" aria-label="Trained Monday'), to = r.indexOf('\n  </header>', from);
r = r.slice(0, from) + `    <div style="display:flex;justify-content:space-between"><sc-for list="{{ week }}" as="d" hint-placeholder-count="7"><button onClick="{{ d.pick }}" aria-label="{{ d.label }}" aria-pressed="{{ d.on }}" data-trained="{{ d.trained }}" style="width:44px;height:44px;padding:0;border-radius:50%;cursor:pointer;font:inherit;font-size:13px;font-weight:700">{{ d.letter }}</button></sc-for></div>` + r.slice(to);
fs.writeFileSync('restyle.js', r);
patch('restyle.js', [
  ['color:${c.mut}">Today, Fri 1 Jan</h1>', 'color:${c.mut}">{{ dayTitle }}</h1>'],
  ['${big(72)}">12,400</span>', '${big(72)}">{{ lifted }}</span>'],
  ['>lifted this week in 3 workouts</p>', '>{{ liftedText }}</p>'],
  ["label('Food today ›')", "label('{{ foodLabel }} ›')"],
  ['${big(36)}">1,010</span><span style="font-size:13px;color:${c.mut}">cal left</span>', '${big(36)}">{{ left }}</span><span style="font-size:13px;color:${c.mut}">{{ leftWord }}</span>'],
  ["${macro('Protein', '51 / 130 g', 39)}${macro('Carbs', '96 g')}${macro('Fat', '40 g')}", "${macro('Protein', '{{ protein }}', '{{ proteinBar }}')}${macro('Carbs', '{{ carbs }}')}${macro('Fat', '{{ fat }}')}"],
  ['width:${pct}%;', 'width:${pct};'],
  ['a{color:${c.ink}}\n', 'a{color:${c.ink}}\nbutton[data-trained="yes"]{background:${c.acc};color:${c.accInk};border:0}\nbutton[data-trained="no"]{background:${c.card};color:${c.mut};border:1px solid ${c.line}}\nbutton[data-trained][aria-pressed="true"]{outline:2px solid ${c.ink};outline-offset:2px}\n'],
]);

patch('demo.js', [
  // Home reads whatever Calories holds.
  ['const values = comp(name).renderVals();', "if (name === 'home' && comps.calories) comp(name).state.entries = comps.calories.state.entries;\n    const values = comp(name).renderVals();"],
  ["Main: ['home', { view: 'home' }]", "Main: ['home', { view: 'home', day: 0 }]"],
  ['if (state) Object.assign(comp(name).state, state);', "if (state) Object.assign(comp(name).state, state);\n    if (name === 'calories') comp(name).state.ago = current === 'home' ? comp('home').state.day : 0;"],
  // Tabs: the old page flows out, the new one flows in, and the round marker glides across the bar.
  ['function ghost(el, frames, duration) {', 'function ghost(el, frames, duration, keepNav) {'],
  ["copy.removeAttribute('id');", "copy.removeAttribute('id');\n    if (keepNav) { const n = copy.querySelector('nav'); if (n) n.style.visibility = 'hidden'; }"],
  ['const from = current, changed = name !== current;\n    current = name;',
    "const from = current, changed = name !== current;\n    current = name;\n    const flow = changed && TABS.includes(name) && TABS.includes(from), side = TABS.indexOf(name) > TABS.indexOf(from) ? 1 : -1;\n    const spot = () => layer.querySelector('nav [aria-current]');\n    const before = flow && spot() ? spot().getBoundingClientRect().left : null;"],
  ['if (changed && name !== \'finished\') {', "if (flow) ghost(layer, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -36 * side + 'px)' }], 420, true);\n    else if (changed && name !== 'finished') {"],
  ["else if (TABS.includes(name) && TABS.includes(from)) animate(layer, [{ opacity: 0, transform: 'translateX(' + (TABS.indexOf(name) > TABS.indexOf(from) ? 16 : -16) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: OUT_EASE });",
    `else if (flow) {
      [...(layer.firstElementChild?.children || [])].filter((el) => el.localName !== 'nav').forEach((el) => animate(el, [{ opacity: 0, transform: 'translateX(' + 48 * side + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: DRAWER }));
      const now = spot();
      if (now && before !== null) {
        const dx = (before - now.getBoundingClientRect().left) / (stage.getBoundingClientRect().width / 390);
        animate(now, [{ transform: 'translateX(' + dx + 'px) scale(1)' }, { transform: 'translateX(' + dx * 0.4 + 'px) scale(1.35, 0.85)', offset: 0.35 }, { transform: 'none' }], { duration: 520, easing: DRAWER });
      }
    }`],
]);
