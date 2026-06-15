import { Inject, Injectable } from '@nestjs/common';
import { Peca } from '../../domain/peca.entity';
import { PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';
import { CriarPecaDto } from './criar-peca.dto';

@Injectable()
export class CriarPecaUseCase {
  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(dto: CriarPecaDto): Promise<Peca> {
    const peca = new Peca({
      nome: dto.nome,
      categoria: dto.categoria,
      marca: dto.marca,
      preco: dto.preco,
      estoque: dto.estoque,
      compatibilidade: dto.compatibilidade,
      imagemUrl: dto.imagemUrl,
      atributos: dto.atributos,
    });
    return this.repositorio.criar(peca);
  }
}
