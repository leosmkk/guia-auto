import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceBusPublisher } from '../../shared/messaging/service-bus.publisher';
import { AtualizarStatusUseCase } from './application/atualizar-status/atualizar-status.usecase';
import { BuscarPedidoUseCase } from './application/buscar-pedido/buscar-pedido.usecase';
import { CancelarPedidoUseCase } from './application/cancelar-pedido/cancelar-pedido.usecase';
import { CriarPedidoUseCase } from './application/criar-pedido/criar-pedido.usecase';
import { ListarPedidosUseCase } from './application/listar-pedidos/listar-pedidos.usecase';
import { PEDIDO_EVENTOS } from './domain/pedido-eventos';
import { PEDIDO_REPOSITORY } from './domain/pedido.repository';
import { ItemPedidoOrm } from './infrastructure/item-pedido.orm-entity';
import { PedidoOrm } from './infrastructure/pedido.orm-entity';
import { PedidoSqlRepository } from './infrastructure/pedido.sql.repository';
import { PedidosController } from './presentation/pedidos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PedidoOrm, ItemPedidoOrm])],
  controllers: [PedidosController],
  providers: [
    { provide: PEDIDO_REPOSITORY, useClass: PedidoSqlRepository },
    { provide: PEDIDO_EVENTOS, useClass: ServiceBusPublisher },
    CriarPedidoUseCase,
    ListarPedidosUseCase,
    BuscarPedidoUseCase,
    AtualizarStatusUseCase,
    CancelarPedidoUseCase,
  ],
})
export class PedidosModule {}
