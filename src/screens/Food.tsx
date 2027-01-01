import { useState, type FormEvent } from 'react';
import { daysAgo, stamp, today } from '../sample';
import { MEALS, type Food as Entry, type Props } from '../types';
import { useWide } from '../useWide';

export default function Food({ data, setData }: Props) {
  const wide = useWide();
  const [tab, setTab] = useState<'Meals' | 'Recipes'>('Meals');
  const [ago, setAgo] = useState(0);
  const [search, setSearch] = useState('');
  const [meal, setMeal] = useState('All');
  const [editing, setEditing] = useState('');
  const date = daysAgo(ago);

  const remove = (id: string) => setData({ ...data, foods: data.foods.filter((f) => f.id !== id) });

  const saveEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setData({ ...data, foods: data.foods.map((f) => f.id === editing
      ? { ...f, name: v.name.trim(), kcal: +v.kcal, protein: +v.protein, estimated: false, updatedAt: Date.now() } : f) });
    setEditing('');
  };

  const editForm = (f: Entry) => (
    <form key={f.id} onSubmit={saveEdit}>
      <label>Food<input name="name" required pattern=".*\S.*" defaultValue={f.name} /></label>
      <div className="pair">
        <label>Calories<input name="kcal" type="number" min="0" step="any" required defaultValue={f.kcal} /></label>
        <label>Protein (g)<input name="protein" type="number" min="0" step="any" required defaultValue={f.protein} /></label>
      </div>
      <div className="pair"><button type="button" onClick={() => setEditing('')}>Cancel</button><button>Save</button></div>
    </form>
  );

  const actions = (f: Entry) => (
    <span>
      <button className="link" onClick={() => setEditing(f.id)}>Edit</button>
      <button className="link" onClick={() => remove(f.id)}>Delete</button>
    </span>
  );

  const note = (f: Entry) => f.estimated && <em className="tag">estimated</em>;

  const saveRecipe = (name: string, items: Entry[]) =>
    setData({ ...data, recipes: [...data.recipes, {
      id: stamp().id,
      name: `${name}: ${items.map((f) => f.name).join(' + ')}`,
      kcal: items.reduce((a, f) => a + f.kcal, 0),
      protein: items.reduce((a, f) => a + f.protein, 0),
    }] });

  const dayFoods = data.foods.filter((f) => f.date === date);
  const rows = data.foods
    .filter((f) => (meal === 'All' || f.meal === meal) && f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="segmented">
        {(['Meals', 'Recipes'] as const).map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === 'Recipes' && (
        <section>
          {data.recipes.length === 0 && <p className="muted">No saved recipes. Use “Save as recipe” under a meal.</p>}
          {data.recipes.map((r) => (
            <div key={r.id} className="row">
              <p>{r.name}<small>{r.kcal} kcal · {r.protein} g protein</small></p>
              <span>
                <button className="link" onClick={() => setData({ ...data, foods: [...data.foods, { ...stamp(), date: today(), meal: 'Snack', name: r.name, kcal: r.kcal, protein: r.protein }] })}>Log</button>
                <button className="link" onClick={() => setData({ ...data, recipes: data.recipes.filter((x) => x.id !== r.id) })}>Delete</button>
              </span>
            </div>
          ))}
        </section>
      )}

      {tab === 'Meals' && wide && (
        <>
          <div className="pair">
            <label>Search<input value={search} onChange={(e) => setSearch(e.target.value)} /></label>
            <label>Meal<select value={meal} onChange={(e) => setMeal(e.target.value)}>{['All', ...MEALS].map((m) => <option key={m}>{m}</option>)}</select></label>
          </div>
          {editing && data.foods.filter((f) => f.id === editing).map(editForm)}
          <section>
            <table>
              <thead><tr><th>Date</th><th>Meal</th><th>Food</th><th>kcal</th><th>Protein</th><th /></tr></thead>
              <tbody>
                {rows.map((f) => <tr key={f.id}><td>{f.date}</td><td>{f.meal}</td><td>{f.name} {note(f)}</td><td>{f.kcal}</td><td>{f.protein} g</td><td>{actions(f)}</td></tr>)}
              </tbody>
            </table>
            {rows.length === 0 && <p className="muted">Nothing matches.</p>}
          </section>
        </>
      )}

      {tab === 'Meals' && !wide && (
        <>
          <div className="day">
            <button onClick={() => setAgo(ago + 1)} aria-label="Previous day">‹</button>
            <span>{ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : date}</span>
            <button onClick={() => setAgo(ago - 1)} disabled={ago === 0} aria-label="Next day">›</button>
          </div>
          {dayFoods.length === 0 && <p className="muted">No food logged on this day.</p>}
          {MEALS.filter((m) => dayFoods.some((f) => f.meal === m)).map((m) => {
            const items = dayFoods.filter((f) => f.meal === m);
            return (
              <div key={m}>
                <h2>{m}</h2>
                <section>
                  {items.map((f) => f.id === editing ? editForm(f) : (
                    <div key={f.id} className="row">
                      <p>{f.name} {note(f)}<small>{f.kcal} kcal · {f.protein} g protein</small></p>
                      {actions(f)}
                    </div>
                  ))}
                  <button className="link" onClick={() => saveRecipe(m, items)}>Save as recipe</button>
                </section>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}
