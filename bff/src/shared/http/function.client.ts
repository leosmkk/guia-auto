import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ServicosConfig } from '../config/servicos.config';

/** Adaptador HTTP para a Azure Function de análise de vendas. */
@Injectable()
export class FunctionClient {
  private readonly logger = new Logger(FunctionClient.name);

  constructor(private readonly http: HttpService, private readonly cfg: ServicosConfig) {}

  async analisar(payload: { pecas: unknown[]; pedidos: unknown[] }) {
    const headers: Record<string, string> = {};
    if (this.cfg.functionKey) headers['x-functions-key'] = this.cfg.functionKey;
    const { data } = await firstValueFrom(
      this.http.post(this.cfg.functionUrl, payload, { headers }),
    );
    return data;
  }
}
