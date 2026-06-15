import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ServicosConfig } from '../config/servicos.config';

/** Adaptador HTTP para o MS Peças (MongoDB). */
@Injectable()
export class PecasClient {
  constructor(private readonly http: HttpService, private readonly cfg: ServicosConfig) {}

  private base() { return `${this.cfg.pecasUrl}/pecas`; }

  async listar(params?: { categoria?: string; marca?: string }) {
    const { data } = await firstValueFrom(this.http.get(this.base(), { params }));
    return data;
  }
  async buscar(id: string) {
    const { data } = await firstValueFrom(this.http.get(`${this.base()}/${id}`));
    return data;
  }
  async criar(body: unknown) {
    const { data } = await firstValueFrom(this.http.post(this.base(), body));
    return data;
  }
  async atualizar(id: string, body: unknown) {
    const { data } = await firstValueFrom(this.http.put(`${this.base()}/${id}`, body));
    return data;
  }
  async remover(id: string) {
    await firstValueFrom(this.http.delete(`${this.base()}/${id}`));
  }
}
