import Chart from '../Chart';
import { recent } from '../recent';
import { stamp, today } from '../sample';
import { trainingDays } from '../stats';
import type { Props } from '../types';
import { useWide } from '../useWide';

export default function Today({ data, setData, go }: Props) {
  const wide = useWide();
  const date = today();
  const foods = data.foods.filter((f) => f.date === date);
  const sets = data.sets.filter((s) => s.date === date);
  const volume = sets.reduce((a, s) => a + s.kg * s.reps, 0);
  const eaten = (key: 'kcal' | 'protein') => Math.round(foods.reduce((a, f) => a + f[key], 0));
  return (
    <div className="grid">
      <div>
        <section className="stats">
          <p><strong>{sets.length}</strong>sets today</p>
          <p><strong>{volume}</strong>kg lifted</p>
          <p><strong>{trainingDays(data)}</strong>workouts in 7 days</p>
        </section>

        <h2>Tap to log a set</h2>
        <section>
          {data.sets.length === 0 && <p className="muted">No sets yet. Log your first one.</p>}
          {recent(data.sets, (s) => s.exercise).map((s) => {
            const done = sets.filter((x) => x.exercise === s.exercise).length;
            return (
              <div key={s.exercise} className="row">
                <p>{s.exercise}<small>{s.reps} × {s.kg} kg · {done ? `${done} done today` : `last ${s.date}`}</small></p>
                <button aria-label={`Add a set of ${s.exercise}`} onClick={() => setData({ ...data, sets: [...data.sets, { ...s, ...stamp(), date }] })}>+ Set</button>
              </div>
            );
          })}
        </section>
        <button className="primary" onClick={() => go('Log')}>+ Log</button>

        <h2>Food today</h2>
        <section>
          <p className="row">Protein<span>{eaten('protein')} of {data.targets.protein} g</span></p>
          <p className="row">Calories<span>{eaten('kcal')} of {data.targets.kcal}</span></p>
          {recent(data.foods, (f) => f.name, 3).length > 0 && (
            <div className="chips">
              {recent(data.foods, (f) => f.name, 3).map((f) => (
                <button key={f.id} onClick={() => setData({ ...data, foods: [...data.foods, { ...f, ...stamp(), date }] })}>+ {f.name}</button>
              ))}
            </div>
          )}
        </section>
      </div>
      {wide && <div><h2>Training volume</h2><Chart data={data} chart="Volume" /></div>}
    </div>
  );
}
