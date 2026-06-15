import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import {
  PedidoNaoEncontradoError,
  PedidoSemItensError,
  TransicaoStatusInvalidaError,
} from '../../modules/pedidos/domain/pedido.errors';

/** Traduz erros de domínio em respostas HTTP (domínio livre de framework). */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(excecao: unknown, host: ArgumentsHost) {
    const resposta = host.switchToHttp().getResponse<Response>();

    if (excecao instanceof HttpException) {
      const corpo = excecao.getResponse();
      return resposta
        .status(excecao.getStatus())
        .json(typeof corpo === 'string' ? { statusCode: excecao.getStatus(), message: corpo } : corpo);
    }

    if (excecao instanceof PedidoNaoEncontradoError) {
      return resposta.status(404).json({ statusCode: 404, message: excecao.message });
    }

    if (excecao instanceof TransicaoStatusInvalidaError || excecao instanceof PedidoSemItensError) {
      return resposta.status(422).json({ statusCode: 422, message: excecao.message });
    }

    this.logger.error(excecao);
    return resposta.status(500).json({ statusCode: 500, message: 'Erro interno do servidor' });
  }
}
