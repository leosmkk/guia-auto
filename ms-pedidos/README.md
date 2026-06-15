# Guia Auto — MS Pedidos

Microserviço de **pedidos** do projeto **Guia Auto** (PJBL — Arquitetura de Software).

> **Aluno:** Leonardo Smijtink
>
> **Docker Hub:** `https://hub.docker.com/r/leosmkk/guiaauto-ms-pedidos`
>
> **Outros serviços (neste monorepo):** `../bff` · `../ms-pecas` · `../function` · `../frontend`

## Arquitetura

| Padrão | Onde aparece |
|---|---|
| **Clean Architecture** | `domain` (entidades `Pedido`/`ItemPedido` com máquina de estados e cálculo de total, portas `PedidoRepository` e `PedidoEventos`), `application` (use cases), `infrastructure` (TypeORM/mssql), `presentation` (controller). Regras verificadas por testes de arquitetura. |
| **Vertical Slice** | criar-pedido, listar-pedidos, buscar-pedido, atualizar-status, cancelar-pedido — cada feature em sua pasta. |
| **Database per Service** | Azure SQL exclusivo (`guiaauto_pedidos`). `item_pedido.peca_id` guarda o ObjectId do MongoDB como **referência lógica sem FK** + snapshots desnormalizados de nome/preço. |
| **Event-Driven Architecture** | Ao criar um pedido, publica `pedido.criado` (versão 1) na fila `pedido-criado` do Azure Service Bus, consumido pelo MS Peças para baixa de estoque assíncrona. |
| **Testes unitários** | Jest — máquina de estados, cálculo de total, publicação de evento (mockada). |
| **Testes de arquitetura** | dependency-cruiser — incluindo detecção de dependências circulares (a regra detectou e ajudou a corrigir um ciclo real entre ORM entities durante o desenvolvimento). |

### Por que Azure SQL neste serviço?

Pedidos são dados **transacionais e estruturados**: relação 1—N rígida (pedido → itens), integridade referencial interna (FK com `ON DELETE CASCADE`), agregações financeiras. O modelo relacional é a escolha natural.

## Tecnologias

- Node.js 20 · NestJS 10 · TypeScript
- Azure SQL Database (TypeORM + driver mssql)
- Azure Service Bus (@azure/service-bus)
- Swagger (@nestjs/swagger) · Jest · dependency-cruiser · Docker

## Como rodar localmente

```bash
npm install
cp .env.example .env   # preencha host/usuário/senha do Azure SQL
npm run start:dev
```

Serviço em `http://localhost:3002` — com `SQL_SYNCHRONIZE=true` o TypeORM cria as tabelas `pedido` e `item_pedido` automaticamente na primeira subida.

### Com Docker

```bash
docker build -t leosmkk/guiaauto-ms-pedidos:v1 .
docker run --env-file .env -p 3002:3002 leosmkk/guiaauto-ms-pedidos:v1
docker push leosmkk/guiaauto-ms-pedidos:v1
```

## Testes

```bash
npm test          # unitários + arquitetura
npm run test:cov  # cobertura
npm run test:arch # somente regras de arquitetura
```

## Swagger

**http://localhost:3002/docs**

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | `/pedidos` | Criar pedido (**publica `pedido.criado`**) |
| GET | `/pedidos` | Listar pedidos |
| GET | `/pedidos/:id` | Buscar pedido com itens |
| PATCH | `/pedidos/:id/status` | Atualizar status (transições validadas: CRIADO→PAGO→ENVIADO→ENTREGUE; CANCELADO a partir de CRIADO/PAGO) |
| DELETE | `/pedidos/:id` | Cancelar (soft delete → CANCELADO) |
| GET | `/health` | Health check |

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `PORT` | não (default 3002) | Porta HTTP |
| `SQL_HOST` / `SQL_PORT` / `SQL_USER` / `SQL_PASSWORD` / `SQL_DATABASE` | sim | Conexão Azure SQL |
| `SQL_SYNCHRONIZE` | não (default false) | `true` em dev cria tabelas automaticamente |
| `SERVICE_BUS_CONNECTION_STRING` | não | Connection string do Service Bus (sem ela, sobe em modo degradado) |
| `SERVICE_BUS_QUEUE` | não (default `pedido-criado`) | Nome da fila |
