const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, 'claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/a893fd59-8578-4c64-855c-df49579add59/project');

// Written in the same plain style as the other screens, so restyle.js themes them identically.
const btn = 'font:inherit;color:#fff;border:0;border-radius:10px;min-height:44px;cursor:pointer';
const field = 'font:inherit;font-size:16px;color:#fff;background:#2c2c2e;border:0;border-radius:8px;min-height:48px;padding:0 14px;box-sizing:border-box;width:100%';
const link = 'display:flex;align-items:center;justify-content:center;text-decoration:none;font:inherit;color:#fff;border-radius:10px;min-height:44px';
const sheet = (body) => `<div style="height:28px;flex:none"></div>
<div style="flex:1;min-height:0;background:#1c1c1e;border-radius:20px 20px 0 0;display:flex;flex-direction:column">${body}</div>`;
const head = (title, close) => `<div style="padding:8px 14px 12px;border-bottom:1px solid #333338;display:flex;flex-direction:column;gap:8px">
  <div style="width:40px;height:5px;border-radius:3px;background:#55555c;align-self:center"></div>
  <div style="display:flex;align-items:center;gap:10px">${close}<h1 style="margin:0;font-size:19px;flex:1">${title}</h1></div>
</div>`;
const round = `${btn};background:#2c2c2e;width:44px;font-size:20px;padding:0`;

const template = `<div style="width:390px;height:844px;overflow:hidden;background:#000;color:#fff;font-family:system-ui,sans-serif;display:flex;flex-direction:column">
<sc-if value="{{ isForm }}" hint-placeholder-val="{{ true }}">
${sheet(`${head('{{ title }}', `<a href="Workouts.dc.html" aria-label="Close" style="${link};background:#2c2c2e;width:44px;font-size:20px">⌄</a>`)}
  <div style="flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px">
    <label style="display:flex;flex-direction:column;gap:6px;font-size:14px;color:#a1a1a8">Routine name<input value="{{ name }}" placeholder="Push day" onChange="{{ typeName }}" style="${field}"></label>
    <sc-if value="{{ empty }}" hint-placeholder-val="{{ false }}"><p style="margin:12px 0;text-align:center;color:#a1a1a8">No exercises yet. Add the ones this routine has.</p></sc-if>
    <sc-for list="{{ rows }}" as="row" hint-placeholder-count="4">
      <div style="display:flex;gap:8px;align-items:center;flex:none" onPointerDown="{{ row.swipeStart }}" onPointerUp="{{ row.swipeEnd }}">
        <div style="flex:1;min-width:0;background:#2c2c2e;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;touch-action:pan-y">
          <div style="display:flex;align-items:center;gap:8px"><span style="flex:1;font-size:16px">{{ row.name }}</span>
            <sc-if value="{{ row.canMove }}" hint-placeholder-val="{{ true }}"><button aria-label="Move up" onClick="{{ row.up }}" style="${round}">↑</button></sc-if></div>
          <div style="display:flex;align-items:center;gap:8px"><span style="flex:1;color:#a1a1a8;font-size:14px">Sets</span>
            <button aria-label="Fewer sets" onClick="{{ row.less }}" style="${round}">−</button><strong style="width:24px;text-align:center">{{ row.sets }}</strong><button aria-label="More sets" onClick="{{ row.more }}" style="${round}">+</button></div>
        </div>
        <sc-if value="{{ row.swiped }}" hint-placeholder-val="{{ false }}"><button onClick="{{ row.remove }}" style="${btn};background:#c62828;padding:0 14px">Delete</button></sc-if>
      </div>
    </sc-for>
    <button onClick="{{ openPicker }}" style="${btn};background:#2c2c2e;flex:none">+ Add exercise</button>
    <sc-if value="{{ isEdit }}" hint-placeholder-val="{{ false }}"><button onClick="{{ askDelete }}" style="${btn};background:#2c2c2e;color:#ff8a80;flex:none">Delete routine</button></sc-if>
  </div>
  <sc-if value="{{ canUndo }}" hint-placeholder-val="{{ false }}"><div style="padding:10px 14px;background:#2c2c2e;display:flex;justify-content:space-between;align-items:center"><span role="status">Exercise removed</span><button onClick="{{ undo }}" style="${btn};background:#3a3a3c;padding:0 16px">Undo</button></div></sc-if>
  <div style="padding:10px 14px 18px;display:flex;flex-direction:column;gap:8px">
    <sc-if value="{{ error }}" hint-placeholder-val="{{ false }}"><div role="status" style="color:#ff8a80;font-size:14px">{{ error }}</div></sc-if>
    <sc-if value="{{ confirming }}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-direction:column;gap:8px"><span>Delete this routine? Past workouts stay.</span><a href="Workouts.dc.html" style="${link};background:#c62828">Delete routine</a><button onClick="{{ keep }}" style="${btn};background:#2c2c2e">Cancel</button></div></sc-if>
    <sc-if value="{{ showSave }}" hint-placeholder-val="{{ true }}"><button onClick="{{ save }}" style="${btn};background:#0a6cd6;min-height:52px">Save routine</button></sc-if>
    <sc-if value="{{ saved }}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-direction:column;gap:8px"><span role="status">Routine saved.</span><a href="Workouts.dc.html" style="${link};background:#0a6cd6;min-height:52px">Done</a></div></sc-if>
  </div>`)}
</sc-if>
<sc-if value="{{ picking }}" hint-placeholder-val="{{ false }}">
${sheet(`${head('Add exercise', `<button onClick="{{ closePicker }}" aria-label="Close exercise list" style="${round}">⌄</button>`)}
  <div style="flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px">
    <input aria-label="Search exercises" placeholder="Search exercises" value="{{ query }}" onChange="{{ search }}" style="${field}">
    <sc-for list="{{ choices }}" as="choice" hint-placeholder-count="6"><button onClick="{{ choice.pick }}" aria-pressed="{{ choice.ticked }}" style="${btn};background:{{ choice.color }};min-height:48px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;flex:none"><span>{{ choice.name }}</span><span>{{ choice.mark }}</span></button></sc-for>
  </div>
  <sc-if value="{{ hasPicks }}" hint-placeholder-val="{{ false }}"><div style="padding:10px 14px 18px"><button onClick="{{ addPicked }}" style="${btn};background:#0a6cd6;width:100%;min-height:52px">{{ addLabel }}</button></div></sc-if>`)}
</sc-if>
</div>`;

const logic = (edit) => `class Component extends DCLogic {
  state = { edit: ${edit}, name: '${edit ? 'Upper (Arms)' : ''}', list: ${edit ? "[{ name: 'Shoulder Press (Dumbbell)', sets: 3 }, { name: 'Triceps Pushdown', sets: 3 }, { name: 'Bicep Curl (Barbell)', sets: 2 }, { name: 'Chest Fly (Machine)', sets: 2 }]" : '[]'}, picking: false, query: '', picks: [], swiped: '', undo: null, error: '', confirming: false, saved: false };
  renderVals() {
    const s = this.state;
    const all = ['Bench Press (Barbell)', 'Squat (Barbell)', 'Deadlift (Barbell)', 'Pull Up', 'Lat Pulldown', 'Shoulder Press (Dumbbell)', 'Bicep Curl (Barbell)', 'Triceps Pushdown', 'Chest Fly (Machine)'];
    const change = (list, more) => this.setState({ list, error: '', saved: false, ...more });
    const sets = (name, by) => () => change(s.list.map((r) => r.name === name ? { ...r, sets: Math.max(1, r.sets + by) } : r));
    const taken = ${edit ? "['Upper (Back)', 'Upper (Chest)']" : "['Upper (Arms)', 'Upper (Back)', 'Upper (Chest)']"};
    return {
      isForm: !s.picking, picking: s.picking, isEdit: s.edit, title: s.edit ? 'Edit routine' : 'New routine',
      name: s.name, typeName: (e) => this.setState({ name: e.target.value, error: '', saved: false }),
      empty: s.list.length === 0, error: s.error, saved: s.saved, confirming: s.confirming, showSave: !s.saved && !s.confirming,
      rows: s.list.map((r, i) => ({
        name: r.name, sets: r.sets, canMove: i > 0, swiped: s.swiped === r.name,
        less: sets(r.name, -1), more: sets(r.name, 1),
        up: () => { const list = s.list.slice(); list.splice(i - 1, 2, list[i], list[i - 1]); change(list); },
        swipeStart: (e) => { this.startX = e.clientX; },
        swipeEnd: (e) => { const moved = e.clientX - this.startX; if (moved < -50) this.setState({ swiped: r.name }); else if (moved > 50) this.setState({ swiped: '' }); },
        remove: () => { change(s.list.filter((x) => x.name !== r.name), { swiped: '', undo: { r, i } }); clearTimeout(this.timer); this.timer = setTimeout(() => this.setState({ undo: null }), 5000); },
      })),
      canUndo: !!s.undo, undo: () => { const list = s.list.slice(); list.splice(s.undo.i, 0, s.undo.r); change(list, { undo: null }); },
      openPicker: () => this.setState({ picking: true, query: '', picks: [] }), closePicker: () => this.setState({ picking: false }),
      query: s.query, search: (e) => this.setState({ query: e.target.value }),
      choices: all.filter((n) => !s.list.some((r) => r.name === n) && n.toLowerCase().includes(s.query.toLowerCase())).map((name) => {
        const on = s.picks.includes(name);
        return { name, ticked: on, mark: on ? '✓' : '', color: on ? '#0a6cd6' : '#2c2c2e', pick: () => this.setState({ picks: on ? s.picks.filter((n) => n !== name) : [...s.picks, name] }) };
      }),
      hasPicks: s.picks.length > 0, addLabel: s.picks.length === 1 ? 'Add 1 exercise' : 'Add ' + s.picks.length + ' exercises',
      addPicked: () => change([...s.list, ...s.picks.map((name) => ({ name, sets: 3 }))], { picking: false, picks: [] }),
      save: () => {
        const name = s.name.trim();
        const error = !name ? 'Give the routine a name.' : taken.some((t) => t.toLowerCase() === name.toLowerCase()) ? 'You already have a routine with that name.' : !s.list.length ? 'Add at least one exercise.' : '';
        this.setState({ error, saved: !error });
      },
      askDelete: () => this.setState({ confirming: true, saved: false }), keep: () => this.setState({ confirming: false }),
    };
  }
}`;

const doc = (title, edit) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet><style>body{margin:0}</style></helmet>
${template}
</x-dc>
<script type="text/x-dc" data-dc-script>
${logic(edit)}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(src, 'RoutineNew.dc.html'), doc('New routine', false));
fs.writeFileSync(path.join(src, 'RoutineEdit.dc.html'), doc('Edit routine', true));

// Workouts: "New Routine" and each routine's ••• now open these.
let w = fs.readFileSync(path.join(src, 'Workouts.dc.html'), 'utf8');
w = w.replace(/<button style="([^"]*)">New Routine<\/button>/, (m, st) => `<a href="RoutineNew.dc.html" style="display:flex;align-items:center;text-decoration:none;${st}">New Routine</a>`);
w = w.replace(/<span>(Upper [^<]*)<\/span><span style="color:#a1a1a8">•••<\/span>/g, (m, n) => `<span style="align-self:center">${n}</span><a href="RoutineEdit.dc.html" aria-label="Edit ${n}" style="color:#a1a1a8;text-decoration:none;min-width:44px;min-height:32px;display:flex;align-items:center;justify-content:flex-end">•••</a>`);
if (!w.includes('RoutineNew.dc.html') || !w.includes('RoutineEdit.dc.html')) throw new Error('Workouts links not added');
fs.writeFileSync(path.join(src, 'Workouts.dc.html'), w);

// Theme them with the rest.
let r = fs.readFileSync(path.join(__dirname, 'restyle.js'), 'utf8');
if (!r.includes("'RoutineNew'")) r = r.replace("'Workouts', 'Sheet'", "'Workouts', 'RoutineNew', 'RoutineEdit', 'Sheet'");
fs.writeFileSync(path.join(__dirname, 'restyle.js'), r);
