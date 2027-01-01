import { useState } from 'react';
import { uid, useData } from '../store';
import { finished, num, shortDate, volume } from '../stats';
import type { Routine } from '../types';
import { Icon, Sheet, SwipeRow, useDraft, useNav, useUndo } from '../ui';
import { ExercisePicker } from './Picker';

export function Workouts() {
  const [data] = useData();
  const nav = useNav();
  const [open, setOpen] = useState(true);
  const history = finished(data.workouts).reverse();
  const names = (r: Routine) => r.exercises.map((x) => data.exercises.find((e) => e.id === x.exerciseId && !e.deleted)?.name).filter(Boolean).join(', ');
  return (
    <>
      <h1 className="title">Workout</h1>
      <div className="cols">
      <div className="col">
      <button className="tile" onClick={() => nav.start()}>+&nbsp;&nbsp;Start Empty Workout</button>
      <h2 className="section">Routines</h2>
      <button className="tile" onClick={() => nav.open({ k: 'routine' })}>New Routine</button>
      <button className="link mut row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span style={{ display: 'flex', transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform 200ms var(--out)' }}><Icon name="down" size={16} /></span>
        My Routines ({data.routines.length})
      </button>
      {!data.routines.length && <div className="note">No routines yet. Make one, or start an empty workout.</div>}
      <div className="cards">
      {open && data.routines.map((r) => (
        <div key={r.id} className="card stack">
          <div className="between"><strong style={{ fontWeight: 600 }}>{r.name}</strong><button className="plain mut" aria-label={'Edit ' + r.name} onClick={() => nav.open({ k: 'routine', id: r.id })}>•••</button></div>
          <div className="note small">{names(r)}</div>
          <button className="primary cta" onClick={() => nav.start(r.id)}>Start Routine</button>
        </div>
      ))}
      </div>
      </div>
      <div className="col">
      <h2 className="section">History</h2>
      {!history.length && <div className="note">Finished workouts show up here.</div>}
      {history.map((w) => (
        <button key={w.id} className="tile" onClick={() => nav.open({ k: 'past', id: w.id })}>
          <span>{w.name}<span className="mut small" style={{ display: 'block' }}>{shortDate(w.date)}</span></span>
          <span className="mut">{num(volume(w))} kg ›</span>
        </button>
      ))}
      </div>
      </div>
    </>
  );
}

export function RoutineForm({ id }: { id?: string }) {
  const [data, update] = useData();
  const nav = useNav();
  const old = data.routines.find((r) => r.id === id);
  const [name, setName] = useState(old?.name ?? '');
  const [rows, setRows] = useState(() => (old?.exercises ?? []).filter((r) => data.exercises.some((e) => e.id === r.exerciseId && !e.deleted)));
  const [error, setError] = useState('');
  const [picking, setPicking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [undoBar, undo] = useUndo();
  const change = (next: typeof rows) => { setRows(next); setError(''); };
  const [start] = useState(() => JSON.stringify([name, rows]));
  const forget = useDraft(JSON.stringify([name, rows]) === start ? null : (old ? 'Edit routine' : 'New routine') + (name.trim() ? ' · ' + name.trim() : ''));

  const save = () => {
    const clean = name.trim();
    const problem = !clean ? 'Give the routine a name.'
      : data.routines.some((r) => r.id !== id && r.name.toLowerCase() === clean.toLowerCase()) ? 'You already have a routine with that name.'
      : !rows.length ? 'Add at least one exercise.' : '';
    if (problem) return setError(problem);
    const routine: Routine = { id: old?.id ?? uid(), name: clean, exercises: rows, updatedAt: Date.now() };
    update((d) => ({ ...d, routines: old ? d.routines.map((r) => (r.id === id ? routine : r)) : [...d.routines, routine] }));
    forget();
    nav.close();
  };

  return (
    <>
      <Sheet title={old ? 'Edit routine' : 'New routine'} after={undoBar}
        foot={<div className="foot">
          <div className="error" role="status">{error}</div>
          {confirming ? (
            <>
              <span>Delete this routine? Past workouts stay.</span>
              <button className="danger-fill" onClick={() => { update((d) => ({ ...d, routines: d.routines.filter((r) => r.id !== id) })); forget(); nav.close(); }}>Delete routine</button>
              <button onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : <button className="primary cta" onClick={save}>Save routine</button>}
        </div>}>
        <label>Routine name<input value={name} placeholder="Push day" maxLength={60} onChange={(e) => { setName(e.target.value); setError(''); }} /></label>
        {!rows.length && <p className="note">No exercises yet. Add the ones this routine has.</p>}
        {rows.map((r, i) => {
          const title = data.exercises.find((e) => e.id === r.exerciseId)?.name ?? '';
          const sets = (by: number) => change(rows.map((x) => (x === r ? { ...r, sets: Math.max(1, r.sets + by) } : x)));
          return (
            <SwipeRow key={r.exerciseId} label={title} onRemove={() => {
              change(rows.filter((x) => x !== r));
              undo('Exercise removed', () => setRows((now) => [...now.slice(0, i), r, ...now.slice(i)]));
            }}>
              <div className="card stack">
                <div className="between"><span>{title}</span>{i > 0 && <button aria-label="Move up" onClick={() => change([...rows.slice(0, i - 1), r, rows[i - 1], ...rows.slice(i + 1)])}>↑</button>}</div>
                <div className="row"><span className="mut grow">Sets</span><button aria-label="Fewer sets" onClick={() => sets(-1)}>−</button><strong style={{ minWidth: 24, textAlign: 'center' }}>{r.sets}</strong><button aria-label="More sets" onClick={() => sets(1)}>+</button></div>
              </div>
            </SwipeRow>
          );
        })}
        <button onClick={() => setPicking(true)}>+ Add exercise</button>
        {old && <button className="danger" onClick={() => setConfirming(true)}>Delete routine</button>}
      </Sheet>
      {picking && <ExercisePicker skip={rows.map((r) => r.exerciseId)} onClose={() => setPicking(false)}
        onAdd={(ids) => { change([...rows, ...ids.map((exerciseId) => ({ exerciseId, sets: 3 }))]); setPicking(false); }} />}
    </>
  );
}
