import { Pedido } from '../../domain/pedido.entity';
import { PedidoEventos } from '../../domain/pedido-eventos';
import { PedidoRepository } from '../../domain/pedido.repository';
import { CriarPedidoUseCase } from './criar-pedido.usecase';

describe('CriarPedidoUseCase', () => {
  let repositorio: jest.Mocked<PedidoRepository>;
  let eventos: jest.Mocked<PedidoEventos>;
  let useCase: CriarPedidoUseCase;

  const dto = {
    cliente: 'Leo',
    itens: [
      { pecaId: 'p1', nomePeca: 'Carburador', quantidade: 1, precoUnitario: 1850 },
      { pecaId: 'p2', nomePeca: 'Junta', quantidade: 2, precoUnitario: 45 },
    ],
  };

  beforeEach(() => {
    repositorio = {
      criar: jest.fn(),
      listar: jest.fn(),
      buscarPorId: jest.fn(),
      salvar: jest.fn(),
    };
    eventos = { publicarPedidoCriado: jest.fn() };
    repositorio.criar.mockImplementation(async (p) => {
      p.id = 42;
      return p;
    });
    useCase = new CriarPedidoUseCase(repositorio, eventos);
  });

  it('cria o pedido com total calculado no domínio', async () => {
    const pedido = await useCase.executar(dto);
    expect(pedido.id).toBe(42);
    expect(pedido.total).toBe(1940);
    expect(pedido.status).toBe('CRIADO');
  });

  it('publica o evento pedido.criado com os itens (EDA)', async () => {
    await useCase.executar(dto);
    expect(eventos.publicarPedidoCriado).toHaveBeenCalledWith(
      expect.objectContaining({
        evento: 'pedido.criado',
        versao: 1,
        dados: expect.objectContaining({
          pedidoId: 42,
          itens: [
            { pecaId: 'p1', quantidade: 1 },
            { pecaId: 'p2', quantidade: 2 },
          ],
        }),
      }),
    );
  });

  it('não desfaz o pedido se a publicação do evento falhar', async () => {
    eventos.publicarPedidoCriado.mockRejectedValue(new Error('Service Bus indisponível'));
    const pedido = await useCase.executar(dto);
    expect(pedido.id).toBe(42);
  });
});
