import { bff } from '../../estilo';

export interface ItemPedido {
  pecaId: string;
  nomePeca: string;
  quantidade: number;
  precoUnitario: number;
  subtotal?: number;
}
export interface Pedido {
  id?: number;
  cliente: string;
  status?: string;
  total?: number;
  itens: ItemPedido[];
}
export interface Peca { id: string; nome: string; preco: number; }

export async function listarPedidos(): Promise<Pedido[]> {
  const r = await fetch(`${bff}/pedidos`);
  if (!r.ok) throw new Error('Não foi possível carregar os pedidos');
  return r.json();
}
export async function listarPecas(): Promise<Peca[]> {
  const r = await fetch(`${bff}/pecas`);
  if (!r.ok) throw new Error('Não foi possível carregar as peças');
  return r.json();
}
export async function criarPedido(p: Pedido): Promise<Pedido> {
  const r = await fetch(`${bff}/pedidos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
  if (!r.ok) throw new Error('Não foi possível criar o pedido');
  return r.json();
}
export async function atualizarStatus(id: number, status: string): Promise<Pedido> {
  const r = await fetch(`${bff}/pedidos/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
  if (!r.ok) throw new Error('Transição de status não permitida');
  return r.json();
}
export async function cancelarPedido(id: number): Promise<void> {
  const r = await fetch(`${bff}/pedidos/${id}`, { method: 'DELETE' });
  if (!r.ok) throw new Error('Não foi possível cancelar o pedido');
}
