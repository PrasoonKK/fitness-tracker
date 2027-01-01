import { useState } from 'react';
import { sample } from './sample';
import type { Data, Screen } from './types';
import { useWide } from './useWide';
import Today from './screens/Today';
import Food from './screens/Food';
import Log from './screens/Log';
import Workouts from './screens/Workouts';
import Progress from './screens/Progress';
import Settings from './screens/Settings';

const screens = { Today, Food, Log, Workouts, Progress, Settings };
const tabs: Screen[] = ['Today', 'Workouts', 'Log', 'Progress', 'Food'];

export default function App() {
  const [data, setData] = useState<Data>(sample);
  const [screen, setScreen] = useState<Screen>('Today');
  const [behind, setBehind] = useState<Screen>('Today'); // shown beside the log panel on a laptop
  const wide = useWide();
  const go = (s: Screen) => {
    if (s !== 'Log') setBehind(s);
    setScreen(s);
  };
  const panel = wide && screen === 'Log';
  const main = panel ? behind : screen;
  const Current = screens[main];
  const props = { data, setData, go };
  return (
    <>
      <header>
        <h1>{main}</h1>
        {!wide && <button className="link" onClick={() => go('Settings')}>Settings</button>}
      </header>
      <main><Current {...props} /></main>
      {panel && (
        <aside aria-label="Log">
          <header><h1>Log</h1><button className="link" onClick={() => go(behind)}>Close</button></header>
          <Log {...props} />
        </aside>
      )}
      <nav>
        {(wide ? [...tabs, 'Settings' as const] : tabs).map((t) => (
          <button key={t} className={t === 'Log' ? 'log' : ''} aria-current={t === screen ? 'page' : undefined} onClick={() => go(t)}>
            {t === 'Log' ? '+ Log' : t}
          </button>
        ))}
      </nav>
    </>
  );
}
