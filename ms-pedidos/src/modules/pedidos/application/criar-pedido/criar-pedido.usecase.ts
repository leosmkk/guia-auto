import { Inject, Injectable, Logger } from '@nestjs/common';
import { ItemPedido } from '../../domain/item-pedido.entity';
import { Pedido } from '../../domain/pedido.entity';
import { PEDIDO_EVENTOS, PedidoEventos } from '../../domain/pedido-eventos';
import { PEDIDO_REPOSITORY, PedidoRepository } from '../../domain/pedido.repository';
import { CriarPedidoDto } from './criar-pedido.dto';

@Injectable()
export class CriarPedidoUseCase {
  private readonly logger = new Logger(CriarPedidoUseCase.name);

  constructor(
    @Inject(PEDIDO_REPOSITORY) private readonly repositorio: PedidoRepository,
    @Inject(PEDIDO_EVENTOS) private readonly eventos: PedidoEventos,
  ) {}

  async executar(dto: CriarPedidoDto): Promise<Pedido> {
    const pedido = new Pedido({
      cliente: dto.cliente,
      itens: dto.itens.map((i) => new ItemPedido(i)),
    });

    const persistido = await this.repositorio.criar(pedido);

    // EDA: publica pedido.criado para o MS Peças baixar o estoque assincronamente.
    // Falha na publicação não desfaz o pedido (limitação documentada — Arc42 seção 11).
    try {
      await this.eventos.publicarPedidoCriado({
        evento: 'pedido.criado',
        versao: 1,
        timestamp: new Date().toISOString(),
        dados: {
          pedidoId: persistido.id!,
          itens: persistido.itens.map((i) => ({ pecaId: i.pecaId, quantidade: i.quantidade })),
        },
      });
    } catch (erro) {
      this.logger.error(`Pedido ${persistido.id} criado, mas o evento não foi publicado: ${erro}`);
    }

    return persistido;
  }
}
