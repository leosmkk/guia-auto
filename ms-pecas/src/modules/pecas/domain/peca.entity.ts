import { EstoqueInsuficienteError } from './peca.errors';

export interface PecaProps {
  id?: string;
  nome: string;
  categoria: string;
  marca: string;
  preco: number;
  estoque: number;
  compatibilidade?: string[];
  imagemUrl?: string;
  /**
   * Atributos livres por tipo de peça (justificativa do modelo documental):
   * um carburador tem { bocas, giclagem }, um amortecedor tem { lado, tipo }.
   */
  atributos?: Record<string, unknown>;
  criadoEm?: Date;
  atualizadoEm?: Date;
}

export class Peca {
  id?: string;
  nome: string;
  categoria: string;
  marca: string;
  preco: number;
  estoque: number;
  compatibilidade: string[];
  imagemUrl?: string;
  atributos: Record<string, unknown>;
  criadoEm?: Date;
  atualizadoEm?: Date;

  constructor(props: PecaProps) {
    this.id = props.id;
    this.nome = props.nome;
    this.categoria = props.categoria;
    this.marca = props.marca;
    this.preco = props.preco;
    this.estoque = props.estoque;
    this.compatibilidade = props.compatibilidade ?? [];
    this.imagemUrl = props.imagemUrl;
    this.atributos = props.atributos ?? {};
    this.criadoEm = props.criadoEm;
    this.atualizadoEm = props.atualizadoEm;
  }

  /** Regra de negócio: baixa de estoque disparada pelo evento pedido.criado (EDA). */
  baixarEstoque(quantidade: number): void {
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new Error('Quantidade para baixa de estoque deve ser um inteiro positivo');
    }
    if (this.estoque - quantidade < 0) {
      throw new EstoqueInsuficienteError(this.nome, this.estoque, quantidade);
    }
    this.estoque -= quantidade;
  }
}
