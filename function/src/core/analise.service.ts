import {
  AnaliseRequest,
  AnaliseResponse,
  PecaMaisVendida,
  Recomendacao,
  ResumoFinanceiro,
} from './analise.types';

const ESTOQUE_CRITICO = 5;

/**
 * Núcleo de negócio da Function: cruza pedidos e peças para produzir
 * resumo financeiro, peça mais vendida e uma recomendação simples.
 * Função pura e determinística — testável sem o runtime do Azure Functions.
 */
export function analisarVendas(req: AnaliseRequest): AnaliseResponse {
  const pedidos = req.pedidos ?? [];
  const pecas = req.pecas ?? [];

  // Faturamento considera apenas pedidos não cancelados.
  const pedidosValidos = pedidos.filter((p) => p.status !== 'CANCELADO');
  const totalFaturado = round(pedidosValidos.reduce((s, p) => s + p.total, 0));
  const totalPedidos = pedidosValidos.length;
  const ticketMedio = totalPedidos > 0 ? round(totalFaturado / totalPedidos) : 0;

  const pedidosPorStatus: Record<string, number> = {};
  for (const p of pedidos) {
    pedidosPorStatus[p.status] = (pedidosPorStatus[p.status] ?? 0) + 1;
  }

  const resumoFinanceiro: ResumoFinanceiro = {
    totalFaturado,
    ticketMedio,
    totalPedidos,
    pedidosPorStatus,
  };

  // Quantidade vendida por peça (apenas pedidos válidos).
  const vendidasPorPeca = new Map<string, number>();
  for (const pedido of pedidosValidos) {
    for (const item of pedido.itens ?? []) {
      vendidasPorPeca.set(item.pecaId, (vendidasPorPeca.get(item.pecaId) ?? 0) + item.quantidade);
    }
  }

  const pecaMaisVendida = calcularPecaMaisVendida(vendidasPorPeca, pecas);
  const recomendacao = calcularRecomendacao(vendidasPorPeca, pecas);

  return {
    resumoFinanceiro,
    pecaMaisVendida,
    recomendacao,
    geradoEm: new Date().toISOString(),
  };
}

function calcularPecaMaisVendida(
  vendidas: Map<string, number>,
  pecas: AnaliseRequest['pecas'],
): PecaMaisVendida | null {
  let topId: string | null = null;
  let topQtd = 0;
  for (const [pecaId, qtd] of vendidas) {
    if (qtd > topQtd) {
      topQtd = qtd;
      topId = pecaId;
    }
  }
  if (!topId) return null;
  const peca = pecas.find((p) => p.id === topId);
  return {
    pecaId: topId,
    nome: peca?.nome ?? 'Desconhecida',
    quantidadeVendida: topQtd,
  };
}

function calcularRecomendacao(
  vendidas: Map<string, number>,
  pecas: AnaliseRequest['pecas'],
): Recomendacao {
  if (vendidas.size === 0) {
    return {
      tipo: 'sem-dados',
      mensagem: 'Ainda não há vendas suficientes para gerar recomendações.',
      pecas: [],
    };
  }

  // Peças que venderam e estão com estoque crítico → recompra prioritária.
  const estoqueBaixo = pecas
    .filter((p) => (vendidas.get(p.id) ?? 0) > 0 && p.estoque < ESTOQUE_CRITICO)
    .map((p) => p.id);

  if (estoqueBaixo.length > 0) {
    const nomes = pecas
      .filter((p) => estoqueBaixo.includes(p.id))
      .map((p) => `"${p.nome}"`)
      .join(', ');
    return {
      tipo: 'estoque-baixo',
      mensagem: `Peças com alta demanda e estoque crítico (< ${ESTOQUE_CRITICO}): ${nomes}. Considere repor.`,
      pecas: estoqueBaixo,
    };
  }

  // Caso contrário, aponta oportunidade na categoria mais vendida.
  const categoriaQtd = new Map<string, number>();
  for (const [pecaId, qtd] of vendidas) {
    const peca = pecas.find((p) => p.id === pecaId);
    if (peca) categoriaQtd.set(peca.categoria, (categoriaQtd.get(peca.categoria) ?? 0) + qtd);
  }
  let topCategoria = '';
  let topQtd = 0;
  for (const [cat, qtd] of categoriaQtd) {
    if (qtd > topQtd) {
      topQtd = qtd;
      topCategoria = cat;
    }
  }
  const idsCategoria = pecas.filter((p) => p.categoria === topCategoria).map((p) => p.id);
  return {
    tipo: 'oportunidade',
    mensagem: `A categoria "${topCategoria}" é a mais vendida. Vale ampliar o catálogo e o estoque dela.`,
    pecas: idsCategoria,
  };
}

function round(valor: number): number {
  return Number(valor.toFixed(2));
}
