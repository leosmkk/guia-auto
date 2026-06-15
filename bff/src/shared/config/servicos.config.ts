import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ServicosConfig {
  constructor(private readonly config: ConfigService) {}
  get pecasUrl(): string { return this.config.getOrThrow<string>('PECAS_URL'); }
  get pedidosUrl(): string { return this.config.getOrThrow<string>('PEDIDOS_URL'); }
  get functionUrl(): string { return this.config.getOrThrow<string>('FUNCTION_URL'); }
  get functionKey(): string | undefined { return this.config.get<string>('FUNCTION_KEY'); }
}
