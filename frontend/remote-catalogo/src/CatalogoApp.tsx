import { CatalogoPecas } from './features/pecas/CatalogoPecas';

/** Módulo exposto via Module Federation para o shell. */
export default function CatalogoApp() {
  return <CatalogoPecas />;
}
