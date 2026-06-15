import { lazy, Suspense, useState } from 'react';
import { cores } from './estilo';
import { Dashboard } from './pages/Dashboard';

// Remotes carregados sob demanda via Module Federation.
const CatalogoApp = lazy(() => import('remote_catalogo/CatalogoApp'));
const PedidosApp = lazy(() => import('remote_pedidos/PedidosApp'));

type Aba = 'painel' | 'catalogo' | 'pedidos';

const ABAS: { id: Aba; rotulo: string; origem: string }[] = [
  { id: 'painel', rotulo: 'Painel', origem: 'agregado' },
  { id: 'catalogo', rotulo: 'Catálogo', origem: 'remote · catálogo' },
  { id: 'pedidos', rotulo: 'Pedidos', origem: 'remote · pedidos' },
];

function Carregando() {
  return <p className="ga-mono" style={{ color: cores.textoFraco }}>Carregando microfrontend…</p>;
}

export function App() {
  const [aba, setAba] = useState<Aba>('painel');

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px 60px' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '26px 0 22px', borderBottom: `1px solid ${cores.aco}`, marginBottom: 26, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Marca: agulha de mostrador */}
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
            <circle cx="17" cy="17" r="15" fill="none" stroke={cores.aco} strokeWidth="2" />
            <line x1="17" y1="17" x2="26" y2="11" stroke={cores.ambar} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="17" cy="17" r="2.5" fill={cores.ambar} />
          </svg>
          <div>
            <div className="ga-display" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1 }}>Guia Auto</div>
            <div className="ga-mono" style={{ fontSize: 10, color: cores.textoFraco, letterSpacing: '0.1em' }}>MARKETPLACE DE PEÇAS · MICROFRONTEND</div>
          </div>
        </div>
        <nav style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
          {ABAS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              className="ga-display"
              style={{
                background: aba === a.id ? cores.grafiteClaro : 'transparent',
                color: aba === a.id ? cores.ambar : cores.textoFraco,
                border: `1px solid ${aba === a.id ? cores.ambar : cores.aco}`,
                borderRadius: 6, padding: '8px 16px', fontSize: 13, cursor: 'pointer',
              }}
            >
              {a.rotulo}
            </button>
          ))}
        </nav>
      </header>

      <Suspense fallback={<Carregando />}>
        {aba === 'painel' && <Dashboard />}
        {aba === 'catalogo' && <CatalogoApp />}
        {aba === 'pedidos' && <PedidosApp />}
      </Suspense>

      <footer className="ga-mono" style={{ marginTop: 40, paddingTop: 16, borderTop: `1px solid ${cores.aco}`, fontSize: 11, color: cores.textoFraco }}>
        shell (host) federando 2 remotes · única origem de dados: BFF
      </footer>
    </div>
  );
}
