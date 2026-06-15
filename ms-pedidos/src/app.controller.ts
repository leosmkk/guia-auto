import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class AppController {
  @Get('health')
  @ApiOperation({ summary: 'Health check do serviço' })
  health() {
    return { status: 'ok', servico: 'guiaauto-ms-pedidos', timestamp: new Date().toISOString() };
  }
}
