import { useRef, useState } from 'react';
import { signIn, signOut, sync, useSyncStatus } from '../drive';
import { empty, today, useData, withLibrary } from '../store';
import { exportJson, parseBackup } from '../backup';
import { clock, grams, num, shiftSplit } from '../stats';
import type { Data, MacroKey, Settings } from '../types';
import { Popup } from '../ui';
import { WeightPopup } from './Home';

function download(data: Data) {
  const url = URL.createObjectURL(new Blob([exportJson(data)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `fitness-backup-${today()}.json` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Profile() {
  const [data, update] = useData();
  const s = data.settings;
  const [view, setView] = useState<'weight' | 'kcal' | 'macros' | 'rest' | 'delete' | 'import' | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const drive = useSyncStatus();
  const [incoming, setIncoming] = useState<Data | null>(null);
  const base = useRef<{ key: MacroKey; split: Settings['split'] } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const weight = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.kg;
  const set = (patch: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  const close = () => setView(null);
  const show = (v: typeof view) => { setView(v); setNotice(''); setError(''); base.current = null; };

  const move = (key: MacroKey, by: number) => {
    // share from how things stood before this macro was first touched, so + then − comes back
    if (base.current?.key !== key) base.current = { key, split: s.split };
    set({ split: shiftSplit(base.current.split, s.split, key, by) });
  };
  const read = async (chosen?: File) => {
    if (!chosen) return;
    try {
      const next = parseBackup(await chosen.text());
      setIncoming(next);
      show('import');
    } catch {
      setNotice('That file is not a backup from this app. Nothing was changed.');
    }
    file.current!.value = '';
  };

  const row = (label: string, value: string, onClick: () => void) => (
    <button className="tile" onClick={onClick}><span>{label}</span><span className="mut">{value} ›</span></button>
  );
  const choice = <K extends 'colour' | 'mode'>(key: K, value: Settings[K], label: string) => (
    <button className="grow" aria-pressed={s[key] === value} onClick={() => set({ [key]: value })}>{label}</button>
  );

  return (
    <>
      <h1 className="title">Profile</h1>
      <div className="cols even">
      <div className="col">
      <div className="card row" style={{ gap: 14 }}>
        <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--field)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{drive.name.charAt(0).toUpperCase()}</div>
        <div><div>{drive.name || 'Guest'}</div><div className="small mut">{drive.on ? 'Synced with your Google Drive' : 'Saved on this phone only'}</div></div>
      </div>
      <h2 className="section">Body and goals</h2>
      {row('Body weight', (weight ?? '—') + ' kg', () => show('weight'))}
      {row('Calorie goal', num(s.kcal), () => { setDraft(String(s.kcal)); show('kcal'); })}
      {row('Macro goals', `C ${s.split.c}% · P ${s.split.p}% · F ${s.split.f}%`, () => show('macros'))}
      {row('Rest timer', clock(s.rest), () => show('rest'))}
      <h2 className="section">Appearance</h2>
      <div className="chips">{choice('colour', 'green', 'Green')}{choice('colour', 'amber', 'Amber')}</div>
      <div className="chips">{choice('mode', 'dark', 'Dark')}{choice('mode', 'bright', 'Bright')}</div>
      </div>
      <div className="col">
      <h2 className="section">Your data</h2>
      <button className="tile" onClick={() => { download(data); setNotice('Backup file saved to your downloads.'); }}>Export backup</button>
      <button className="tile" onClick={() => file.current!.click()}>Import backup</button>
      <input ref={file} type="file" accept="application/json,.json" aria-label="Backup file" hidden onChange={(e) => read(e.target.files?.[0])} />
      <button className="tile danger" onClick={() => show('delete')}>Delete all data</button>
      <div role="status" className="note">{notice}</div>
      <h2 className="section">Sync</h2>
      {drive.on ? (
        <>
          <button className="tile" onClick={drive.expired ? signIn : () => void sync()}>{drive.expired ? 'Sign in again to sync' : 'Sync now'}</button>
          <button className="tile" onClick={signOut}>Turn off sync</button>
        </>
      ) : (
        <>
          <button className="tile" onClick={signIn}>Sign in with Google to sync</button>
          <div className="note">Keeps a copy in your own Google Drive, in a folder only this app can open. We never receive it.</div>
        </>
      )}
      <div role="status" className="note">{drive.text}</div>
      <a className="note" href="./privacy.html" target="_blank" rel="noopener">Privacy</a>
      </div>
      </div>

      {view === 'weight' && <WeightPopup onClose={close} />}
      {view === 'kcal' && (
        <Popup label="Calorie goal" onClose={close}>
          <h2>Calorie goal</h2>
          <label>Calories a day<input inputMode="numeric" value={draft} onChange={(e) => { setDraft(e.target.value); setError(''); }} /></label>
          <div className="error" role="status">{error}</div>
          <button className="primary cta" onClick={() => {
            const kcal = Math.round(Number(draft));
            if (!(kcal > 0 && kcal < 100000)) return setError('Enter a number above zero.');
            set({ kcal }); close();
          }}>Save</button>
        </Popup>
      )}
      {view === 'macros' && (
        <Popup label="Macro goals" onClose={close}>
          <h2>Macro goals</h2>
          <div className="note">Split of your {num(s.kcal)} calories. Changing one adjusts the other two.</div>
          {([['c', 'Carbs'], ['p', 'Protein'], ['f', 'Fat']] as const).map(([key, name]) => (
            <div key={key} className="row">
              <div className="grow"><div>{name}</div><div className="small mut">{grams(s, key)} g</div></div>
              <button className="round" aria-label={'Less ' + name.toLowerCase()} onClick={() => move(key, -5)}>−</button>
              <span style={{ width: 48, textAlign: 'center' }}>{s.split[key]}%</span>
              <button className="round" aria-label={'More ' + name.toLowerCase()} onClick={() => move(key, 5)}>+</button>
            </div>
          ))}
          <button className="primary cta" onClick={close}>Done</button>
        </Popup>
      )}
      {view === 'rest' && (
        <Popup label="Rest timer" onClose={close}>
          <h2>Rest timer</h2>
          <div className="note">Starts when you tick a set.</div>
          <div className="row" style={{ justifyContent: 'center', gap: 24 }}>
            <button className="round" aria-label="Shorter rest" onClick={() => set({ rest: Math.max(15, s.rest - 15) })}>−</button>
            <strong className="big" style={{ fontSize: 40 }}>{clock(s.rest)}</strong>
            <button className="round" aria-label="Longer rest" onClick={() => set({ rest: Math.min(600, s.rest + 15) })}>+</button>
          </div>
          <button className="primary cta" onClick={close}>Done</button>
        </Popup>
      )}
      {view === 'import' && incoming && (
        <Popup label="Replace your data?" onClose={close}>
          <h2>Replace your data?</h2>
          <div className="note">This backup has {incoming.workouts.length} workouts and {incoming.entries.length} food entries. It replaces everything on this phone{drive.on ? ', in your Drive and on your other synced devices' : ''}.</div>
          <button onClick={() => download(data)}>Export what is here first</button>
          <button className="danger-fill" onClick={() => { update(() => withLibrary(incoming)); close(); setNotice('Backup imported.'); }}>Replace</button>
          <button onClick={close}>Cancel</button>
        </Popup>
      )}
      {view === 'delete' && (
        <Popup label="Delete all data?" onClose={close}>
          <h2>Delete all data?</h2>
          <div className="note">This removes every workout, food, exercise and weight entry{drive.on ? ', including the copy in your Drive and on your other synced devices' : ''}. It cannot be undone.</div>
          <button onClick={() => download(data)}>Export a backup first</button>
          <button className="danger-fill" onClick={() => {
            update((d) => ({ ...empty(), settings: { ...empty().settings, colour: d.settings.colour, mode: d.settings.mode } }));
            close(); setNotice('All data deleted.');
          }}>Delete everything</button>
          <button onClick={close}>Cancel</button>
        </Popup>
      )}
    </>
  );
}
