import { useState } from 'react';
import { today, uid, useData } from '../store';
import { addDays, dayMonth, dayTotals, finished, grams, monday, num, records, volume, weeklyVolume } from '../stats';
import { MUSCLES, type Muscle } from '../types';
import { Icon, LineChart, Sheet, useDraft, useNav } from '../ui';

const RANGES = [['1 month', 28, '4 weeks ago'], ['3 months', 91, '3 months ago'], ['1 year', 365, '1 year ago']] as const;

function Chips<T extends string>({ list, value, pick }: { list: readonly T[]; value: T | ''; pick: (v: T) => void }) {
  return <div className="chips">{list.map((x) => <button key={x} aria-pressed={x === value} onClick={() => pick(x)}>{x}</button>)}</div>;
}

// remembered while the app is open, so closing an exercise returns to the list
let lastTab: 'Overview' | 'Exercises' = 'Overview';

function Overview() {
  const [data] = useData();
  const nav = useNav();
  const [range, setRange] = useState<(typeof RANGES)[number][0]>('1 month');
  const [picked, setPicked] = useState<number | null>(null);
  const done = finished(data.workouts);

  if (!done.length)
    return (
      <div className="card stack" style={{ textAlign: 'center' }}>
        <strong style={{ fontWeight: 600 }}>Nothing to chart yet</strong>
        <div className="mut">Your graphs start with your first workout.</div>
        <button className="primary cta" onClick={() => nav.go('workouts')}>Start a workout</button>
      </div>
    );

  const [, days, since] = RANGES.find((r) => r[0] === range)!;
  const now = today(), from = addDays(now, -(days - 1));
  const inRange = done.filter((w) => w.date >= from);

  // weeks for the shorter ranges, months for a year
  const columns = range === '1 year'
    ? Array.from({ length: 12 }, (_, i) => {
        const [y, m] = now.split('-').map(Number);
        const month = today(new Date(y, m - 12 + i, 1)).slice(0, 7);
        return done.filter((w) => w.date.startsWith(month)).reduce((t, w) => t + volume(w), 0);
      })
    : weeklyVolume(data.workouts, range === '1 month' ? 4 : 13, now);
  const top = Math.max(1, ...columns);
  const at = picked !== null && picked < columns.length ? picked : columns.length - 1;

  const muscleOf = new Map(data.exercises.map((e) => [e.id, e.muscle]));
  const sets = MUSCLES.map((m) => [m, inRange.flatMap((w) => w.exercises).filter((e) => muscleOf.get(e.exerciseId) === m).reduce((t, e) => t + e.sets.filter((s) => s.done).length, 0)] as const);
  const most = Math.max(1, ...sets.map(([, n]) => n));

  const weights = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).filter((w) => w.date >= from).map((w) => w.kg);
  // averages over the days that have food logged
  const logged = new Map<string, typeof data.entries>();
  for (const e of data.entries) if (e.date >= from && e.date <= now) logged.set(e.date, [...(logged.get(e.date) ?? []), e]);
  const daily = [...logged.values()].map(dayTotals);
  const average = (pick: (d: ReturnType<typeof dayTotals>) => number) => Math.round(daily.reduce((t, d) => t + pick(d), 0) / (daily.length || 1));

  return (
    <div className="overview">
      <Chips list={RANGES.map((r) => r[0])} value={range} pick={(r) => { setRange(r); setPicked(null); }} />
      <div className="card">
        <div className="between"><span className="mut">Training volume</span><span>{num(columns[at] / 1000)} t</span></div>
        <div className="columns" style={{ height: 110 }}>
          {columns.map((v, i) => <button key={i} aria-label={`${num(v / 1000)} tonnes`} aria-pressed={i === at} onClick={() => setPicked(i)} style={{ height: Math.max(4, (v / top) * 100) + '%', minHeight: 4, minWidth: 0, padding: 0, borderRadius: 8, background: i === at ? 'var(--acc)' : undefined }} />)}
        </div>
        <div className="between small mut" style={{ marginTop: 6 }}><span>{since}</span><span>{range === '1 year' ? 'this month' : 'this week'}</span></div>
      </div>
      <div className="card stack">
        <div className="between"><span className="mut">Sets per muscle</span><span className="small mut">{range}</span></div>
        {sets.map(([m, n]) => (
          <div key={m} className="meter"><span>{m}</span><div className="bar"><i style={{ width: (n / most) * 100 + '%' }} /></div><span style={{ textAlign: 'right' }}>{n}</span></div>
        ))}
      </div>
      <div className="card">
        <div className="mut">Body weight</div>
        {weights.length ? <LineChart values={weights} unit="kg" /> : <div className="note" style={{ marginTop: 8 }}>Log your weight on Home to see it here.</div>}
      </div>
      <div className="card stack">
        <div className="between"><span className="mut">Calories and protein</span><span className="small mut">daily average</span></div>
        {daily.length ? (
          <>
            <div className="between"><span>Calories</span><span>{num(average((d) => d.kcal))} / {num(data.settings.kcal)}</span></div>
            <div className="between"><span>Protein</span><span>{average((d) => d.p.value)}{daily.some((d) => d.p.missing) ? ' +' : ''} / {grams(data.settings, 'p')} g</span></div>
          </>
        ) : <div className="note">Log food to see your averages.</div>}
      </div>
      <div className="card stack">
        <span className="mut">Personal records</span>
        {records(data.workouts).map((r) => (
          <div key={r.exerciseId} className="between"><span>{data.exercises.find((e) => e.id === r.exerciseId)?.name}</span><span style={{ whiteSpace: 'nowrap' }}>{r.kg} kg · {dayMonth(r.date)}</span></div>
        ))}
        {!records(data.workouts).length && <div className="note">Your heaviest lifts show up here.</div>}
      </div>
    </div>
  );
}

function ExerciseList() {
  const [data] = useData();
  const nav = useNav();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Muscle | 'All'>('All');
  const list = data.exercises.filter((e) => !e.deleted && (filter === 'All' || e.muscle === filter) && e.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <input aria-label="Search exercises" placeholder="Search exercises" value={query} onChange={(e) => setQuery(e.target.value)} />
      <Chips list={['All', ...MUSCLES]} value={filter} pick={setFilter} />
      <button onClick={() => nav.open({ k: 'exform' })}>+ New exercise</button>
      <div className="cards three">
      {list.map((e) => (
        <button key={e.id} className="tile" onClick={() => nav.open({ k: 'exercise', id: e.id })}><span>{e.name}</span><span className="mut small">{e.muscle} ›</span></button>
      ))}
      </div>
      {!list.length && <div className="note">No exercises match.</div>}
    </>
  );
}

export function Analytics() {
  const [tab, setTab] = useState(lastTab);
  return (
    <>
      <h1 className="title">Analytics</h1>
      <Chips list={['Overview', 'Exercises'] as const} value={tab} pick={(t) => { lastTab = t; setTab(t); }} />
      {tab === 'Overview' ? <Overview /> : <ExerciseList />}
    </>
  );
}

export function ExerciseDetail({ id }: { id: string }) {
  const [data] = useData();
  const nav = useNav();
  const ex = data.exercises.find((e) => e.id === id && !e.deleted);
  if (!ex) return null;
  const sessions = finished(data.workouts).flatMap((w) => {
    const sets = w.exercises.filter((e) => e.exerciseId === id).flatMap((e) => e.sets).filter((s) => s.done);
    return sets.length ? [{ id: w.id, date: w.date, sets: sets.length, top: Math.max(...sets.map((s) => s.kg ?? 0)) }] : [];
  });
  return (
    <Sheet title={ex.name} right={<button className="round" aria-label="Edit exercise" onClick={() => nav.open({ k: 'exform', id })}><Icon name="pencil" size={18} /></button>}>
      <div className="mut">{ex.muscle}</div>
      {!sessions.length ? <div className="note">No sets logged yet.</div> : (
        <>
          <div className="card between"><span className="mut">Best weight</span><strong className="big" style={{ fontSize: 32 }}>{Math.max(...sessions.map((s) => s.top))} kg</strong></div>
          <div className="card"><div className="mut">Top set</div><LineChart values={sessions.map((s) => s.top)} unit="kg" /></div>
          <div className="section">Past sets</div>
          {[...sessions].reverse().map((s) => (
            <div key={s.id} className="card between"><span>{dayMonth(s.date)}</span><span className="mut">{s.sets} {s.sets === 1 ? 'set' : 'sets'} · top {s.top} kg</span></div>
          ))}
        </>
      )}
    </Sheet>
  );
}

export function ExerciseForm({ id }: { id?: string }) {
  const [data, update] = useData();
  const nav = useNav();
  const old = data.exercises.find((e) => e.id === id);
  const [name, setName] = useState(old?.name ?? '');
  const [muscle, setMuscle] = useState<Muscle | ''>(old?.muscle ?? '');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const dirty = name !== (old?.name ?? '') || muscle !== (old?.muscle ?? '');
  const forget = useDraft(dirty ? (old ? 'Edit exercise' : 'New exercise') + (name.trim() ? ' · ' + name.trim() : '') : null);
  const save = () => {
    const clean = name.trim();
    if (!clean) return setError('Give the exercise a name.');
    if (data.exercises.some((e) => e.id !== id && !e.deleted && e.name.toLowerCase() === clean.toLowerCase())) return setError('You already have that exercise.');
    if (!muscle) return setError('Choose a muscle.');
    const next = { id: old?.id ?? uid(), name: clean, muscle, updatedAt: Date.now() };
    update((d) => ({ ...d, exercises: old ? d.exercises.map((e) => (e.id === id ? next : e)) : [next, ...d.exercises] }));
    forget();
    nav.close();
  };
  return (
    <Sheet title={old ? 'Edit exercise' : 'New exercise'}>
      <label>Name<input placeholder="Cable Crunch" maxLength={60} value={name} onChange={(e) => { setName(e.target.value); setError(''); }} /></label>
      <div className="mut small">Muscle</div>
      <Chips list={MUSCLES} value={muscle} pick={(m) => { setMuscle(m); setError(''); }} />
      <div className="error" role="status">{error}</div>
      <button className="primary cta" onClick={save}>Save exercise</button>
      {old && !confirming && <button className="danger" onClick={() => setConfirming(true)}>Delete exercise</button>}
      {confirming && (
        <>
          <div>Delete this exercise? Past workouts keep it.</div>
          <button className="danger-fill" onClick={() => {
            update((d) => ({ ...d, exercises: d.exercises.map((e) => (e.id === id ? { ...e, deleted: true, updatedAt: Date.now() } : e)) }));
            forget();
            nav.close(2); // this form and the exercise page behind it
          }}>Yes, delete it</button>
          <button onClick={() => setConfirming(false)}>Cancel</button>
        </>
      )}
    </Sheet>
  );
}
