import { ItemPedido } from './item-pedido.entity';
import { Pedido } from './pedido.entity';
import { PedidoSemItensError, TransicaoStatusInvalidaError } from './pedido.errors';

const item = (qtd = 1, preco = 100) =>
  new ItemPedido({ pecaId: 'p1', nomePeca: 'Peça', quantidade: qtd, precoUnitario: preco });

describe('Pedido (entidade de domínio)', () => {
  it('calcula o total a partir dos itens (nunca confia no cliente)', () => {
    const pedido = new Pedido({ cliente: 'Leo', itens: [item(1, 1850), item(2, 45)] });
    expect(pedido.total).toBe(1940);
  });

  it('nasce com status CRIADO', () => {
    const pedido = new Pedido({ cliente: 'Leo', itens: [item()] });
    expect(pedido.status).toBe('CRIADO');
  });

  it('rejeita pedido sem itens', () => {
    expect(() => new Pedido({ cliente: 'Leo', itens: [] })).toThrow(PedidoSemItensError);
  });

  it('permite transições válidas: CRIADO -> PAGO -> ENVIADO -> ENTREGUE', () => {
    const pedido = new Pedido({ cliente: 'Leo', itens: [item()] });
    pedido.alterarStatus('PAGO');
    pedido.alterarStatus('ENVIADO');
    pedido.alterarStatus('ENTREGUE');
    expect(pedido.status).toBe('ENTREGUE');
  });

  it('bloqueia transições inválidas (ex.: CANCELADO -> PAGO)', () => {
    const pedido = new Pedido({ cliente: 'Leo', itens: [item()] });
    pedido.cancelar();
    expect(() => pedido.alterarStatus('PAGO')).toThrow(TransicaoStatusInvalidaError);
  });

  it('não permite cancelar pedido já enviado', () => {
    const pedido = new Pedido({ cliente: 'Leo', itens: [item()] });
    pedido.alterarStatus('PAGO');
    pedido.alterarStatus('ENVIADO');
    expect(() => pedido.cancelar()).toThrow(TransicaoStatusInvalidaError);
  });
});

describe('ItemPedido', () => {
  it('calcula subtotal', () => {
    expect(item(3, 45).subtotal).toBe(135);
  });

  it('rejeita quantidade inválida', () => {
    expect(() => item(0)).toThrow();
    expect(() => item(-1)).toThrow();
  });
});
