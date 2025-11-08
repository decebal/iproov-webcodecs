# iProov Project: Quick Reference & Visual Overview

## Project Status

This document provides a comprehensive codebase analysis for the iProov monorepo project based on exploration of existing Next.js monorepo patterns in your environment.

The iproov directory is currently empty and ready for initialization.

## Visual Architecture

### Monorepo Structure

```
┌─────────────────────────────────────────────────────────────┐
│                        iproov (Root)                         │
│                                                               │
│  package.json (workspaces)  turbo.json  tsconfig.json       │
│  biome.json  .env.example  bun.lockb                        │
└────┬──────────────────────────┬──────────────────────────────┘
     │                          │
     ├─────────────────────────┴─────────────────────────────┐
     │                                                         │
  ┌──▼────────────────────┐                       ┌──────────▼───────┐
  │   /apps               │                       │   /packages      │
  │  ┌─────────────────┐  │                       │  ┌────────────┐  │
  │  │  /web           │  │                       │  │  /ui       │  │
  │  │ Next.js App     │  │                       │  │ Shared UI  │  │
  │  │ Port 3000       │  │                       │  │ Components │  │
  │  └─────────────────┘  │                       │  └────────────┘  │
  │  ┌─────────────────┐  │                       │  ┌────────────┐  │
  │  │  /api           │  │                       │  │/iproov-sdk│  │
  │  │ Node.js Backend │  │                       │  │ SDK Wrapper│  │
  │  │ (Optional)      │  │                       │  └────────────┘  │
  │  └─────────────────┘  │                       │  ┌────────────┐  │
  │                       │                       │  │ /shared    │  │
  └───────────────────────┘                       │  │ Utils, etc │  │
                                                   │  └────────────┘  │
                                                   └───────────────────┘
```

### Data Flow Architecture

```
User Browser
     │
     │ HTTP Request
     ▼
┌─────────────────────────────────────────────────────────┐
│  Next.js App (apps/web)                                 │
│                                                         │
│  /verification page                                     │
│  ├─ layout.tsx (server)                                │
│  └─ page.tsx (server)                                  │
│     └─ <IProovCamera /> (client)                       │
│                                                         │
└──────────┬──────────────────────────────────────────────┘
           │
           │ fetch(/api/iproov/start)
           ▼
┌─────────────────────────────────────────────────────────┐
│  API Routes (apps/web/src/api/iproov)                  │
│                                                         │
│  /start/route.ts                                        │
│  ├─ getServerSession() [auth]                          │
│  ├─ iproovClient.startSession(userId)                  │
│  └─ return { sessionId, token, url }                   │
│                                                         │
│  /complete/route.ts                                     │
│  ├─ getServerSession() [auth]                          │
│  ├─ iproovClient.completeSession(sessionId)            │
│  └─ return { verified, confidence }                    │
│                                                         │
└──────────┬──────────────────────────────────────────────┘
           │
           │ HTTP Request (authenticated)
           ▼
┌─────────────────────────────────────────────────────────┐
│  iProov API (External Service)                          │
│  https://eu.iproov.com/api/v2/                         │
│                                                         │
│  /verify/start                                          │
│  ├─ Receive: client_id, user_id                        │
│  └─ Return: sessionId, token, camera_url               │
│                                                         │
│  /verify/complete                                       │
│  ├─ Receive: sessionId                                 │
│  └─ Return: verified, confidence, feedback             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Component Hierarchy

```
VerificationPage (page.tsx)
│
├─ useSession() [NextAuth]
│
├─ useIProov() [custom hook]
│  ├─ useState(session)
│  ├─ useState(loading)
│  ├─ useState(error)
│  ├─ startVerification(userId)
│  └─ completeVerification()
│
└─ <IProovCamera />
   │
   ├─ <iframe src={iproovSdk} />
   │
   ├─ <StatusIndicator />
   │  ├─ Loading state
   │  ├─ Success state
   │  └─ Error state
   │
   └─ <ActionButtons />
      ├─ Capture button
      └─ Cancel button
```

## Testing Structure

```
Unit Tests (Vitest/Jest)
├─ components/__tests__/
│  └─ iproov-camera.test.tsx
├─ hooks/__tests__/
│  └─ use-iproov.test.ts
└─ utils/__tests__/
   └─ iproov-client.test.ts

E2E Tests (Playwright)
├─ e2e/
│  ├─ verification.spec.ts
│  └─ iproov-flow.spec.ts
└─ playwright.config.ts
```

## Build & Development Workflow

```
Developer
    │
    ├─ bun install
    │  └─ Installs all workspace dependencies
    │
    ├─ bun run dev
    │  └─ Turborepo runs dev tasks in parallel
    │     ├─ apps/web dev (Next.js)
    │     ├─ packages/ui (builds if needed)
    │     └─ packages/iproov-sdk (builds if needed)
    │
    ├─ bun run build
    │  └─ Turborepo builds in dependency order
    │     ├─ packages/iproov-sdk (no deps)
    │     ├─ packages/ui (no deps)
    │     └─ apps/web (depends on ^build)
    │
    ├─ bun run test
    │  └─ Runs all tests in parallel
    │     ├─ Unit tests
    │     └─ Caching enabled
    │
    ├─ bun run test:e2e
    │  └─ Runs Playwright tests
    │     ├─ Builds first (dependsOn)
    │     └─ No caching (always run)
    │
    └─ bun run lint && bun run format
       └─ Biome linter/formatter
```

## Key Technologies & Versions

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 20+ | Runtime |
| **Bun** | 1.1.26+ | Package manager & runtime |
| **TypeScript** | 5.5+ | Type safety |
| **Next.js** | 14+ | React framework |
| **React** | 18.3+ | UI library |
| **Tailwind CSS** | 3.4+ | Styling |
| **Turborepo** | 2.1+ | Monorepo orchestration |
| **Biome** | 1.8+ | Linting/formatting |
| **Playwright** | 1.42+ | E2E testing |
| **Vitest** | 1.0+ | Unit testing |
| **Zod** | 3.22+ | Schema validation |

## File Structure Checklist

### Root Level
- [ ] `package.json` - Workspace definition
- [ ] `turbo.json` - Turborepo configuration
- [ ] `tsconfig.json` - Root TypeScript config
- [ ] `biome.json` - Linting/formatting config
- [ ] `.env.example` - Environment template
- [ ] `README.md` - Project documentation
- [ ] `.gitignore` - Git exclusions

### apps/web (Next.js App)
- [ ] `src/app/` - App Router structure
- [ ] `src/app/(home)/verification/page.tsx` - iProov page
- [ ] `src/app/api/iproov/start/route.ts` - Session start
- [ ] `src/app/api/iproov/complete/route.ts` - Session complete
- [ ] `src/components/iproov-camera.tsx` - Camera component
- [ ] `src/hooks/use-iproov.ts` - Custom hook
- [ ] `src/types/iproov.ts` - Type definitions
- [ ] `src/utils/iproov-client.ts` - SDK wrapper
- [ ] `package.json` - App dependencies
- [ ] `tsconfig.json` - App TypeScript config
- [ ] `tailwind.config.ts` - Tailwind config
- [ ] `next.config.mjs` - Next.js config
- [ ] `e2e/iproov-flow.spec.ts` - E2E tests

### packages/iproov-sdk
- [ ] `src/index.ts` - Main export
- [ ] `src/client.ts` - iProov client wrapper
- [ ] `src/types.ts` - Type definitions
- [ ] `src/hooks/use-iproov.ts` - React hook
- [ ] `package.json` - Package definition
- [ ] `tsconfig.json` - Package TypeScript config

### packages/ui
- [ ] `src/components/` - Shared UI components
- [ ] `src/utils/` - Utility functions
- [ ] `tailwind.config.ts` - Base Tailwind config
- [ ] `postcss.config.js` - PostCSS config
- [ ] `package.json` - Package definition

## Environment Variables

```bash
# iProov Configuration
IPROOV_API_KEY=xxx                          # Server-only
IPROOV_ENDPOINT=https://eu.iproov.com      # Server-only
IPROOV_CLIENT_ID=xxx                        # Server-only
IPROOV_SECRET=xxx                           # Server-only

# Public Configuration (prefixed with NEXT_PUBLIC_)
NEXT_PUBLIC_API_URL=http://localhost:3000   # Client & server

# Application
NODE_ENV=development|production|test
DEBUG=false|true
```

## Common Commands

```bash
# Setup
bun install
cp .env.example .env

# Development
bun run dev                    # All apps in parallel
bun run dev:web              # Only web app
bun run dev --filter=@iproov/web

# Building
bun run build                # Build all
bun run build:apps           # Only apps

# Testing
bun run test                 # All unit tests
bun run test:e2e             # End-to-end tests
bun run test:coverage        # With coverage report

# Code Quality
bun run lint                 # Check linting
bun run lint:fix             # Fix linting issues
bun run format               # Format code
bun run typecheck            # TypeScript check

# Cleanup
bun run clean                # Remove build artifacts
```

## Dependency Management

### Workspace Dependencies (internal)
```json
{
  "dependencies": {
    "@iproov/ui": "workspace:*",
    "@iproov/iproov-sdk": "workspace:*",
    "@iproov/shared": "workspace:*"
  }
}
```

### External Dependencies
```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.1",
    "tailwindcss": "^3.4.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@playwright/test": "^1.42.0",
    "vitest": "^1.0.0",
    "typescript": "^5.5.4"
  }
}
```

## Performance Optimizations

1. **Turborepo Caching**
   - Cached: build, test, lint, typecheck
   - Not cached: dev, test:e2e, format

2. **Dynamic Imports**
   - Load iProov components only when needed
   - Use `next/dynamic` for code splitting

3. **Type Checking**
   - Incremental TypeScript builds
   - Parallel task execution

4. **Bun Advantages**
   - 30% faster installs than npm
   - Native TypeScript support
   - Single binary for multiple tools

## Security Best Practices

### Server-Side Only
```typescript
// Never expose to client
const IPROOV_SECRET = process.env.IPROOV_SECRET
const IPROOV_API_KEY = process.env.IPROOV_API_KEY
```

### Client-Safe Variables
```typescript
// Safe to expose (explicitly public)
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL
```

### API Route Security
- [ ] Validate authentication on every route
- [ ] Implement rate limiting
- [ ] Validate request data with Zod
- [ ] Log sensitive operations
- [ ] Use HTTPS in production

## Deployment

### Local Development
```bash
bun install
bun run dev
# http://localhost:3000
```

### Production Build
```bash
bun run build
bun run start
```

### Docker
```bash
docker build -t iproov .
docker run -p 3000:3000 iproov
```

### Environment Setup
```bash
# Production .env
IPROOV_API_KEY=prod_key
IPROOV_ENDPOINT=https://eu.iproov.com
NEXT_PUBLIC_API_URL=https://yourdomain.com
NODE_ENV=production
```

## Troubleshooting

### Port Already in Use
```bash
# Check what's using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Clean Install
```bash
bun run clean
rm -rf node_modules
bun install
```

### TypeScript Errors
```bash
bun run typecheck          # Check all
tsc --noEmit --pretty      # Detailed errors
```

### Build Failures
```bash
bun run build --verbose    # Show build output
bun run build --no-cache   # Ignore cache
```

## Next Steps

1. **Initialize monorepo structure** (30 min)
   - Create directory structure
   - Initialize package.json files
   - Set up Turborepo and Bun

2. **Set up core packages** (45 min)
   - Create packages/ui with base Tailwind config
   - Create packages/iproov-sdk with types and client
   - Link workspace dependencies

3. **Build Next.js web app** (60 min)
   - Create apps/web with Next.js 14
   - Set up TypeScript and Tailwind
   - Create route structure

4. **Implement iProov feature** (120 min)
   - Create verification page and layout
   - Build camera component
   - Implement API routes
   - Wire up state management

5. **Add tests** (60 min)
   - Unit tests for hooks and utilities
   - Component tests for camera
   - E2E tests for full flow

6. **Documentation & Deploy** (45 min)
   - Component storybook/docs
   - API documentation
   - Docker setup
   - GitHub Actions CI/CD

---

**Document Location**: `/Users/decebaldobrica/Projects/interviews/iproov/`

**Full Reference**: See `CODEBASE_ARCHITECTURE.md` for comprehensive details
