import { useState } from 'react';
import Chart, { CHARTS } from '../Chart';
import { records, streak } from '../stats';
import type { Props } from '../types';
import { useWide } from '../useWide';

export default function Progress({ data }: Props) {
  const [chart, setChart] = useState<(typeof CHARTS)[number]>('Volume');
  const wide = useWide();
  return (
    <>
      {!wide && (
        <div className="segmented">
          {CHARTS.map((c) => <button key={c} aria-pressed={c === chart} onClick={() => setChart(c)}>{c}</button>)}
        </div>
      )}
      <div className="grid">
        {(wide ? CHARTS : [chart]).map((c) => <div key={c}><h2>{c}</h2><Chart data={data} chart={c} /></div>)}
        <div>
          <h2>Personal records</h2>
          <section>
            {records(data).length === 0 && <p className="muted">No sets yet.</p>}
            {records(data).map(([name, kg]) => <p key={name} className="row">{name}<span>{kg} kg</span></p>)}
          </section>
          <h2>Logging streak</h2>
          <section><p>{streak(data)} days in a row</p></section>
        </div>
      </div>
    </>
  );
}
