# Guia Auto — Microfrontend

Frontend do projeto **Guia Auto**, implementado como **microfrontend**: um *shell* (host) que federa dois *remotes* independentes via **Module Federation**.

> **Aluno:** Leonardo Smijtink
>
> **Docker Hub:** `leosmkk/guiaauto-shell`, `leosmkk/guiaauto-remote-catalogo`, `leosmkk/guiaauto-remote-pedidos`
>
> **Publicado (Azure Static Web Apps):** [shell](https://delightful-sea-0f4bbf20f.7.azurestaticapps.net) · [remote-catalogo](https://yellow-bush-061776a0f.7.azurestaticapps.net) · [remote-pedidos](https://purple-coast-09383920f.7.azurestaticapps.net)

## Arquitetura

| Padrão | Onde aparece |
|---|---|
| **Microfrontend** | `shell` (host) carrega `remote-catalogo` e `remote-pedidos` em runtime via Module Federation (`@originjs/vite-plugin-federation`). Três builds independentes, deploys independentes. |
| **Backend for Frontend** | O frontend tem **uma única origem de dados: o BFF** (`VITE_BFF_URL`). Nenhum componente fala com microservices direto. |
| **Composição** | O shell exibe o Dashboard agregado (`/aggregated-data`) e monta os remotes sob demanda (`React.lazy` + `Suspense`). |

```
shell (host, :5000)
├── pages/Dashboard ─── GET /aggregated-data (MongoDB + Azure SQL + Function)
├── remote_catalogo/CatalogoApp ──► remote-catalogo (:5001)  CRUD de peças
└── remote_pedidos/PedidosApp   ──► remote-pedidos  (:5002)  CRUD + status de pedidos
```

Cada remote também roda **isolado** (via `standalone.tsx`), comprovando a independência dos microfrontends.

## Identidade visual

Conceito "painel de instrumentos de um Opala à noite": grafite escuro, traços de aço, âmbar de mostrador, verde de luz "ok". Tipografia Oswald (display, estilo placa/odômetro) + JetBrains Mono (dados técnicos) + Inter (corpo). Tokens em `src/estilo.ts`.

## Tecnologias

React 18 · Vite 5 · Module Federation · TypeScript · npm workspaces · Docker (nginx)

## Como rodar localmente

Module Federation precisa dos remotes **buildados e servidos** para o shell consumi-los.

```bash
npm install            # instala os 3 workspaces

# Terminal 1 e 2 — remotes (build + preview)
npm run build -w remote-catalogo && npm run preview -w remote-catalogo  # :5001
npm run build -w remote-pedidos  && npm run preview -w remote-pedidos   # :5002

# Terminal 3 — shell
npm run build -w shell && npm run preview -w shell                      # :5000
```

Acesse **http://localhost:5000**. Requer o BFF rodando em `http://localhost:3000` (configurável via `VITE_BFF_URL`).

> Para desenvolvimento de um remote isolado, `npm run dev -w remote-catalogo` sobe ele standalone com hot reload.

### Variáveis de ambiente

| Variável | Onde | Descrição |
|---|---|---|
| `VITE_BFF_URL` | build time | URL base do BFF (default `http://localhost:3000/api`) |
| `VITE_REMOTE_CATALOGO` | build do shell | URL do `remoteEntry.js` do catálogo |
| `VITE_REMOTE_PEDIDOS` | build do shell | URL do `remoteEntry.js` dos pedidos |

### Com Docker

```bash
docker build -t leosmkk/guiaauto-shell:v1 ./shell
docker build -t leosmkk/guiaauto-remote-catalogo:v1 ./remote-catalogo
docker build -t leosmkk/guiaauto-remote-pedidos:v1 ./remote-pedidos
```

## Telas

- **Painel** — três mostradores (uma origem cada: MongoDB, Azure SQL, Azure Function) + análise da Function. Demonstra a agregação do BFF.
- **Catálogo** — CRUD de peças (remote federado). Estoque < 5 destacado em vermelho.
- **Pedidos** — criação de pedidos (dispara o evento `pedido.criado`) e avanço da máquina de status.
