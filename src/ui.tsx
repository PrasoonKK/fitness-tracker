import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { Meal } from './types';

export type Tab = 'home' | 'workouts' | 'calories' | 'analytics' | 'profile';
export type Page =
  | { k: 'workout' } | { k: 'finished'; id: string } | { k: 'routine'; id?: string } | { k: 'past'; id: string }
  | { k: 'add'; meal: Meal; date: string } | { k: 'exercise'; id: string } | { k: 'exform'; id?: string };

export type Nav = {
  tab: Tab; go: (tab: Tab) => void;
  open: (page: Page) => void; replace: (page: Page) => void; close: (count?: number) => void;
  /** Start a workout (from a routine, or empty), or return to the one in progress. */
  start: (routineId?: string) => void;
  calDate: string; setCalDate: (d: string) => void;
  restUntil: number | null; setRestUntil: (t: number | null) => void;
};
export const NavContext = createContext<Nav>(null!);
export const useNav = () => useContext(NavContext);

/** The page a component sits on; `parked` means it is shrunk to a bar and hidden. */
export const PageContext = createContext({ key: 0, parked: false });
/** Bar titles of the pages that hold unsaved typing, by page key. */
export const drafts = new Map<number, string>();

/**
 * Give a title while there is unsaved typing, so closing shrinks the page to a bar instead of losing it.
 * Call the returned function just before closing on purpose (saved or deleted).
 */
export function useDraft(title: string | null) {
  const { key } = useContext(PageContext);
  const finished = useRef(false);
  if (!title) finished.current = false;
  if (title && !finished.current) drafts.set(key, title);
  else drafts.delete(key);
  return () => { finished.current = true; drafts.delete(key); };
}

const PATHS: Record<string, ReactNode> = {
  home: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  workouts: <path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12" />,
  calories: <path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 3 3 4 2-2 2-6 1-9z" />,
  analytics: <path d="M5 20V11M12 20V4M19 20v-6" />,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 5-6 8-6s7 1 8 6" /></>,
  down: <path d="M6 9.5l6 6 6-6" />,
  left: <path d="M14.5 6l-6 6 6 6" />,
  right: <path d="M9.5 6l6 6-6 6" />,
  check: <path d="M5 12.5 10 17.5 19 7" />,
  pencil: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};
export const Icon = ({ name, size = 24 }: { name: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
);

const TABS: [Tab, string][] = [['home', 'Home'], ['workouts', 'Workouts'], ['calories', 'Calories'], ['analytics', 'Analytics'], ['profile', 'Profile']];
export function TabBar({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  const at = TABS.findIndex(([t]) => t === tab);
  const moves = useRef({ at, n: 0 });
  if (moves.current.at !== at) moves.current = { at, n: moves.current.n + 1 };
  const n = moves.current.n;
  return (
    <nav className="nav" aria-label="Pages">
      {/* 12px padding each side and a 48px button leave (100% - 72px) of travel */}
      <span className={'spot ' + (n ? (n % 2 ? 'a' : 'b') : '')} style={{ left: `calc(12px + ${at / 4} * (100% - 72px))` }} />
      {TABS.map(([t, label]) => (
        <button key={t} aria-label={label} aria-current={t === tab ? 'page' : undefined} onClick={() => go(t)}><Icon name={t} /><span className="label" aria-hidden="true">{label}</span></button>
      ))}
    </nav>
  );
}

/** A full-height sheet. `title` sits beside the close arrow. */
export function Sheet({ title, right, sub, children, foot, after, onClose, className = '' }: {
  title: string; right?: ReactNode; sub?: ReactNode; children: ReactNode; foot?: ReactNode; after?: ReactNode; onClose?: () => void; className?: string;
}) {
  const nav = useNav();
  const page = useContext(PageContext);
  const [closing, setClosing] = useState(false);
  useEffect(() => { if (page.parked) setClosing(false); }, [page.parked]);
  // a page with unsaved typing closes everything above the tabs, so its bar can be seen
  const close = () => { setClosing(true); setTimeout(onClose ?? (() => nav.close(drafts.has(page.key) ? 99 : 1)), 270); };
  return (
    <div className={'layer ' + className + (closing ? ' closing' : '')} role="dialog" aria-label={title}>
      <div className="head">
        <div className="handle" />
        <div className="row">
          <button className="round" aria-label="Close" onClick={close}><Icon name="down" size={20} /></button>
          <h1>{title}</h1>
          {right}
        </div>
        {sub}
      </div>
      <div className="body">{children}</div>
      {foot}
      {after}
    </div>
  );
}

/** A small pop-up, only as tall as its contents. */
export function Popup({ label, children, onClose, from }: { label: string; children: ReactNode; onClose: () => void; from?: string }) {
  // over the whole app, not inside the scrolling page that asked for it
  return createPortal(
    <div className="veil" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className={'popup' + (from ? ' grow-from' : '')} style={from ? ({ '--clip': from } as CSSProperties) : undefined} role="dialog" aria-label={label}>
        <div className="handle" />
        {children}
      </div>
    </div>,
    document.querySelector('.app') ?? document.body,
  );
}

/** Swipe left (or focus and press Delete) to show the Delete button. */
export function SwipeRow({ children, onRemove, label }: { children: ReactNode; onRemove: () => void; label: string }) {
  const [shown, setShown] = useState(false);
  const start = useRef(0);
  const swiped = useRef(false);
  return (
    <div className="swipe"
      onPointerDown={(e) => { start.current = e.clientX; swiped.current = false; }}
      onPointerUp={(e) => { const moved = e.clientX - start.current; if (Math.abs(moved) > 50) { swiped.current = true; setShown(moved < 0); } }}
      onPointerCancel={() => { swiped.current = false; }}
      // a swipe also ends in a click, which must not press what is under the finger
      onClickCapture={(e) => {
        if (swiped.current && e.currentTarget.firstElementChild!.contains(e.target as Node)) { e.stopPropagation(); e.preventDefault(); }
        swiped.current = false;
      }}
      onKeyDown={(e) => { if (e.key === 'Delete') setShown(true); }}>
      <div>{children}</div>
      {shown && <button className="danger-fill" aria-label={'Delete ' + label} onClick={() => { setShown(false); onRemove(); }}>Delete</button>}
    </div>
  );
}

/** Remembers the last removal for five seconds. */
export function useUndo() {
  const [undo, setUndo] = useState<{ text: string; run: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(t);
  }, [undo]);
  const bar = undo && (
    <div className="undo"><span className="grow" role="status">{undo.text}</span><button onClick={() => { undo.run(); setUndo(null); }}>Undo</button></div>
  );
  return [bar, (text: string, run: () => void) => setUndo({ text, run })] as const;
}

const parse = (text: string) => {
  const n = Number(text.replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null;
};
/** Keeps what is typed ("42.") while only ever handing out a clean number or null. */
export function NumInput({ value, onChange, label, whole }: { value: number | null; onChange: (n: number | null) => void; label: string; whole?: boolean }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input aria-label={label} inputMode={whole ? 'numeric' : 'decimal'} value={text ?? value ?? ''}
      onFocus={(e) => e.target.select()} onBlur={() => setText(null)}
      onChange={(e) => {
        setText(e.target.value);
        const n = parse(e.target.value);
        onChange(n !== null && whole ? Math.round(n) : n);
      }} />
  );
}

/** A number that counts up when it first appears. */
export function Roll({ value }: { value: number }) {
  const [shown, setShown] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? value : 0));
  const from = useRef(shown);
  useEffect(() => {
    const start = performance.now(), a = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      from.current = a + (value - a) * (1 - (1 - p) ** 3);
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    // Background tabs get no frames; still end on the right number.
    const end = setTimeout(() => { from.current = value; setShown(value); }, 1000);
    return () => { cancelAnimationFrame(frame); clearTimeout(end); };
  }, [value]);
  return <span aria-label={value.toLocaleString('en-US')}>{Math.round(shown).toLocaleString('en-US')}</span>;
}

export function LineChart({ values, unit }: { values: number[]; unit: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  if (!values.length) return <div className="note">Nothing yet.</div>;
  const at = picked !== null && picked < values.length ? picked : values.length - 1;
  const min = Math.min(...values), span = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [values.length === 1 ? 160 : 6 + (i * 308) / (values.length - 1), 16 + (1 - (v - min) / span) * 64]);
  const d = 'M' + pts.map((p) => p.join(' ')).join(' L');
  return (
    <>
      <div className="big" style={{ fontSize: 24 }}>{values[at]} {unit}</div>
      <svg className="chart" viewBox="0 0 320 100" role="img" aria-label={`From ${values[0]} to ${values[values.length - 1]} ${unit}`}>
        <path className="gridline" d="M0 10H320M0 50H320M0 90H320" />
        <path className="area" d={`${d} L${pts[pts.length - 1][0]} 90 L${pts[0][0]} 90 Z`} />
        <path className="line" d={d} />
        {pts.map(([x, y], i) => (
          <g key={i} onClick={() => setPicked(i)}>
            <circle className="dot" cx={x} cy={y} r={i === at ? 5 : values.length > 30 ? 0 : 3} />
            <circle cx={x} cy={y} r={Math.min(16, 160 / values.length)} fill="transparent" />
          </g>
        ))}
      </svg>
    </>
  );
}
