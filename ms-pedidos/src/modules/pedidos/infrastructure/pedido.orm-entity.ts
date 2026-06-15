import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from './decimal.transformer';
import type { ItemPedidoOrm } from './item-pedido.orm-entity';

@Entity('pedido')
export class PedidoOrm {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 150 })
  cliente: string;

  @Index()
  @Column({ type: 'nvarchar', length: 20 })
  status: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  total: number;

  /** Relação por string + import type: sem ciclo em runtime (ver item-pedido.orm-entity). */
  @OneToMany('ItemPedidoOrm', 'pedido', { cascade: true, eager: true })
  itens: ItemPedidoOrm[];

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
