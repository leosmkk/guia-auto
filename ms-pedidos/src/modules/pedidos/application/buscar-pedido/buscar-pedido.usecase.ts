import { Inject, Injectable } from '@nestjs/common';
import { Pedido } from '../../domain/pedido.entity';
import { PedidoNaoEncontradoError } from '../../domain/pedido.errors';
import { PEDIDO_REPOSITORY, PedidoRepository } from '../../domain/pedido.repository';

@Injectable()
export class BuscarPedidoUseCase {
  constructor(@Inject(PEDIDO_REPOSITORY) private readonly repositorio: PedidoRepository) {}

  async executar(id: number): Promise<Pedido> {
    const pedido = await this.repositorio.buscarPorId(id);
    if (!pedido) throw new PedidoNaoEncontradoError(id);
    return pedido;
  }
}
