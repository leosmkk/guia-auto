import { Inject, Injectable, Logger } from '@nestjs/common';
import { PECA_REPOSITORY, PecaRepository } from '../../domain/peca.repository';

export interface BaixarEstoqueComando {
  pecaId: string;
  quantidade: number;
}

/**
 * Slice acionado pelo consumer do Azure Service Bus quando chega o evento
 * pedido.criado (EDA). Não possui rota HTTP.
 */
@Injectable()
export class BaixarEstoqueUseCase {
  private readonly logger = new Logger(BaixarEstoqueUseCase.name);

  constructor(@Inject(PECA_REPOSITORY) private readonly repositorio: PecaRepository) {}

  async executar(comando: BaixarEstoqueComando): Promise<void> {
    const peca = await this.repositorio.buscarPorId(comando.pecaId);
    if (!peca) {
      // Resiliência de consumer: evento referenciando peça inexistente é registrado e descartado.
      this.logger.warn(`Evento ignorado: peça ${comando.pecaId} não encontrada`);
      return;
    }
    peca.baixarEstoque(comando.quantidade);
    await this.repositorio.atualizar(comando.pecaId, { estoque: peca.estoque });
    this.logger.log(
      `Estoque da peça "${peca.nome}" baixado em ${comando.quantidade} (restam ${peca.estoque})`,
    );
  }
}
