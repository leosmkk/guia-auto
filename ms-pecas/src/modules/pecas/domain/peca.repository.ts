import { Peca } from './peca.entity';

/** Token de injeção da porta (Clean Architecture: domínio define a interface, infraestrutura implementa). */
export const PECA_REPOSITORY = 'PECA_REPOSITORY';

export interface FiltrosPeca {
  categoria?: string;
  marca?: string;
}

export interface PecaRepository {
  criar(peca: Peca): Promise<Peca>;
  listar(filtros?: FiltrosPeca): Promise<Peca[]>;
  buscarPorId(id: string): Promise<Peca | null>;
  atualizar(id: string, dados: Partial<Peca>): Promise<Peca | null>;
  remover(id: string): Promise<boolean>;
}
