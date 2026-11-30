import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App';
import { applyTheme, getStoredTheme } from './theme';

// index.html 里的内联脚本已在首屏前定过主题，这里再对齐一次（避免内联脚本被 CSP 挡住时白屏）
applyTheme(getStoredTheme());

const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
