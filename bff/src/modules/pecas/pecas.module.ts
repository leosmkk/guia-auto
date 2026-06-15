import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ServicosConfig } from '../../shared/config/servicos.config';
import { PecasClient } from '../../shared/http/pecas.client';
import { PecasController } from './pecas.controller';

@Module({
  imports: [HttpModule],
  controllers: [PecasController],
  providers: [PecasClient, ServicosConfig],
})
export class PecasModule {}
