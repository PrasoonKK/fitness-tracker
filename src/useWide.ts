import { useSyncExternalStore } from 'react';

const query = matchMedia('(min-width: 900px)');
const subscribe = (onChange: () => void) => {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
export const useWide = () => useSyncExternalStore(subscribe, () => query.matches);
