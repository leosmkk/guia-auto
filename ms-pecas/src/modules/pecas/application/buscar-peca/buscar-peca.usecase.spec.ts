import { Peca } from '../../domain/peca.entity';
import { PecaNaoEncontradaError } from '../../domain/peca.errors';
import { PecaRepository } from '../../domain/peca.repository';
import { BuscarPecaUseCase } from './buscar-peca.usecase';

describe('BuscarPecaUseCase', () => {
  let repositorio: jest.Mocked<PecaRepository>;
  let useCase: BuscarPecaUseCase;

  beforeEach(() => {
    repositorio = {
      criar: jest.fn(),
      listar: jest.fn(),
      buscarPorId: jest.fn(),
      atualizar: jest.fn(),
      remover: jest.fn(),
    };
    useCase = new BuscarPecaUseCase(repositorio);
  });

  it('retorna a peça quando existe', async () => {
    const peca = new Peca({
      id: 'abc',
      nome: 'Alternador',
      categoria: 'eletrica',
      marca: 'Bosch',
      preco: 600,
      estoque: 2,
    });
    repositorio.buscarPorId.mockResolvedValue(peca);
    await expect(useCase.executar('abc')).resolves.toBe(peca);
  });

  it('lança PecaNaoEncontradaError quando não existe', async () => {
    repositorio.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar('nao-existe')).rejects.toThrow(PecaNaoEncontradaError);
  });
});
