# Hackathon

Turborepo monorepo made of two **independent** apps. Each app has its own `package.json`, `bun.lock` and `node_modules`, so either folder can be copied out and run on its own.

| App | Path | Stack | Dev URL |
| --- | --- | --- | --- |
| Backend | `apps/backend` | Elysia, Drizzle, Postgres, Redis (runs on Bun) | http://localhost:3000/api/v1 |
| Frontend | `apps/frontend` | Next.js, React, Tailwind, shadcn/ui | http://localhost:3001 |

Requires [Bun](https://bun.sh) (the repo pins `bun@1.4.3`).

## Install

Run from the repository root:

```bash
bun install               # root tooling only (turbo, husky)
bun run frontend:install  # apps/frontend/node_modules
bun run backend:install   # apps/backend/node_modules
bun run install:all       # both apps
```

Create `apps/backend/.env` with your values (it is git-ignored). See [`apps/backend/README.md`](apps/backend/README.md) for database setup.

## Commands

Run from the repository root. Turborepo runs the app tasks in parallel and caches build, lint and typecheck results.

| Command | What it does |
| --- | --- |
| `bun run dev` | Start frontend and backend together |
| `bun run dev:frontend` / `bun run dev:backend` | Start one app |
| `bun run build` | Build both apps |
| `bun run lint` | Lint both apps |
| `bun run typecheck` | Type-check both apps |

Each of `build`, `lint` and `typecheck` also has a `:frontend` and `:backend` variant, for example `bun run build:backend`.

Run any script of one app, for example database commands:

```bash
bun run --cwd apps/backend db:migrate
bun run --cwd apps/backend db:seed
```

Add a dependency to one app:

```bash
bun add <package> --cwd apps/frontend
```

## Running an app on its own

Copy `apps/frontend` or `apps/backend` anywhere, then inside the copy:

```bash
bun install
bun run dev
```

Nothing in either app depends on the repository root.
