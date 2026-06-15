import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class AppController {
  @Get('health')
  @ApiOperation({ summary: 'Health check do BFF' })
  health() {
    return { status: 'ok', servico: 'guiaauto-bff', timestamp: new Date().toISOString() };
  }
}
