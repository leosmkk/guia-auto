import { GestaoPedidos } from './features/pedidos/GestaoPedidos';

/** Módulo exposto via Module Federation para o shell. */
export default function PedidosApp() {
  return <GestaoPedidos />;
}
