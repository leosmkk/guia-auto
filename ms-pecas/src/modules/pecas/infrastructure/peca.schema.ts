import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';

export type PecaDocument = HydratedDocument<PecaMongo>;

@Schema({
  collection: 'pecas',
  timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
})
export class PecaMongo {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, index: true })
  categoria: string;

  @Prop({ required: true })
  marca: string;

  @Prop({ required: true, min: 0 })
  preco: number;

  @Prop({ required: true, min: 0, default: 0 })
  estoque: number;

  @Prop({ type: [String], default: [] })
  compatibilidade: string[];

  @Prop({ type: String })
  imagemUrl?: string;

  /** Schema flexível: a razão técnica de usar MongoDB neste serviço. */
  @Prop({ type: SchemaTypes.Mixed, default: {} })
  atributos: Record<string, unknown>;

  criadoEm?: Date;
  atualizadoEm?: Date;
}

export const PecaSchema = SchemaFactory.createForClass(PecaMongo);

// Índices de consulta do catálogo
PecaSchema.index({ categoria: 1, marca: 1 });
PecaSchema.index({ nome: 'text' });
