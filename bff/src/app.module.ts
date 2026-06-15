import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AggregatedDataModule } from './modules/aggregated-data/aggregated-data.module';
import { PecasModule } from './modules/pecas/pecas.module';
import { PedidosModule } from './modules/pedidos/pedidos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PecasModule,
    PedidosModule,
    AggregatedDataModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
