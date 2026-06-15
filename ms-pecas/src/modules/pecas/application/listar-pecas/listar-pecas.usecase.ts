import { Inject, Injectable } from '@nestjs/common';
import { Peca } from '../../domain/peca.entity';
import { FiltrosPeca, PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';

@Injectable()
export class ListarPecasUseCase {
  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(filtros?: FiltrosPeca): Promise<Peca[]> {
    return this.repositorio.listar(filtros);
  }
}
