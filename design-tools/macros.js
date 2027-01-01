// Macro goals: a split of the calorie goal (default 50/25/25) that always adds to 100%.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');
const read = (n) => fs.readFileSync(path.join(src, `${n}.dc.html`), 'utf8');
const edit = (name, changes) => {
  let s = read(name);
  for (const [from, to] of changes) {
    if (!(typeof from === 'string' ? s.includes(from) : from.test(s))) throw new Error(`${name}: ${from} not found`);
    s = s.replace(from, () => to);
  }
  fs.writeFileSync(path.join(src, `${name}.dc.html`), s);
};
const GOALS = "kcal: 2200, split: { c: 50, p: 25, f: 25 }";
// Protein and carbs are 4 kcal a gram, fat 9.
const GRAMS = "const grams = (k) => Math.round(s.kcal * s.split[k] / 100 / (k === 'f' ? 9 : 4));";

const btn = 'font:inherit;color:#fff;border:0;border-radius:10px;cursor:pointer;background:#2c2c2e;width:44px;min-height:44px;font-size:20px';
const popup = `<sc-if value="{{ isMacros }}" hint-placeholder-val="{{ false }}">
<div style="position:absolute;inset:0;display:flex;flex-direction:column">
<button onClick="{{ close }}" aria-label="Close" style="flex:1;border:0;background:rgba(0,0,0,.6);cursor:pointer"></button>
<div style="background:#1c1c1e;border-radius:20px 20px 0 0;padding:8px 14px 24px;display:flex;flex-direction:column;gap:12px">
  <div style="width:40px;height:5px;border-radius:3px;background:#55555c;align-self:center"></div>
  <h2 style="margin:4px 0 0;font-size:19px">Macro goals</h2>
  <div style="font-size:13px;color:#a1a1a8">Split of your {{ kcal }} calories. Changing one adjusts the other two.</div>
  <sc-for list="{{ macroRows }}" as="m" hint-placeholder-count="3"><div style="display:flex;align-items:center;gap:10px">
    <div style="flex:1"><div style="font-weight:600">{{ m.name }}</div><div style="font-size:13px;color:#a1a1a8">{{ m.grams }} g</div></div>
    <button onClick="{{ m.less }}" aria-label="{{ m.lessLabel }}" style="${btn}">−</button>
    <span style="width:52px;text-align:center;font-size:18px">{{ m.pct }}%</span>
    <button onClick="{{ m.more }}" aria-label="{{ m.moreLabel }}" style="${btn}">+</button>
  </div></sc-for>
  <button onClick="{{ close }}" style="font:inherit;color:#fff;border:0;border-radius:10px;min-height:48px;cursor:pointer;background:#0a6cd6">Done</button>
</div>
</div>
</sc-if>
`;

for (const name of ['ProMain', 'ProGoal', 'ProAi', 'ProDelete']) {
  if (read(name).includes('isMacros')) continue;
  edit(name, [
    ['onClick="{{ editProtein }}"', 'onClick="{{ openMacros }}"'],
    ['<span>Protein goal</span><span style="color:#a1a1a8">{{ protein }} g ›</span>', '<span>Macro goals</span><span style="color:#a1a1a8">{{ macroText }} ›</span>'],
    ['<sc-if value="{{ isAi }}"', popup + '<sc-if value="{{ isAi }}"'],
    ['kcal: 2200, protein: 130', GOALS],
    [", protein: 'Protein goal (g)'", ''],
    ['protein: s.protein, ', ''],
    [', editProtein: edit(\'protein\')', `,
      openMacros: () => this.setState({ view: 'macros', last: null, notice: '' }), isMacros: s.view === 'macros',
      macroText: 'C ' + s.split.c + '% · P ' + s.split.p + '% · F ' + s.split.f + '%',
      macroRows: [['c', 'Carbs'], ['p', 'Protein'], ['f', 'Fat']].map(([key, name]) => {
        const move = (by) => () => {
          // Share what is left in the proportion the other two had before this macro was touched,
          // so pressing + then − comes back to where it started.
          const base = s.last === key ? s.base : s.split;
          const value = Math.min(100, Math.max(0, s.split[key] + by));
          const [a, b] = ['c', 'p', 'f'].filter((k) => k !== key);
          const both = base[a] + base[b], first = Math.round((100 - value) * (both ? base[a] / both : 0.5));
          this.setState({ split: { [key]: value, [a]: first, [b]: 100 - value - first }, base, last: key });
        };
        return { name, pct: s.split[key], grams: Math.round(s.kcal * s.split[key] / 100 / (key === 'f' ? 9 : 4)), less: move(-5), more: move(5), lessLabel: 'Less ' + name.toLowerCase(), moreLabel: 'More ' + name.toLowerCase() };
      })`],
  ]);
}

for (const name of ['Main', 'DashStart', 'DashWeight']) {
  if (read(name).includes('split:')) continue;
  edit(name, [
    ['state = { day: 0, ', `state = { day: 0, ${GOALS}, `],
    ["const grams = (key) => (!mine.length ? '0' : Math.round(total(key)) + (mine.some((e) => e[key] === null) ? ' +' : ''));",
      `const eaten = (key) => (!mine.length ? '0' : Math.round(total(key)) + (mine.some((e) => e[key] === null) ? ' +' : ''));
    ${GRAMS}
    const macro = (k) => eaten(k) + ' / ' + grams(k) + ' g', bar = (k) => Math.min(100, Math.round(total(k) * 100 / (grams(k) || 1))) + '%';`],
    ["const left = 2200 - total('kcal');", "const left = s.kcal - total('kcal');"],
    [/protein: grams\('p'\)[^\n]*/, "protein: macro('p'), proteinBar: bar('p'), carbs: macro('c'), carbsBar: bar('c'), fat: macro('f'), fatBar: bar('f'),"],
  ]);
}

for (const name of ['CalDay', 'CalAdd', 'CalNew']) {
  if (read(name).includes('split:')) continue;
  edit(name, [
    ["view: '", `${GOALS}, view: '`],
    ['const s = this.state;', `const s = this.state;\n    ${GRAMS}`],
    ['const left = 2200 - eaten;', 'const left = s.kcal - eaten;'],
    ["macro('Protein', 'p', 130), macro('Carbs', 'c'), macro('Fat', 'f')", "macro('Protein', 'p', grams('p')), macro('Carbs', 'c', grams('c')), macro('Fat', 'f', grams('f'))"],
    ['Goal 2,200 −', 'Goal {{ goal }} −'],
    ['eaten: num(eaten),', 'eaten: num(eaten), goal: num(s.kcal),'],
  ]);
}

for (const name of ['AnaOverview', 'AnaList', 'AnaDetail', 'AnaNew']) {
  if (read(name).includes('split:')) continue;
  edit(name, [
    ["tab: '", `${GOALS}, tab: '`],
    ['1,980 / 2,200', '1,980 / {{ goal }}'],
    ['104 / 130 g', '104 / {{ proteinGoal }} g'],
    [/return \{(\s*)since:/, "return { goal: s.kcal.toLocaleString('en-US'), proteinGoal: Math.round(s.kcal * s.split.p / 400), since:"],
  ]);
}

// Self-check.
const screen = (name) => {
  const Screen = new Function('DCLogic', 'return ' + read(name).match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1].trim())(class { setState(p) { Object.assign(this.state, p); } });
  return new Screen();
};
const pro = screen('ProMain'), row = (i) => pro.renderVals().macroRows[i], total = () => pro.state.split.c + pro.state.split.p + pro.state.split.f;
row(0).more(); row(0).more();
assert.deepStrictEqual(pro.state.split, { c: 60, p: 20, f: 20 });
row(0).less(); row(0).less();
assert.deepStrictEqual(pro.state.split, { c: 50, p: 25, f: 25 });
for (let i = 0; i < 200; i++) { const r = row(i % 7 % 3); (i % 5 < 2 ? r.less : r.more)(); assert.strictEqual(total(), 100); assert(Object.values(pro.state.split).every((v) => v >= 0 && v <= 100)); }
assert.strictEqual(pro.state.kcal, 2200);
assert.strictEqual(screen('Main').renderVals().carbs.split(' / ')[1], '275 g');
assert.strictEqual(screen('CalDay').renderVals().macros[1].text.split(' / ')[1], '275 g');
console.log('macro goals done and checked');
