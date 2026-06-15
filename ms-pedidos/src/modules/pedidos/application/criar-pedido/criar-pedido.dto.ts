import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class ItemPedidoDto {
  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0d', description: 'Id da peça no MS Peças (MongoDB)' })
  @IsString()
  @IsNotEmpty()
  pecaId: string;

  @ApiProperty({ example: 'Carburador Weber 446 duplo', description: 'Snapshot do nome' })
  @IsString()
  @IsNotEmpty()
  nomePeca: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  quantidade: number;

  @ApiProperty({ example: 1850.0, minimum: 0, description: 'Snapshot do preço no momento da compra' })
  @IsNumber()
  @Min(0)
  precoUnitario: number;
}

export class CriarPedidoDto {
  @ApiProperty({ example: 'Leonardo Smijtink' })
  @IsString()
  @IsNotEmpty()
  cliente: string;

  @ApiProperty({ type: [ItemPedidoDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}
