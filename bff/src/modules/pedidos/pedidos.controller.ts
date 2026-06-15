import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PedidosClient } from '../../shared/http/pedidos.client';

/** Proxy CRUD de pedidos. */
@ApiTags('pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly client: PedidosClient) {}

  @Get()
  @ApiOperation({ summary: 'Listar pedidos (proxy → MS Pedidos)' })
  listar() { return this.client.listar(); }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar pedido (proxy → MS Pedidos)' })
  buscar(@Param('id', ParseIntPipe) id: number) { return this.client.buscar(id); }

  @Post()
  @ApiOperation({ summary: 'Criar pedido (proxy → MS Pedidos; dispara EDA)' })
  criar(@Body() body: unknown) { return this.client.criar(body); }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualizar status (proxy → MS Pedidos)' })
  atualizarStatus(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.client.atualizarStatus(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar pedido (proxy → MS Pedidos)' })
  cancelar(@Param('id', ParseIntPipe) id: number) { return this.client.cancelar(id); }
}
