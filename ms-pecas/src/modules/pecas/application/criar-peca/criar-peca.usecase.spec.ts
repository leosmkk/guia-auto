import { Peca } from '../../domain/peca.entity';
import { PecaRepository } from '../../domain/peca.repository';
import { CriarPecaUseCase } from './criar-peca.usecase';

describe('CriarPecaUseCase', () => {
  let repositorio: jest.Mocked<PecaRepository>;
  let useCase: CriarPecaUseCase;

  beforeEach(() => {
    repositorio = {
      criar: jest.fn(),
      listar: jest.fn(),
      buscarPorId: jest.fn(),
      atualizar: jest.fn(),
      remover: jest.fn(),
    };
    useCase = new CriarPecaUseCase(repositorio);
  });

  it('cria a peça aplicando defaults de domínio', async () => {
    repositorio.criar.mockImplementation(async (p) => new Peca({ ...p, id: 'abc123' }));

    const resultado = await useCase.executar({
      nome: 'Junta do coletor',
      categoria: 'motor',
      marca: 'Sabó',
      preco: 45,
      estoque: 20,
    });

    expect(repositorio.criar).toHaveBeenCalledWith(expect.any(Peca));
    expect(resultado.id).toBe('abc123');
    expect(resultado.compatibilidade).toEqual([]);
    expect(resultado.atributos).toEqual({});
  });
});
