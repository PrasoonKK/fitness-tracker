import { daily } from './stats';
import type { Data } from './types';

export const CHARTS = ['Volume', 'Body weight', 'Calories'] as const;

export default function Chart({ data, chart }: { data: Data; chart: (typeof CHARTS)[number] }) {
  const points =
    chart === 'Calories' ? daily(data.foods, (f) => f.kcal)
    : chart === 'Body weight' ? daily(data.weights, (w) => w.kg)
    : daily(data.sets, (s) => s.kg * s.reps);
  if (points.length === 0) return <p className="muted">Nothing to chart yet.</p>;
  const target = chart === 'Calories' ? data.targets.kcal : 0;
  // Weight changes are small, so its bars don't start at zero.
  const floor = chart === 'Body weight' ? Math.min(...points.map(([, v]) => v)) - 2 : 0;
  const max = Math.max(target, ...points.map(([, v]) => v));
  const height = (v: number) => `${((v - floor) / (max - floor || 1)) * 100}%`;
  return (
    <section>
      <div className="bars">
        {target > 0 && <div className="target" style={{ bottom: height(target) }} />}
        {points.map(([date, v]) => (
          <div key={date} className="bar" style={{ height: height(v) }}><span>{Math.round(v * 10) / 10}</span></div>
        ))}
      </div>
      <div className="days">{points.map(([date]) => <span key={date}>{+date.slice(8)}</span>)}</div>
      <p className="muted">
        {chart === 'Calories' ? `kcal per day. Dashed line: target of ${target}.`
        : chart === 'Body weight' ? 'Body weight in kg. Bars do not start at zero.'
        : 'Training volume (weight × reps) per workout day, in kg.'}
      </p>
    </section>
  );
}
