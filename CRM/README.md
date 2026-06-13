# NexusCRM — Complete Source Code

## Structure

```
NexusCRM/
├── artifacts/
│   ├── api-server/          ← BACKEND (Express + Node.js)
│   │   ├── src/
│   │   │   ├── index.ts         ← Server entry point
│   │   │   ├── middlewares/     ← JWT auth middleware
│   │   │   ├── routes/          ← All API routes
│   │   │   │   ├── auth.ts
│   │   │   │   ├── users.ts
│   │   │   │   ├── leads.ts
│   │   │   │   ├── customers.ts
│   │   │   │   ├── tasks.ts
│   │   │   │   ├── notifications.ts
│   │   │   │   ├── activity.ts
│   │   │   │   ├── dashboard.ts
│   │   │   │   └── analytics.ts
│   │   │   └── lib/             ← Helpers (activity logging etc.)
│   │   ├── package.json
│   │   ├── build.mjs
│   │   └── tsconfig.json
│   │
│   └── crm/                 ← FRONTEND (React + Vite)
│       ├── src/
│       │   ├── App.tsx          ← Root + routing
│       │   ├── main.tsx
│       │   ├── index.css        ← Tailwind + theme vars
│       │   ├── layouts/
│       │   │   └── app-layout.tsx  ← Sidebar + topbar
│       │   ├── lib/
│       │   │   ├── auth-context.tsx
│       │   │   └── theme-provider.tsx
│       │   ├── hooks/           ← use-toast, use-mobile
│       │   ├── pages/
│       │   │   ├── login.tsx
│       │   │   ├── register.tsx
│       │   │   ├── forgot-password.tsx
│       │   │   ├── reset-password.tsx
│       │   │   ├── dashboard.tsx
│       │   │   ├── leads.tsx
│       │   │   ├── lead-detail.tsx
│       │   │   ├── customers.tsx
│       │   │   ├── customer-detail.tsx
│       │   │   ├── tasks.tsx
│       │   │   ├── team.tsx
│       │   │   ├── notifications.tsx
│       │   │   ├── analytics.tsx
│       │   │   ├── activity.tsx
│       │   │   └── settings.tsx
│       │   └── components/
│       │       └── ui/          ← 50+ shadcn/ui components
│       ├── index.html
│       ├── vite.config.ts
│       ├── package.json
│       └── tsconfig.json
│
├── lib/
│   ├── api-spec/            ← OpenAPI spec (source of truth)
│   │   └── openapi.yaml
│   ├── api-client-react/    ← Auto-generated React Query hooks
│   │   └── src/
│   │       ├── custom-fetch.ts
│   │       └── generated/
│   ├── api-zod/             ← Auto-generated Zod schemas
│   └── db/                  ← Drizzle ORM schema + migrations
│       └── src/schema/
│           ├── users.ts
│           ├── leads.ts
│           ├── customers.ts
│           ├── tasks.ts
│           ├── notifications.ts
│           └── activityLogs.ts
│
├── pnpm-workspace.yaml
└── package.json
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Set environment variable
export DATABASE_URL=postgresql://user:pass@localhost:5432/nexuscrm
export SESSION_SECRET=your-secret-key

# Push DB schema
pnpm --filter @workspace/db run push

# Run backend (port 8080)
pnpm --filter @workspace/api-server run dev

# Run frontend (port 3000)
pnpm --filter @workspace/crm run dev
```

## Demo Credentials
- admin@nexuscrm.com / Password123!
- sarah@nexuscrm.com / Password123!
- james@nexuscrm.com / Password123!
- lisa@nexuscrm.com / Password123!

## Stack
- Frontend: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts, React Query, Wouter
- Backend: Express 5, Node.js 24, TypeScript, JWT, bcryptjs
- Database: PostgreSQL + Drizzle ORM
- API: OpenAPI spec → auto-generated hooks (Orval)
