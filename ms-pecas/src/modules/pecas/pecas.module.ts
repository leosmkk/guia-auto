import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceBusConsumer } from '../../shared/messaging/service-bus.consumer';
import { AtualizarPecaUseCase } from './application/atualizar-peca/atualizar-peca.usecase';
import { BaixarEstoqueUseCase } from './application/baixar-estoque/baixar-estoque.usecase';
import { BuscarPecaUseCase } from './application/buscar-peca/buscar-peca.usecase';
import { CriarPecaUseCase } from './application/criar-peca/criar-peca.usecase';
import { ListarPecasUseCase } from './application/listar-pecas/listar-pecas.usecase';
import { RemoverPecaUseCase } from './application/remover-peca/remover-peca.usecase';
import { PecaMongoRepository } from './infrastructure/peca.mongo.repository';
import { PecaMongo, PecaSchema } from './infrastructure/peca.schema';
import { PECA_REPOSITORY } from './domain/peca.repository';
import { PecasController } from './presentation/pecas.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: PecaMongo.name, schema: PecaSchema }])],
  controllers: [PecasController],
  providers: [
    { provide: PECA_REPOSITORY, useClass: PecaMongoRepository },
    CriarPecaUseCase,
    ListarPecasUseCase,
    BuscarPecaUseCase,
    AtualizarPecaUseCase,
    RemoverPecaUseCase,
    BaixarEstoqueUseCase,
    ServiceBusConsumer,
  ],
})
export class PecasModule {}
