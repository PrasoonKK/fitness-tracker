// The laptop Home. Phones get Home.tsx.
import { useEffect, useState } from 'react';
import { today, useData } from '../store';
import { useSyncStatus } from '../drive';
import { addDays, dayMonth, dayTotals, finished, grams, macroText, monday, num, records, shortDate, totalVolume, volume, weeklyVolume } from '../stats';
import { MUSCLES } from '../types';
import { Icon, Popup, Roll, useNav, type Tab } from '../ui';
import { Plate, WeightPopup } from './Home';

const WIDE = '(min-width: 900px) and (min-height: 560px)'; // the same line theme.css draws

export function useWide() {
  const [wide, setWide] = useState(() => matchMedia(WIDE).matches);
  useEffect(() => {
    const query = matchMedia(WIDE), check = () => setWide(query.matches);
    query.addEventListener('change', check);
    return () => query.removeEventListener('change', check);
  }, []);
  return wide;
}

function Head({ icon, title, note, onClick }: { icon: Tab; title: string; note: string; onClick?: () => void }) {
  return (
    <div className="dhead">
      <span className="badge"><Icon name={icon} size={20} /></span>
      <h2>{title}</h2>
      {onClick ? <button className="plain small mut" onClick={onClick}>{note} ›</button> : <span className="small mut">{note}</span>}
    </div>
  );
}

const Meter = ({ name, share, value }: { name: string; share: number; value: string | number }) => (
  <div className="meter"><span>{name}</span><div className="bar"><i style={{ width: Math.min(100, share * 100) + '%' }} /></div><span style={{ textAlign: 'right' }}>{value}</span></div>
);

/** Half a circle of ticks: how much of the calorie goal is eaten. */
function Dial({ share }: { share: number }) {
  return (
    <svg className="dial" viewBox="0 0 240 118" aria-hidden="true">
      {Array.from({ length: 41 }, (_, i) => {
        const a = Math.PI * (1 - i / 40), x = Math.cos(a), y = Math.sin(a);
        return <line key={i} x1={120 + x * 88} y1={112 - y * 88} x2={120 + x * 108} y2={112 - y * 108} stroke={share > 0 && i / 40 <= share ? 'var(--acc)' : 'var(--line)'} strokeWidth="4" strokeLinecap="round" />;
      })}
    </svg>
  );
}

export function Dashboard() {
  const [data] = useData();
  const nav = useNav();
  const drive = useSyncStatus();
  const now = today();
  const [date, setDate] = useState(now);
  const [popup, setPopup] = useState<'start' | 'weight' | null>(null);

  const done = finished(data.workouts);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday(now), i));
  const thisWeek = done.filter((w) => w.date >= week[0] && w.date <= week[6]);
  const onDay = done.filter((w) => w.date === date);
  const isToday = date === now;
  const lifted = totalVolume(isToday ? thisWeek : onDay);
  const entries = data.entries.filter((e) => e.date === date);
  const totals = dayTotals(entries);
  const left = data.settings.kcal - totals.kcal;
  const volumes = weeklyVolume(data.workouts, 7, now);
  const top = Math.max(1, ...volumes);
  const weights = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).filter((w) => w.date >= addDays(now, -29));
  const weight = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const change = weights.length > 1 ? weights.at(-1)!.kg - weights[0].kg : 0;
  const low = Math.min(...weights.map((w) => w.kg)), span = Math.max(...weights.map((w) => w.kg)) - low || 1;
  const path = weights.map((w, i) => `${i ? 'L' : 'M'}${4 + (i * 292) / (weights.length - 1)} ${66 - ((w.kg - low) / span) * 56}`).join(' ');
  const muscleOf = new Map(data.exercises.map((e) => [e.id, e.muscle]));
  const sets = MUSCLES.map((m) => [m, thisWeek.flatMap((w) => w.exercises).filter((e) => muscleOf.get(e.exerciseId) === m).reduce((t, e) => t + e.sets.filter((s) => s.done).length, 0)] as const);
  const most = Math.max(1, ...sets.map(([, n]) => n));
  const best = records(data.workouts).slice(0, 5);
  const hour = new Date().getHours();
  const name = drive.name.split(' ')[0];

  return (
    <>
      <Plate />
      <div className="dash">
        <div className="dmain">
          <header className="between">
            <div>
              <h1>Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}{name && ', ' + name}</h1>
              <div className="small mut">{shortDate(date)}{drive.text && ' · ' + drive.text}</div>
            </div>
            <button className="primary cta" onClick={() => setPopup('start')}>Start workout</button>
          </header>
          <section className="hero">
            {done.length === 0 ? <p className="big" style={{ fontSize: 44, lineHeight: 1.1, maxWidth: 360 }}>Let’s log your first workout.</p> : (
              <>
                <div className="small mut">{isToday ? 'Lifted this week' : 'Lifted that day'}</div>
                <div className="row" style={{ alignItems: 'baseline' }}><span className="big" style={{ fontSize: 'clamp(64px, 7vw, 104px)' }}><Roll value={lifted} /></span><span className="big" style={{ fontSize: 30 }}>kg</span></div>
                {!isToday && onDay.length ? (
                  <button className="link" onClick={() => nav.open({ k: 'past', id: onDay[onDay.length - 1].id })}>{onDay.map((w) => w.name).join(', ')} ›</button>
                ) : <div className="small mut">{isToday ? `${thisWeek.length} ${thisWeek.length === 1 ? 'workout' : 'workouts'}` : date > now ? 'Nothing logged yet' : 'No workout this day'}</div>}
              </>
            )}
            <div className="week">
              {week.map((d, i) => (
                <button key={d} aria-label={shortDate(d)} aria-pressed={d === date} data-trained={done.some((w) => w.date === d) || undefined} onClick={() => setDate(d)}>{'MTWTFSS'[i]}</button>
              ))}
            </div>
          </section>
          <div className="three">
            <section className="card">
              <Head icon="workouts" title="Volume" note="Last 7 weeks" />
              <div className="columns" role="img" aria-label={'Kg lifted in each of the last seven weeks: ' + volumes.join(', ')}>
                {volumes.map((v, i) => <div key={i} style={{ height: Math.round((v / top) * 100) + '%' }} />)}
              </div>
              <div className="figure">{num(volumes[6])}<span className="small mut"> kg this week</span></div>
            </section>
            <section className="card">
              <Head icon="profile" title="Body weight" note="Log" onClick={() => setPopup('weight')} />
              {weights.length > 1
                ? <svg className="spark" viewBox="0 0 300 76" preserveAspectRatio="none" aria-hidden="true"><path d={path} /></svg>
                : <div className="spark note small">Log it on two days to see the line.</div>}
              <div className="figure">{weight?.kg ?? '—'}<span className="small mut"> kg{change ? `, ${change < 0 ? 'down' : 'up'} ${Math.abs(change).toFixed(1)}` : ''}</span></div>
            </section>
            <section className="card">
              <Head icon="calories" title="Macros" note={isToday ? 'Today' : dayMonth(date)} />
              <div className="meters">
                {([['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']] as const).map(([label, key]) => (
                  <Meter key={key} name={label} share={totals[key].value / (grams(data.settings, key) || 1)} value={macroText(totals[key], entries.length > 0) + ' g'} />
                ))}
              </div>
              <div className="figure">{num(Math.round(totals.kcal))}<span className="small mut"> calories eaten</span></div>
            </section>
          </div>
          <div className="two">
            <section className="card">
              <Head icon="analytics" title="Sets per muscle" note="This week" />
              {sets.map(([m, n]) => <Meter key={m} name={m} share={n / most} value={n} />)}
            </section>
            <section className="card">
              <Head icon="analytics" title="Personal records" note="See all" onClick={() => nav.go('analytics')} />
              {best.map((r) => (
                <div key={r.exerciseId} className="between line"><span>{data.exercises.find((e) => e.id === r.exerciseId)?.name}</span><span style={{ whiteSpace: 'nowrap' }}>{r.kg} kg</span></div>
              ))}
              {!best.length && <div className="note small">Your heaviest lifts show up here.</div>}
            </section>
          </div>
        </div>
        <aside>
          <section className="card" style={{ textAlign: 'center' }}>
            <Head icon="calories" title="Calories" note="Details" onClick={() => { nav.go('calories'); nav.setCalDate(date); }} />
            <Dial share={totals.kcal / (data.settings.kcal || 1)} />
            <div className="big dial-number"><Roll value={Math.abs(Math.round(left))} /></div>
            <div className="small mut">{left < 0 ? 'calories over' : 'calories left of'} {left < 0 ? '' : num(data.settings.kcal)}</div>
            <button style={{ marginTop: 12 }} onClick={() => nav.open({ k: 'add', meal: 'Lunch', date })}>+ Add food</button>
          </section>
          <section className="card">
            <Head icon="workouts" title="Recent workouts" note="All" onClick={() => nav.go('workouts')} />
            {done.slice(-7).reverse().map((w) => (
              <button key={w.id} className="between line" onClick={() => nav.open({ k: 'past', id: w.id })}>
                <span>{w.name}<span className="small mut" style={{ display: 'block' }}>{shortDate(w.date)}</span></span>
                <span style={{ whiteSpace: 'nowrap' }}>{num(volume(w))} kg</span>
              </button>
            ))}
            {!done.length && <div className="note small">Finished workouts show up here.</div>}
          </section>
        </aside>
      </div>
      {popup === 'start' && (
        <Popup label="Start workout" onClose={() => setPopup(null)}>
          <h2>Start workout</h2>
          <button className="cta" onClick={() => { setPopup(null); nav.start(); }}>+ Empty workout</button>
          <div className="small mut">My routines</div>
          {data.routines.map((r) => <button key={r.id} onClick={() => { setPopup(null); nav.start(r.id); }}>{r.name}</button>)}
          {!data.routines.length && <div className="note">No routines yet.</div>}
        </Popup>
      )}
      {popup === 'weight' && <WeightPopup onClose={() => setPopup(null)} />}
    </>
  );
}
