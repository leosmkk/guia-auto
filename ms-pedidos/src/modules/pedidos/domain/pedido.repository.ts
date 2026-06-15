import { Pedido } from './pedido.entity';

export const PEDIDO_REPOSITORY = 'PEDIDO_REPOSITORY';

export interface PedidoRepository {
  criar(pedido: Pedido): Promise<Pedido>;
  listar(): Promise<Pedido[]>;
  buscarPorId(id: number): Promise<Pedido | null>;
  salvar(pedido: Pedido): Promise<Pedido>;
}
