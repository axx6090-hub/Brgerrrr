import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionProvider } from './shared/MotionProvider';
import { App } from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <App />
    </MotionProvider>
  </StrictMode>
);
