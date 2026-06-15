import { Inject, Injectable } from '@nestjs/common';
import { Peca } from '../../domain/peca.entity';
import { PecaNaoEncontradaError } from '../../domain/peca.errors';
import { PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';
import { AtualizarPecaDto } from './atualizar-peca.dto';

@Injectable()
export class AtualizarPecaUseCase {
  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(id: string, dto: AtualizarPecaDto): Promise<Peca> {
    const atualizada = await this.repositorio.atualizar(id, dto);
    if (!atualizada) throw new PecaNaoEncontradaError(id);
    return atualizada;
  }
}
