import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AggregatedDataUseCase } from './aggregated-data.usecase';

@ApiTags('aggregated-data')
@Controller('aggregated-data')
export class AggregatedDataController {
  constructor(private readonly useCase: AggregatedDataUseCase) {}

  @Get()
  @ApiOperation({
    summary: 'Dados agregados das três origens (MongoDB + Azure SQL + Azure Function)',
    description:
      'Consulta MS Peças e MS Pedidos em paralelo, envia o consolidado para a Azure Function ' +
      'e retorna um único JSON. Endpoint obrigatório do projeto.',
  })
  obter() {
    return this.useCase.executar();
  }
}
