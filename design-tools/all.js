const fs = require('fs');
// Welcome and colour switch move to the same font as everything else.
for (const n of ['WelcomeGreenDark', 'WelcomeGreenBright', 'Switch']) {
  let s = fs.readFileSync(`glass/${n}.dc.html`, 'utf8');
  if (!s.includes('Outfit')) throw new Error(n + ': font not found');
  s = s.replace(/family=Outfit:wght@400;500;600;700/g, 'family=Geist:wght@300;400;500;600').replace(/Outfit/g, 'Geist')
    .replace(/font-weight:600;letter-spacing:-\.02em;line-height:1(?![.\d])/g, 'font-weight:300;letter-spacing:-.045em;line-height:1');
  fs.writeFileSync(`green/${n}.dc.html`, s);
}

const c = JSON.parse(fs.readFileSync('green/canvas.json', 'utf8'));
const rows = [
  ['Start', ['WelcomeGreen', 'Switch']],
  ['Home', ['Main', 'DashStart', 'DashWeight']],
  ['Workouts', ['Workouts', 'RoutineNew', 'RoutineEdit', 'Sheet', 'Shrunk', 'Empty']],
  ['Calories', ['CalDay', 'CalAdd', 'CalNew']],
  ['Analytics', ['AnaOverview', 'AnaList', 'AnaDetail', 'AnaNew']],
  ['Profile', ['ProMain', 'ProGoal', 'ProAi', 'ProDelete']],
  ['Animations', ['MotionOpen', 'MotionStart', 'MotionTick', 'MotionFinish']],
];
const titles = { WelcomeGreen: 'Welcome', Switch: 'Colour and brightness switch', RoutineNew: 'New routine', RoutineEdit: 'Edit routine' };
const BRIGHT = 6 * 470 + 300;
const used = {}, notes = {};
const place = (file, x, y, title) => { used[file] = { x, y, w: 390, h: 844, title, page: 'all', is_interactive: true }; };
rows.forEach(([row, names], r) => {
  const y = r * 1100;
  notes['r' + r] = { x: 0, y: -140 + y, text: row, kind: 'title1', maxW: 1200, page: 'all' };
  names.forEach((n, i) => {
    const x = i * 470;
    const old = (f) => c.boards[f] && c.boards[f].title.replace(/, (dark|bright)$/, '');
    if (n.startsWith('Motion') || n === 'Switch') return place(n + '.dc.html', x, y, titles[n] || old(n + '.dc.html'));
    const [dk, br] = n === 'WelcomeGreen' ? ['WelcomeGreenDark', 'WelcomeGreenBright'] : [n + 'Dk', n + 'Br'];
    const title = titles[n] || old(n + 'Dk.dc.html') || n;
    place(dk + '.dc.html', x, y, title);
    place(br + '.dc.html', BRIGHT + x, y, title + ', bright');
  });
});
notes.bright = { x: BRIGHT, y: -360, text: 'Bright', kind: 'title1', maxW: 800, page: 'all' };
notes.dark = { x: 0, y: -360, text: 'Dark (main). Press Play to try a screen.', kind: 'title1', maxW: 2000, page: 'all' };

// Everything else is kept, on one page out of the way.
const offsets = {};
let next = 0;
for (const page of ['main', 'looks', 'hero', 'glass']) {
  const left = Object.entries(c.boards).filter(([f, b]) => (b.page || 'main') === page && !used[f]);
  if (!left.length) continue;
  offsets[page] = next;
  for (const [f, b] of left) used[f] = { ...b, y: b.y + next, page: 'old' };
  next += Math.max(...left.map(([, b]) => b.y + b.h)) + 500;
}
for (const [id, n] of Object.entries(c.notes)) {
  const page = n.page || 'main';
  if (page in offsets) notes[id] = { ...n, y: n.y + offsets[page], page: 'old' };
}
const missing = Object.keys(c.boards).filter((f) => !used[f]);
if (missing.length) throw new Error('left off: ' + missing);
c.boards = used;
c.order = Object.keys(used);
c.notes = notes;
c.pages = [{ id: 'all', name: 'All screens' }, { id: 'old', name: 'Old drafts' }];
c.launch = { view: 'canvas', page: 'all' };
fs.writeFileSync('green/canvas.new.json', JSON.stringify(c));
const count = (p) => Object.values(used).filter((b) => b.page === p).length;
console.log('all', count('all'), 'old', count('old'));
