import { Peca } from '../../domain/peca.entity';
import { EstoqueInsuficienteError } from '../../domain/peca.errors';
import { PecaRepository } from '../../domain/peca.repository';
import { BaixarEstoqueUseCase } from './baixar-estoque.usecase';

describe('BaixarEstoqueUseCase (EDA — consumer de pedido.criado)', () => {
  let repositorio: jest.Mocked<PecaRepository>;
  let useCase: BaixarEstoqueUseCase;

  const peca = () =>
    new Peca({
      id: 'p1',
      nome: 'Amortecedor dianteiro',
      categoria: 'suspensao',
      marca: 'Cofap',
      preco: 320,
      estoque: 5,
    });

  beforeEach(() => {
    repositorio = {
      criar: jest.fn(),
      listar: jest.fn(),
      buscarPorId: jest.fn(),
      atualizar: jest.fn(),
      remover: jest.fn(),
    };
    useCase = new BaixarEstoqueUseCase(repositorio);
  });

  it('baixa o estoque e persiste o novo valor', async () => {
    repositorio.buscarPorId.mockResolvedValue(peca());
    await useCase.executar({ pecaId: 'p1', quantidade: 2 });
    expect(repositorio.atualizar).toHaveBeenCalledWith('p1', { estoque: 3 });
  });

  it('propaga EstoqueInsuficienteError quando a baixa excede o disponível', async () => {
    repositorio.buscarPorId.mockResolvedValue(peca());
    await expect(useCase.executar({ pecaId: 'p1', quantidade: 99 })).rejects.toThrow(
      EstoqueInsuficienteError,
    );
    expect(repositorio.atualizar).not.toHaveBeenCalled();
  });

  it('ignora evento de peça inexistente sem lançar erro', async () => {
    repositorio.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar({ pecaId: 'x', quantidade: 1 })).resolves.toBeUndefined();
    expect(repositorio.atualizar).not.toHaveBeenCalled();
  });
});
