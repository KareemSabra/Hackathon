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

## Portal access (department + company email)

Public endpoints under `/api/v1/dashboard`:

| Method | Path | Body | Purpose |
| --- | --- | --- | --- |
| GET | `/departments` | - | Active departments for the sign up form |
| POST | `/auth/register` | `department_id`, `email` | Creates a pending user and emails a verification link. Only `@yourparts.com` emails are accepted. Calling it again resends the link (60s cooldown) |
| POST | `/auth/verify_link` | `token` | Checks the link without consuming it |
| POST | `/auth/set_password` | `token`, `password`, `password_confirmation` | Creates the password, verifies the user, and returns `user` + `token` (logged in) |
| POST | `/auth/login` | `identifier`, `password` | Login (only verified users with a password) |

The link points to `FRONTEND_URL/verify?token=...`, is single use, and expires after 24 hours. Tokens are stored hashed (SHA-256). Without a `RESEND_API_KEY` the email is skipped and the link is printed in the server log outside production. Run `bun run db:migrate` and `bun run db:seed` (the `departments` seeder) after pulling.
