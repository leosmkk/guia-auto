import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from './decimal.transformer';
import type { PedidoOrm } from './pedido.orm-entity';

@Entity('item_pedido')
export class ItemPedidoOrm {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'pedido_id' })
  pedidoId: number;

  /** ObjectId do MongoDB — referência lógica cross-service, sem FK física (Database per Service). */
  @Index()
  @Column({ name: 'peca_id', type: 'nvarchar', length: 24 })
  pecaId: string;

  /** Snapshot desnormalizado do nome no momento da compra. */
  @Column({ name: 'nome_peca', type: 'nvarchar', length: 150 })
  nomePeca: string;

  @Column({ type: 'int' })
  quantidade: number;

  /** Snapshot do preço no momento da compra. */
  @Column({ name: 'preco_unitario', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  precoUnitario: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  subtotal: number;

  /**
   * Relação declarada por string para evitar import circular em runtime
   * (import type é apagado na compilação — regra verificada pelo dependency-cruiser).
   */
  @ManyToOne('PedidoOrm', 'itens', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pedido_id' })
  pedido: PedidoOrm;
}
