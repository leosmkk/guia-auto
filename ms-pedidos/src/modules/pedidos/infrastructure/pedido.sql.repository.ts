import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ItemPedido } from '../domain/item-pedido.entity';
import { Pedido, StatusPedido } from '../domain/pedido.entity';
import { PedidoRepository } from '../domain/pedido.repository';
import { ItemPedidoOrm } from './item-pedido.orm-entity';
import { PedidoOrm } from './pedido.orm-entity';

/** Adaptador Azure SQL (TypeORM/mssql) da porta PedidoRepository. */
@Injectable()
export class PedidoSqlRepository implements PedidoRepository {
  constructor(@InjectRepository(PedidoOrm) private readonly repo: Repository<PedidoOrm>) {}

  async criar(pedido: Pedido): Promise<Pedido> {
    const orm = this.paraOrm(pedido);
    const salvo = await this.repo.save(orm);
    return this.paraDominio(salvo);
  }

  async listar(): Promise<Pedido[]> {
    const registros = await this.repo.find({ order: { criadoEm: 'DESC' } });
    return registros.map((r) => this.paraDominio(r));
  }

  async buscarPorId(id: number): Promise<Pedido | null> {
    if (!Number.isInteger(id) || id <= 0) return null;
    const registro = await this.repo.findOne({ where: { id } });
    return registro ? this.paraDominio(registro) : null;
  }

  async salvar(pedido: Pedido): Promise<Pedido> {
    const orm = this.paraOrm(pedido);
    const salvo = await this.repo.save(orm);
    return this.paraDominio(salvo);
  }

  /** Mapeamento domínio -> ORM (a entidade de domínio nunca conhece o TypeORM). */
  private paraOrm(pedido: Pedido): PedidoOrm {
    const orm = new PedidoOrm();
    if (pedido.id) orm.id = pedido.id;
    orm.cliente = pedido.cliente;
    orm.status = pedido.status;
    orm.total = pedido.total;
    orm.itens = pedido.itens.map((item) => {
      const itemOrm = new ItemPedidoOrm();
      if (item.id) itemOrm.id = item.id;
      itemOrm.pecaId = item.pecaId;
      itemOrm.nomePeca = item.nomePeca;
      itemOrm.quantidade = item.quantidade;
      itemOrm.precoUnitario = item.precoUnitario;
      itemOrm.subtotal = item.subtotal;
      return itemOrm;
    });
    return orm;
  }

  private paraDominio(orm: PedidoOrm): Pedido {
    return new Pedido({
      id: orm.id,
      cliente: orm.cliente,
      status: orm.status as StatusPedido,
      itens: (orm.itens ?? []).map(
        (i) =>
          new ItemPedido({
            id: i.id,
            pecaId: i.pecaId,
            nomePeca: i.nomePeca,
            quantidade: i.quantidade,
            precoUnitario: i.precoUnitario,
          }),
      ),
      criadoEm: orm.criadoEm,
      atualizadoEm: orm.atualizadoEm,
    });
  }
}
