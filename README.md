# Omnilingo

Plataforma web de aprendizaje universitario con resolución activa de problemas, grafo de prerrequisitos y repaso espaciado.

Hito 0 deja lista la base: Next.js, esquema Postgres/Supabase, tipos de dominio y seed de los tres dominios de entrada.

## Requisitos

- Node.js 24 o superior (`nvm use`)
- Postgres (Supabase o local)

## Arranque

```bash
cp .env.example .env.local
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Sin `DATABASE_URL`, `npm run build` sigue funcionando y `/` muestra un estado de configuración pendiente.

## Scripts

- `npm run typecheck` — TypeScript estricto
- `npm test` — Vitest
- `npm run build` — build de Next.js
- `npm run db:migrate` — aplica `supabase/migrations`
- `npm run db:seed` — upsert idempotente de dominios, habilidades y ejercicios
- `npm run test:e2e` — Playwright (hitos siguientes)

## Dominios del MVP

- `algebra-lineal`
- `calculo-diferencial`
- `fundamentos-cs`
