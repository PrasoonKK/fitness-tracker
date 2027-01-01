// Arrow icon, and a week you can tap through. Home and Calories read the same sample food.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');
const ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:auto"><path d="M6 9.5l6 6 6-6"></path></svg>';

const food = {
  eggs: ['Eggs ×2', '2 eggs', 160, 13, 1, 11], oats: ['Oats with milk', '1 bowl', 380, 16, 55, 10], dal: ['Dal rice', '1 plate', 650, 22, 105, 14],
  roti: ['Paneer roti', '1 plate', 700, 34, null, null], banana: ['Banana', '1 medium', 105, 1, 27, 0], curd: ['Curd', '1 bowl', 100, 6, null, null],
};
// ago: 0 is today (Fri 1 Jan), 4 is Monday.
const days = [[0, ['eggs', 'oats'], ['roti'], []], [1, ['oats'], ['dal'], ['eggs', 'curd']], [2, ['eggs', 'banana'], ['roti'], ['dal']], [3, ['oats'], ['dal'], ['dal']], [4, ['eggs'], ['roti', 'curd'], ['dal']]];
const sample = [];
for (const [ago, ...meals] of days) meals.forEach((list, m) => list.forEach((k) => {
  const [name, serving, kcal, p, c, f] = food[k];
  sample.push({ id: sample.length + 1, ago, meal: ['Breakfast', 'Lunch', 'Dinner'][m], qty: 1, name, serving, kcal, p, c, f });
}));
const SAMPLE = JSON.stringify(sample);

const edit = (name, changes) => {
  const file = path.join(src, `${name}.dc.html`);
  let s = fs.readFileSync(file, 'utf8');
  for (const [from, to, optional] of changes) {
    const out = s.replace(from, () => to);
    if (out === s && !optional) throw new Error(`${name}: ${from} not found`);
    s = out;
  }
  fs.writeFileSync(file, s);
};

for (const file of fs.readdirSync(src)) {
  if (/^[A-Za-z]+\.dc\.html$/.test(file)) edit(file.replace('.dc.html', ''), [[/>⌄<\/button>/g, `>${ARROW}</button>`, true]]);
}

const homeVals = `const day = s.day, mine = s.entries.filter((e) => (e.ago || 0) === day);
    const total = (key) => mine.reduce((t, e) => t + (e[key] || 0) * e.qty, 0);
    const grams = (key) => (!mine.length ? '0' : Math.round(total(key)) + (mine.some((e) => e[key] === null) ? ' +' : ''));
    const left = 2200 - total('kcal');
    const dates = ['Mon 28 Dec', 'Tue 29 Dec', 'Wed 30 Dec', 'Thu 31 Dec', 'Fri 1 Jan', 'Sat 2 Jan', 'Sun 3 Jan'];
    const lifts = { 4: ['Upper (Chest)', '3,950'], 2: ['Upper (Back)', '4,200'], 0: ['Upper (Arms)', '4,250'] };
    return {
      dayTitle: (day === 0 ? 'Today, ' : '') + dates[4 - day],
      lifted: day === 0 ? '12,400' : lifts[day] ? lifts[day][1] : '0',
      liftedText: day === 0 ? 'lifted this week in 3 workouts' : lifts[day] ? 'lifted in ' + lifts[day][0] : day < 0 ? 'nothing logged yet' : 'no workout this day',
      week: ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => ({ letter, label: dates[i], on: day === 4 - i, trained: lifts[4 - i] ? 'yes' : 'no', pick: () => this.setState({ day: 4 - i }) })),
      foodLabel: day === 0 ? 'Food today' : 'Food that day',
      left: Math.abs(left).toLocaleString('en-US'), leftWord: left < 0 ? 'cal over' : 'cal left',
      protein: grams('p') + ' / 130 g', proteinBar: Math.min(100, Math.round(total('p') / 1.3)) + '%', carbs: grams('c') + ' g', fat: grams('f') + ' g',`;

for (const name of ['Main', 'DashStart', 'DashWeight']) {
  if (fs.readFileSync(path.join(src, `${name}.dc.html`), 'utf8').includes('homeVals')) continue;
  edit(name, [
    [/state = \{ /, `state = { day: 0, entries: ${SAMPLE}, `],
    [/return \{\s*isStart/, `/* homeVals */ ${homeVals}\n      isStart`],
  ]);
}

for (const name of ['CalDay', 'CalAdd', 'CalNew']) {
  if (fs.readFileSync(path.join(src, `${name}.dc.html`), 'utf8').includes('"ago":')) continue;
  edit(name, [
    [/entries: \[\s*\{ id: 1,[\s\S]*?\n    \],/, `entries: ${SAMPLE},`],
    ["const today = s.ago === 0 ? s.entries : [];", "const today = s.entries.filter((e) => (e.ago || 0) === s.ago);"],
    ["this.setState({ view: 'day', ago: 0, picks", "this.setState({ view: 'day', picks"],
    ["id: Date.now() + i, meal: s.meal, qty: 1", "id: Date.now() + i, ago: s.ago, meal: s.meal, qty: 1"],
    ["s.ago === 0 ? 'Today' : s.ago === 1 ? 'Yesterday' : s.ago + ' days ago'", "s.ago === 0 ? 'Today' : s.ago === 1 ? 'Yesterday' : s.ago === -1 ? 'Tomorrow' : s.ago > 0 ? s.ago + ' days ago' : 'In ' + -s.ago + ' days'"],
    ["ago: Math.max(0, s.ago - 1)", "ago: s.ago - 1"],
  ]);
}

// Self-check: both screens must agree for every day of the week.
const vals = (name, state) => {
  const code = fs.readFileSync(path.join(src, `${name}.dc.html`), 'utf8').match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1].trim();
  const Screen = new Function('DCLogic', 'return ' + code)(class {});
  const screen = new Screen();
  Object.assign(screen.state, state);
  return screen.renderVals();
};
const number = (s) => +String(s).replace(/,/g, '');
for (let day = -2; day <= 4; day++) {
  const home = vals('Main', { day }), cal = vals('CalDay', { ago: day });
  assert.strictEqual(number(home.left), number(cal.left), `calories left differ on day ${day}`);
  if (day < 0) assert.strictEqual(number(home.left), 2200, 'a future day has food');
}
console.log('week and arrow done; Home and Calories agree');
