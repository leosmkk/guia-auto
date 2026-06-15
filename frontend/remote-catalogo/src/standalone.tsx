import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CatalogoApp from './CatalogoApp';
import { css } from './estilo';

// Permite rodar o remote isolado (demonstra independência do microfrontend).
const style = document.createElement('style');
style.textContent = css;
document.head.appendChild(style);
document.body.style.padding = '24px';

createRoot(document.getElementById('root')!).render(
  <StrictMode><CatalogoApp /></StrictMode>,
);
