import { useRef, useState } from 'react';
import { useData } from '../store';
import { Icon } from '../ui';

export function Welcome() {
  const [data, update] = useData();
  const [x, setX] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(data.settings.welcomed);
  const drag = useRef<{ from: number; max: number; moved: boolean } | null>(null);

  // Shown on the first opening, and again only if all data is replaced by a fresh start.
  if (data.settings.welcomed && (hidden || !done)) return null;
  const go = () => {
    if (done) return;
    setDone(true);
    // Home mounts now, underneath, so its entrance is seen as the welcome lifts.
    update((d) => ({ ...d, settings: { ...d.settings, welcomed: true } }));
    setTimeout(() => setHidden(true), 480);
  };

  return (
    <div className={'layer welcome' + (done ? ' gone' : '')} style={{ padding: '0 16px 16px' }}>
      <svg width="320" height="320" viewBox="0 0 320 320" aria-hidden="true" style={{ margin: '56px auto 0', maxWidth: '100%', minHeight: 0, flexShrink: 1 }}>
        <circle cx="160" cy="160" r="156" fill="#2b2933" /><circle cx="160" cy="160" r="148" fill="none" stroke="var(--acc)" strokeWidth="6" /><circle cx="160" cy="160" r="120" fill="#1b1a22" /><circle cx="160" cy="160" r="54" fill="#383541" /><circle cx="160" cy="160" r="30" fill="#c2bfcb" /><circle cx="160" cy="160" r="14" fill="#0b0a0f" />
      </svg>
      <div className="card" style={{ borderRadius: 36, paddingTop: 32 }}>
        <h2 className="big" style={{ fontSize: 48, lineHeight: 1.05, margin: '0 8px' }}>Ready when you are.</h2>
        <p className="mut" style={{ margin: '16px 8px 32px' }}>No account needed.</p>
        <div className="track">
          <span style={{ opacity: Math.max(0, 1 - x / 120) }}>Swipe to get started</span>
          <button aria-label="Get started" style={{ transform: `translateX(${x}px)`, transition: drag.current ? 'none' : undefined }}
            onPointerDown={(e) => {
              drag.current = { from: e.clientX, max: e.currentTarget.parentElement!.clientWidth - 72, moved: false };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const next = Math.min(d.max, Math.max(0, e.clientX - d.from));
              if (next > 4) d.moved = true;
              setX(next);
            }}
            onPointerUp={() => {
              const d = drag.current;
              if (!d?.moved) return;
              drag.current = { ...d, moved: true };
              if (x > d.max * 0.7) { setX(d.max); go(); } else setX(0);
              setTimeout(() => { drag.current = null; });
            }}
            onPointerCancel={() => { drag.current = null; setX(0); }}
            // a tap or the keyboard also starts, for anyone who cannot swipe
            onClick={() => { if (!drag.current?.moved) go(); }}><Icon name="arrow" /></button>
        </div>
      </div>
    </div>
  );
}
