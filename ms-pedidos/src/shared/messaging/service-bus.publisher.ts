import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ServiceBusClient, ServiceBusSender } from '@azure/service-bus';
import { EventoPedidoCriado, PedidoEventos } from '../../modules/pedidos/domain/pedido-eventos';

/**
 * EDA: publica o evento pedido.criado na fila do Azure Service Bus,
 * consumido pelo guiaauto-ms-pecas para baixa de estoque.
 */
@Injectable()
export class ServiceBusPublisher implements PedidoEventos, OnModuleDestroy {
  private readonly logger = new Logger(ServiceBusPublisher.name);
  private cliente?: ServiceBusClient;
  private remetente?: ServiceBusSender;

  constructor(private readonly config: ConfigService) {
    const conexao = this.config.get<string>('SERVICE_BUS_CONNECTION_STRING');
    if (!conexao) {
      this.logger.warn(
        'SERVICE_BUS_CONNECTION_STRING ausente — publicação de eventos desabilitada (modo degradado)',
      );
      return;
    }
    const fila = this.config.get<string>('SERVICE_BUS_QUEUE') ?? 'pedido-criado';
    this.cliente = new ServiceBusClient(conexao);
    this.remetente = this.cliente.createSender(fila);
  }

  async publicarPedidoCriado(evento: EventoPedidoCriado): Promise<void> {
    if (!this.remetente) {
      this.logger.warn(`Evento pedido.criado (pedido ${evento.dados.pedidoId}) NÃO publicado: mensageria desabilitada`);
      return;
    }
    await this.remetente.sendMessages({ body: evento, contentType: 'application/json' });
    this.logger.log(`Evento pedido.criado publicado (pedido ${evento.dados.pedidoId})`);
  }

  async onModuleDestroy() {
    await this.remetente?.close();
    await this.cliente?.close();
  }
}
