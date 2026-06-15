export class PecaNaoEncontradaError extends Error {
  constructor(id: string) {
    super(`Peça não encontrada: ${id}`);
    this.name = 'PecaNaoEncontradaError';
  }
}

export class EstoqueInsuficienteError extends Error {
  constructor(nome: string, disponivel: number, solicitado: number) {
    super(
      `Estoque insuficiente para "${nome}": disponível ${disponivel}, solicitado ${solicitado}`,
    );
    this.name = 'EstoqueInsuficienteError';
  }
}
