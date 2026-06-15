import { ItemPedido } from './item-pedido.entity';
import { PedidoSemItensError, TransicaoStatusInvalidaError } from './pedido.errors';

export const STATUS_PEDIDO = ['CRIADO', 'PAGO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'] as const;
export type StatusPedido = (typeof STATUS_PEDIDO)[number];

/** Máquina de estados do pedido (regra de domínio). */
const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  CRIADO: ['PAGO', 'CANCELADO'],
  PAGO: ['ENVIADO', 'CANCELADO'],
  ENVIADO: ['ENTREGUE'],
  ENTREGUE: [],
  CANCELADO: [],
};

export interface PedidoProps {
  id?: number;
  cliente: string;
  status?: StatusPedido;
  itens: ItemPedido[];
  criadoEm?: Date;
  atualizadoEm?: Date;
}

export class Pedido {
  id?: number;
  cliente: string;
  status: StatusPedido;
  itens: ItemPedido[];
  criadoEm?: Date;
  atualizadoEm?: Date;

  constructor(props: PedidoProps) {
    if (!props.itens || props.itens.length === 0) {
      throw new PedidoSemItensError();
    }
    this.id = props.id;
    this.cliente = props.cliente;
    this.status = props.status ?? 'CRIADO';
    this.itens = props.itens;
    this.criadoEm = props.criadoEm;
    this.atualizadoEm = props.atualizadoEm;
  }

  /** Total é calculado no domínio — nunca confiado ao cliente. */
  get total(): number {
    return Number(this.itens.reduce((soma, item) => soma + item.subtotal, 0).toFixed(2));
  }

  alterarStatus(novoStatus: StatusPedido): void {
    if (!TRANSICOES[this.status].includes(novoStatus)) {
      throw new TransicaoStatusInvalidaError(this.status, novoStatus);
    }
    this.status = novoStatus;
  }

  /** Cancelamento é soft delete: o registro permanece para histórico. */
  cancelar(): void {
    this.alterarStatus('CANCELADO');
  }
}
