# Hackathon APIs

Elysia and Bun API for the hackathon. It exposes a dashboard at `/api/v1/dashboard` with authentication, users and admins, roles, permissions, attachments, verification codes, system enums, and audit logs.

## Getting started

1. Install dependencies with `bun install`.
2. Copy the environment variables and point `DATABASE_URL` at a Postgres database named `hackathon_apis`.
3. Generate and apply migrations with `bun run db:generate` and `bun run db:migrate`.
4. Seed roles, permissions, and the admin users with `bun run db:seed`.
5. Start the server with `bun run dev`.

The dashboard root is `http://localhost:3000/api/v1/dashboard`.

## Features

- Authentication and verification codes
- Users and admins, with profile
- Roles, permissions, and role permissions
- Attachments
- System enums
- Audit logs
