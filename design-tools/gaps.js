// Past workouts, edit/delete foods and exercises, rest timer length, first-day screens, discard check.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');
const file = (n) => path.join(src, `${n}.dc.html`);
const read = (n) => fs.readFileSync(file(n), 'utf8');
const edit = (name, changes) => {
  let s = read(name);
  for (const [from, to] of changes) {
    if (!(typeof from === 'string' ? s.includes(from) : from.test(s))) throw new Error(`${name}: ${from} not found`);
    s = s.replace(from, typeof to === 'function' ? to : () => to);
  }
  fs.writeFileSync(file(name), s);
};
if (fs.existsSync(file('PastWorkout'))) { console.log('already applied'); process.exit(0); }

// One copy of each list, shared by every screen that shows it.
const sets = (kg, reps, n) => Array.from({ length: n }, () => [kg, reps]);
const ex = (name, ...lists) => ({ name, sets: lists.flat() });
const WORKOUTS = [
  { id: 'w1', ago: 0, name: 'Upper (Arms)', minutes: 48, exercises: [ex('Shoulder Press (Dumbbell)', sets(20, 10, 3)), ex('Triceps Pushdown', sets(25, 12, 3)), ex('Bicep Curl (Barbell)', sets(30, 10, 3)), ex('Chest Fly (Machine)', sets(40, 12, 3), sets(41, 10, 1))] },
  { id: 'w2', ago: 2, name: 'Upper (Back)', minutes: 52, exercises: [ex('Lateral Raise (Machine)', sets(10, 15, 3), sets(11, 12, 1)), ex('Pull Up (Weighted)', sets(10, 8, 3)), ex('Triceps Extension (Cable)', sets(30, 12, 3)), ex('Hammer Curl (Dumbbell)', sets(18, 12, 3)), ex('Lat Pulldown', sets(55, 10, 3))] },
  { id: 'w3', ago: 4, name: 'Upper (Chest)', minutes: 45, exercises: [ex('Bench Press (Barbell)', [[60, 5], [55, 8], [55, 8]]), ex('Incline Press (Dumbbell)', sets(24, 10, 3), [[11, 10]]), ex('Chest Fly (Machine)', sets(40, 12, 3)), ex('Triceps Pushdown', sets(25, 10, 2))] },
];
const EXERCISES = [['Bench Press (Barbell)', 'Chest'], ['Incline Press (Dumbbell)', 'Chest'], ['Chest Fly (Machine)', 'Chest'], ['Squat (Barbell)', 'Legs'], ['Deadlift (Barbell)', 'Back'], ['Pull Up (Weighted)', 'Back'], ['Lat Pulldown', 'Back'], ['Shoulder Press (Dumbbell)', 'Shoulders'], ['Lateral Raise (Machine)', 'Shoulders'], ['Bicep Curl (Barbell)', 'Arms'], ['Hammer Curl (Dumbbell)', 'Arms'], ['Triceps Pushdown', 'Arms'], ['Triceps Extension (Cable)', 'Arms']];
const ROUTINES = ['Upper (Arms)', 'Upper (Back)', 'Upper (Chest)'];
const W = JSON.stringify(WORKOUTS), E = JSON.stringify(EXERCISES), R = JSON.stringify(ROUTINES);

const btn = 'font:inherit;color:#fff;border:0;border-radius:10px;min-height:48px;cursor:pointer;background:#2c2c2e';
const red = 'font:inherit;color:#fff;border:0;border-radius:10px;min-height:48px;cursor:pointer;background:#c62828';
const blue = 'font:inherit;color:#fff;border:0;border-radius:10px;min-height:48px;cursor:pointer;background:#0a6cd6';
const note = 'color:#a1a1a8;line-height:1.5';
const popup = (flag, title, body) => `<sc-if value="{{ ${flag} }}" hint-placeholder-val="{{ false }}">
<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(0,0,0,.6);z-index:4">
<div style="background:#1c1c1e;border-radius:20px 20px 0 0;padding:8px 14px 24px;display:flex;flex-direction:column;gap:12px">
  <div style="width:40px;height:5px;border-radius:3px;background:#55555c;align-self:center"></div>
  <h2 style="margin:4px 0;font-size:19px">${title}</h2>
  ${body}
</div>
</div>
</sc-if>`;
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:auto"><path d="M6 9.5l6 6 6-6"></path></svg>';
const pencil = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:auto"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4M13.5 6.5l4 4"></path></svg>';

const VOL = 'const vol = (w) => w.exercises.reduce((t, e) => t + e.sets.reduce((a, [kg, reps]) => a + (Number(kg) || 0) * (Number(reps) || 0), 0), 0);';
const DATE = "const date = (ago) => ['Fri 1 Jan', 'Thu 31 Dec', 'Wed 30 Dec', 'Tue 29 Dec', 'Mon 28 Dec'][ago];";

// Workout screens: confirm before discarding, no dead menu, adjustable rest, one exercise list.
for (const name of ['Sheet', 'Empty']) {
  edit(name, [
    ['overflow:hidden;background:#000;', 'position:relative;overflow:hidden;background:#000;'],
    [/<button aria-label="Exercise options"[^>]*>•••<\/button>/, ''],
    ['flex:none">Discard workout</button>', 'flex:none">Discard workout</button>'],
    [/<button (style="[^"]*">Discard workout<\/button>)/, (m, rest) => `<button onClick="{{ askDiscard }}" ${rest}`],
    [/<span>Rest timer · 1:30<\/span>(<button onClick="\{\{ skip \}\}"[^>]*>Skip<\/button>)/, (m, skip) => `<span style="flex:1">Rest <b style="font-family:'Doto',monospace;font-size:30px;line-height:1;vertical-align:middle;margin-left:8px"><span>{{ restMin }}</span><span style="font-family:'Geist',sans-serif">:</span><span>{{ restSec }}</span></b></span><button onClick="{{ restLess }}" aria-label="15 seconds less" style="${btn};min-height:44px;width:48px;margin-right:6px;background:#3a3a3c">−15</button><button onClick="{{ restMore }}" aria-label="15 seconds more" style="${btn};min-height:44px;width:48px;margin-right:6px;background:#3a3a3c">+15</button>${skip}`],
    ['<sc-if value="{{ picking }}"', popup('confirming', 'Discard this workout?', `<div style="${note}">The sets you logged will be lost.</div><button data-discard="yes" style="${red}">Discard</button><button onClick="{{ keep }}" style="${btn}">Keep going</button>`) + '\n<sc-if value="{{ picking }}"'],
    ['state = { ', `state = { rest: 90, left: null, confirming: false, exercises: ${E}, `],
    [/const names = \[[^\]]*\];/, 'const names = this.state.exercises.map((e) => e[0]);'],
    ['{ resting: !s.done }', '{ resting: !s.done, left: null }'],
    ['return {\n      open: open && !picking,', `const left = this.state.left ?? this.state.rest;
    return {
      confirming: !!this.state.confirming, askDiscard: () => this.setState({ confirming: true }), keep: () => this.setState({ confirming: false }),
      restMin: Math.floor(left / 60), restSec: String(left % 60).padStart(2, '0'),
      restLess: () => this.setState({ left: Math.max(0, left - 15) }), restMore: () => this.setState({ left: left + 15 }),
      open: open && !picking,`],
  ]);
}
for (const name of ['RoutineNew', 'RoutineEdit']) {
  edit(name, [
    ['state = { ', `state = { exercises: ${E}, `],
    [/const all = \[[^\]]*\];/, 'const all = s.exercises.map((e) => e[0]);'],
  ]);
}

// Workouts: history of past workouts, no Explore button, an empty state.
edit('Workouts', [
  ['grid-template-columns:repeat(2,minmax(0,1fr));gap:14px"><a href="RoutineNew', 'grid-template-columns:1fr;gap:14px"><a href="RoutineNew'],
  [/<button style="[^"]*">Explore<\/button>/, ''],
  ['My Routines (3)</button>', 'My Routines ({{ count }})</button>\n<sc-if value="{{ noRoutines }}" hint-placeholder-val="{{ false }}"><div style="' + note + '">No routines yet. Make one, or start an empty workout.</div></sc-if>'],
  [/(<\/sc-if>)(\s*<\/div>\s*<nav)/, (m, close, rest) => `${close}
<h2 style="margin:6px 0 0;font-size:18px">History</h2>
<sc-if value="{{ noHistory }}" hint-placeholder-val="{{ false }}"><div style="${note}">Finished workouts show up here.</div></sc-if>
<sc-for list="{{ history }}" as="h" hint-placeholder-count="3"><a href="PastWorkout.dc.html" data-id="{{ h.id }}" style="display:flex;justify-content:space-between;align-items:center;gap:10px;text-decoration:none;color:#fff;background:#1c1c1e;border-radius:14px;padding:14px 16px;flex:none"><span>{{ h.name }}<span style="display:block;color:#a1a1a8;font-size:13px">{{ h.date }}</span></span><span style="color:#a1a1a8">{{ h.kg }} kg ›</span></a></sc-for>${rest}`],
  [/state = \{ open: true \};\s*renderVals\(\) \{[^\n]*\n?\}/, `state = { open: true, routines: ${R}, workouts: ${W} };
  renderVals() {
    const s = this.state, n = s.routines.length, open = s.open && n > 0;
    ${VOL}
    ${DATE}
    return { open, count: n, noRoutines: !n, noHistory: !s.workouts.length, turn: s.open ? 'none' : 'rotate(-90deg)', toggle: () => this.setState({ open: !s.open }),
      history: s.workouts.map((w) => ({ id: w.id, name: w.name, date: date(w.ago), kg: vol(w).toLocaleString('en-US') })) };
  } }`],
]);

// A finished workout: fix a set, delete a set or the whole thing.
fs.writeFileSync(file('PastWorkout'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Past workout</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet><style>body{margin:0}</style></helmet>
<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#000;color:#fff;font-family:system-ui,sans-serif;display:flex;flex-direction:column">
<div style="height:28px;flex:none"></div>
<div style="flex:1;min-height:0;background:#1c1c1e;border-radius:20px 20px 0 0;display:flex;flex-direction:column">
  <div style="padding:8px 14px 12px;border-bottom:1px solid #333338;display:flex;flex-direction:column;gap:8px">
    <div style="width:40px;height:5px;border-radius:3px;background:#55555c;align-self:center"></div>
    <div style="display:flex;align-items:center;gap:10px"><a href="Workouts.dc.html" data-back="yes" aria-label="Close" style="display:block;width:44px;height:44px;border-radius:10px;background:#2c2c2e;color:#fff;display:flex;align-items:center;justify-content:center">${arrow}</a><h1 style="margin:0;font-size:19px">{{ name }}</h1></div>
    <div style="color:#a1a1a8;font-size:14px">{{ summary }}</div>
  </div>
  <div style="flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:22px">
    <sc-for list="{{ exercises }}" as="ex" hint-placeholder-count="3"><div style="display:flex;flex-direction:column;gap:8px">
      <h2 style="margin:0;font-size:16px;color:#5aa9ff">{{ ex.name }}</h2>
      <div style="display:grid;grid-template-columns:32px minmax(0,1fr) minmax(0,1fr) 44px;gap:8px;color:#a1a1a8;font-size:12px;text-align:center"><span>Set</span><span>kg</span><span>Reps</span><span></span></div>
      <sc-for list="{{ ex.sets }}" as="set" hint-placeholder-count="3"><div style="display:grid;grid-template-columns:32px minmax(0,1fr) minmax(0,1fr) 44px;gap:8px;align-items:center;text-align:center">
        <span>{{ set.n }}</span>
        <input aria-label="Weight in kg" inputmode="decimal" value="{{ set.kg }}" onChange="{{ set.setKg }}" style="font:inherit;font-size:16px;color:#fff;background:#2c2c2e;border:0;border-radius:8px;min-height:44px;width:100%;box-sizing:border-box;text-align:center">
        <input aria-label="Reps" inputmode="numeric" value="{{ set.reps }}" onChange="{{ set.setReps }}" style="font:inherit;font-size:16px;color:#fff;background:#2c2c2e;border:0;border-radius:8px;min-height:44px;width:100%;box-sizing:border-box;text-align:center">
        <button onClick="{{ set.remove }}" aria-label="Delete set" style="font:inherit;color:#a1a1a8;border:0;background:none;width:44px;min-height:44px;font-size:22px;cursor:pointer">×</button>
      </div></sc-for>
    </div></sc-for>
    <sc-if value="{{ found }}" hint-placeholder-val="{{ true }}"><button onClick="{{ ask }}" style="${btn};color:#ff8a80;flex:none">Delete workout</button></sc-if>
    <sc-if value="{{ missing }}" hint-placeholder-val="{{ false }}"><div style="${note};text-align:center;padding:40px 10px">Workout deleted.</div></sc-if>
  </div>
  <sc-if value="{{ canUndo }}" hint-placeholder-val="{{ false }}"><div style="padding:10px 14px;background:#2c2c2e;display:flex;justify-content:space-between;align-items:center"><span role="status">Set removed</span><button onClick="{{ undoRemove }}" style="${btn};padding:0 16px;background:#3a3a3c">Undo</button></div></sc-if>
</div>
${popup('confirming', 'Delete this workout?', `<div style="${note}">Its sets leave your totals and records. This cannot be undone.</div><button onClick="{{ wipe }}" style="${red}">Delete workout</button><button onClick="{{ keep }}" style="${btn}">Cancel</button>`)}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
  state = { open: 'w2', confirming: false, undo: null, deleted: false, workouts: ${W} };
  renderVals() {
    const s = this.state;
    ${VOL}
    ${DATE}
    const w = s.workouts.find((x) => x.id === s.open);
    const put = (i, sets, more) => this.setState({ ...more, workouts: s.workouts.map((x) => x !== w ? x : { ...w, exercises: w.exercises.map((e, a) => a !== i ? e : { ...e, sets }) }) });
    return {
      found: !!w, missing: !w, name: w ? w.name : 'Past workout',
      summary: w ? date(w.ago) + ' · ' + w.minutes + ' min · ' + vol(w).toLocaleString('en-US') + ' kg' : '',
      exercises: w ? w.exercises.map((e, i) => ({ name: e.name, sets: e.sets.map(([kg, reps], j) => {
        const change = (pair) => put(i, e.sets.map((x, b) => b === j ? pair : x), { undo: null });
        return { n: j + 1, kg, reps, setKg: (ev) => change([ev.target.value, reps]), setReps: (ev) => change([kg, ev.target.value]),
          remove: () => put(i, e.sets.filter((_, b) => b !== j), { undo: { i, j, set: [kg, reps] } }) };
      }) })) : [],
      canUndo: !!s.undo && !!w,
      undoRemove: () => { const { i, j, set } = s.undo, list = w.exercises[i].sets; put(i, [...list.slice(0, j), set, ...list.slice(j)], { undo: null }); },
      confirming: s.confirming, ask: () => this.setState({ confirming: true }), keep: () => this.setState({ confirming: false }),
      wipe: () => this.setState({ confirming: false, deleted: true, workouts: s.workouts.filter((x) => x.id !== s.open) }),
    };
  }
}
</script>
</body>
</html>
`);

// Home: totals come from the workouts, a past day opens its workout, and day one has its own words.
for (const name of ['Main', 'DashStart', 'DashWeight']) {
  edit(name, [
    ['state = { day: 0, ', `state = { day: 0, workouts: ${W}, routines: ${R}, `],
    [/const lifts = \{[^\n]*\};/, `${VOL}
    const lifts = {};
    s.workouts.forEach((w) => { lifts[w.ago] = [w.name, vol(w).toLocaleString('en-US'), w.id]; });
    const week = s.workouts.reduce((t, w) => t + vol(w), 0).toLocaleString('en-US'), count = s.workouts.length;`],
    ["lifted: day === 0 ? '12,400' :", 'lifted: day === 0 ? week :'],
    ["day === 0 ? 'lifted this week in 3 workouts' :", "day === 0 ? 'lifted this week in ' + count + (count === 1 ? ' workout' : ' workouts') :"],
    ["dayTitle: ", "first: !count, notFirst: !!count, canOpen: day !== 0 && !!lifts[day], noLink: !(day !== 0 && !!lifts[day]), openId: lifts[day] ? lifts[day][2] : '', hasRoutines: s.routines.length > 0, noRoutines: !s.routines.length,\n      dayTitle: "],
    ['weight: s.weight,', "weight: s.weight ?? '—',"],
    ["draft: String(s.weight)", "draft: String(s.weight ?? '')"],
    ['s.weight < s.previous', 's.weight != null && s.previous != null && s.weight < s.previous'],
    ['s.weight > s.previous', 's.weight != null && s.previous != null && s.weight > s.previous'],
    [/(<a href="Sheet\.dc\.html"[\s\S]*<a href="Sheet\.dc\.html"[^\n]*<\/a>)/, (m, links) => `<sc-if value="{{ hasRoutines }}" hint-placeholder-val="{{ true }}">${links}</sc-if><sc-if value="{{ noRoutines }}" hint-placeholder-val="{{ false }}"><div style="${note}">No routines yet.</div></sc-if>`],
  ]);
}

// Calories: edit or delete your own foods, and a first-day hint.
for (const name of ['CalDay', 'CalAdd', 'CalNew']) {
  edit(name, [
    ['state = {', 'state = {\n    editingFood: null, confirmFood: false,'],
    [/<button onClick="\{\{ c\.pick \}\}"[\s\S]*?\{\{ c\.mark \}\}<\/span><\/button>/, (row) => `<div style="display:flex;gap:8px;flex:none">${row.replace('flex:none;display:flex', 'flex:1;min-width:0;display:flex')}<button onClick="{{ c.edit }}" aria-label="{{ c.editLabel }}" style="${btn};width:44px">${pencil}</button></div>`],
    ['<h1 style="margin:0;font-size:19px">New food</h1>', '<h1 style="margin:0;font-size:19px">{{ foodTitle }}</h1>'],
    ['<div role="status" style="color:#ff8a80;font-size:13px">{{ error }}</div>', `<div role="status" style="color:#ff8a80;font-size:13px">{{ error }}</div>
    <sc-if value="{{ canDelete }}" hint-placeholder-val="{{ false }}"><button onClick="{{ askFood }}" style="${btn};color:#ff8a80;flex:none">Delete food</button></sc-if>
    <sc-if value="{{ confirmFood }}" hint-placeholder-val="{{ false }}"><div style="${note}">Delete this food? Days you already logged keep it.</div><button onClick="{{ deleteFood }}" style="${red};flex:none">Yes, delete it</button><button onClick="{{ keepFood }}" style="${btn};flex:none">Cancel</button></sc-if>`],
    ['>Save and add</button>', '>{{ saveLabel }}</button>'],
    ['<sc-for list="{{ meals }}"', `<sc-if value="{{ noFoodYet }}" hint-placeholder-val="{{ false }}"><div style="background:#1c1c1e;border-radius:14px;padding:14px 16px;${note};flex:none">Nothing logged yet. Tap + Add food under a meal to start.</div></sc-if>
    <sc-for list="{{ meals }}"`],
    ['saveFood: () => {', `foodTitle: s.editingFood ? 'Edit food' : 'New food', saveLabel: s.editingFood ? 'Save food' : 'Save and add', noFoodYet: !s.entries.length,
      canDelete: !!s.editingFood && !s.confirmFood, confirmFood: s.confirmFood,
      askFood: () => this.setState({ confirmFood: true }), keepFood: () => this.setState({ confirmFood: false }),
      deleteFood: () => this.setState({ view: 'add', editingFood: null, confirmFood: false, picks: s.picks.filter((n) => n !== s.editingFood), foods: s.foods.filter((f) => f.name !== s.editingFood) }),
      saveFood: () => {`],
    [/put\(\[food\], \{ foods: \[food, \.\.\.s\.foods\.filter/, (m) => `if (s.editingFood) {
          if (food.name !== s.editingFood && s.foods.some((f) => f.name === food.name)) return this.setState({ error: 'You already have that food.' });
          return this.setState({ view: 'add', editingFood: null, picks: [], foods: s.foods.map((f) => f.name === s.editingFood ? food : f) });
        }
        ${m}`],
    ['pick: () => this.setState({ picks: on', `editLabel: 'Edit ' + f.name,
          edit: () => this.setState({ view: 'new', error: '', editingFood: f.name, confirmFood: false, form: { name: f.name, serving: f.serving, kcal: String(f.kcal), p: String(f.p ?? ''), c: String(f.c ?? ''), f: String(f.f ?? '') } }),
          pick: () => this.setState({ picks: on`],
    ["toNew: go('new'),", "toNew: go('new', { editingFood: null, confirmFood: false, form: { name: '', serving: '', kcal: '', p: '', c: '', f: '' } }),"],
  ]);
}

// Analytics: edit or delete exercises, and a first-day state.
for (const name of ['AnaOverview', 'AnaList', 'AnaDetail', 'AnaNew']) {
  edit(name, [
    [/exercises: \[\['Bench Press[\s\S]*?\]\] \}/, `exercises: ${E}, workouts: ${W}, editing: null, confirmEx: false, origin: {} }`],
    [/(<sc-if value="\{\{ isOverview \}\}"[^>]*>)/, (m, open) => `${open}
    <sc-if value="{{ first }}" hint-placeholder-val="{{ false }}"><div style="background:#1c1c1e;border-radius:14px;padding:24px 16px;display:flex;flex-direction:column;gap:12px;flex:none;text-align:center"><div style="font-size:18px;font-weight:600">Nothing to chart yet</div><div style="${note}">Your graphs start with your first workout.</div><a href="Workouts.dc.html" style="${blue};display:flex;align-items:center;justify-content:center;text-decoration:none">Start a workout</a></div></sc-if>
    <sc-if value="{{ hasData }}" hint-placeholder-val="{{ true }}">`],
    [/(<\/sc-if>)(\s*<sc-if value="\{\{ isList \}\}")/, (m, a, b) => `</sc-if>\n  ${a}${b}`],
    ['60 kg · 12 Dec', '60 kg · 28 Dec'],
    ['<h1 style="margin:0;font-size:19px">{{ name }}</h1>', `<h1 style="margin:0;font-size:19px;flex:1">{{ name }}</h1><button onClick="{{ editExercise }}" aria-label="Edit exercise" style="${btn};min-height:44px;width:44px">${pencil}</button>`],
    ['<h1 style="margin:0;font-size:19px">New exercise</h1>', '<h1 style="margin:0;font-size:19px">{{ exTitle }}</h1>'],
    ['>Save exercise</button>', `>Save exercise</button>
    <sc-if value="{{ canDelete }}" hint-placeholder-val="{{ false }}"><button onClick="{{ askEx }}" style="${btn};color:#ff8a80;flex:none">Delete exercise</button></sc-if>
    <sc-if value="{{ confirmEx }}" hint-placeholder-val="{{ false }}"><div style="${note}">Delete this exercise? Past workouts keep it.</div><button onClick="{{ deleteEx }}" style="${red};flex:none">Yes, delete it</button><button onClick="{{ keepEx }}" style="${btn};flex:none">Cancel</button></sc-if>`],
    ['const top = known[s.open];', 'const top = known[s.origin[s.open] || s.open];'],
    ["toNew: () => this.setState({ view: 'new', draft: '', muscle: '', error: '' }),", `toNew: () => this.setState({ view: 'new', editing: null, confirmEx: false, draft: '', muscle: '', error: '' }),
      first: !s.workouts.length, hasData: !!s.workouts.length,
      editExercise: () => this.setState({ view: 'new', editing: s.open, confirmEx: false, draft: s.open, muscle: current[1], error: '' }),
      exTitle: s.editing ? 'Edit exercise' : 'New exercise', canDelete: !!s.editing && !s.confirmEx, confirmEx: s.confirmEx,
      askEx: () => this.setState({ confirmEx: true }), keepEx: () => this.setState({ confirmEx: false }),
      deleteEx: () => this.setState({ view: 'page', tab: 'Exercises', editing: null, confirmEx: false, exercises: s.exercises.filter((e) => e[0] !== s.editing) }),`],
    ["s.exercises.some((e) => e[0].toLowerCase() === name.toLowerCase())", "s.exercises.some((e) => e[0] !== s.editing && e[0].toLowerCase() === name.toLowerCase())"],
    ["this.setState({ exercises: [[name, s.muscle], ...s.exercises],", `if (s.editing) return this.setState({ view: 'detail', open: name, editing: null, origin: { ...s.origin, [name]: s.origin[s.editing] || s.editing },
          exercises: s.exercises.map((e) => e[0] === s.editing ? [name, s.muscle] : e),
          workouts: s.workouts.map((w) => ({ ...w, exercises: w.exercises.map((e) => e.name === s.editing ? { ...e, name } : e) })) });
        this.setState({ exercises: [[name, s.muscle], ...s.exercises],`],
  ]);
}

// Profile: rest timer length, and "delete everything" really empties the lists.
const restPopup = popup('isRest', 'Rest timer', `<div style="font-size:13px;color:#a1a1a8">Starts when you tick a set.</div>
  <div style="display:flex;align-items:center;justify-content:center;gap:24px;padding:8px"><button onClick="{{ restLess }}" aria-label="Shorter rest" style="${btn};width:56px;font-size:22px">−</button><strong style="font-size:34px;min-width:90px;text-align:center">{{ restText }}</strong><button onClick="{{ restMore }}" aria-label="Longer rest" style="${btn};width:56px;font-size:22px">+</button></div>
  <button onClick="{{ close }}" style="${blue}">Done</button>`);
for (const name of ['ProMain', 'ProGoal', 'ProAi', 'ProDelete']) {
  edit(name, [
    [/(<button onClick="\{\{ openMacros \}\}"[\s\S]*?<\/button>)/, (m, row) => `${row}
  <button onClick="{{ openRest }}" style="font:inherit;color:#fff;border:0;border-radius:10px;min-height:48px;cursor:pointer;background:#1c1c1e;flex:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 16px;text-align:left"><span>Rest timer</span><span style="color:#a1a1a8">{{ restText }} ›</span></button>`],
    ['<sc-if value="{{ isAi }}"', restPopup + '\n<sc-if value="{{ isAi }}"'],
    ["state = { view: '", "state = { rest: 90, view: '"],
    ['openMacros: ', `isRest: s.view === 'rest', openRest: () => this.setState({ view: 'rest', notice: '' }),
      restText: Math.floor(s.rest / 60) + ':' + String(s.rest % 60).padStart(2, '0'),
      restLess: () => this.setState({ rest: Math.max(15, s.rest - 15) }), restMore: () => this.setState({ rest: Math.min(600, s.rest + 15) }),
      openMacros: `],
    ["wipe: () => this.setState({ view: 'page', weight: null,", "wipe: () => this.setState({ view: 'page', weight: null, previous: null, entries: [], foods: [], workouts: [], routines: [],"],
  ]);
}

// Extra boards: the same screens, opened in a particular state.
const variant = (from, to, title, state) => {
  const s = read(from).replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`).replace('  renderVals() {', `  constructor(...a) { super(...a); Object.assign(this.state, ${state}); }\n\n  renderVals() {`);
  if (!s.includes('constructor(...a)')) throw new Error(`${from}: could not make ${to}`);
  fs.writeFileSync(file(to), s);
};
variant('Main', 'HomeFirst', 'First day: Home', '{ workouts: [], entries: [], routines: [], weight: null, previous: null }');
variant('Workouts', 'WorkFirst', 'First day: Workouts', '{ workouts: [], routines: [] }');
variant('CalDay', 'CalFirst', 'First day: Calories', '{ entries: [] }');
variant('AnaOverview', 'AnaFirst', 'First day: Analytics', '{ workouts: [] }');
variant('CalAdd', 'FoodEdit', 'Edit food', "{ view: 'new', editingFood: 'Dal rice', form: { name: 'Dal rice', serving: '1 plate', kcal: '650', p: '22', c: '105', f: '14' } }");
variant('AnaDetail', 'ExerciseEdit', 'Edit exercise', "{ view: 'new', editing: 'Bench Press (Barbell)', draft: 'Bench Press (Barbell)', muscle: 'Chest' }");
variant('ProMain', 'RestTimer', 'Rest timer', "{ view: 'rest' }");
variant('Sheet', 'Discard', 'Discard workout', '{ confirming: true }');
console.log('gaps designed');
