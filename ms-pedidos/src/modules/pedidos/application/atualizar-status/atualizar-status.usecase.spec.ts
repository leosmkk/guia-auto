import { ItemPedido } from '../../domain/item-pedido.entity';
import { Pedido } from '../../domain/pedido.entity';
import { PedidoNaoEncontradoError, TransicaoStatusInvalidaError } from '../../domain/pedido.errors';
import { PedidoRepository } from '../../domain/pedido.repository';
import { AtualizarStatusUseCase } from './atualizar-status.usecase';

describe('AtualizarStatusUseCase', () => {
  let repositorio: jest.Mocked<PedidoRepository>;
  let useCase: AtualizarStatusUseCase;

  const pedido = () =>
    new Pedido({
      id: 1,
      cliente: 'Leo',
      itens: [new ItemPedido({ pecaId: 'p1', nomePeca: 'Peça', quantidade: 1, precoUnitario: 10 })],
    });

  beforeEach(() => {
    repositorio = { criar: jest.fn(), listar: jest.fn(), buscarPorId: jest.fn(), salvar: jest.fn() };
    repositorio.salvar.mockImplementation(async (p) => p);
    useCase = new AtualizarStatusUseCase(repositorio);
  });

  it('aplica transição válida e persiste', async () => {
    repositorio.buscarPorId.mockResolvedValue(pedido());
    const resultado = await useCase.executar(1, 'PAGO');
    expect(resultado.status).toBe('PAGO');
    expect(repositorio.salvar).toHaveBeenCalled();
  });

  it('rejeita transição inválida sem persistir', async () => {
    repositorio.buscarPorId.mockResolvedValue(pedido());
    await expect(useCase.executar(1, 'ENTREGUE')).rejects.toThrow(TransicaoStatusInvalidaError);
    expect(repositorio.salvar).not.toHaveBeenCalled();
  });

  it('lança PedidoNaoEncontradoError quando o pedido não existe', async () => {
    repositorio.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar(99, 'PAGO')).rejects.toThrow(PedidoNaoEncontradoError);
  });
});
