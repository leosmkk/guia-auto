import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { analisarVendas } from '../core/analise.service';
import { AnaliseRequest } from '../core/analise.types';

/**
 * HTTP Trigger (Serverless): recebe peças + pedidos do BFF e devolve
 * resumo financeiro, peça mais vendida e recomendação.
 * authLevel 'function' → exige a function key no header x-functions-key.
 */
export async function analiseVendas(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  context.log('analise-vendas invocada');

  let body: AnaliseRequest;
  try {
    body = (await request.json()) as AnaliseRequest;
  } catch {
    return { status: 400, jsonBody: { erro: 'Corpo da requisição não é um JSON válido' } };
  }

  if (!body || !Array.isArray(body.pecas) || !Array.isArray(body.pedidos)) {
    return {
      status: 400,
      jsonBody: { erro: 'Payload inválido: "pecas" e "pedidos" devem ser arrays' },
    };
  }

  const resultado = analisarVendas(body);
  return { status: 200, jsonBody: resultado };
}

app.http('analise-vendas', {
  methods: ['POST'],
  authLevel: 'function',
  route: 'analise-vendas',
  handler: analiseVendas,
});
