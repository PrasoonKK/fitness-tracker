import { today } from '../sample';
import type { Props, SetEntry } from '../types';

const show = (sets: SetEntry[]) => sets.map((s) => `${s.reps} × ${s.kg}`).join(', ') + ' kg';

export default function Workouts({ data, setData, go }: Props) {
  const date = today();
  const names = [...new Set([...data.sets].sort((a, b) => b.date.localeCompare(a.date)).map((s) => s.exercise))];
  return (
    <>
      {names.length === 0 && <p className="muted">No workouts yet.</p>}
      <div className="grid">
        {names.map((name) => {
          const all = data.sets.filter((s) => s.exercise === name);
          const now = all.filter((s) => s.date === date);
          const dates = [...new Set(all.map((s) => s.date))].sort().reverse();
          const last = dates.find((d) => d < date);
          return (
            <div key={name}>
              <h2>{name}</h2>
              <section>
                <p className="row">Today<span>{now.length ? show(now) : '—'}</span></p>
                <p className="row muted">Last time<span>{last ? show(all.filter((s) => s.date === last)) : '—'}</span></p>
                <details>
                  <summary>History</summary>
                  {dates.map((d) => <p key={d} className="row">{d}<span>{show(all.filter((s) => s.date === d))}</span></p>)}
                  {now.length > 0 && (
                    <button className="link" onClick={() => setData({ ...data, sets: data.sets.filter((s) => s.id !== now.at(-1)!.id) })}>Remove today’s last set</button>
                  )}
                </details>
              </section>
            </div>
          );
        })}
      </div>
      <button className="primary" onClick={() => go('Log')}>+ Log a set</button>
    </>
  );
}
