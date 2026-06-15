import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Peca } from '../domain/peca.entity';
import { FiltrosPeca, PecaRepository } from '../domain/peca.repository';
import { PecaDocument, PecaMongo } from './peca.schema';

/** Adaptador MongoDB da porta PecaRepository (Clean Architecture). */
@Injectable()
export class PecaMongoRepository implements PecaRepository {
  constructor(@InjectModel(PecaMongo.name) private readonly modelo: Model<PecaDocument>) {}

  async criar(peca: Peca): Promise<Peca> {
    const doc = await this.modelo.create({
      nome: peca.nome,
      categoria: peca.categoria,
      marca: peca.marca,
      preco: peca.preco,
      estoque: peca.estoque,
      compatibilidade: peca.compatibilidade,
      imagemUrl: peca.imagemUrl,
      atributos: peca.atributos,
    });
    return this.paraDominio(doc);
  }

  async listar(filtros?: FiltrosPeca): Promise<Peca[]> {
    const query: Record<string, unknown> = {};
    if (filtros?.categoria) query.categoria = filtros.categoria;
    if (filtros?.marca) query.marca = filtros.marca;
    const docs = await this.modelo.find(query).sort({ criadoEm: -1 }).exec();
    return docs.map((d) => this.paraDominio(d));
  }

  async buscarPorId(id: string): Promise<Peca | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await this.modelo.findById(id).exec();
    return doc ? this.paraDominio(doc) : null;
  }

  async atualizar(id: string, dados: Partial<Peca>): Promise<Peca | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await this.modelo
      .findByIdAndUpdate(id, { $set: dados }, { new: true, runValidators: true })
      .exec();
    return doc ? this.paraDominio(doc) : null;
  }

  async remover(id: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    const resultado = await this.modelo.findByIdAndDelete(id).exec();
    return resultado !== null;
  }

  /** Mapeia documento Mongoose -> entidade de domínio (isolamento de camadas). */
  private paraDominio(doc: PecaDocument): Peca {
    return new Peca({
      id: doc._id.toString(),
      nome: doc.nome,
      categoria: doc.categoria,
      marca: doc.marca,
      preco: doc.preco,
      estoque: doc.estoque,
      compatibilidade: doc.compatibilidade,
      imagemUrl: doc.imagemUrl,
      atributos: doc.atributos,
      criadoEm: doc.criadoEm,
      atualizadoEm: doc.atualizadoEm,
    });
  }
}
