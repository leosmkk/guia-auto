import { useEffect, useState } from 'react';
import { bff, cores } from '../estilo';

interface Agregado {
  fonteDados: {
    pecas: { origem: string; servico: string; total: number };
    pedidos: { origem: string; servico: string; total: number };
    analise: { origem: string; servico: string; erro?: string };
  };
  analise: {
    resumoFinanceiro?: { totalFaturado: number; ticketMedio: number; totalPedidos: number; pedidosPorStatus: Record<string, number> };
    pecaMaisVendida?: { nome: string; quantidadeVendida: number } | null;
    recomendacao?: { tipo: string; mensagem: string };
  } | null;
  geradoEm: string;
}

function Mostrador({ titulo, origem, valor, detalhe, indisponivel }: { titulo: string; origem: string; valor: string; detalhe: string; indisponivel?: boolean }) {
  return (
    <div className="ga-card" style={{ borderTop: `3px solid ${indisponivel ? cores.vermelho : cores.ambar}` }}>
      <div className="ga-label">{origem}</div>
      <div className="ga-display" style={{ fontSize: 13, color: cores.textoFraco, marginTop: 2 }}>{titulo}</div>
      <div className="ga-mono" style={{ fontSize: 30, color: indisponivel ? cores.vermelho : cores.ambarClaro, marginTop: 8 }}>{valor}</div>
      <div className="ga-mono" style={{ fontSize: 12, color: cores.textoFraco, marginTop: 4 }}>{detalhe}</div>
    </div>
  );
}

export function Dashboard() {
  const [dados, setDados] = useState<Agregado | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    try {
      const r = await fetch(`${bff}/aggregated-data`);
      if (!r.ok) throw new Error('Não foi possível carregar os dados agregados');
      setDados(await r.json());
      setErro('');
    } catch (e) { setErro((e as Error).message); }
    finally { setCarregando(false); }
  }
  useEffect(() => { carregar(); }, []);

  if (carregando) return <p className="ga-mono" style={{ color: cores.textoFraco }}>Lendo os instrumentos…</p>;
  if (erro) return <div className="ga-card" style={{ borderColor: cores.vermelho, color: cores.vermelho }}>{erro}</div>;
  if (!dados) return null;

  const rf = dados.analise?.resumoFinanceiro;
  const analiseOff = !!dados.fonteDados.analise.erro;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <h2 className="ga-display" style={{ fontSize: 22, color: cores.ambar }}>Painel agregado</h2>
        <button className="ga-btn ga-btn--ghost" style={{ fontSize: 11 }} onClick={carregar}>Atualizar leitura</button>
      </div>

      <p className="ga-mono" style={{ fontSize: 12, color: cores.textoFraco, marginBottom: 16 }}>
        Um único GET /aggregated-data → três origens combinadas pelo BFF.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <Mostrador titulo="Peças no catálogo" origem={dados.fonteDados.pecas.origem} valor={String(dados.fonteDados.pecas.total)} detalhe={dados.fonteDados.pecas.servico} />
        <Mostrador titulo="Pedidos registrados" origem={dados.fonteDados.pedidos.origem} valor={String(dados.fonteDados.pedidos.total)} detalhe={dados.fonteDados.pedidos.servico} />
        <Mostrador
          titulo="Faturamento total"
          origem={dados.fonteDados.analise.origem}
          valor={analiseOff ? '—' : `R$ ${(rf?.totalFaturado ?? 0).toFixed(0)}`}
          detalhe={analiseOff ? 'análise indisponível' : `ticket médio R$ ${(rf?.ticketMedio ?? 0).toFixed(0)}`}
          indisponivel={analiseOff}
        />
      </div>

      {!analiseOff && dados.analise && (
        <div className="ga-card" style={{ marginTop: 16 }}>
          <div className="ga-label">Análise da Azure Function</div>
          {dados.analise.pecaMaisVendida && (
            <p style={{ marginTop: 8, fontSize: 14 }}>
              Peça mais vendida: <strong style={{ color: cores.ambarClaro }}>{dados.analise.pecaMaisVendida.nome}</strong>
              <span className="ga-mono" style={{ color: cores.textoFraco }}> ({dados.analise.pecaMaisVendida.quantidadeVendida} un.)</span>
            </p>
          )}
          {dados.analise.recomendacao && (
            <p style={{ marginTop: 8, fontSize: 14, color: cores.texto }}>
              <span className="ga-tag" style={{ marginRight: 8 }}>{dados.analise.recomendacao.tipo}</span>
              {dados.analise.recomendacao.mensagem}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
