import { Peca } from './peca.entity';
import { EstoqueInsuficienteError } from './peca.errors';

describe('Peca (entidade de domínio)', () => {
  const base = () =>
    new Peca({
      nome: 'Carburador Weber 446 duplo',
      categoria: 'alimentacao',
      marca: 'Weber',
      preco: 1850,
      estoque: 4,
    });

  it('aplica defaults de compatibilidade e atributos', () => {
    const peca = base();
    expect(peca.compatibilidade).toEqual([]);
    expect(peca.atributos).toEqual({});
  });

  it('aceita imagemUrl quando fornecida e mantém opcional', () => {
    const com = new Peca({ ...base(), imagemUrl: 'https://x.com/p.jpg' } as any);
    expect(com.imagemUrl).toBe('https://x.com/p.jpg');
    expect(base().imagemUrl).toBeUndefined();
  });


  it('baixa o estoque corretamente', () => {
    const peca = base();
    peca.baixarEstoque(3);
    expect(peca.estoque).toBe(1);
  });

  it('lança EstoqueInsuficienteError quando a baixa excede o disponível', () => {
    const peca = base();
    expect(() => peca.baixarEstoque(5)).toThrow(EstoqueInsuficienteError);
    expect(peca.estoque).toBe(4);
  });

  it('rejeita quantidade inválida', () => {
    const peca = base();
    expect(() => peca.baixarEstoque(0)).toThrow();
    expect(() => peca.baixarEstoque(-2)).toThrow();
    expect(() => peca.baixarEstoque(1.5)).toThrow();
  });
});
