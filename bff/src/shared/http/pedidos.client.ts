import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ServicosConfig } from '../config/servicos.config';

/** Adaptador HTTP para o MS Pedidos (Azure SQL). */
@Injectable()
export class PedidosClient {
  constructor(private readonly http: HttpService, private readonly cfg: ServicosConfig) {}

  private base() { return `${this.cfg.pedidosUrl}/pedidos`; }

  async listar() {
    const { data } = await firstValueFrom(this.http.get(this.base()));
    return data;
  }
  async buscar(id: number) {
    const { data } = await firstValueFrom(this.http.get(`${this.base()}/${id}`));
    return data;
  }
  async criar(body: unknown) {
    const { data } = await firstValueFrom(this.http.post(this.base(), body));
    return data;
  }
  async atualizarStatus(id: number, body: unknown) {
    const { data } = await firstValueFrom(this.http.patch(`${this.base()}/${id}/status`, body));
    return data;
  }
  async cancelar(id: number) {
    const { data } = await firstValueFrom(this.http.delete(`${this.base()}/${id}`));
    return data;
  }
}
