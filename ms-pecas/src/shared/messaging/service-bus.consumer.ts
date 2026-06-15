import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ServiceBusClient, ServiceBusReceiver } from '@azure/service-bus';
import { BaixarEstoqueUseCase } from '../../modules/pecas/application/baixar-estoque/baixar-estoque.usecase';

interface EventoPedidoCriado {
  evento: 'pedido.criado';
  versao: number;
  timestamp: string;
  dados: {
    pedidoId: number;
    itens: Array<{ pecaId: string; quantidade: number }>;
  };
}

/**
 * EDA: consome o evento pedido.criado publicado pelo guiaauto-ms-pedidos
 * via Azure Service Bus e aciona a baixa de estoque.
 */
@Injectable()
export class ServiceBusConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ServiceBusConsumer.name);
  private cliente?: ServiceBusClient;
  private receptor?: ServiceBusReceiver;

  constructor(
    private readonly config: ConfigService,
    private readonly baixarEstoque: BaixarEstoqueUseCase,
  ) {}

  onModuleInit() {
    const conexao = this.config.get<string>('SERVICE_BUS_CONNECTION_STRING');
    if (!conexao) {
      this.logger.warn(
        'SERVICE_BUS_CONNECTION_STRING ausente — consumo de eventos desabilitado (modo degradado)',
      );
      return;
    }

    const fila = this.config.get<string>('SERVICE_BUS_QUEUE') ?? 'pedido-criado';
    this.cliente = new ServiceBusClient(conexao);
    this.receptor = this.cliente.createReceiver(fila);

    this.receptor.subscribe({
      processMessage: async (mensagem) => {
        const evento = mensagem.body as EventoPedidoCriado;
        this.logger.log(`Evento recebido: ${evento.evento} (pedido ${evento.dados?.pedidoId})`);
        for (const item of evento.dados?.itens ?? []) {
          try {
            await this.baixarEstoque.executar({
              pecaId: item.pecaId,
              quantidade: item.quantidade,
            });
          } catch (erro) {
            // Estoque insuficiente não deve reprocessar a mensagem infinitamente:
            // registramos a inconsistência (limitação documentada — Arc42 seção 11).
            this.logger.error(`Falha na baixa de estoque da peça ${item.pecaId}: ${erro}`);
          }
        }
      },
      processError: async (args) => {
        this.logger.error(`Erro no Service Bus: ${args.error.message}`);
      },
    });

    this.logger.log(`Consumindo eventos da fila "${fila}"`);
  }

  async onModuleDestroy() {
    await this.receptor?.close();
    await this.cliente?.close();
  }
}
