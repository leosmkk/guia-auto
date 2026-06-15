import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { ItemPedidoOrm } from './modules/pedidos/infrastructure/item-pedido.orm-entity';
import { PedidoOrm } from './modules/pedidos/infrastructure/pedido.orm-entity';
import { PedidosModule } from './modules/pedidos/pedidos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mssql',
        host: config.getOrThrow<string>('SQL_HOST'),
        port: Number(config.get('SQL_PORT') ?? 1433),
        username: config.getOrThrow<string>('SQL_USER'),
        password: config.getOrThrow<string>('SQL_PASSWORD'),
        database: config.getOrThrow<string>('SQL_DATABASE'),
        entities: [PedidoOrm, ItemPedidoOrm],
        // Em dev o TypeORM cria as tabelas; em produção seria migration (débito documentado).
        synchronize: config.get('SQL_SYNCHRONIZE') === 'true',
        options: { encrypt: true }, // exigido pelo Azure SQL
      }),
    }),
    PedidosModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
