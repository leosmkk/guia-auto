import { useEffect, useState } from 'react';
import { cores } from '../../estilo';
import { atualizarPeca, criarPeca, listarPecas, Peca, removerPeca } from './api';

const CATEGORIAS = ['motor', 'alimentacao', 'suspensao', 'freios', 'eletrica', 'lataria', 'interior'];
const vazia: Peca = { nome: '', categoria: 'motor', marca: '', preco: 0, estoque: 0, imagemUrl: '' };

export function CatalogoPecas() {
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [form, setForm] = useState<Peca>(vazia);
  const [atributosTexto, setAtributosTexto] = useState('');
  const [compatTexto, setCompatTexto] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function recarregar() {
    try {
      setPecas(await listarPecas());
      setErro('');
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }
  useEffect(() => { recarregar(); }, []);

  function parseAtributos(txt: string): Record<string, unknown> | undefined {
    const obj: Record<string, unknown> = {};
    txt.split('\n').forEach((linha) => {
      const i = linha.indexOf(':');
      if (i < 0) return;
      const chave = linha.slice(0, i).trim();
      const bruto = linha.slice(i + 1).trim();
      if (!chave || bruto === '') return;
      let valor: unknown = bruto;
      if (bruto === 'true') valor = true;
      else if (bruto === 'false') valor = false;
      else if (!isNaN(Number(bruto))) valor = Number(bruto);
      obj[chave] = valor;
    });
    return Object.keys(obj).length ? obj : undefined;
  }

  async function salvar() {
    if (!form.nome || !form.marca) { setErro('Preencha nome e marca'); return; }
    const dados: Peca = {
      ...form,
      preco: Number(form.preco),
      estoque: Number(form.estoque),
      imagemUrl: form.imagemUrl?.trim() || undefined,
      compatibilidade: compatTexto.split(',').map((s) => s.trim()).filter(Boolean),
      atributos: parseAtributos(atributosTexto),
    };
    try {
      if (editandoId) await atualizarPeca(editandoId, dados);
      else await criarPeca(dados);
      cancelarEdicao();
      recarregar();
    } catch (e) { setErro((e as Error).message); }
  }
  function editar(p: Peca) {
    setEditandoId(p.id ?? null);
    setForm({ ...vazia, ...p });
    setCompatTexto((p.compatibilidade ?? []).join(', '));
    setAtributosTexto(p.atributos ? Object.entries(p.atributos).map(([k, v]) => `${k}: ${v}`).join('\n') : '');
    setErro('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function cancelarEdicao() {
    setEditandoId(null);
    setForm(vazia);
    setCompatTexto('');
    setAtributosTexto('');
  }
  async function excluir(id?: string) {
    if (!id) return;
    try { await removerPeca(id); recarregar(); } catch (e) { setErro((e as Error).message); }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
        <h2 className="ga-display" style={{ fontSize: 22, color: cores.ambar }}>Catálogo de Peças</h2>
        <span className="ga-mono" style={{ fontSize: 12, color: cores.textoFraco }}>MongoDB · {pecas.length} itens</span>
      </div>

      {erro && <div className="ga-card" style={{ borderColor: cores.vermelho, color: cores.vermelho, marginBottom: 14 }}>{erro}</div>}

      <div className="ga-card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          <div><label className="ga-label">Nome</label><input className="ga-input" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
          <div><label className="ga-label">Marca</label><input className="ga-input" value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} /></div>
          <div><label className="ga-label">Categoria</label>
            <select className="ga-select" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="ga-label">Preço (R$)</label><input className="ga-input" type="number" value={form.preco} onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })} /></div>
          <div><label className="ga-label">Estoque</label><input className="ga-input" type="number" value={form.estoque} onChange={(e) => setForm({ ...form, estoque: Number(e.target.value) })} /></div>
          <div style={{ gridColumn: '1 / -1' }}><label className="ga-label">URL da imagem (opcional)</label><input className="ga-input" placeholder="https://..." value={form.imagemUrl ?? ''} onChange={(e) => setForm({ ...form, imagemUrl: e.target.value })} /></div>
          <div style={{ gridColumn: '1 / -1' }}><label className="ga-label">Compatibilidade (separe por vírgula)</label><input className="ga-input" placeholder="Opala 4cc, Opala 6cc, Caravan" value={compatTexto} onChange={(e) => setCompatTexto(e.target.value)} /></div>
          <div style={{ gridColumn: '1 / -1' }}><label className="ga-label">Atributos (um por linha — chave: valor)</label><textarea className="ga-input" rows={3} placeholder={'bocas: 2\nmaterial: alumínio\nrecondicionado: true'} value={atributosTexto} onChange={(e) => setAtributosTexto(e.target.value)} style={{ resize: 'vertical', fontFamily: 'inherit' }} /></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            <button className="ga-btn" onClick={salvar} style={{ flex: 1 }}>{editandoId ? 'Salvar alterações' : 'Adicionar peça'}</button>
            {editandoId && <button className="ga-btn ga-btn--ghost" onClick={cancelarEdicao}>Cancelar</button>}
          </div>
        </div>
        {editandoId && <p className="ga-mono" style={{ fontSize: 11, color: cores.ambarClaro, marginTop: 10 }}>Editando peça existente</p>}
      </div>

      {carregando ? (
        <p className="ga-mono" style={{ color: cores.textoFraco }}>Carregando catálogo…</p>
      ) : pecas.length === 0 ? (
        <div className="ga-card" style={{ textAlign: 'center', color: cores.textoFraco }}>
          Nenhuma peça no catálogo. Adicione a primeira acima.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {pecas.map((p) => (
            <div key={p.id} className="ga-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 210, background: cores.grafite, borderBottom: `1px solid ${cores.aco}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {p.imagemUrl ? (
                  <img src={p.imagemUrl} alt={p.nome} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 8 }}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; (e.currentTarget.parentElement as HTMLElement).dataset.fallback = '1'; }} />
                ) : (
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={cores.aco} strokeWidth="1.5" aria-hidden>
                    <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="9" />
                    <line x1="12" y1="3" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="21" />
                    <line x1="3" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="21" y2="12" />
                  </svg>
                )}
              </div>
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                <span className="ga-display" style={{ fontSize: 16, lineHeight: 1.2 }}>{p.nome}</span>
                <span className="ga-tag">{p.categoria}</span>
              </div>
              <div className="ga-mono" style={{ fontSize: 13, color: cores.ambarClaro, marginTop: 10 }}>
                R$ {Number(p.preco).toFixed(2)}
              </div>
              <div className="ga-mono" style={{ fontSize: 12, color: p.estoque < 5 ? cores.vermelho : cores.textoFraco, marginTop: 4 }}>
                {p.marca} · estoque {p.estoque}
              </div>
              <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                <button className="ga-btn ga-btn--ghost" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => editar(p)}>Editar</button>
                <button className="ga-btn ga-btn--danger" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => excluir(p.id)}>Remover</button>
              </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
