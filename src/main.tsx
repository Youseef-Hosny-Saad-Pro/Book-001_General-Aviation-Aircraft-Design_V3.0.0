import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import './styles/variables.css';
import './styles/global.css';
import './styles/cockpit.css';
import './styles/hangar.css';
import './styles/equations.css';
import './styles/chapters.css';
import './styles/responsive.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');
createRoot(root).render(<App />);
