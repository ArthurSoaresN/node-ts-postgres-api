# node-ts-postgres-api

API REST de CRUD construída com Node.js, TypeScript e PostgreSQL utilizando SQL puro (`pg`), sem ORM.

Projeto com foco em modelagem relacional, tipagem estrita em TypeScript, queries parametrizadas e separação de responsabilidades por camadas.

## Stack

- Node.js (ES Modules)
- TypeScript + `tsx`
- PostgreSQL + `pg`
- `dotenv`

## Pré-requisitos

- Node.js
- PostgreSQL rodando localmente

## Configuração local

1. Instale as dependências:

```bash
npm install
```

2. Crie o banco de dados no PostgreSQL (por padrão, `crud_ts_db`).

3. Crie um arquivo `.env` na raiz do projeto com base no `.env.example` e preencha suas credenciais:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_NAME=crud_ts_db
```

## Verificação

Checar tipagem TypeScript:

```bash
npm run typecheck
```

Testar a conexão com o PostgreSQL:

```bash
npx tsx src/test-connection.ts
```

## Etapas

- [x] Setup Node.js + TypeScript (`strict`, ES Modules) e conexão com PostgreSQL (`Pool`)
- [x] Modelagem das tabelas (`users` e `tasks`) e tipagem das entidades
- [x] Camada de serviços com CRUD em SQL parametrizado
- [ ] API REST com Express e status HTTP adequados
- [ ] Configuração de CORS e padronização de respostas para front-end
- [ ] Entidade adicional (`products`)
- [ ] Migrations de banco de dados (evolução versionada do schema)