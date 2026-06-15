import { useEffect, useState } from 'react';
import { cores } from '../../estilo';
import { atualizarStatus, cancelarPedido, criarPedido, listarPecas, listarPedidos, Peca, Pedido } from './api';

const PROXIMO: Record<string, string | null> = {
  CRIADO: 'PAGO', PAGO: 'ENVIADO', ENVIADO: 'ENTREGUE', ENTREGUE: null, CANCELADO: null,
};
const CANCELAVEL = ['CRIADO', 'PAGO'];
const CORES_STATUS: Record<string, string> = {
  CRIADO: cores.acoClaro, PAGO: cores.ambar, ENVIADO: cores.ambarClaro, ENTREGUE: cores.verde, CANCELADO: cores.vermelho,
};

export function GestaoPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [cliente, setCliente] = useState('');
  const [pecaId, setPecaId] = useState('');
  const [qtd, setQtd] = useState(1);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function recarregar() {
    try {
      const [ped, pec] = await Promise.all([listarPedidos(), listarPecas()]);
      setPedidos(ped); setPecas(pec);
      if (!pecaId && pec.length) setPecaId(pec[0].id);
      setErro('');
    } catch (e) { setErro((e as Error).message); }
    finally { setCarregando(false); }
  }
  useEffect(() => { recarregar(); }, []);

  async function criar() {
    const peca = pecas.find((p) => p.id === pecaId);
    if (!cliente || !peca) { setErro('Informe o cliente e selecione uma peça'); return; }
    try {
      await criarPedido({
        cliente,
        itens: [{ pecaId: peca.id, nomePeca: peca.nome, quantidade: Number(qtd), precoUnitario: peca.preco }],
      });
      setCliente(''); setQtd(1);
      recarregar();
    } catch (e) { setErro((e as Error).message); }
  }
  async function avancar(p: Pedido) {
    const proximo = PROXIMO[p.status ?? 'CRIADO'];
    if (!proximo || !p.id) return;
    try { await atualizarStatus(p.id, proximo); recarregar(); } catch (e) { setErro((e as Error).message); }
  }
  async function cancelar(p: Pedido) {
    if (!p.id || !confirm(`Cancelar o pedido #${p.id}?`)) return;
    try { await cancelarPedido(p.id); recarregar(); } catch (e) { setErro((e as Error).message); }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
        <h2 className="ga-display" style={{ fontSize: 22, color: cores.ambar }}>Gestão de Pedidos</h2>
        <span className="ga-mono" style={{ fontSize: 12, color: cores.textoFraco }}>Azure SQL · {pedidos.length} pedidos</span>
      </div>

      {erro && <div className="ga-card" style={{ borderColor: cores.vermelho, color: cores.vermelho, marginBottom: 14 }}>{erro}</div>}

      <div className="ga-card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <div><label className="ga-label">Cliente</label><input className="ga-input" value={cliente} onChange={(e) => setCliente(e.target.value)} /></div>
          <div><label className="ga-label">Peça</label>
            <select className="ga-select" value={pecaId} onChange={(e) => setPecaId(e.target.value)}>
              {pecas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          <div><label className="ga-label">Quantidade</label><input className="ga-input" type="number" min={1} value={qtd} onChange={(e) => setQtd(Number(e.target.value))} /></div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}><button className="ga-btn" onClick={criar} style={{ width: '100%' }}>Criar pedido</button></div>
        </div>
        <p className="ga-mono" style={{ fontSize: 11, color: cores.textoFraco, marginTop: 10 }}>
          Criar um pedido publica o evento <span style={{ color: cores.ambarClaro }}>pedido.criado</span> → baixa de estoque no catálogo.
        </p>
      </div>

      {carregando ? (
        <p className="ga-mono" style={{ color: cores.textoFraco }}>Carregando pedidos…</p>
      ) : pedidos.length === 0 ? (
        <div className="ga-card" style={{ textAlign: 'center', color: cores.textoFraco }}>Nenhum pedido ainda. Crie o primeiro acima.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {pedidos.map((p) => (
            <div key={p.id} className="ga-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div>
                <span className="ga-display" style={{ fontSize: 16 }}>#{p.id} · {p.cliente}</span>
                <div className="ga-mono" style={{ fontSize: 12, color: cores.textoFraco, marginTop: 4 }}>
                  {p.itens.map((i) => `${i.quantidade}× ${i.nomePeca}`).join(' · ')}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="ga-mono" style={{ fontSize: 14, color: cores.ambarClaro }}>R$ {Number(p.total).toFixed(2)}</span>
                <span className="ga-tag" style={{ color: CORES_STATUS[p.status ?? 'CRIADO'], borderColor: CORES_STATUS[p.status ?? 'CRIADO'] }}>{p.status}</span>
                {PROXIMO[p.status ?? 'CRIADO'] && (
                  <button className="ga-btn ga-btn--ghost" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => avancar(p)}>
                    → {PROXIMO[p.status ?? 'CRIADO']}
                  </button>
                )}
                {CANCELAVEL.includes(p.status ?? 'CRIADO') && (
                  <button className="ga-btn ga-btn--danger" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => cancelar(p)}>
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
