import { useEffect, useState } from 'react';
import { useData, update } from '../store';
import { clock, doneSets, finished, num, recordHistory, shortDate, volume } from '../stats';
import type { SetRow, Workout } from '../types';
import { Icon, NumInput, Popup, Roll, Sheet, SwipeRow, useNav, useUndo } from '../ui';
import { ExercisePicker } from './Picker';

const edit = (id: string, change: (w: Workout) => Workout) =>
  update((d) => ({ ...d, workouts: d.workouts.map((w) => (w.id === id ? { ...change(w), updatedAt: Date.now() } : w)) }));
const editSets = (id: string, i: number, change: (sets: SetRow[]) => SetRow[]) =>
  edit(id, (w) => ({ ...w, exercises: w.exercises.map((e, a) => (a === i ? { ...e, sets: change(e.sets) } : e)) }));
const remove = (id: string) => update((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) }));

export function LiveWorkout() {
  const [data] = useData();
  const nav = useNav();
  const [now, setNow] = useState(Date.now());
  const [picking, setPicking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [undoBar, undo] = useUndo();
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);

  const w = data.workouts.find((x) => x.finishedAt === null);
  if (!w) return null;
  const previous = finished(data.workouts).reverse().flatMap((x) => x.exercises);
  const rest = nav.restUntil === null ? 0 : Math.ceil((nav.restUntil - now) / 1000);
  const shiftRest = (by: number) => nav.setRestUntil(Math.max(Date.now(), nav.restUntil!) + by * 1000);

  const finish = () => {
    // only ticked sets were really done
    const exercises = w.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length);
    if (!exercises.length) return setError('Tick at least one set before finishing, or discard the workout.');
    nav.setRestUntil(null);
    edit(w.id, (x) => ({ ...x, exercises, finishedAt: Date.now() }));
    nav.replace({ k: 'finished', id: w.id });
  };

  return (
    <>
      <Sheet title={w.name} right={<button className="primary" onClick={finish}>Finish</button>}
        sub={<>
          <div className="mut" style={{ fontSize: 14 }}>{clock((now - w.startedAt) / 1000)} · {doneSets(w).length} sets · {num(volume(w))} kg</div>
          {error && <div className="error" role="alert">{error}</div>}
        </>}
        after={<>
          {undoBar}
          {rest > 0 && (
            <div className="rest">
              <span className="grow">Rest <b>{clock(rest)}</b></span>
              <button aria-label="15 seconds less" onClick={() => shiftRest(-15)}>−15</button>
              <button aria-label="15 seconds more" onClick={() => shiftRest(15)}>+15</button>
              <button className="primary" onClick={() => nav.setRestUntil(null)}>Skip</button>
            </div>
          )}
        </>}>
        {w.exercises.map((ex, i) => {
          const last = previous.find((e) => e.exerciseId === ex.exerciseId);
          return (
            <div key={i} className="stack" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 16, color: 'var(--acc-text)' }}>{data.exercises.find((e) => e.id === ex.exerciseId)?.name}</h2>
              <div className="sets mut small"><span>Set</span><span>Last time</span><span>kg</span><span>Reps</span><span>✓</span></div>
              {ex.sets.map((s, j) => {
                const before = last?.sets[j];
                const set = (patch: Partial<SetRow>) => { setError(''); editSets(w.id, i, (list) => list.map((x, b) => (b === j ? { ...x, ...patch } : x))); };
                return (
                  // the key carries the count so inputs reset when a row above is removed
                  <SwipeRow key={ex.sets.length + '-' + j} label={'set ' + (j + 1)} onRemove={() => {
                    editSets(w.id, i, (list) => list.filter((_, b) => b !== j));
                    undo('Set removed', () => editSets(w.id, i, (list) => [...list.slice(0, j), s, ...list.slice(j)]));
                  }}>
                    <div className={'sets set' + (s.done ? ' done' : '')}>
                      <span>{j + 1}</span>
                      <span className="mut">{before ? `${before.kg ?? 0} × ${before.reps ?? 0}` : '—'}</span>
                      <NumInput label="Weight in kg" value={s.kg} onChange={(kg) => set({ kg })} />
                      <NumInput label="Reps" whole value={s.reps} onChange={(reps) => set({ reps, done: s.done && !!reps })} />
                      <button className="check" aria-label="Mark set done" aria-pressed={s.done} onClick={() => {
                        if (!s.done && !s.reps) return setError('Enter the reps first.');
                        set({ done: !s.done });
                        nav.setRestUntil(s.done ? null : Date.now() + data.settings.rest * 1000);
                      }}><Icon name="check" size={20} /></button>
                    </div>
                  </SwipeRow>
                );
              })}
              <button onClick={() => editSets(w.id, i, (list) => [...list, { kg: list.at(-1)?.kg ?? null, reps: list.at(-1)?.reps ?? null, done: false }])}>+ Add set</button>
            </div>
          );
        })}
        <button className="primary" onClick={() => setPicking(true)}>+ Add exercise</button>
        <button className="danger" onClick={() => setConfirming(true)}>Discard workout</button>
      </Sheet>
      {picking && <ExercisePicker onClose={() => setPicking(false)} onAdd={(ids) => {
        edit(w.id, (x) => ({ ...x, exercises: [...x.exercises, ...ids.map((exerciseId) => ({ exerciseId, sets: [{ kg: null, reps: null, done: false }] }))] }));
        setPicking(false);
      }} />}
      {confirming && (
        <Popup label="Discard this workout?" onClose={() => setConfirming(false)}>
          <h2>Discard this workout?</h2>
          <div className="note">The sets you logged will be lost.</div>
          <button className="danger-fill" onClick={() => { nav.setRestUntil(null); remove(w.id); nav.close(); }}>Discard</button>
          <button onClick={() => setConfirming(false)}>Keep going</button>
        </Popup>
      )}
    </>
  );
}

export function Finished({ id }: { id: string }) {
  const [data] = useData();
  const nav = useNav();
  const w = data.workouts.find((x) => x.id === id);
  if (!w) return null;
  const record = recordHistory(data.workouts).filter((r) => r.workoutId === id).at(-1);
  const stats: [number, string][] = [
    [Math.max(1, Math.round(((w.finishedAt ?? w.startedAt) - w.startedAt) / 60000)), 'minutes'],
    [doneSets(w).length, 'sets'],
    [w.exercises.length, 'exercises'],
  ];
  return (
    <div className="layer" role="dialog" aria-label="Workout saved" style={{ padding: '88px 16px 24px', gap: 8, overflow: 'hidden', animation: 'fade 300ms ease' }}>
      <div className="bloom" />
      <h2 className="in" style={{ textAlign: 'center', fontSize: 20, animationDelay: '320ms' }}>Workout saved</h2>
      <div className="big in" style={{ textAlign: 'center', fontSize: 88, marginTop: 32, animationDelay: '380ms' }}><Roll value={volume(w)} /></div>
      <p className="mut in" style={{ textAlign: 'center', marginBottom: 32, animationDelay: '440ms' }}>kg lifted</p>
      <div className="stats">
        {stats.map(([value, label], i) => (
          <div key={label} className="card in" style={{ padding: '12px 16px', animationDelay: 620 + i * 60 + 'ms' }}><div className="big" style={{ fontSize: 32 }}>{value}</div><div className="small mut">{label}</div></div>
        ))}
      </div>
      {record && (
        <div className="card primary in" style={{ animationDelay: '960ms' }}>
          <div>New record</div>
          <div style={{ fontWeight: 400, fontSize: 14 }}>{data.exercises.find((e) => e.id === record.exerciseId)?.name}, {record.kg} kg</div>
        </div>
      )}
      <button className="primary cta in" style={{ marginTop: 'auto', animationDelay: '1040ms' }} onClick={() => nav.close()}>Done</button>
    </div>
  );
}

export function PastWorkout({ id }: { id: string }) {
  const [data] = useData();
  const nav = useNav();
  const [confirming, setConfirming] = useState(false);
  const [undoBar, undo] = useUndo();
  const w = data.workouts.find((x) => x.id === id);
  if (!w) return null;
  const minutes = Math.max(1, Math.round(((w.finishedAt ?? w.startedAt) - w.startedAt) / 60000));
  return (
    <>
      <Sheet title={w.name} after={undoBar} sub={<div className="mut" style={{ fontSize: 14 }}>{shortDate(w.date)} · {minutes} min · {num(volume(w))} kg</div>}>
        {w.exercises.map((ex, i) => (
          <div key={i} className="stack">
            <h2 style={{ fontSize: 16, color: 'var(--acc-text)' }}>{data.exercises.find((e) => e.id === ex.exerciseId)?.name}</h2>
            <div className="sets past mut small"><span>Set</span><span>kg</span><span>Reps</span><span /></div>
            {ex.sets.map((s, j) => {
              const set = (patch: Partial<SetRow>) => editSets(id, i, (list) => list.map((x, b) => (b === j ? { ...x, ...patch } : x)));
              return (
                <div key={ex.sets.length + '-' + j} className="sets past">
                  <span>{j + 1}</span>
                  <NumInput label="Weight in kg" value={s.kg} onChange={(kg) => set({ kg })} />
                  <NumInput label="Reps" whole value={s.reps} onChange={(reps) => set({ reps })} />
                  <button aria-label="Delete set" onClick={() => {
                    editSets(id, i, (list) => list.filter((_, b) => b !== j));
                    undo('Set removed', () => editSets(id, i, (list) => [...list.slice(0, j), s, ...list.slice(j)]));
                  }}>×</button>
                </div>
              );
            })}
          </div>
        ))}
        <button className="danger" onClick={() => setConfirming(true)}>Delete workout</button>
      </Sheet>
      {confirming && (
        <Popup label="Delete this workout?" onClose={() => setConfirming(false)}>
          <h2>Delete this workout?</h2>
          <div className="note">Its sets leave your totals and records. This cannot be undone.</div>
          <button className="danger-fill" onClick={() => { remove(id); nav.close(); }}>Delete workout</button>
          <button onClick={() => setConfirming(false)}>Cancel</button>
        </Popup>
      )}
    </>
  );
}
