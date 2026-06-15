export interface ItemPedidoProps {
  id?: number;
  pecaId: string; // ObjectId do MongoDB (referência lógica cross-service, sem FK)
  nomePeca: string; // snapshot desnormalizado
  quantidade: number;
  precoUnitario: number; // snapshot do preço no momento da compra
}

export class ItemPedido {
  id?: number;
  pecaId: string;
  nomePeca: string;
  quantidade: number;
  precoUnitario: number;

  constructor(props: ItemPedidoProps) {
    if (!Number.isInteger(props.quantidade) || props.quantidade <= 0) {
      throw new Error('Quantidade do item deve ser um inteiro positivo');
    }
    if (props.precoUnitario < 0) {
      throw new Error('Preço unitário não pode ser negativo');
    }
    this.id = props.id;
    this.pecaId = props.pecaId;
    this.nomePeca = props.nomePeca;
    this.quantidade = props.quantidade;
    this.precoUnitario = props.precoUnitario;
  }

  get subtotal(): number {
    return Number((this.quantidade * this.precoUnitario).toFixed(2));
  }
}
