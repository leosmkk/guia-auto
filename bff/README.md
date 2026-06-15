# Guia Auto — BFF (Backend for Frontend)

Entrada única do microfrontend no projeto **Guia Auto**. Fica atrás do AWS API Gateway, faz proxy dos CRUDs e agrega três origens de dados.

> **Aluno:** Leonardo Smijtink
>
> **Docker Hub:** `https://hub.docker.com/r/leosmkk/guiaauto-bff`
>
> **Outros serviços (neste monorepo):** `../ms-pecas` · `../ms-pedidos` · `../function` · `../frontend`

## Arquitetura

| Padrão | Onde aparece |
|---|---|
| **Backend for Frontend** | Única porta de entrada do microfrontend; o frontend nunca fala com os microservices diretamente. |
| **API Gateway** | O BFF roda atrás do AWS API Gateway (HTTP API). Ver `guiaauto-setup-infra.md` seção 6. |
| **Agregação** | `GET /api/aggregated-data` consulta MS Peças + MS Pedidos em paralelo, envia o consolidado à Azure Function e retorna um JSON único. |
| **Clean Architecture (pragmática)** | O BFF não tem domínio próprio (é orquestração). O slice `aggregated-data` tem use case isolado e testável; os clients HTTP são os adaptadores de infraestrutura em `shared/http`. |
| **Vertical Slice** | Cada responsabilidade em seu módulo: `pecas` e `pedidos` (proxy) e `aggregated-data` (agregação). |
| **Resiliência (graceful degradation)** | Se a Function falhar, `/aggregated-data` retorna `analise: null` e marca a origem como indisponível, sem derrubar o endpoint (Arc42 seção 10). |
| **Testes unitários + arquitetura** | Jest (incl. teste de degradação) + dependency-cruiser (features não se acoplam; `shared` não depende de `modules`). |

## Tecnologias

Node.js 20 · NestJS 10 · @nestjs/axios · Swagger · Jest · dependency-cruiser · Docker

## Rodar localmente

```bash
npm install
cp .env.example .env   # ajuste PECAS_URL, PEDIDOS_URL, FUNCTION_URL, FUNCTION_KEY
npm run start:dev
```

BFF em `http://localhost:3000` (prefixo `/api`). Requer MS Peças (3001), MS Pedidos (3002) e Function (7071) no ar — ou use o `docker-compose.yml` da raiz do projeto.

### Com Docker

```bash
docker build -t leosmkk/guiaauto-bff:v1 .
docker run --env-file .env -p 3000:3000 leosmkk/guiaauto-bff:v1
docker push leosmkk/guiaauto-bff:v1
```

## Testes

```bash
npm test          # unitários + arquitetura
npm run test:arch # somente regras de arquitetura
```

## Swagger

**http://localhost:3000/docs**

## Endpoints

| Método | Rota | Destino |
|---|---|---|
| GET | `/api/aggregated-data` | **MongoDB + Azure SQL + Function** (JSON único) |
| GET/POST/PUT/DELETE | `/api/pecas[...]` | proxy → MS Peças |
| GET/POST/PATCH/DELETE | `/api/pedidos[...]` | proxy → MS Pedidos |
| GET | `/api/health` | health check |

### Exemplo de resposta — GET /api/aggregated-data

```json
{
  "fonteDados": {
    "pecas":   { "origem": "MongoDB Atlas", "servico": "guiaauto-ms-pecas", "total": 2 },
    "pedidos": { "origem": "Azure SQL",     "servico": "guiaauto-ms-pedidos", "total": 1 },
    "analise": { "origem": "Azure Function", "servico": "analise-vendas" }
  },
  "pecas": [ ... ],
  "pedidos": [ ... ],
  "analise": {
    "resumoFinanceiro": { "totalFaturado": 1940, "ticketMedio": 1940, "totalPedidos": 1, "pedidosPorStatus": { "PAGO": 1 } },
    "pecaMaisVendida": { "pecaId": "p2", "nome": "Junta do coletor", "quantidadeVendida": 2 },
    "recomendacao": { "tipo": "estoque-baixo", "mensagem": "...", "pecas": ["p1"] }
  },
  "geradoEm": "2026-06-11T12:14:45.245Z"
}
```

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `PORT` | não (default 3000) | Porta HTTP |
| `PECAS_URL` | sim | URL do MS Peças |
| `PEDIDOS_URL` | sim | URL do MS Pedidos |
| `FUNCTION_URL` | sim | URL da Azure Function |
| `FUNCTION_KEY` | não | Key da Function (header `x-functions-key`) |
