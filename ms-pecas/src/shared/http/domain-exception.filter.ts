import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import {
  EstoqueInsuficienteError,
  PecaNaoEncontradaError,
} from '../../modules/pecas/domain/peca.errors';

/**
 * Traduz erros de domínio em respostas HTTP, mantendo o domínio
 * livre de dependências de framework (Clean Architecture).
 */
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

    if (excecao instanceof PecaNaoEncontradaError) {
      return resposta.status(404).json({ statusCode: 404, message: excecao.message });
    }

    if (excecao instanceof EstoqueInsuficienteError) {
      return resposta.status(409).json({ statusCode: 409, message: excecao.message });
    }

    this.logger.error(excecao);
    return resposta.status(500).json({ statusCode: 500, message: 'Erro interno do servidor' });
  }
}
