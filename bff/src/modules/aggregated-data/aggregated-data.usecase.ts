import { Injectable, Logger } from '@nestjs/common';
import { FunctionClient } from '../../shared/http/function.client';
import { PecasClient } from '../../shared/http/pecas.client';
import { PedidosClient } from '../../shared/http/pedidos.client';

/**
 * Slice central do BFF: agrega dados de três origens (MongoDB, Azure SQL,
 * Azure Function) em um único JSON. Aplica graceful degradation — se a
 * Function falhar, devolve a análise como indisponível em vez de derrubar
 * o endpoint inteiro (requisito de qualidade — Arc42 seção 10).
 */
@Injectable()
export class AggregatedDataUseCase {
  private readonly logger = new Logger(AggregatedDataUseCase.name);

  constructor(
    private readonly pecasClient: PecasClient,
    private readonly pedidosClient: PedidosClient,
    private readonly functionClient: FunctionClient,
  ) {}

  async executar() {
    // 1. Consulta MS Peças e MS Pedidos em paralelo.
    const [pecas, pedidos] = await Promise.all([
      this.pecasClient.listar(),
      this.pedidosClient.listar(),
    ]);

    // 2. Envia o consolidado para a Function calcular a análise.
    let analise: unknown = null;
    let analiseOrigem: Record<string, unknown> = {
      origem: 'Azure Function',
      servico: 'analise-vendas',
    };
    try {
      analise = await this.functionClient.analisar({
        pecas: this.resumirPecas(pecas),
        pedidos: this.resumirPedidos(pedidos),
      });
    } catch (erro) {
      this.logger.error(`Function indisponível, degradando resposta: ${erro}`);
      analiseOrigem = { ...analiseOrigem, erro: 'indisponível' };
    }

    // 3. Monta o JSON agregado único.
    return {
      fonteDados: {
        pecas: { origem: 'MongoDB Atlas', servico: 'guiaauto-ms-pecas', total: pecas.length },
        pedidos: { origem: 'Azure SQL', servico: 'guiaauto-ms-pedidos', total: pedidos.length },
        analise: analiseOrigem,
      },
      pecas,
      pedidos,
      analise,
      geradoEm: new Date().toISOString(),
    };
  }

  private resumirPecas(pecas: any[]) {
    return (pecas ?? []).map((p) => ({
      id: p.id,
      nome: p.nome,
      categoria: p.categoria,
      preco: p.preco,
      estoque: p.estoque,
    }));
  }

  private resumirPedidos(pedidos: any[]) {
    return (pedidos ?? []).map((p) => ({
      id: p.id,
      status: p.status,
      total: p.total,
      itens: (p.itens ?? []).map((i: any) => ({
        pecaId: i.pecaId,
        nomePeca: i.nomePeca,
        quantidade: i.quantidade,
        subtotal: i.subtotal,
      })),
    }));
  }
}
