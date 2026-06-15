import { ValueTransformer } from 'typeorm';

/** O driver mssql retorna DECIMAL como string; convertendo para number no mapeamento. */
export const decimalTransformer: ValueTransformer = {
  to: (valor?: number) => valor,
  from: (valor?: string | number) => (valor === null || valor === undefined ? valor : Number(valor)),
};
