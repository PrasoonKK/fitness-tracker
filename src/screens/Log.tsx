import { useState, type FormEvent } from 'react';
import { EXERCISES, FOODS } from '../library';
import { recent } from '../recent';
import { stamp, today } from '../sample';
import { MEALS, type Data, type Meal, type Props } from '../types';
import Review from './Review';

const KINDS = ['Set', 'Food', 'Weight'] as const;

const mealNow = (): Meal => {
  const h = new Date().getHours();
  return h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : h < 22 ? 'Dinner' : 'Snack';
};

/** The set you logged last, so the next one is a single tap. */
const lastSet = (data: Data): Record<string, string | number> => {
  const s = [...data.sets].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  return s ? { exercise: s.exercise, kg: s.kg, reps: s.reps } : {};
};

export default function Log({ data, setData }: Props) {
  const [kind, setKind] = useState<(typeof KINDS)[number]>('Set');
  const [fill, setFill] = useState(() => lastSet(data));
  const [round, setRound] = useState(0); // remounts the form to apply `fill`
  const [saved, setSaved] = useState('');
  const [search, setSearch] = useState('');
  const [scan, setScan] = useState(false);
  const found = search.trim() ? FOODS.filter((f) => f.name.toLowerCase().includes(search.trim().toLowerCase())) : [];

  const prefill = (values: Record<string, string | number>) => {
    setFill(values);
    setRound((r) => r + 1);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const base = { ...stamp(), date: today() };
    if (kind === 'Food') {
      setData({ ...data, foods: [...data.foods, { ...base, meal: v.meal as Meal, name: v.name.trim(), kcal: +v.kcal, protein: +v.protein }] });
      setSaved(`Added ${v.name}`);
      prefill({});
    } else if (kind === 'Set') {
      setData({ ...data, sets: [...data.sets, { ...base, exercise: v.exercise.trim(), kg: +v.kg, reps: +v.reps }] });
      setSaved(`Added ${v.exercise} ${v.reps} × ${v.kg} kg`);
      prefill(v); // next set usually repeats
    } else {
      setData({ ...data, weights: [...data.weights.filter((w) => w.date !== base.date), { ...base, kg: +v.kg }] });
      setSaved(`Saved ${v.kg} kg`);
      prefill({});
    }
  };

  const text = (name: string, label: string) => (
    <label>{label}<input name={name} list={name === 'exercise' ? 'exercises' : undefined} required pattern=".*\S.*" defaultValue={fill[name]} autoComplete="off" /></label>
  );
  const num = (name: string, label: string, step = 'any', min = 0) => (
    <label>{label}<input name={name} type="number" inputMode="decimal" required min={min} step={step} defaultValue={fill[name]} /></label>
  );

  return (
    <>
      <div className="segmented">
        {KINDS.map((k) => (
          <button key={k} aria-pressed={k === kind} onClick={() => { setKind(k); setSaved(''); prefill(k === 'Set' ? lastSet(data) : {}); }}>{k}</button>
        ))}
      </div>

      {kind === 'Food' && (
        <>
          <label>Search food library <em className="tag">preview</em><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="egg, roti, banana" /></label>
          <div className="chips">
            {found.map((f) => <button key={f.name} onClick={() => { prefill({ ...f, meal: mealNow() }); setSearch(''); }}>{f.name} · {f.kcal} kcal</button>)}
            {search.trim() && found.length === 0 && <span className="muted">No match. Enter it below.</span>}
          </div>
          <button className="link" onClick={() => setScan(!scan)}>Scan barcode</button>
          {scan && <p className="muted">Preview: the camera opens here in a later phase.</p>}
        </>
      )}

      {kind !== 'Weight' && (
        <div className="chips">
          {kind === 'Food'
            ? recent(data.foods, (f) => f.name).map((f) => (
                <button key={f.id} onClick={() => prefill({ name: f.name, kcal: f.kcal, protein: f.protein, meal: mealNow() })}>{f.name}</button>
              ))
            : recent(data.sets, (s) => s.exercise).map((s) => (
                <button key={s.id} onClick={() => prefill({ exercise: s.exercise, kg: s.kg, reps: s.reps })}>{s.exercise}</button>
              ))}
        </div>
      )}
      <datalist id="exercises">{EXERCISES.map((x) => <option key={x} value={x} />)}</datalist>

      <form key={`${kind}${round}`} onSubmit={submit}>
        {kind === 'Food' && (
          <>
            {text('name', 'Food')}
            <div className="pair">{num('kcal', 'Calories')}{num('protein', 'Protein (g)')}</div>
            <label>Meal
              <select name="meal" defaultValue={fill.meal ?? mealNow()}>
                {MEALS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          </>
        )}
        {kind === 'Set' && (
          <>
            {text('exercise', 'Exercise')}
            <div className="pair">{num('kg', 'Weight (kg)')}{num('reps', 'Reps', '1', 1)}</div>
          </>
        )}
        {kind === 'Weight' && num('kg', 'Body weight (kg)', 'any', 1)}
        <button className="primary">{kind === 'Set' ? 'Save set' : 'Save'}</button>
      </form>
      <p role="status" className="muted">{saved}</p>

      <h2>Or say it all at once</h2>
      <Review data={data} setData={setData} />
    </>
  );
}
