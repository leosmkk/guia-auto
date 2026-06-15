import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ServicosConfig } from '../../shared/config/servicos.config';
import { FunctionClient } from '../../shared/http/function.client';
import { PecasClient } from '../../shared/http/pecas.client';
import { PedidosClient } from '../../shared/http/pedidos.client';
import { AggregatedDataController } from './aggregated-data.controller';
import { AggregatedDataUseCase } from './aggregated-data.usecase';

@Module({
  imports: [HttpModule],
  controllers: [AggregatedDataController],
  providers: [AggregatedDataUseCase, PecasClient, PedidosClient, FunctionClient, ServicosConfig],
})
export class AggregatedDataModule {}
