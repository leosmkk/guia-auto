export class PedidoNaoEncontradoError extends Error {
  constructor(id: number | string) {
    super(`Pedido não encontrado: ${id}`);
    this.name = 'PedidoNaoEncontradoError';
  }
}

export class PedidoSemItensError extends Error {
  constructor() {
    super('Um pedido deve conter ao menos um item');
    this.name = 'PedidoSemItensError';
  }
}

export class TransicaoStatusInvalidaError extends Error {
  constructor(de: string, para: string) {
    super(`Transição de status inválida: ${de} -> ${para}`);
    this.name = 'TransicaoStatusInvalidaError';
  }
}
