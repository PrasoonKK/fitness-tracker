import { useState } from 'react';
import { today, uid, useData } from '../store';
import { addDays, dayTotals, grams, macroText, num, shortDate } from '../stats';
import { MEALS, type Entry, type Food, type Meal } from '../types';
import { Icon, Popup, Sheet, SwipeRow, useDraft, useNav, useUndo } from '../ui';

const MACROS = [['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']] as const;

export function Calories() {
  const [data, update] = useData();
  const nav = useNav();
  const [editing, setEditing] = useState<string | null>(null);
  const [undoBar, undo] = useUndo();
  const date = nav.calDate, now = today();
  const entries = data.entries.filter((e) => e.date === date);
  const totals = dayTotals(entries);
  const left = data.settings.kcal - totals.kcal;
  const entry = entries.find((e) => e.id === editing);
  const dayName = date === now ? 'Today' : date === addDays(now, -1) ? 'Yesterday' : date === addDays(now, 1) ? 'Tomorrow' : shortDate(date);
  const qty = (by: number) => update((d) => ({ ...d, entries: d.entries.map((e) => (e.id === editing ? { ...e, qty: Math.max(0.5, e.qty + by), updatedAt: Date.now() } : e)) }));
  const drop = (entry: Entry) => {
    update((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== entry.id) }));
    undo('Food removed', () => update((d) => ({ ...d, entries: [...d.entries, entry].sort((a, b) => a.updatedAt - b.updatedAt) })));
  };

  return (
    <>
      <div className="between">
        <button className="round" aria-label="Previous day" onClick={() => nav.setCalDate(addDays(date, -1))}><Icon name="left" size={20} /></button>
        <h1 style={{ fontSize: 20 }}>{dayName}</h1>
        <button className="round" aria-label="Next day" onClick={() => nav.setCalDate(addDays(date, 1))}><Icon name="right" size={20} /></button>
      </div>
      <div className="cols cal">
      <div className="col aside">
      <div className="card">
        <div className="row" style={{ alignItems: 'baseline' }}><span className="big" style={{ fontSize: 48 }}>{num(Math.abs(Math.round(left)))}</span><span className="mut">{left < 0 ? 'calories over' : 'calories left'}</span></div>
        <div className="small mut" style={{ margin: '6px 0 12px' }}>Goal {num(data.settings.kcal)} − Food {num(Math.round(totals.kcal))}</div>
        {MACROS.map(([name, key]) => (
          <div key={key} className="between" style={{ padding: '3px 0', fontSize: 15 }}><span>{name}</span><span>{macroText(totals[key], entries.length > 0)} / {grams(data.settings, key)} g</span></div>
        ))}
        {MACROS.some(([, key]) => totals[key].missing) && <div className="small mut" style={{ marginTop: 6 }}>+ means some foods have no value</div>}
      </div>
      <QuickAdd date={date} />
      </div>
      <div className="col">
      {!data.entries.length && <div className="note">Nothing logged yet. Tap + Add food under a meal to start.</div>}
      {MEALS.map((meal) => {
        const list = entries.filter((e) => e.meal === meal);
        return (
          <div key={meal} className="stack">
            <div className="between section"><h2 style={{ fontSize: 16, color: 'var(--ink)' }}>{meal}</h2><span>{list.length ? num(Math.round(dayTotals(list).kcal)) : ''}</span></div>
            {list.map((e) => (
              <SwipeRow key={e.id} label={e.food.name} onRemove={() => drop(e)}>
                <button className="tile" onClick={() => setEditing(e.id)}>
                  <span>{e.food.name}<span className="small mut" style={{ display: 'block' }}>{e.qty} × {e.food.serving}</span></span>
                  <span>{num(Math.round(e.food.kcal * e.qty))}</span>
                </button>
              </SwipeRow>
            ))}
            <button onClick={() => nav.open({ k: 'add', meal, date })}>+ Add food</button>
          </div>
        );
      })}
      </div>
      </div>
      {undoBar && <div style={{ position: 'sticky', bottom: 0, borderRadius: 24, overflow: 'hidden', background: 'var(--base)' }}>{undoBar}</div>}
      {entry && (
        <Popup label={entry.food.name} onClose={() => setEditing(null)}>
          <h2>{entry.food.name}</h2>
          <div className="mut">Servings of {entry.food.serving}</div>
          <div className="row" style={{ justifyContent: 'center', gap: 24 }}>
            <button className="round" aria-label="Fewer servings" onClick={() => qty(-0.5)}>−</button>
            <strong className="big" style={{ fontSize: 40 }}>{entry.qty}</strong>
            <button className="round" aria-label="More servings" onClick={() => qty(0.5)}>+</button>
          </div>
          <div style={{ textAlign: 'center' }}>{num(Math.round(entry.food.kcal * entry.qty))} kcal</div>
          <button className="primary cta" onClick={() => setEditing(null)}>Done</button>
          <button className="danger" onClick={() => { drop(entry); setEditing(null); }}>Remove</button>
        </Popup>
      )}
    </>
  );
}

/** Laptop only: add one of your foods without opening the full list. */
function QuickAdd({ date }: { date: string }) {
  const [data, update] = useData();
  const nav = useNav();
  const [meal, setMeal] = useState<Meal>(() => MEALS[[11, 16, 19].filter((h) => new Date().getHours() >= h).length] ?? MEALS[0]);
  const [query, setQuery] = useState('');
  const choices = data.foods.filter((f) => f.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  return (
    <div className="card stack quick">
      <div className="between"><strong style={{ fontWeight: 600 }}>Quick add</strong><button className="plain mut" onClick={() => nav.open({ k: 'add', meal, date })}>New food</button></div>
      <div className="chips">{MEALS.map((m) => <button key={m} aria-pressed={m === meal} onClick={() => setMeal(m)}>{m}</button>)}</div>
      <input aria-label="Search your foods" placeholder="Search your foods" value={query} onChange={(e) => setQuery(e.target.value)} />
      {!data.foods.length && <div className="note">Foods you add are listed here.</div>}
      {choices.map((f) => (
        <div key={f.id} className="between">
          <span>{f.name}<span className="small mut" style={{ display: 'block' }}>{f.serving} · {f.kcal} kcal</span></span>
          <button className="round" aria-label={'Add ' + f.name + ' to ' + meal} onClick={() => update((d) => ({ ...d, entries: [...d.entries, { id: uid(), date, meal, qty: 1, food: f, updatedAt: Date.now() }] }))}>+</button>
        </div>
      ))}
    </div>
  );
}

const BLANK = { name: '', serving: '', kcal: '', protein: '', carbs: '', fat: '' };
type Form = typeof BLANK;
const FIELDS: [keyof Form, string, string][] = [
  ['name', 'Name', 'Mum’s dal'], ['serving', 'Serving', '1 bowl'], ['kcal', 'Calories (required)', '220'],
  ['protein', 'Protein, g (optional)', ''], ['carbs', 'Carbs, g (optional)', ''], ['fat', 'Fat, g (optional)', ''],
];

export function AddFood({ meal, date }: { meal: Meal; date: string }) {
  const [data, update] = useData();
  const nav = useNav();
  const [query, setQuery] = useState('');
  const [picks, setPicks] = useState<string[]>([]);
  // null shows the list; 'new' or a food id shows the form
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(BLANK);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const food = data.foods.find((f) => f.id === editing);
  const choices = data.foods.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()));
  const formOf = (f?: Food): Form => (f ? { name: f.name, serving: f.serving, kcal: String(f.kcal), protein: String(f.protein ?? ''), carbs: String(f.carbs ?? ''), fat: String(f.fat ?? '') } : BLANK);
  const dirty = editing !== null && JSON.stringify(form) !== JSON.stringify(formOf(food));
  const forget = useDraft(dirty ? (food ? 'Edit food' : 'New food') + (form.name.trim() ? ' · ' + form.name.trim() : '') : null);

  const log = (foods: Food[]) => {
    const now = Date.now();
    update((d) => ({ ...d, entries: [...d.entries, ...foods.map((f, i) => ({ id: uid(), date, meal, qty: 1, food: f, updatedAt: now + i }))] }));
  };
  const openForm = (f?: Food) => {
    setEditing(f?.id ?? 'new'); setError(''); setConfirming(false);
    setForm(formOf(f));
  };
  const save = () => {
    const n = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')));
    const name = form.name.trim(), kcal = n(form.kcal), macros = { protein: n(form.protein), carbs: n(form.carbs), fat: n(form.fat) };
    const bad = (v: number | null) => v !== null && !(v >= 0 && v < 100000);
    if (!name) return setError('Give the food a name.');
    if (kcal === null || bad(kcal)) return setError('Calories is required, as a number.');
    if (Object.values(macros).some(bad)) return setError('Protein, carbs and fat must be numbers, or empty.');
    if (data.foods.some((f) => f.id !== editing && f.name.toLowerCase() === name.toLowerCase())) return setError('You already have that food.');
    const next: Food = { id: food?.id ?? uid(), name, serving: form.serving.trim() || '1 serving', kcal, ...macros, updatedAt: Date.now() };
    if (food) {
      update((d) => ({ ...d, foods: d.foods.map((f) => (f.id === food.id ? next : f)) }));
      setEditing(null);
    } else {
      update((d) => ({ ...d, foods: [next, ...d.foods] }));
      log([next]);
      forget();
      nav.close();
    }
  };

  if (editing)
    return (
      <Sheet key="form" title={food ? 'Edit food' : 'New food'} onClose={dirty ? undefined : () => setEditing(null)}
        foot={<div className="foot"><div className="error" role="status">{error}</div><button className="primary cta" onClick={save}>{food ? 'Save food' : 'Save and add'}</button></div>}>
        {FIELDS.map(([key, label, placeholder]) => (
          <label key={key}>{label}
            <input inputMode={key === 'name' || key === 'serving' ? 'text' : 'decimal'} maxLength={60} placeholder={placeholder} value={form[key]} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setError(''); }} />
          </label>
        ))}
        {food && !confirming && <button className="danger" onClick={() => setConfirming(true)}>Delete food</button>}
        {confirming && (
          <>
            <div>Delete this food? Days you already logged keep it.</div>
            <button className="danger-fill" onClick={() => { update((d) => ({ ...d, foods: d.foods.filter((f) => f.id !== editing) })); setPicks(picks.filter((id) => id !== editing)); setEditing(null); }}>Yes, delete it</button>
            <button onClick={() => setConfirming(false)}>Cancel</button>
          </>
        )}
      </Sheet>
    );

  return (
    <Sheet key="list" title={'Add to ' + meal}
      sub={date !== today() && <div className="mut small">{shortDate(date)}</div>}
      foot={picks.length > 0 && <div className="foot"><button className="primary cta" onClick={() => { log(data.foods.filter((f) => picks.includes(f.id))); nav.close(); }}>Add {picks.length} {picks.length === 1 ? 'food' : 'foods'}</button></div>}>
      <input aria-label="Search foods" placeholder="Search foods" value={query} onChange={(e) => setQuery(e.target.value)} />
      <button onClick={() => openForm()}>+ New food</button>
      {!data.foods.length && <div className="note">Your foods are saved here as you add them.</div>}
      {choices.map((f) => {
        const on = picks.includes(f.id);
        return (
          <div key={f.id} className="row">
            <button className="tile grow" aria-pressed={on} onClick={() => setPicks(on ? picks.filter((id) => id !== f.id) : [...picks, f.id])}>
              <span>{f.name}<span className="small mut" style={{ display: 'block' }}>{f.serving} · {f.kcal} kcal</span></span>
              <span className="tick">{on && <Icon name="check" size={18} />}</span>
            </button>
            <button className="round" aria-label={'Edit ' + f.name} onClick={() => openForm(f)}><Icon name="pencil" size={18} /></button>
          </div>
        );
      })}
    </Sheet>
  );
}
