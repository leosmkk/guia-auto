import { FunctionClient } from '../../shared/http/function.client';
import { PecasClient } from '../../shared/http/pecas.client';
import { PedidosClient } from '../../shared/http/pedidos.client';
import { AggregatedDataUseCase } from './aggregated-data.usecase';

describe('AggregatedDataUseCase', () => {
  let pecasClient: jest.Mocked<PecasClient>;
  let pedidosClient: jest.Mocked<PedidosClient>;
  let functionClient: jest.Mocked<FunctionClient>;
  let useCase: AggregatedDataUseCase;

  const pecas = [{ id: 'p1', nome: 'Carburador', categoria: 'alimentacao', preco: 1850, estoque: 3 }];
  const pedidos = [
    { id: 1, status: 'PAGO', total: 1850, itens: [{ pecaId: 'p1', nomePeca: 'Carburador', quantidade: 1, subtotal: 1850 }] },
  ];

  beforeEach(() => {
    pecasClient = { listar: jest.fn().mockResolvedValue(pecas) } as any;
    pedidosClient = { listar: jest.fn().mockResolvedValue(pedidos) } as any;
    functionClient = { analisar: jest.fn() } as any;
    useCase = new AggregatedDataUseCase(pecasClient, pedidosClient, functionClient);
  });

  it('agrega as três origens em um único JSON', async () => {
    functionClient.analisar.mockResolvedValue({ resumoFinanceiro: { totalFaturado: 1850 } });
    const r = await useCase.executar();

    expect(r.pecas).toEqual(pecas);
    expect(r.pedidos).toEqual(pedidos);
    expect(r.analise).toEqual({ resumoFinanceiro: { totalFaturado: 1850 } });
    expect(r.fonteDados.pecas.origem).toBe('MongoDB Atlas');
    expect(r.fonteDados.pedidos.origem).toBe('Azure SQL');
    expect(r.fonteDados.pecas.total).toBe(1);
  });

  it('envia para a Function apenas os campos resumidos', async () => {
    functionClient.analisar.mockResolvedValue({});
    await useCase.executar();
    expect(functionClient.analisar).toHaveBeenCalledWith({
      pecas: [{ id: 'p1', nome: 'Carburador', categoria: 'alimentacao', preco: 1850, estoque: 3 }],
      pedidos: [{ id: 1, status: 'PAGO', total: 1850, itens: [{ pecaId: 'p1', nomePeca: 'Carburador', quantidade: 1, subtotal: 1850 }] }],
    });
  });

  it('degrada graciosamente quando a Function falha', async () => {
    functionClient.analisar.mockRejectedValue(new Error('timeout'));
    const r = await useCase.executar();

    expect(r.analise).toBeNull();
    expect(r.fonteDados.analise).toMatchObject({ erro: 'indisponível' });
    // dados das outras duas origens continuam presentes
    expect(r.pecas).toEqual(pecas);
    expect(r.pedidos).toEqual(pedidos);
  });
});
