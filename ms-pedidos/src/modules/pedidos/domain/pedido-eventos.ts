/**
 * Porta de publicação de eventos de domínio (EDA).
 * A infraestrutura (Azure Service Bus) implementa esta interface.
 */
export const PEDIDO_EVENTOS = 'PEDIDO_EVENTOS';

export interface EventoPedidoCriado {
  evento: 'pedido.criado';
  versao: number;
  timestamp: string;
  dados: {
    pedidoId: number;
    itens: Array<{ pecaId: string; quantidade: number }>;
  };
}

export interface PedidoEventos {
  publicarPedidoCriado(evento: EventoPedidoCriado): Promise<void>;
}
