import { HttpRequest, InvocationContext } from '@azure/functions';
import { analiseVendas } from '../src/functions/analise-vendas';

function fakeRequest(body: unknown): HttpRequest {
  return { json: async () => body } as unknown as HttpRequest;
}
const ctx = { log: () => undefined } as unknown as InvocationContext;

describe('handler analise-vendas', () => {
  it('retorna 200 com a análise para payload válido', async () => {
    const res = await analiseVendas(
      fakeRequest({
        pecas: [{ id: 'p1', nome: 'X', categoria: 'motor', preco: 10, estoque: 2 }],
        pedidos: [{ id: 1, status: 'PAGO', total: 10, itens: [{ pecaId: 'p1', nomePeca: 'X', quantidade: 1, subtotal: 10 }] }],
      }),
      ctx,
    );
    expect(res.status).toBe(200);
    expect((res.jsonBody as any).resumoFinanceiro.totalFaturado).toBe(10);
  });

  it('retorna 400 quando o payload não tem arrays', async () => {
    const res = await analiseVendas(fakeRequest({ foo: 'bar' }), ctx);
    expect(res.status).toBe(400);
  });

  it('retorna 400 quando o JSON é inválido', async () => {
    const reqRuim = { json: async () => { throw new Error('bad'); } } as unknown as HttpRequest;
    const res = await analiseVendas(reqRuim, ctx);
    expect(res.status).toBe(400);
  });
});
