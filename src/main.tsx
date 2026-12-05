import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import App from './App';

// Typography — same approach as Mattermost: @fontsource for Metropolis (heading) and Open Sans (body)
import '@fontsource/metropolis/300.css';
import '@fontsource/metropolis/400.css';
import '@fontsource/metropolis/600.css';
import '@fontsource/metropolis/700.css';
// Open Sans is a variable font (weight axis 300–800) covering all scripts,
// registered under the name 'Open Sans'
import './styles/open-sans-variable.css';

import '@mattermost/compass-ui/styles';
import '@mattermost/compass-ui/styles/standalone';

import './styles/global.scss';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
