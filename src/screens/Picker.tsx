import { useState } from 'react';
import { useData } from '../store';
import { Icon, Sheet } from '../ui';

/** Tick several exercises at once. */
export function ExercisePicker({ skip = [], onAdd, onClose }: { skip?: string[]; onAdd: (ids: string[]) => void; onClose: () => void }) {
  const [data] = useData();
  const [query, setQuery] = useState('');
  const [picks, setPicks] = useState<string[]>([]);
  const choices = data.exercises.filter((e) => !e.deleted && !skip.includes(e.id) && e.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Sheet title="Add exercise" onClose={onClose}
      sub={<input aria-label="Search exercises" placeholder="Search exercises" value={query} onChange={(e) => setQuery(e.target.value)} />}
      foot={picks.length > 0 && <div className="foot"><button className="primary cta" onClick={() => onAdd(picks)}>Add {picks.length} {picks.length === 1 ? 'exercise' : 'exercises'}</button></div>}>
      {choices.map((e) => {
        const on = picks.includes(e.id);
        return (
          <button key={e.id} className="tile" aria-pressed={on} onClick={() => setPicks(on ? picks.filter((id) => id !== e.id) : [...picks, e.id])}>
            <span>{e.name}</span><span className="tick">{on && <Icon name="check" size={18} />}</span>
          </button>
        );
      })}
      {!choices.length && <div className="note">No exercises match. You can add your own under Analytics → Exercises.</div>}
    </Sheet>
  );
}
