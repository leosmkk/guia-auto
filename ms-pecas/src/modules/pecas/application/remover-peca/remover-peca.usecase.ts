import { Inject, Injectable } from '@nestjs/common';
import { PecaNaoEncontradaError } from '../../domain/peca.errors';
import { PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';

@Injectable()
export class RemoverPecaUseCase {
  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(id: string): Promise<void> {
    const removida = await this.repositorio.remover(id);
    if (!removida) throw new PecaNaoEncontradaError(id);
  }
}
