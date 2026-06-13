# CRM Project - Setup & Run Guide

## ✅ Project Status
- ✓ Dependencies installed (pnpm)
- ✓ Code builds successfully (Backend & Frontend)
- ✓ TypeScript compilation verified
- ✓ Environment variables configured

---

## 📋 Prerequisites

Before running the project, ensure you have:
1. **Node.js** (v24+ recommended) - Already installed
2. **pnpm** (v9+) - Package manager - Already installed
3. **PostgreSQL** (v14+) - Database server

---

## 🗄️ Database Setup

### 1. Install PostgreSQL
- Download from https://www.postgresql.org/download/
- During installation, remember your password for the `postgres` user
- Default port is `5432`

### 2. Create Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create the CRM database
CREATE DATABASE crm_db;

# Exit
\q
```

### 3. Update Environment Variables
Edit `.env.local` in the project root:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db
PORT=3000
BASE_PATH=/
```

Replace `YOUR_PASSWORD` with the PostgreSQL password you set during installation.

### 4. Initialize Database Schema
```bash
# From project root
cd lib/db
pnpm run push
cd ../..
```

This will create all the database tables based on the Drizzle schema.

---

## 🚀 Running the Project

### Option 1: Run Backend & Frontend Separately (Recommended for Development)

#### Terminal 1 - Backend API Server
```bash
cd c:\Users\khani\Documents\Company\CRM_Project\CRM

# Set environment variables (Windows Command Prompt)
set PORT=3000
set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db

# Or PowerShell
$env:PORT=3000
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db"

# Run the backend
pnpm --filter @workspace/api-server run dev

# Server will start on http://localhost:3000
```

#### Terminal 2 - Frontend Dev Server
```bash
cd c:\Users\khani\Documents\Company\CRM_Project\CRM

# Set environment variables (Windows Command Prompt)
set PORT=3000
set BASE_PATH=/

# Or PowerShell
$env:PORT=3000
$env:BASE_PATH="/"

# Run the frontend
pnpm --filter @workspace/crm run dev

# Frontend will be available on http://localhost:5173
```

### Option 2: Run Everything with Docker (If Docker installed)
```bash
# Coming soon - Docker setup instructions
```

---

## 📂 Project Architecture

```
CRM Project
├── artifacts/
│   ├── api-server/          ← Backend Express API (PORT 3000)
│   │   ├── src/
│   │   │   ├── routes/      ← API endpoints (/api/...)
│   │   │   ├── middlewares/ ← Auth middleware
│   │   │   └── lib/         ← Helpers
│   │   └── dist/            ← Compiled output
│   │
│   └── crm/                 ← Frontend React+Vite
│       ├── src/
│       │   ├── pages/       ← Page components
│       │   ├── components/  ← UI components
│       │   └── lib/         ← Utilities
│       └── dist/public/     ← Built frontend
│
├── lib/
│   ├── db/                  ← Database schema & ORM (Drizzle)
│   ├── api-client-react/    ← API hooks & client
│   ├── api-spec/            ← OpenAPI specification
│   └── api-zod/             ← Zod validation schemas
│
└── scripts/                 ← Utility scripts
```

---

## 🔧 Common Commands

### Backend Commands
```bash
# Develop mode with hot reload
pnpm --filter @workspace/api-server run dev

# Build backend
pnpm --filter @workspace/api-server run build

# Start built backend
pnpm --filter @workspace/api-server run start

# Type check
pnpm --filter @workspace/api-server run typecheck
```

### Frontend Commands
```bash
# Development server
pnpm --filter @workspace/crm run dev

# Build for production
pnpm --filter @workspace/crm run build

# Preview production build locally
pnpm --filter @workspace/crm run serve

# Type check
pnpm --filter @workspace/crm run typecheck
```

### Database Commands
```bash
# Push schema changes to database
pnpm --filter @workspace/db run push

# Push schema changes (force mode)
pnpm --filter @workspace/db run push-force

# Generate API hooks from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen
```

### Workspace Commands
```bash
# Type check all packages
pnpm run typecheck

# Build all packages
pnpm run build
```

---

## 🌐 Accessing the Application

Once everything is running:

- **Frontend**: http://localhost:5173 (Vite dev server)
- **Backend API**: http://localhost:3000/api
- **Database**: `postgresql://postgres:password@localhost:5432/crm_db`

---

## 📡 API Routes Available

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users` - List users
- `GET /api/leads` - List leads
- `GET /api/customers` - List customers
- `GET /api/tasks` - List tasks
- `GET /api/notifications` - List notifications
- `GET /api/dashboard` - Dashboard data
- `GET /api/analytics` - Analytics data
- `GET /api/activity` - Activity logs
- `GET /api/health` - Health check

---

## 🐛 Troubleshooting

### Issue: "DATABASE_URL environment variable is required"
**Solution**: Ensure you've set the `DATABASE_URL` environment variable before running the backend.

### Issue: "Port 3000 already in use"
**Solution**: Change the PORT variable or kill the process using port 3000.

### Issue: "Cannot connect to PostgreSQL"
**Solution**: 
1. Verify PostgreSQL is running
2. Check the DATABASE_URL is correct
3. Verify the database exists: `psql -U postgres -l | grep crm_db`

### Issue: "Frontend not connecting to backend"
**Solution**: Ensure the backend is running on port 3000 and the frontend is configured to access it.

### Issue: "pnpm command not found"
**Solution**: Install pnpm globally: `npm install -g pnpm`

---

## 📦 Environment Variables Reference

| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `3000` | Backend server port |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `BASE_PATH` | `/` | Vite base path (frontend) |
| `NODE_ENV` | `development` | Node environment (dev/production) |

---

## ✨ Features Implemented

- ✓ User Authentication (Login, Register, Password Reset)
- ✓ Dashboard with analytics
- ✓ Lead Management
- ✓ Customer Management
- ✓ Task Management
- ✓ Notifications
- ✓ Activity Logging
- ✓ User Management
- ✓ Team Collaboration
- ✓ Responsive UI with Tailwind CSS

---

## 📝 Project Stack

- **Backend**: Express 5, Node.js, TypeScript
- **Frontend**: React 19, Vite, Tailwind CSS
- **Database**: PostgreSQL, Drizzle ORM
- **Validation**: Zod
- **API Client**: React Query, Axios-like custom fetch
- **UI Components**: Radix UI, Shadcn/ui
- **Build Tool**: Vite (frontend), esbuild (backend)
- **Package Manager**: pnpm workspaces

---

## 🎯 Next Steps

1. Set up PostgreSQL and create the `crm_db` database
2. Update `.env.local` with your database credentials
3. Run `pnpm --filter @workspace/db run push` to initialize the database
4. Start the backend: `pnpm --filter @workspace/api-server run dev`
5. Start the frontend: `pnpm --filter @workspace/crm run dev`
6. Open http://localhost:5173 in your browser

---

## 📞 Support

For any issues, check:
- Database connection and schema
- Environment variables in `.env.local`
- Backend logs on http://localhost:3000
- Frontend browser console for errors
- pnpm workspace structure with `pnpm -r list`

Happy coding! 🚀
