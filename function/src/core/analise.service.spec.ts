import { analisarVendas } from './analise.service';
import { AnaliseRequest } from './analise.types';

const base = (): AnaliseRequest => ({
  pecas: [
    { id: 'p1', nome: 'Carburador Weber 446', categoria: 'alimentacao', preco: 1850, estoque: 3 },
    { id: 'p2', nome: 'Junta do coletor', categoria: 'motor', preco: 45, estoque: 30 },
    { id: 'p3', nome: 'Para-choque cromado', categoria: 'lataria', preco: 2400, estoque: 2 },
  ],
  pedidos: [
    {
      id: 1,
      status: 'PAGO',
      total: 1940,
      itens: [
        { pecaId: 'p1', nomePeca: 'Carburador Weber 446', quantidade: 1, subtotal: 1850 },
        { pecaId: 'p2', nomePeca: 'Junta do coletor', quantidade: 2, subtotal: 90 },
      ],
    },
    {
      id: 2,
      status: 'ENTREGUE',
      total: 90,
      itens: [{ pecaId: 'p2', nomePeca: 'Junta do coletor', quantidade: 2, subtotal: 90 }],
    },
  ],
});

describe('analisarVendas', () => {
  it('calcula resumo financeiro corretamente', () => {
    const r = analisarVendas(base());
    expect(r.resumoFinanceiro.totalFaturado).toBe(2030);
    expect(r.resumoFinanceiro.totalPedidos).toBe(2);
    expect(r.resumoFinanceiro.ticketMedio).toBe(1015);
    expect(r.resumoFinanceiro.pedidosPorStatus).toEqual({ PAGO: 1, ENTREGUE: 1 });
  });

  it('ignora pedidos cancelados no faturamento', () => {
    const req = base();
    req.pedidos.push({ id: 3, status: 'CANCELADO', total: 9999, itens: [] });
    const r = analisarVendas(req);
    expect(r.resumoFinanceiro.totalFaturado).toBe(2030);
    expect(r.resumoFinanceiro.totalPedidos).toBe(2);
    expect(r.resumoFinanceiro.pedidosPorStatus.CANCELADO).toBe(1);
  });

  it('identifica a peça mais vendida', () => {
    const r = analisarVendas(base());
    expect(r.pecaMaisVendida?.pecaId).toBe('p2'); // 4 unidades no total
    expect(r.pecaMaisVendida?.quantidadeVendida).toBe(4);
  });

  it('recomenda reposição de peça vendida com estoque crítico', () => {
    const r = analisarVendas(base());
    expect(r.recomendacao.tipo).toBe('estoque-baixo');
    expect(r.recomendacao.pecas).toContain('p1'); // vendeu e estoque 3 (< 5)
    expect(r.recomendacao.pecas).not.toContain('p3'); // estoque baixo mas não vendeu
  });

  it('retorna sem-dados quando não há vendas', () => {
    const r = analisarVendas({ pecas: base().pecas, pedidos: [] });
    expect(r.recomendacao.tipo).toBe('sem-dados');
    expect(r.pecaMaisVendida).toBeNull();
    expect(r.resumoFinanceiro.ticketMedio).toBe(0);
  });

  it('recomenda oportunidade quando há vendas mas sem estoque crítico', () => {
    const req: AnaliseRequest = {
      pecas: [{ id: 'p2', nome: 'Junta', categoria: 'motor', preco: 45, estoque: 30 }],
      pedidos: [
        { id: 1, status: 'PAGO', total: 90, itens: [{ pecaId: 'p2', nomePeca: 'Junta', quantidade: 2, subtotal: 90 }] },
      ],
    };
    const r = analisarVendas(req);
    expect(r.recomendacao.tipo).toBe('oportunidade');
  });
});
