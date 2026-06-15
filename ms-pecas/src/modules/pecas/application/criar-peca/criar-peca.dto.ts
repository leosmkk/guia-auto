import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export const CATEGORIAS = [
  'motor',
  'alimentacao',
  'suspensao',
  'freios',
  'eletrica',
  'lataria',
  'interior',
] as const;

export class CriarPecaDto {
  @ApiProperty({ example: 'Carburador Weber 446 duplo' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ enum: CATEGORIAS, example: 'alimentacao' })
  @IsIn(CATEGORIAS as unknown as string[])
  categoria: string;

  @ApiProperty({ example: 'Weber' })
  @IsString()
  @IsNotEmpty()
  marca: string;

  @ApiProperty({ example: 1850.0, minimum: 0 })
  @IsNumber()
  @Min(0)
  preco: number;

  @ApiProperty({ example: 4, minimum: 0 })
  @IsInt()
  @Min(0)
  estoque: number;

  @ApiPropertyOptional({ example: ['Opala 4cc', 'Opala 6cc', 'Caravan'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  compatibilidade?: string[];

  @ApiPropertyOptional({
    description: 'URL da imagem da peça',
    example: 'https://exemplo.com/carburador.jpg',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
  imagemUrl?: string;

  @ApiPropertyOptional({
    description: 'Atributos livres por tipo de peça (schema flexível — MongoDB)',
    example: { bocas: 2, giclagem: 'original', recondicionado: true },
  })
  @IsOptional()
  @IsObject()
  atributos?: Record<string, unknown>;
}
