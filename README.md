# Cedro Pizzaria

Aplicacao full-stack de delivery para pizzaria, com cardapio publico, carrinho de compras, checkout, envio do pedido pelo WhatsApp e painel administrativo protegido.

## Funcionalidades

### Cliente

- Cardapio filtrado por categorias.
- Produtos disponiveis para compra.
- Carrinho com subtotal e taxa de entrega.
- Checkout com nome, telefone, endereco e forma de pagamento.
- Criacao do pedido no backend.
- Redirecionamento para WhatsApp com o resumo do pedido.

### Administracao

- Login protegido por JWT.
- Visao geral com faturamento, quantidade de pedidos e ticket medio.
- Graficos de vendas e status dos pedidos.
- Listagem e atualizacao do status dos pedidos.
- CRUD de categorias e produtos.
- Upload de imagens para Cloudflare R2.

## Tecnologias

### Frontend

- React 18
- TypeScript
- Vite 5
- Tailwind CSS 3
- React Router 7
- TanStack Query
- Zustand
- React Hook Form e Zod
- Axios
- Framer Motion
- Radix UI
- Recharts
- Three.js

### Backend

- Node.js com TypeScript
- Express 4
- Prisma 5
- PostgreSQL
- Neon como banco PostgreSQL serverless
- JWT
- Zod
- Multer
- Cloudflare R2 via SDK AWS S3

## Estrutura do projeto

```text
cedro-pizzaria/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── app.ts
│       └── server.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       ├── pages/
│       └── services/
├── .env.example
├── frontend/.env.example
├── vercel.json
└── README.md
```

## Configuracao do ambiente

Requisitos recomendados:

- Node.js 20 ou superior
- npm
- Banco PostgreSQL, como Neon
- Conta Cloudflare R2, opcional para usar imagens hospedadas

Copie o arquivo de exemplo e informe os valores do ambiente local:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env.development
```

No Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
Copy-Item frontend/.env.example frontend/.env.development
```

### Variaveis do backend

As variaveis do backend podem ficar na raiz do projeto ou em `backend/.env`. A configuracao existente tambem aceita o arquivo `.env` da raiz quando executada a partir da pasta `backend`.

| Variavel | Obrigatoria | Descricao |
|---|---:|---|
| `DATABASE_URL` | Sim | URL de conexao PostgreSQL |
| `JWT_SECRET` | Sim | Chave usada para assinar tokens JWT |
| `PORT` | Nao | Porta da API; padrao `3333` |
| `NODE_ENV` | Nao | Ambiente: `development`, `production` ou `test` |
| `ADMIN_PASSWORD` | Nao | Senha do painel administrativo |
| `CLOUDFLARE_R2_ENDPOINT` | Nao | Endpoint do bucket R2 |
| `CLOUDFLARE_R2_ACCESS_KEY_ID` | Nao | Access key do R2 |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | Nao | Secret key do R2 |
| `CLOUDFLARE_R2_BUCKET_NAME` | Nao | Nome do bucket R2 |
| `CLOUDFLARE_R2_PUBLIC_BASE_URL` | Nao | URL publica das imagens |
| `WHATSAPP_NUMBER` | Nao | Numero usado no link do WhatsApp |
| `WUZAPI_URL` | Nao | URL base da instancia WuzAPI (avisos automaticos de status) |
| `WUZAPI_TOKEN` | Nao | Token do usuario WuzAPI |
| `FRONTEND_URL` | Nao | URL publica do frontend para links de acompanhamento; padrao `http://localhost:5173` em dev e `https://cedropizzaria.vercel.app` em producao |

### Acompanhamento de pedidos e WuzAPI

Cada pedido tem uma pagina publica em `/pedido/:id` que atualiza o status automaticamente a cada 10 segundos. Ao mudar o status no painel admin, o backend tambem envia uma mensagem ao cliente pelo WhatsApp usando a WuzAPI.

Para ativar os avisos automaticos:

1. Suba uma instancia da WuzAPI (projeto gratuito e self-hosted) acessivel pela internet; a URL precisa ser alcancavel pelo backend hospedado na Vercel.
2. Crie um usuario/token, conecte o numero da pizzaria via QR code e defina `WUZAPI_URL` e `WUZAPI_TOKEN`.
3. Defina `FRONTEND_URL` com a URL publica do site, por exemplo `https://cedropizzaria.vercel.app`.

Sem `WUZAPI_URL` e `WUZAPI_TOKEN`, o status e a pagina de acompanhamento continuam funcionando; apenas o aviso automatico e ignorado. Como a WuzAPI usa o protocolo do WhatsApp Web, use um numero dedicado e monitore a conexao.

Antes de executar as migracoes no Neon, habilite a extensao `pgcrypto`:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

### Variaveis do frontend

| Variavel | Descricao |
|---|---|
| `VITE_API_URL` | URL base da API, incluindo `/api` |
| `VITE_WHATSAPP_NUMBER` | Numero usado pelo frontend no WhatsApp |

Exemplo para desenvolvimento:

```dotenv
VITE_API_URL=http://localhost:3333/api
VITE_WHATSAPP_NUMBER=5585999458074
```

## Executando localmente

### 1. Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate:deploy
npm run dev
```

Em ambiente de desenvolvimento local, use tambem o comando interativo para criar ou aplicar migracoes:

```bash
npx prisma migrate dev --name init
```

A API sera iniciada em `http://localhost:3333`.

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O frontend sera iniciado em `http://localhost:5173`.

## Scripts disponiveis

### Backend

| Comando | Descricao |
|---|---|
| `npm run dev` | Inicia o servidor em modo watch |
| `npm run build` | Compila o TypeScript e gera o Prisma Client |
| `npm start` | Executa a versao compilada |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:migrate:deploy` | Aplica migracoes em producao |
| `npm run prisma:studio` | Abre o Prisma Studio |

### Frontend

| Comando | Descricao |
|---|---|
| `npm run dev` | Inicia o servidor Vite |
| `npm run build` | Executa a verificacao TypeScript e gera o build |
| `npm run preview` | Serve localmente o build de producao |
| `npm run lint` | Executa o ESLint |

## API

URL base local:

```text
http://localhost:3333/api
```

### Autenticacao

| Metodo | Rota | Acesso |
|---|---|---|
| `POST` | `/api/auth/login` | Publico |
| `GET` | `/api/auth/me` | Bearer token |

Exemplo de login:

```http
POST /api/auth/login
Content-Type: application/json

{
  "password": "cedro2024"
}
```

Use o token retornado no cabecalho:

```http
Authorization: Bearer SEU_TOKEN
```

### Categorias

| Metodo | Rota | Acesso |
|---|---|---|
| `GET` | `/api/categories` | Publico |
| `GET` | `/api/categories/:id` | Publico |
| `POST` | `/api/categories` | Admin |
| `PUT` | `/api/categories/:id` | Admin |
| `DELETE` | `/api/categories/:id` | Admin |

### Produtos

| Metodo | Rota | Acesso |
|---|---|---|
| `GET` | `/api/products` | Publico |
| `GET` | `/api/products/:id` | Publico |
| `POST` | `/api/products` | Admin |
| `PUT` | `/api/products/:id` | Admin |
| `DELETE` | `/api/products/:id` | Admin |

### Pedidos

| Metodo | Rota | Acesso |
|---|---|---|
| `POST` | `/api/orders` | Publico |
| `GET` | `/api/orders` | Admin |
| `GET` | `/api/orders/stats` | Admin |
| `GET` | `/api/orders/chart` | Admin |
| `GET` | `/api/orders/:id` | Admin |
| `PATCH` | `/api/orders/:id/status` | Admin |

### Upload

| Metodo | Rota | Acesso |
|---|---|---|
| `POST` | `/api/upload` | Admin |

## CORS

A API permite requicoes das origens:

- `http://localhost:5173`
- `https://cedropizzaria.vercel.app`

Para adicionar outras origens, configure o `origin` no middleware CORS em `backend/src/app.ts`.

## Status dos pedidos

- `PENDENTE`
- `EM_PREPARO`
- `EM_ENTREGA`
- `CONCLUIDO`
- `CANCELADO`

Ao criar um pedido, o frontend pode gerar o link do WhatsApp com os dados do cliente, endereco, itens e forma de pagamento.

## Build e verificacao

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Deploy na Vercel

O frontend e o backend devem ser publicados como projetos separados na Vercel.

Antes do deploy:

1. Configure o projeto do backend com o Root Directory `backend` e as variaveis `DATABASE_URL`, `JWT_SECRET` e `ADMIN_PASSWORD`. Adicione as variaveis do R2 se o upload de imagens for usado.
2. Configure o projeto do frontend com o Root Directory `frontend` e `VITE_API_URL` apontando para a URL publica do backend, incluindo `/api` (por exemplo, `https://<backend-domain>/api`).
3. Execute as migracoes do Prisma no banco de producao antes de habilitar o recebimento de pedidos.
4. Verifique o backend em `/health` e `/api/categories`, e o frontend em `https://cedropizzaria.vercel.app`.
