import { useEffect, useMemo, useState } from 'react';
import { unreadable, today, uid, useData, useSaveFailed, update } from './store';
import { finished, clock } from './stats';
import { NavContext, TabBar, type Nav, type Page, type Tab } from './ui';
import type { Data, Workout } from './types';
import { Welcome } from './screens/Welcome';
import { Home } from './screens/Home';
import { Workouts, RoutineForm } from './screens/Workouts';
import { LiveWorkout, Finished, PastWorkout } from './screens/Workout';
import { Calories, AddFood } from './screens/Calories';
import { Analytics, ExerciseDetail, ExerciseForm } from './screens/Analytics';
import { Profile } from './screens/Profile';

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
  const [stack, setStack] = useState<Page[]>([]);
  const [calDate, setCalDate] = useState(today());
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const [arriving, setArriving] = useState(true);
  const active = data.workouts.find((w) => w.finishedAt === null);
  const { colour, mode, welcomed } = data.settings;

  useEffect(() => {
    document.documentElement.dataset.theme = `${colour}-${mode}`;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--base').trim());
  }, [colour, mode]);

  // The opening animation plays once, not on every tab change.
  useEffect(() => {
    if (!welcomed) return;
    const t = setTimeout(() => setArriving(false), 1600);
    return () => clearTimeout(t);
  }, [welcomed]);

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
    const back = (e: PopStateEvent) => setStack((s) => s.slice(0, (e.state as { depth?: number } | null)?.depth ?? 0));
    history.replaceState(null, '');
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);

  const nav = useMemo<Nav>(() => {
    const open = (page: Page) => {
      history.pushState({ depth: stack.length + 1 }, '');
      setStack([...stack, page]);
    };
    return {
      tab, calDate, setCalDate, restUntil, setRestUntil, open,
      go: (t) => {
        setSide(t === tab ? side : ORDER.indexOf(t) > ORDER.indexOf(tab) ? 'from-right' : 'from-left');
        setArriving(false);
        if (t === 'calories') setCalDate(today());
        setTab(t);
      },
      replace: (page) => setStack([...stack.slice(0, -1), page]),
      close: (count = 1) => { const n = Math.min(count, stack.length); if (n) history.go(-n); },
      start: (routineId) => {
        if (!data.workouts.some((w) => w.finishedAt === null)) {
          setRestUntil(null);
          update((d) => ({ ...d, workouts: [...d.workouts, newWorkout(d, routineId)] }));
        }
        open({ k: 'workout' });
      },
    };
  }, [tab, side, stack, calDate, restUntil, data]);

  const screens = { home: <Home />, workouts: <Workouts />, calories: <Calories />, analytics: <Analytics />, profile: <Profile /> };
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
        {welcomed && <div key={tab + day} className={'page ' + (tab === 'home' ? 'home ' : '') + side}>{screens[tab]}</div>}
        {!welcomed && <div className="page" />}
        {active && !stack.length && <Running workout={active} onOpen={() => nav.open({ k: 'workout' })} />}
        <TabBar tab={tab} go={nav.go} />
        {stack.map((p, i) => <div key={i + p.k} style={{ display: 'contents' }}>{sheet(p)}</div>)}
        <Welcome />
      </div>
    </NavContext.Provider>
  );
}
