import { useRef, useState } from 'react';
import { today, uid, useData } from '../store';
import { addDays, dayMonth, dayTotals, finished, grams, macroText, monday, num, recordHistory, shortDate, totalVolume, volume, weeklyVolume } from '../stats';
import { Popup, Roll, useNav } from '../ui';

/** Log today's weight; one entry a day. Used on Home and Profile. */
export function WeightPopup({ onClose }: { onClose: () => void }) {
  const [data, update] = useData();
  const last = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const [draft, setDraft] = useState(last ? String(last.kg) : '');
  const [error, setError] = useState('');
  const save = () => {
    const kg = Number(draft.replace(',', '.'));
    if (!(kg > 0 && kg < 1000)) return setError('Enter your weight as a number.');
    const date = today();
    update((d) => ({ ...d, weights: [...d.weights.filter((w) => w.date !== date), { id: uid(), date, kg, updatedAt: Date.now() }] }));
    onClose();
  };
  return (
    <Popup label="Today’s weight" onClose={onClose}>
      <h2>Today’s weight</h2>
      <label>Body weight, kg<input inputMode="decimal" value={draft} onChange={(e) => { setDraft(e.target.value); setError(''); }} /></label>
      <div className="error" role="status">{error}</div>
      <button className="primary cta" onClick={save}>Save</button>
    </Popup>
  );
}

export function Home() {
  const [data] = useData();
  const nav = useNav();
  const now = today();
  const [date, setDate] = useState(now);
  const [popup, setPopup] = useState<'start' | 'weight' | null>(null);
  const [from, setFrom] = useState('');
  const button = useRef<HTMLButtonElement>(null);

  const done = finished(data.workouts);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday(now), i));
  const thisWeek = done.filter((w) => w.date >= week[0] && w.date <= week[6]);
  const onDay = done.filter((w) => w.date === date);
  const isToday = date === now;
  const lifted = totalVolume(isToday ? thisWeek : onDay);
  const entries = data.entries.filter((e) => e.date === date);
  const totals = dayTotals(entries);
  const left = data.settings.kcal - totals.kcal;
  const volumes = weeklyVolume(data.workouts, 6, now);
  const top = Math.max(1, ...volumes);
  const record = recordHistory(data.workouts).at(-1);
  const weights = [...data.weights].sort((a, b) => a.date.localeCompare(b.date));
  const weight = weights.at(-1), previous = weights.at(-2);
  const trend = weight && previous ? (weight.kg < previous.kg ? '↓' : weight.kg > previous.kg ? '↑' : '') : '';

  const openStart = () => {
    const page = button.current!.closest('.app')!.getBoundingClientRect(), b = button.current!.getBoundingClientRect();
    // the chooser grows out of the button; its own height is only known once drawn, so measure from the bottom
    const height = Math.min(page.height * 0.88, 180 + data.routines.length * 52);
    setFrom(`${Math.max(0, b.top - (page.bottom - height))}px ${page.right - b.right}px ${page.bottom - b.bottom}px ${b.left - page.left}px round 28px`);
    setPopup('start');
  };
  const openDay = () => nav.open({ k: 'past', id: onDay[onDay.length - 1].id });

  return (
    <>
      <svg className="plate" width="360" height="360" viewBox="0 0 360 360" aria-hidden="true"><circle cx="180" cy="180" r="178" fill="#2b2933" /><circle cx="180" cy="180" r="170" fill="none" stroke="var(--acc)" strokeWidth="5" /><circle cx="180" cy="180" r="138" fill="#1b1a22" /><circle cx="180" cy="180" r="62" fill="#383541" /><circle cx="180" cy="180" r="34" fill="#a9a5b4" /><circle cx="180" cy="180" r="16" fill="#0b0a0f" /></svg>
      <header>
        <h1 className="mut" style={{ fontSize: 14 }}>{isToday ? 'Today, ' : ''}{shortDate(date)}</h1>
        {done.length === 0 ? (
          <p className="big" style={{ fontSize: 38, lineHeight: 1.1, margin: '20px 0 16px', maxWidth: 260 }}>Let’s log your first workout.</p>
        ) : (
          <div>
            <div className="row" style={{ alignItems: 'baseline', marginTop: 20 }}><span className="big" style={{ fontSize: 72 }}><Roll value={lifted} /></span><span className="big" style={{ fontSize: 24 }}>kg</span></div>
            {!isToday && onDay.length ? (
              <button className="link" onClick={openDay}>lifted in {onDay.map((w) => w.name).join(', ')} ›</button>
            ) : (
              <p className="mut" style={{ fontSize: 14, margin: '4px 0 14px' }}>
                {isToday ? `lifted this week in ${thisWeek.length} ${thisWeek.length === 1 ? 'workout' : 'workouts'}` : date > now ? 'nothing logged yet' : 'no workout this day'}
              </p>
            )}
          </div>
        )}
        <div className="week">
          {week.map((d, i) => (
            <button key={d} aria-label={shortDate(d)} aria-pressed={d === date} data-trained={done.some((w) => w.date === d) || undefined} onClick={() => setDate(d)}>{'MTWTFSS'[i]}</button>
          ))}
        </div>
      </header>
      <button ref={button} className="primary cta" onClick={openStart}>Start workout</button>
      <div className="grid">
        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="between">
            <button className="link" onClick={() => { nav.go('calories'); nav.setCalDate(date); }}>
              <div className="small mut">{isToday ? 'Food today' : 'Food that day'} ›</div>
              <div className="row" style={{ alignItems: 'baseline' }}><span className="big" style={{ fontSize: 36 }}><Roll value={Math.abs(Math.round(left))} /></span><span className="small mut">{left < 0 ? 'cal over' : 'cal left'}</span></div>
            </button>
            <button style={{ fontWeight: 600, fontSize: 14 }} onClick={() => nav.open({ k: 'add', meal: 'Lunch', date })}>+ Add food</button>
          </div>
          <div className="macros">
            {([['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']] as const).map(([name, key]) => {
              const goal = grams(data.settings, key);
              return (
                <div key={key}>
                  <div className="small mut">{name}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, margin: '2px 0 8px' }}>{macroText(totals[key], entries.length > 0)} / {goal} g</div>
                  <div className="bar"><i style={{ width: Math.min(100, (totals[key].value * 100) / (goal || 1)) + '%' }} /></div>
                </div>
              );
            })}
          </div>
        </section>
        <section className="card stack" style={{ gridRow: 'span 2', gap: 0 }}>
          <div className="small mut">Volume</div><div className="small mut">last 6 weeks</div>
          {done.length ? (
            <div className="columns" role="img" aria-label={'Kg lifted in each of the last six weeks: ' + volumes.join(', ')}>
              {volumes.map((v, i) => <div key={i} style={{ height: Math.round((v / top) * 100) + '%' }} />)}
            </div>
          ) : <div className="note small" style={{ marginTop: 12 }}>Shows after your first workout.</div>}
        </section>
        <button className="tile small-tile" onClick={() => nav.go('analytics')}>
          <span className="small mut">Latest record ›</span>
          {record ? (
            <span>
              <span className="big" style={{ fontSize: 30, display: 'block' }}>{record.kg} kg</span>
              <span className="small mut">{data.exercises.find((e) => e.id === record.exerciseId)?.name.replace(/ \(.*\)/, '')} · {dayMonth(record.date)}</span>
            </span>
          ) : <span className="small mut">None yet</span>}
        </button>
        <button className="tile small-tile" onClick={() => setPopup('weight')}>
          <span className="small mut">Body weight</span>
          <span><span className="big" style={{ fontSize: 30, display: 'block' }}>{weight?.kg ?? '—'} kg {trend}</span><span className="small mut">Tap to log</span></span>
        </button>
        <section className="stack recent">
          {done.slice(-2).reverse().map((w) => (
            <button key={w.id} className="tile" onClick={() => nav.open({ k: 'past', id: w.id })}>
              <span>{w.name}<span className="mut small" style={{ display: 'block' }}>{shortDate(w.date)}</span></span>
              <span className="mut">{num(volume(w))} kg ›</span>
            </button>
          ))}
        </section>
      </div>
      {popup === 'start' && <Popup label="Start workout" from={from} onClose={() => setPopup(null)}>
        <h2>Start workout</h2>
        <button className="cta" onClick={() => { setPopup(null); nav.start(); }}>+ Empty workout</button>
        <div className="small mut">My routines</div>
        {data.routines.map((r) => <button key={r.id} onClick={() => { setPopup(null); nav.start(r.id); }}>{r.name}</button>)}
        {!data.routines.length && <div className="note">No routines yet.</div>}
      </Popup>}
      {popup === 'weight' && <WeightPopup onClose={() => setPopup(null)} />}
    </>
  );
}
