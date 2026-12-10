import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import './styles/tokens.css';
import './styles/global.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { MrnyDb } from './data/db';
import { createRepositories } from './data/repositories';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root element');

const repositories = createRepositories(new MrnyDb());

createRoot(root).render(
  <StrictMode>
    <App repositories={repositories} />
  </StrictMode>,
);
