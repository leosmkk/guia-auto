import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AtualizarStatusDto } from '../application/atualizar-status/atualizar-status.dto';
import { AtualizarStatusUseCase } from '../application/atualizar-status/atualizar-status.usecase';
import { BuscarPedidoUseCase } from '../application/buscar-pedido/buscar-pedido.usecase';
import { CancelarPedidoUseCase } from '../application/cancelar-pedido/cancelar-pedido.usecase';
import { CriarPedidoDto } from '../application/criar-pedido/criar-pedido.dto';
import { CriarPedidoUseCase } from '../application/criar-pedido/criar-pedido.usecase';
import { ListarPedidosUseCase } from '../application/listar-pedidos/listar-pedidos.usecase';
import { Pedido } from '../domain/pedido.entity';

@ApiTags('pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly criarPedido: CriarPedidoUseCase,
    private readonly listarPedidos: ListarPedidosUseCase,
    private readonly buscarPedido: BuscarPedidoUseCase,
    private readonly atualizarStatus: AtualizarStatusUseCase,
    private readonly cancelarPedido: CancelarPedidoUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Criar pedido (publica o evento pedido.criado — EDA)' })
  @ApiResponse({ status: 201, description: 'Pedido criado' })
  async criar(@Body() dto: CriarPedidoDto) {
    return this.apresentar(await this.criarPedido.executar(dto));
  }

  @Get()
  @ApiOperation({ summary: 'Listar pedidos' })
  async listar() {
    return (await this.listarPedidos.executar()).map((p) => this.apresentar(p));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar pedido por id (com itens)' })
  @ApiResponse({ status: 404, description: 'Pedido não encontrado' })
  async buscar(@Param('id', ParseIntPipe) id: number) {
    return this.apresentar(await this.buscarPedido.executar(id));
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualizar status (máquina de estados validada no domínio)' })
  @ApiResponse({ status: 422, description: 'Transição de status inválida' })
  async atualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: AtualizarStatusDto) {
    return this.apresentar(await this.atualizarStatus.executar(id, dto.status));
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar pedido (soft delete -> status CANCELADO)' })
  @ApiResponse({ status: 422, description: 'Pedido não pode mais ser cancelado' })
  async cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.apresentar(await this.cancelarPedido.executar(id));
  }

  /** Presenter: serializa a entidade incluindo os getters calculados (total, subtotal). */
  private apresentar(pedido: Pedido) {
    return {
      id: pedido.id,
      cliente: pedido.cliente,
      status: pedido.status,
      total: pedido.total,
      itens: pedido.itens.map((i) => ({
        id: i.id,
        pecaId: i.pecaId,
        nomePeca: i.nomePeca,
        quantidade: i.quantidade,
        precoUnitario: i.precoUnitario,
        subtotal: i.subtotal,
      })),
      criadoEm: pedido.criadoEm,
      atualizadoEm: pedido.atualizadoEm,
    };
  }
}
