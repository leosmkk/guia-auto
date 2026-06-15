import { Inject, Injectable } from '@nestjs/common';
import { Pedido } from '../../domain/pedido.entity';
import { PedidoNaoEncontradoError } from '../../domain/pedido.errors';
import { PEDIDO_REPOSITORY, PedidoRepository } from '../../domain/pedido.repository';

/** Cancelamento é soft delete: o pedido vai para CANCELADO e permanece no histórico. */
@Injectable()
export class CancelarPedidoUseCase {
  constructor(@Inject(PEDIDO_REPOSITORY) private readonly repositorio: PedidoRepository) {}

  async executar(id: number): Promise<Pedido> {
    const pedido = await this.repositorio.buscarPorId(id);
    if (!pedido) throw new PedidoNaoEncontradoError(id);
    pedido.cancelar();
    return this.repositorio.salvar(pedido);
  }
}
