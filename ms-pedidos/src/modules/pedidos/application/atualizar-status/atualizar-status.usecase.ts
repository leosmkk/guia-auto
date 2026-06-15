import { Inject, Injectable } from '@nestjs/common';
import { Pedido, StatusPedido } from '../../domain/pedido.entity';
import { PedidoNaoEncontradoError } from '../../domain/pedido.errors';
import { PEDIDO_REPOSITORY, PedidoRepository } from '../../domain/pedido.repository';

@Injectable()
export class AtualizarStatusUseCase {
  constructor(@Inject(PEDIDO_REPOSITORY) private readonly repositorio: PedidoRepository) {}

  async executar(id: number, novoStatus: StatusPedido): Promise<Pedido> {
    const pedido = await this.repositorio.buscarPorId(id);
    if (!pedido) throw new PedidoNaoEncontradoError(id);
    pedido.alterarStatus(novoStatus); // máquina de estados do domínio valida a transição
    return this.repositorio.salvar(pedido);
  }
}
