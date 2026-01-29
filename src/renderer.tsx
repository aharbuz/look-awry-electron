/**
 * Renderer entry point - mounts React app based on window type.
 *
 * @see https://electronjs.org/docs/tutorial/process-model
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './renderer/App';
import './renderer/styles/global.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found');
}

const root = createRoot(container);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
