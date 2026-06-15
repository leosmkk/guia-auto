# Guia Auto — Marketplace de Peças Automotivas

Projeto **PJBL — Arquitetura de Software** (PUCPR). Aplicação distribuída que demonstra, de forma funcional e documentada, um conjunto de estilos e padrões arquiteturais modernos, no domínio de um marketplace de peças automotivas.

> **Aluno:** Leonardo Smijtink
>
> **Vídeo (YouTube, não listado):** *adicionado após a gravação*

Este é um **monorepo**: os cinco serviços ficam em pastas próprias, com build, testes e Dockerfile independentes — coerente com a arquitetura de microservices/microfrontends que o projeto demonstra.

## Estrutura

| Pasta | Serviço | Stack | Porta | Padrões principais |
|---|---|---|---|---|
| [`ms-pecas/`](./ms-pecas) | Catálogo de peças | NestJS + MongoDB | 3001 | Clean Arch, Vertical Slice, EDA (consumer), Database per Service |
| [`ms-pedidos/`](./ms-pedidos) | Pedidos | NestJS + Azure SQL | 3002 | Clean Arch, Vertical Slice, EDA (publisher), Database per Service |
| [`function/`](./function) | Análise de vendas | Azure Functions (Node) | 7071 | Serverless |
| [`bff/`](./bff) | Backend for Frontend | NestJS | 3000 | BFF, Agregação, Graceful degradation |
| [`frontend/`](./frontend) | Microfrontend | React + Module Federation | 5000/5001/5002 | Microfrontend (shell + 2 remotes) |
| [`deploy/`](./deploy) | Orquestração e docs | docker-compose, Arc42, diagramas | — | — |

## Estilos e padrões arquiteturais

Clean Architecture · Vertical Slice · Event-Driven Architecture · API Gateway · Backend for Frontend · Microservices · Database per Service · Microfrontend · Serverless · Integração com múltiplos bancos · Testes unitários · Testes de arquitetura.

## Fluxo da aplicação

```
Usuário → Microfrontend (shell + remotes)
        → AWS API Gateway → BFF
                              ├─ GET /aggregated-data ─┬─ MS Peças  (MongoDB)
                              │                        ├─ MS Pedidos (Azure SQL)
                              │                        └─ Azure Function (análise)
                              └─ proxy CRUD ───────────── MS Peças / MS Pedidos

EDA: criar pedido → MS Pedidos publica "pedido.criado" (Service Bus)
                 → MS Peças consome e baixa o estoque (assíncrono)
```

## Como rodar

Há um guia detalhado em [`deploy/INSTALACAO-E-EXECUCAO.md`](./deploy/INSTALACAO-E-EXECUCAO.md), com dois caminhos:

- **Desenvolvimento (Node local):** `npm install` + `.env` + `npm run start:dev` em cada serviço, na ordem: ms-pecas → ms-pedidos → function → bff → remotes → shell.
- **Docker Compose:** a partir de `deploy/`, `cp .env.example .env` (preencher credenciais) e `docker compose up -d` sobe os 6 containers.

Antes, provisione a nuvem seguindo [`deploy/guiaauto-setup-infra.md`](./deploy/guiaauto-setup-infra.md) (MongoDB Atlas, Azure SQL, Service Bus, Function, Docker Hub, AWS API Gateway).

## Testes

```bash
cd ms-pecas   && npm test    # 12 testes
cd ms-pedidos && npm test    # 15 testes
cd function   && npm test    #  9 testes
cd bff        && npm test    #  4 testes
```

Cada serviço backend inclui **testes de arquitetura** (dependency-cruiser) que validam as regras da Clean Architecture no build.

## Documentação

- **Arc42 (PDF):** [`deploy/arc42/Arc42-GuiaAuto.pdf`](./deploy/arc42/Arc42-GuiaAuto.pdf) — 11 seções, com C4 (níveis 1-4), UML (sequência, componentes, classes), DER, fluxo EDA e Canvas.
- **Diagramas (editáveis):** [`deploy/arc42/diagramas/`](./deploy/arc42/diagramas) — fontes Mermaid (`.mmd`) + PNG + SVG.
- **Setup da infraestrutura:** [`deploy/guiaauto-setup-infra.md`](./deploy/guiaauto-setup-infra.md)
- **Instalação e execução:** [`deploy/INSTALACAO-E-EXECUCAO.md`](./deploy/INSTALACAO-E-EXECUCAO.md)

## Links da entrega

| Recurso | Link |
|---|---|
| Repositório (este monorepo) | https://github.com/leosmkk/guia-auto |
| Frontend publicado (shell) | https://delightful-sea-0f4bbf20f.7.azurestaticapps.net |
| API Gateway (Invoke URL) | https://whek00zawi.execute-api.us-east-2.amazonaws.com |
| Docker Hub (imagens) | https://hub.docker.com/u/leosmkk |
| Vídeo (YouTube, não listado) | *adicionado após a gravação* |

> **Arquitetura publicada (independente de máquina local):** frontend (Azure Static Web Apps, microfrontend) → AWS API Gateway → BFF + microservices (Azure Container Instances, em um container group) → MongoDB Atlas · Azure SQL · Azure Service Bus · Azure Function.
