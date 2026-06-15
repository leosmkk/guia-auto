import { Inject, Injectable } from '@nestjs/common';
import { Pedido } from '../../domain/pedido.entity';
import { PEDIDO_REPOSITORY, PedidoRepository } from '../../domain/pedido.repository';

@Injectable()
export class ListarPedidosUseCase {
  constructor(@Inject(PEDIDO_REPOSITORY) private readonly repositorio: PedidoRepository) {}

  async executar(): Promise<Pedido[]> {
    return this.repositorio.listar();
  }
}
