import { Inject, Injectable } from '@nestjs/common';
import { Peca } from '../../domain/peca.entity';
import { PecaNaoEncontradaError } from '../../domain/peca.errors';
import { PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';

@Injectable()
export class BuscarPecaUseCase {
  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(id: string): Promise<Peca> {
    const peca = await this.repositorio.buscarPorId(id);
    if (!peca) throw new PecaNaoEncontradaError(id);
    return peca;
  }
}
