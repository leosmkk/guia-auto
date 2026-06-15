import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PecasClient } from '../../shared/http/pecas.client';

/** Proxy CRUD de peças: o frontend só fala com o BFF, nunca com o MS direto. */
@ApiTags('pecas')
@Controller('pecas')
export class PecasController {
  constructor(private readonly client: PecasClient) {}

  @Get()
  @ApiOperation({ summary: 'Listar peças (proxy → MS Peças)' })
  listar(@Query('categoria') categoria?: string, @Query('marca') marca?: string) {
    return this.client.listar({ categoria, marca });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar peça (proxy → MS Peças)' })
  buscar(@Param('id') id: string) {
    return this.client.buscar(id);
  }

  @Post()
  @ApiOperation({ summary: 'Criar peça (proxy → MS Peças)' })
  criar(@Body() body: unknown) {
    return this.client.criar(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar peça (proxy → MS Peças)' })
  atualizar(@Param('id') id: string, @Body() body: unknown) {
    return this.client.atualizar(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remover peça (proxy → MS Peças)' })
  remover(@Param('id') id: string) {
    return this.client.remover(id);
  }
}
