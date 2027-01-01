import { createRoot } from 'react-dom/client';
import App from './App';
import '@fontsource-variable/geist';
import '@fontsource/doto/700.css';
import './theme.css';
import { startSync } from './drive';

startSync();

createRoot(document.getElementById('root')!).render(<App />);
