import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { AxiosError } from 'axios';
import { Response } from 'express';

/**
 * Traduz falhas dos serviços downstream (axios) em respostas HTTP do BFF,
 * preservando status e mensagem originais quando disponíveis.
 */
@Catch()
export class DownstreamExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DownstreamExceptionFilter.name);

  catch(excecao: unknown, host: ArgumentsHost) {
    const resposta = host.switchToHttp().getResponse<Response>();

    if (excecao instanceof HttpException) {
      const corpo = excecao.getResponse();
      return resposta.status(excecao.getStatus()).json(
        typeof corpo === 'string' ? { statusCode: excecao.getStatus(), message: corpo } : corpo,
      );
    }

    const axiosErr = excecao as AxiosError;
    if (axiosErr?.isAxiosError) {
      const status = axiosErr.response?.status ?? 502;
      const corpo = axiosErr.response?.data ?? {
        statusCode: 502,
        message: 'Serviço downstream indisponível',
      };
      this.logger.error(`Falha downstream (${status}): ${axiosErr.config?.url}`);
      return resposta.status(status).json(corpo);
    }

    this.logger.error(excecao);
    return resposta.status(500).json({ statusCode: 500, message: 'Erro interno do BFF' });
  }
}
