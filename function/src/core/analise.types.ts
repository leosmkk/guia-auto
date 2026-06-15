/** Contratos de dados da Function (serverless, stateless — não persiste nada). */

export interface PecaResumo {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  estoque: number;
}

export interface ItemPedidoResumo {
  pecaId: string;
  nomePeca: string;
  quantidade: number;
  subtotal: number;
}

export interface PedidoResumo {
  id: number;
  status: string;
  total: number;
  itens: ItemPedidoResumo[];
}

export interface AnaliseRequest {
  pecas: PecaResumo[];
  pedidos: PedidoResumo[];
}

export interface ResumoFinanceiro {
  totalFaturado: number;
  ticketMedio: number;
  totalPedidos: number;
  pedidosPorStatus: Record<string, number>;
}

export interface PecaMaisVendida {
  pecaId: string;
  nome: string;
  quantidadeVendida: number;
}

export interface Recomendacao {
  tipo: 'estoque-baixo' | 'oportunidade' | 'sem-dados';
  mensagem: string;
  pecas: string[];
}

export interface AnaliseResponse {
  resumoFinanceiro: ResumoFinanceiro;
  pecaMaisVendida: PecaMaisVendida | null;
  recomendacao: Recomendacao;
  geradoEm: string;
}
