# Hackathon

Turborepo monorepo using Bun workspaces.

| App | Path | Stack | Dev URL |
| --- | --- | --- | --- |
| `@hackathon/backend` | `apps/backend` | Elysia, Drizzle, Postgres, Redis (runs on Bun) | http://localhost:3000/api/v1 |
| `@hackathon/frontend` | `apps/frontend` | Next.js, React, Tailwind, shadcn/ui | http://localhost:3001 |

## Getting started

Requires [Bun](https://bun.sh) (the repo pins `bun@1.4.3` in `packageManager`) and Node.js.

```bash
bun install
```

Create `apps/backend/.env` with your values (it is git-ignored).

See [`apps/backend/README.md`](apps/backend/README.md) for database setup (migrations and seeding).

## Commands

Run from the repository root. Turborepo runs the task in every app.

| Command | What it does |
| --- | --- |
| `bun run dev` | Start frontend and backend together |
| `bun run dev:frontend` | Start only the frontend |
| `bun run dev:backend` | Start only the backend |
| `bun run build` | Build both apps |
| `bun run lint` | Lint both apps |
| `bun run typecheck` | Type-check both apps |

Run a script in one app, for example database commands:

```bash
bun run --filter @hackathon/backend db:migrate
bun run --filter @hackathon/backend db:seed
```

Add a dependency to one app:

```bash
bun add <package> --cwd apps/frontend
```
