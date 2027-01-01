import { useState, type FormEvent } from 'react';
import { stamp, today } from '../sample';
import type { Props } from '../types';

/** Preview of AI logging: the result is fixed sample data, whatever was typed. */
export default function Review({ data, setData }: Pick<Props, 'data' | 'setData'>) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [keep, setKeep] = useState({ eggs: true, squat: true });
  const [saved, setSaved] = useState(false);

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const date = today();
    setData({
      ...data,
      foods: keep.eggs ? [...data.foods, { ...stamp(), date, meal: 'Breakfast', name: 'Eggs x2', kcal: +v.kcal, protein: +v.protein, estimated: true }] : data.foods,
      sets: keep.squat ? [...data.sets, ...Array.from({ length: +v.count }, () => ({ ...stamp(), date, exercise: 'Squat', kg: +v.kg, reps: +v.reps }))] : data.sets,
    });
    setOpen(false);
    setText('');
    setSaved(true);
  };

  const num = (name: string, label: string, value: number, min = 0) => (
    <label>{label}<input name={name} type="number" min={min} step={min ? 1 : 'any'} required defaultValue={value} /></label>
  );

  return (
    <>
      <label>Type or speak <em className="tag">preview</em>
        <textarea rows={2} value={text} placeholder="squats 3x10 at 50 kg and 2 eggs" onChange={(e) => { setText(e.target.value); setSaved(false); }} />
      </label>
      <div className="pair">
        <button onClick={() => setText('squats 3x10 at 50 kg and 2 eggs')}>🎤 Speak</button>
        <button disabled={!text.trim()} onClick={() => setOpen(true)}>Read it</button>
      </div>
      {saved && <p role="status" className="muted">Saved.</p>}
      {open && (
        <form onSubmit={save}>
          <p className="muted">Sample result. Reading your own words comes with AI.</p>
          {keep.squat && (
            <section>
              <p className="row">Squat<button type="button" className="link" onClick={() => setKeep({ ...keep, squat: false })}>Remove</button></p>
              <div className="triple">{num('count', 'Sets', 3, 1)}{num('reps', 'Reps', 10, 1)}{num('kg', 'kg', 50)}</div>
            </section>
          )}
          {keep.eggs && (
            <section>
              <p className="row"><span>Eggs x2 <em className="tag">estimated</em></span><button type="button" className="link" onClick={() => setKeep({ ...keep, eggs: false })}>Remove</button></p>
              <div className="pair">{num('kcal', 'Calories', 156)}{num('protein', 'Protein (g)', 12)}</div>
            </section>
          )}
          <button className="primary" disabled={!keep.eggs && !keep.squat}>Save all</button>
          <button type="button" className="link" onClick={() => setOpen(false)}>Cancel</button>
        </form>
      )}
    </>
  );
}
