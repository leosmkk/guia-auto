import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ServicosConfig } from '../../shared/config/servicos.config';
import { PedidosClient } from '../../shared/http/pedidos.client';
import { PedidosController } from './pedidos.controller';

@Module({
  imports: [HttpModule],
  controllers: [PedidosController],
  providers: [PedidosClient, ServicosConfig],
})
export class PedidosModule {}
