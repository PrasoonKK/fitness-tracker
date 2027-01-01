import { useEffect, useMemo, useRef, useState } from 'react';
import { unreadable, today, uid, useData, useSaveFailed, update } from './store';
import { finished, clock } from './stats';
import { NavContext, PageContext, TabBar, drafts, type Nav, type Page, type Tab } from './ui';
import type { Data, Workout } from './types';
import { Welcome } from './screens/Welcome';
import { Home } from './screens/Home';
import { Dashboard, useWide } from './screens/Dashboard';
import { Workouts, RoutineForm } from './screens/Workouts';
import { LiveWorkout, Finished, PastWorkout } from './screens/Workout';
import { Calories, AddFood } from './screens/Calories';
import { Analytics, ExerciseDetail, ExerciseForm } from './screens/Analytics';
import { Profile } from './screens/Profile';

type Open = Page & { key: number };
let keys = 0;
const keyed = (page: Page): Open => ({ ...page, key: ++keys });
// the same form, so opening it again brings back what was typed
const same = (a: Page, b: Page) => JSON.stringify({ ...a, key: 0 }) === JSON.stringify({ ...b, key: 0 });

const ORDER: Tab[] = ['home', 'workouts', 'calories', 'analytics', 'profile'];

function newWorkout(d: Data, routineId?: string): Workout {
  const routine = d.routines.find((r) => r.id === routineId);
  const past = finished(d.workouts).reverse();
  return {
    id: uid(), name: routine?.name ?? 'Workout', date: today(), startedAt: Date.now(), finishedAt: null, updatedAt: Date.now(),
    exercises: (routine?.exercises ?? [])
      .filter((r) => d.exercises.some((e) => e.id === r.exerciseId && !e.deleted))
      .map((r) => {
        const last = past.flatMap((w) => w.exercises).find((e) => e.exerciseId === r.exerciseId);
        return {
          exerciseId: r.exerciseId,
          sets: Array.from({ length: r.sets }, (_, i) => {
            const s = last?.sets[i] ?? last?.sets.at(-1);
            return { kg: s?.kg ?? null, reps: s?.reps ?? null, done: false };
          }),
        };
      }),
  };
}

function Running({ workout, onOpen }: { workout: Workout; onOpen: () => void }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, []);
  return (
    <button className="running primary" onClick={onOpen}>
      <span>▲ {workout.name}</span><span>{clock((Date.now() - workout.startedAt) / 1000)}</span>
    </button>
  );
}

export default function App() {
  const [data] = useData();
  const failed = useSaveFailed();
  const [tab, setTab] = useState<Tab>('home');
  const [side, setSide] = useState('');
  const [stack, setStack] = useState<Open[]>([]);
  const [parked, setParked] = useState<Open[]>([]);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const [calDate, setCalDate] = useState(today());
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const [arriving, setArriving] = useState(true);
  const [started, setStarted] = useState(false);
  const wide = useWide();
  const active = data.workouts.find((w) => w.finishedAt === null);
  const { colour, mode } = data.settings;

  useEffect(() => {
    document.documentElement.dataset.theme = `${colour}-${mode}`;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--base').trim());
  }, [colour, mode]);

  // The opening animation plays once, not on every tab change.
  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => setArriving(false), 1600);
    return () => clearTimeout(t);
  }, [started]);

  // A phone keeps the app open for days: move on to the new date when it is next looked at.
  const [day, setDay] = useState(today);
  useEffect(() => {
    const check = () => {
      if (today() === day) return;
      setDay(today());
      setCalDate(today());
    };
    document.addEventListener('visibilitychange', check);
    const t = setInterval(check, 30000);
    return () => { document.removeEventListener('visibilitychange', check); clearInterval(t); };
  }, [day]);

  // The phone's Back button closes the sheet on top instead of leaving the app.
  useEffect(() => {
    const back = (e: PopStateEvent) => {
      const depth = (e.state as { depth?: number } | null)?.depth ?? 0;
      const removed = stackRef.current.slice(depth);
      setParked((p) => [...p, ...removed.filter((page) => drafts.has(page.key))]);
      setStack(stackRef.current.slice(0, depth));
    };
    history.replaceState(null, '');
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);

  const nav = useMemo<Nav>(() => {
    const open = (page: Page) => {
      const kept = parked.find((p) => same(p, page));
      if (kept) setParked(parked.filter((p) => p !== kept));
      history.pushState({ depth: stack.length + 1 }, '');
      setStack([...stack, kept ?? keyed(page)]);
    };
    return {
      tab, calDate, setCalDate, restUntil, setRestUntil, open,
      go: (t) => {
        // on a laptop the side menu stays reachable over an open sheet
        if (stack.length) history.go(-stack.length);
        setSide(t === tab ? side : ORDER.indexOf(t) > ORDER.indexOf(tab) ? 'from-right' : 'from-left');
        setArriving(false);
        if (t === 'calories') setCalDate(today());
        setTab(t);
      },
      replace: (page) => setStack([...stack.slice(0, -1), keyed(page)]),
      close: (count = 1) => { const n = Math.min(count, stack.length); if (n) history.go(-n); },
      start: (routineId) => {
        if (!data.workouts.some((w) => w.finishedAt === null)) {
          setRestUntil(null);
          update((d) => ({ ...d, workouts: [...d.workouts, newWorkout(d, routineId)] }));
        }
        open({ k: 'workout' });
      },
    };
  }, [tab, side, stack, parked, calDate, restUntil, data]);

  const screens = { home: wide ? <Dashboard /> : <Home />, workouts: <Workouts />, calories: <Calories />, analytics: <Analytics />, profile: <Profile /> };
  const sheet = (p: Page) => {
    switch (p.k) {
      case 'workout': return <LiveWorkout />;
      case 'finished': return <Finished id={p.id} />;
      case 'past': return <PastWorkout id={p.id} />;
      case 'routine': return <RoutineForm id={p.id} />;
      case 'add': return <AddFood meal={p.meal} date={p.date} />;
      case 'exercise': return <ExerciseDetail id={p.id} />;
      case 'exform': return <ExerciseForm id={p.id} />;
    }
  };

  return (
    <NavContext.Provider value={nav}>
      <div className={'app' + (arriving ? ' arrive' : '')}>
        {failed && <div className="banner" role="alert">Not saved: this phone’s storage is full or blocked.</div>}
        {unreadable && <div className="banner" role="alert">Your saved data could not be read. A copy was kept; import a backup from Profile.</div>}
        {/* not mounted until the welcome is gone, so the opening animation is seen */}
        {started && <div key={tab + day} className={'page ' + (tab === 'home' ? 'home ' : '') + side}>{screens[tab]}</div>}
        {!started && <div className="page" />}
        {/* the bottom bars on a phone, the side menu on a laptop */}
        <div className="dock">
        {active && !stack.length && <Running workout={active} onOpen={() => nav.open({ k: 'workout' })} />}
        {!stack.length && parked.map((p) => (
          <div key={p.key} className="draft">
            <button className="grow" onClick={() => nav.open(p)}>▲ {drafts.get(p.key)}</button>
            <button aria-label={'Discard ' + drafts.get(p.key)} onClick={() => { drafts.delete(p.key); setParked(parked.filter((x) => x !== p)); }}>✕</button>
          </div>
        ))}
        <TabBar tab={tab} go={nav.go} />
        </div>
        {/* parked pages stay mounted, hidden, so nothing typed is lost */}
        {[...stack, ...parked].map((p) => (
          <div key={p.key} style={{ display: parked.includes(p) ? 'none' : 'contents' }}>
            <PageContext.Provider value={{ key: p.key, parked: parked.includes(p) }}>{sheet(p)}</PageContext.Provider>
          </div>
        ))}
        <Welcome onStart={() => setStarted(true)} />
      </div>
    </NavContext.Provider>
  );
}
