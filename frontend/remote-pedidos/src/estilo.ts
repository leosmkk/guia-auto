/**
 * Tokens de design do Guia Auto.
 * Conceito: painel de instrumentos de um Opala à noite — grafite escuro,
 * traços de aço, âmbar dos mostradores e verde de luz "ok". Tipografia
 * com display condensada (placa/odômetro) + mono para dados técnicos.
 */
export const cores = {
  grafite: '#16181d',
  grafiteClaro: '#1f232b',
  aco: '#3a4150',
  acoClaro: '#5b6577',
  ambar: '#e8a33d',
  ambarClaro: '#f4c879',
  verde: '#5fb87a',
  vermelho: '#d9544d',
  texto: '#e7e9ee',
  textoFraco: '#9aa3b2',
};

export const css = `
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: ${cores.grafite}; color: ${cores.texto}; font-family: 'Inter', sans-serif; }
.ga-display { font-family: 'Oswald', sans-serif; text-transform: uppercase; letter-spacing: 0.04em; }
.ga-mono { font-family: 'JetBrains Mono', monospace; }
.ga-card {
  background: ${cores.grafiteClaro}; border: 1px solid ${cores.aco};
  border-radius: 10px; padding: 18px;
}
.ga-btn {
  font-family: 'Oswald', sans-serif; text-transform: uppercase; letter-spacing: 0.05em;
  background: ${cores.ambar}; color: ${cores.grafite}; border: none; border-radius: 6px;
  padding: 9px 16px; font-weight: 600; cursor: pointer; font-size: 13px; transition: filter .15s;
}
.ga-btn:hover { filter: brightness(1.1); }
.ga-btn:focus-visible { outline: 2px solid ${cores.ambarClaro}; outline-offset: 2px; }
.ga-btn--ghost { background: transparent; color: ${cores.textoFraco}; border: 1px solid ${cores.aco}; }
.ga-btn--danger { background: transparent; color: ${cores.vermelho}; border: 1px solid ${cores.vermelho}; }
.ga-input, .ga-select {
  background: ${cores.grafite}; border: 1px solid ${cores.aco}; color: ${cores.texto};
  border-radius: 6px; padding: 9px 11px; font-size: 14px; width: 100%; font-family: 'Inter', sans-serif;
}
.ga-input:focus, .ga-select:focus { outline: none; border-color: ${cores.ambar}; }
.ga-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: ${cores.textoFraco}; margin-bottom: 5px; display: block; }
.ga-tag {
  display: inline-block; font-size: 11px; padding: 2px 9px; border-radius: 999px;
  border: 1px solid ${cores.aco}; color: ${cores.ambarClaro}; font-family: 'JetBrains Mono', monospace;
}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`;

export const bff = (import.meta as any).env?.VITE_BFF_URL ?? 'http://localhost:3000/api';
