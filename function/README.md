# Guia Auto — Azure Function (análise de vendas)

Função **serverless** (HTTP Trigger) do projeto **Guia Auto**. Recebe peças e pedidos do BFF e devolve resumo financeiro, peça mais vendida e uma recomendação.

> **Aluno:** Leonardo Smijtink
>
> **URL (produção):** `https://func-guiaauto-fqagbkgnb0gthcc0.brazilsouth-01.azurewebsites.net/api/analise-vendas` (requer header `x-functions-key`)

## Arquitetura

| Padrão | Onde aparece |
|---|---|
| **Serverless** | Azure Functions, plano Consumption (HTTP Trigger, modelo de programação v4 — sem `function.json`). |
| **Separação de responsabilidades** | Núcleo de negócio puro em `src/core/analise.service.ts` (testável sem runtime); handler HTTP fino em `src/functions/analise-vendas.ts`. |
| **Testes unitários** | Jest cobrindo o núcleo (cálculos, regras de recomendação) e o handler (validação de payload, status codes). |

## Tecnologias

Node.js 20 · Azure Functions v4 · TypeScript · Jest

## Rodar localmente

```bash
npm install
cp local.settings.json.example local.settings.json
npm run build
npm start          # func start → http://localhost:7071/api/analise-vendas
```

Teste rápido:

```bash
curl -X POST http://localhost:7071/api/analise-vendas \
  -H "Content-Type: application/json" \
  -d '{"pecas":[{"id":"p1","nome":"Carburador","categoria":"alimentacao","preco":1850,"estoque":3}],
       "pedidos":[{"id":1,"status":"PAGO","total":1850,"itens":[{"pecaId":"p1","nomePeca":"Carburador","quantidade":1,"subtotal":1850}]}]}'
```

## Deploy no Azure

```bash
func azure functionapp publish func-guiaauto
```

A function key (`x-functions-key`) é gerada no portal e configurada no BFF como `FUNCTION_KEY`. Ver `guiaauto-setup-infra.md`, seção 4.

## Testes

```bash
npm test
```

## Contrato

**POST** `/api/analise-vendas` (authLevel: `function`)

Request: `{ pecas: PecaResumo[], pedidos: PedidoResumo[] }`
Response 200: `{ resumoFinanceiro, pecaMaisVendida, recomendacao, geradoEm }`

Tipos completos em `src/core/analise.types.ts`. Regras: faturamento ignora pedidos `CANCELADO`; recomendação `estoque-baixo` quando peça vendida tem estoque < 5; `oportunidade` aponta a categoria mais vendida; `sem-dados` sem vendas.
