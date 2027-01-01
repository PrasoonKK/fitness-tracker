import { useState } from 'react';
import type { Props } from '../types';

export default function Settings({ data, setData }: Props) {
  const [confirming, setConfirming] = useState(false);
  const target = (key: 'kcal' | 'protein', label: string) => (
    <label>{label}
      <input
        type="number" inputMode="numeric" min="1" defaultValue={data.targets[key]}
        onChange={(e) => +e.target.value > 0 && setData({ ...data, targets: { ...data.targets, [key]: +e.target.value } })}
      />
    </label>
  );
  return (
    <div className="grid">
      <div>
        <h2>Daily targets</h2>
        <section className="pair">{target('kcal', 'Calories')}{target('protein', 'Protein (g)')}</section>

        <h2>Account <em className="tag">preview</em></h2>
        <section>
          <p className="muted">Optional. Sign in to see your logs on your laptop too.</p>
          <button disabled>Sign in with Google</button>
          <button disabled>Delete account</button>
        </section>
      </div>
      <div>
        <h2>AI logging <em className="tag">preview</em></h2>
        <section>
          <label>Provider<select><option>Gemini</option><option>OpenAI-compatible</option></select></label>
          <label>Your API key<input disabled placeholder="Stays on this device" /></label>
        </section>

        <h2>Your data</h2>
        <section>
          <button disabled>Export backup</button>
          <button disabled>Import backup</button>
          {confirming ? (
            <>
              <p>Delete every entry? This cannot be undone.</p>
              <div className="pair">
                <button onClick={() => setConfirming(false)}>Cancel</button>
                <button onClick={() => { setData({ ...data, foods: [], sets: [], weights: [], recipes: [] }); setConfirming(false); }}>Delete all</button>
              </div>
            </>
          ) : (
            <button onClick={() => setConfirming(true)}>Delete all data</button>
          )}
          <p className="muted">Sample data only: reload to bring it back.</p>
        </section>
      </div>
    </div>
  );
}
