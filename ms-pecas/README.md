# Guia Auto — MS Peças (Catálogo)

Microserviço de **catálogo de peças automotivas** do projeto **Guia Auto** (PJBL — Arquitetura de Software).

> **Aluno:** Leonardo Smijtink
>
> **Docker Hub:** `https://hub.docker.com/r/leosmkk/guiaauto-ms-pecas`
>
> **Outros serviços (neste monorepo):** `../bff` · `../ms-pedidos` · `../function` · `../frontend`

## Arquitetura

Este serviço aplica os seguintes estilos/padrões da disciplina:

| Padrão | Onde aparece |
|---|---|
| **Clean Architecture** | Camadas `domain` (entidade + portas, sem nenhuma dependência de framework), `application` (use cases), `infrastructure` (Mongoose), `presentation` (controller). A regra de dependência é verificada automaticamente por testes de arquitetura. |
| **Vertical Slice** | Cada feature vive em sua própria pasta em `application/` (criar-peca, listar-pecas, buscar-peca, atualizar-peca, remover-peca, baixar-estoque), atravessando as camadas de forma coesa. |
| **Database per Service** | MongoDB Atlas exclusivo deste serviço (`guiaauto_pecas`). Nenhum outro serviço acessa este banco. |
| **Event-Driven Architecture** | Consome o evento `pedido.criado` (fila `pedido-criado` no Azure Service Bus) publicado pelo MS Pedidos e executa a baixa de estoque de forma assíncrona. |
| **Testes unitários** | Jest — domínio e use cases testados com repositório mockado. |
| **Testes de arquitetura** | dependency-cruiser — regras de dependência entre camadas (ex.: `domain` não pode importar `infrastructure`). |

### Por que MongoDB neste serviço?

Peças automotivas têm **atributos heterogêneos** (um carburador tem `bocas` e `giclagem`; um amortecedor tem `lado` e `tipo`). O campo `atributos` é um documento livre — schema flexível é a justificativa técnica do modelo documental.

## Tecnologias

- Node.js 20 · NestJS 10 · TypeScript
- MongoDB Atlas (Mongoose / @nestjs/mongoose)
- Azure Service Bus (@azure/service-bus)
- Swagger (@nestjs/swagger)
- Jest (testes unitários) · dependency-cruiser (testes de arquitetura)
- Docker

## Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com sua connection string do MongoDB Atlas
# (SERVICE_BUS_CONNECTION_STRING é opcional — sem ela o serviço sobe sem o consumer)

# 3. (Opcional) Popular o catálogo com dados de demonstração
npm run seed

# 4. Subir em modo desenvolvimento
npm run start:dev
```

Serviço disponível em `http://localhost:3001`.

### Com Docker

```bash
docker build -t leosmkk/guiaauto-ms-pecas:v1 .
docker run --env-file .env -p 3001:3001 leosmkk/guiaauto-ms-pecas:v1

# Publicação no Docker Hub
docker push leosmkk/guiaauto-ms-pecas:v1
```

## Como rodar os testes

```bash
npm test          # testes unitários (domínio + use cases)
npm run test:cov  # com cobertura
npm run test:arch # testes de arquitetura (dependency-cruiser)
```

> `npm test` também executa o teste de arquitetura via `test/architecture/dependency-rules.spec.ts`.

## Swagger

Com o serviço rodando: **http://localhost:3001/docs**

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | `/pecas` | Criar peça |
| GET | `/pecas?categoria=&marca=` | Listar peças |
| GET | `/pecas/:id` | Buscar peça |
| PUT | `/pecas/:id` | Atualizar peça |
| DELETE | `/pecas/:id` | Remover peça |
| GET | `/health` | Health check |

O slice `baixar-estoque` **não possui rota HTTP** — é acionado pelo consumer do Service Bus (EDA).

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `PORT` | não (default 3001) | Porta HTTP |
| `MONGODB_URI` | sim | Connection string do MongoDB Atlas |
| `SERVICE_BUS_CONNECTION_STRING` | não | Connection string do Azure Service Bus (EDA) |
| `SERVICE_BUS_QUEUE` | não (default `pedido-criado`) | Nome da fila |

## Estrutura

```
src/
├── modules/pecas/
│   ├── domain/          # entidade Peca, erros e porta PecaRepository (puro)
│   ├── application/     # vertical slices (use cases + DTOs + testes)
│   ├── infrastructure/  # schema Mongoose + adaptador do repositório
│   └── presentation/    # controller REST + Swagger
├── shared/
│   ├── http/            # filtro que traduz erros de domínio em HTTP
│   └── messaging/       # consumer do Azure Service Bus (EDA)
└── main.ts              # bootstrap + Swagger
```
