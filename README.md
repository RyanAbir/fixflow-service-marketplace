# FixFlow

FixFlow is a smart appliance repair service marketplace foundation with customer, provider, and admin UI scaffolding plus a future automated dispatch workflow.

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- Zod
- React Hook Form
- Supabase client libraries
- TanStack Table

## Local setup

```bash
pnpm install
pnpm dev
```

## Project scripts

- `pnpm dev` – start the Next.js development server
- `pnpm build` – build the application
- `pnpm lint` – run ESLint
- `pnpm typecheck` – run TypeScript type checking
- `pnpm prisma:generate` – generate Prisma client
- `pnpm prisma:migrate` – run Prisma migrations
- `pnpm prisma:studio` – open Prisma Studio

## Documentation

- `AGENTS.md`
- `docs/PRD.md`
- `docs/MVP.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/USER_FLOWS.md`
- `docs/DISPATCH_LOGIC.md`
- `docs/API_CONTRACTS.md`

## Current status

- Foundation setup completed
- App router structure created
- Prisma initialized with datasource and client generator
- Placeholder routes added
- No business logic or product features implemented yet
