import { bff } from '../../estilo';

export interface Peca {
  id?: string;
  nome: string;
  categoria: string;
  marca: string;
  preco: number;
  estoque: number;
  compatibilidade?: string[];
  imagemUrl?: string;
  atributos?: Record<string, unknown>;
}

const base = `${bff}/pecas`;

export async function listarPecas(): Promise<Peca[]> {
  const r = await fetch(base);
  if (!r.ok) throw new Error('Não foi possível carregar as peças');
  return r.json();
}
export async function criarPeca(p: Peca): Promise<Peca> {
  const r = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
  if (!r.ok) throw new Error('Não foi possível salvar a peça');
  return r.json();
}
export async function atualizarPeca(id: string, p: Peca): Promise<Peca> {
  const r = await fetch(`${base}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
  if (!r.ok) throw new Error('Não foi possível atualizar a peça');
  return r.json();
}
export async function removerPeca(id: string): Promise<void> {
  const r = await fetch(`${base}/${id}`, { method: 'DELETE' });
  if (!r.ok) throw new Error('Não foi possível remover a peça');
}
