import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { STATUS_PEDIDO, StatusPedido } from '../../domain/pedido.entity';

export class AtualizarStatusDto {
  @ApiProperty({ enum: STATUS_PEDIDO, example: 'PAGO' })
  @IsIn(STATUS_PEDIDO as unknown as string[])
  status: StatusPedido;
}
