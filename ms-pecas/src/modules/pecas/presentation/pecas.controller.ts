import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AtualizarPecaDto } from '../application/atualizar-peca/atualizar-peca.dto';
import { AtualizarPecaUseCase } from '../application/atualizar-peca/atualizar-peca.usecase';
import { BuscarPecaUseCase } from '../application/buscar-peca/buscar-peca.usecase';
import { CriarPecaDto } from '../application/criar-peca/criar-peca.dto';
import { CriarPecaUseCase } from '../application/criar-peca/criar-peca.usecase';
import { ListarPecasUseCase } from '../application/listar-pecas/listar-pecas.usecase';
import { RemoverPecaUseCase } from '../application/remover-peca/remover-peca.usecase';

@ApiTags('pecas')
@Controller('pecas')
export class PecasController {
  constructor(
    private readonly criarPeca: CriarPecaUseCase,
    private readonly listarPecas: ListarPecasUseCase,
    private readonly buscarPeca: BuscarPecaUseCase,
    private readonly atualizarPeca: AtualizarPecaUseCase,
    private readonly removerPeca: RemoverPecaUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Criar peça' })
  @ApiResponse({ status: 201, description: 'Peça criada' })
  criar(@Body() dto: CriarPecaDto) {
    return this.criarPeca.executar(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar peças (com filtros opcionais)' })
  @ApiQuery({ name: 'categoria', required: false })
  @ApiQuery({ name: 'marca', required: false })
  listar(@Query('categoria') categoria?: string, @Query('marca') marca?: string) {
    return this.listarPecas.executar({ categoria, marca });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar peça por id' })
  @ApiResponse({ status: 404, description: 'Peça não encontrada' })
  buscar(@Param('id') id: string) {
    return this.buscarPeca.executar(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar peça' })
  @ApiResponse({ status: 404, description: 'Peça não encontrada' })
  atualizar(@Param('id') id: string, @Body() dto: AtualizarPecaDto) {
    return this.atualizarPeca.executar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remover peça' })
  @ApiResponse({ status: 204, description: 'Peça removida' })
  @ApiResponse({ status: 404, description: 'Peça não encontrada' })
  remover(@Param('id') id: string) {
    return this.removerPeca.executar(id);
  }
}
