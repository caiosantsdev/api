# API REST — Fastify + Prisma + PostgreSQL

API RESTful completa com autenticação, CRUD de usuários e tarefas, documentação Swagger e deploy na Vercel.

## 🔗 Link ao vivo

https://api-caio-b612.vercel.app/health

## 📸 Funcionalidades

- ✅ CRUD completo de usuários (criar, listar, atualizar, deletar)
- ✅ CRUD completo de tarefas (criar, listar, atualizar, deletar)
- ✅ Autenticação de usuários
- ✅ Relação usuário ↔ tarefas (foreign key)
- ✅ Documentação automática com Swagger UI (`/docs`)
- ✅ Endpoint de saúde (`/health`)
- ✅ Prisma ORM com PostgreSQL
- ✅ Migrações versionadas
- ✅ Validação com Zod
- ✅ Testes com Vitest + Supertest
- ✅ Deploy serverless na Vercel

## 🛠️ Stack

| Camada         | Tecnologia                             |
| -------------- | -------------------------------------- |
| Runtime        | Node.js                                |
| Framework      | Fastify 4                              |
| Linguagem      | TypeScript                             |
| ORM            | Prisma Client                          |
| Banco de Dados | PostgreSQL                             |
| Validação      | Zod                                    |
| Documentação   | @fastify/swagger + @fastify/swagger-ui |
| Testes         | Vitest + Supertest                     |
| Lint/Format    | ESLint 9 + Prettier                    |
| Git Hooks      | Husky + lint-staged + commitlint       |
| Deploy         | Vercel (serverless)                    |

## 🚀 Como rodar localmente

### Pré-requisitos

- Node.js 18+
- PostgreSQL rodando (local ou Docker)

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com sua DATABASE_URL

# Gerar cliente Prisma
npx prisma generate

# Aplicar migrações
npx prisma migrate dev --name init

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Rodar em produção
npm start

# Rodar testes
npm test

# Abrir Prisma Studio
npx prisma studio
```

## 📁 Estrutura

```
api/
├── src/
│   ├── app.ts              # Entry point (Fastify app + handler Vercel)
│   ├── utils/
│   │   ├── env.ts          # Validação de variáveis de ambiente
│   │   └── prisma.ts       # Cliente Prisma singleton
│   ├── routes/
│   │   └── todos.ts        # Rotas de tarefas
│   ├── plugins/
│   │   ├── auth.ts         # Plugin de autenticação
│   │   └── swagger.ts      # Configuração Swagger
│   ├── types/
│   │   └── fastify.ts      # Extensão de tipos Fastify
│   └── ...
├── prisma/
│   ├── schema.prisma       # Modelo de dados
│   └── migrations/         # Migrações SQL
├── vercel.json             # Configuração de deploy Vercel
├── docker-compose.yml      # PostgreSQL local via Docker
├── tsconfig.json
└── package.json
```

## 🧪 Testes

```bash
npm test          # Roda todos os testes
npm run test:watch # Watch mode
npm run test:coverage # Cobertura de código
```

## 📜 Convenções

- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`)
- **Branch**: `main`
- **Lint-staged**: Formata e linta arquivos no commit

## 📄 Licença

MIT — Use livremente para seu portfólio.

## 🌐 Deploy

Hospedado na [Vercel](https://vercel.com): https://api-caio-b612.vercel.app
