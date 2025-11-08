# iProov Project: Codebase Architecture & Implementation Guide

## Executive Summary

Based on exploration of multiple Next.js monorepos in your projects directory, this document provides a comprehensive overview of monorepo structures and specific recommendations for implementing an iProov camera capture feature in a Next.js environment.

The recommended architecture follows a **Turborepo-based monorepo with Bun package manager**, featuring:
- **Multiple Next.js apps** in `/apps` directory
- **Shared packages** in `/packages` directory for reusable UI, utilities, and domain logic
- **Turborepo** for build orchestration with intelligent caching
- **Bun** as the package manager and runtime
- **TypeScript** with strict mode and path aliases
- **Tailwind CSS** for styling
- **Biome** for linting and formatting (modern alternative to ESLint+Prettier)
- **Optional Playwright** for E2E testing

---

## 1. MONOREPO STRUCTURE OVERVIEW

### Root Directory Structure

```
iproov/
├── apps/                          # Executable applications
│   ├── web/                       # Next.js web application (frontend)
│   └── api/                       # Optional: Backend API service
├── packages/                      # Shared, reusable code
│   ├── ui/                        # Shared UI components & design system
│   ├── shared/                    # Shared utilities, types, constants
│   └── iproov-sdk/                # iProov integration library (NEW)
├── tooling/                       # Shared build & development configurations
│   └── typescript/                # Shared TypeScript configs
├── .github/                       # GitHub workflows, CI/CD
├── .turbo/                        # Turborepo cache
├── bun.lockb                      # Bun lockfile (binary, faster than yarn/npm)
├── package.json                   # Root workspace configuration
├── turbo.json                     # Turborepo task orchestration
├── tsconfig.json                  # Root TypeScript config
├── biome.json                     # Biome linter/formatter config
├── .env.example                   # Environment variables template
└── README.md                      # Project documentation
```

### Directory Responsibilities

**`/apps`** - Deployable applications
- Each app has its own `package.json`, build config, and environment setup
- Share code via workspace dependencies (e.g., `"@iproov/ui": "workspace:*"`)
- Typical structure: `src/app`, `src/components`, `public`, etc.

**`/packages`** - Reusable modules
- NO standalone deployment (private packages)
- Published to internal workspace or npm
- Include: UI components, utilities, SDK wrappers, domain logic

**`/tooling`** - Shared configurations
- TypeScript base configs extended by all workspaces
- Could also contain: ESLint configs, build scripts, etc.

---

## 2. NEXT.JS APP STRUCTURE (Next.js 14+)

### Web App Directory Layout

```
apps/web/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # Root layout
│   │   ├── page.tsx               # Home page
│   │   ├── (home)/                # Route group for authenticated pages
│   │   │   ├── layout.tsx         # Home layout with nav/sidebar
│   │   │   ├── profile/page.tsx
│   │   │   ├── verification/page.tsx  # iProov capture page (NEW)
│   │   │   └── results/page.tsx
│   │   ├── (auth)/                # Route group for auth pages
│   │   │   ├── layout.tsx
│   │   │   ├── signin/page.tsx
│   │   │   └── signup/page.tsx
│   │   └── api/                   # Route handlers (API endpoints)
│   │       ├── auth/
│   │       ├── iproov/
│   │       │   ├── start/route.ts       # Start iProov session (NEW)
│   │       │   └── complete/route.ts    # Complete iProov session (NEW)
│   │       └── ...
│   ├── components/
│   │   ├── iproov-camera.tsx      # Camera capture component (NEW)
│   │   ├── iproov-provider.tsx    # Context/provider wrapper (NEW)
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   └── ...
│   ├── hooks/
│   │   ├── use-iproov.ts          # Custom hook for iProov (NEW)
│   │   └── ...
│   ├── utils/
│   │   ├── iproov-client.ts       # iProov SDK initialization (NEW)
│   │   └── ...
│   ├── types/
│   │   ├── iproov.ts              # iProov types & interfaces (NEW)
│   │   └── ...
│   ├── constants.ts
│   ├── middleware.ts
│   ├── auth.ts                    # Auth configuration
│   └── fonts/
├── public/                        # Static assets
├── .env.example                   # Environment template
├── .env                           # Local environment (git-ignored)
├── next.config.mjs                # Next.js configuration
├── tsconfig.json                  # App TypeScript config
├── tailwind.config.ts             # Tailwind CSS config
├── postcss.config.mjs             # PostCSS config
├── package.json
└── Dockerfile                     # Optional: for containerization
```

### App Router Key Concepts

- **Nested Routes**: Use `(folder)` syntax for route groups (don't affect URL)
- **Dynamic Routes**: Use `[id]` for dynamic segments, `[...slug]` for catch-all
- **Layouts**: Share UI between pages, preserve state on navigation
- **Server Components**: Default; use `'use client'` for interactive components
- **Route Handlers**: `/api` directory for backend endpoints

---

## 3. iProOV FEATURE IMPLEMENTATION LOCATION

### Recommended Architecture

#### Option A: Full-Stack Integration (RECOMMENDED)

**Component Hierarchy:**
```
app/(home)/verification/
├── page.tsx                       # Page component (server)
│   └── <CameraCapture />          # Client component
└── layout.tsx

components/
├── iproov-camera.tsx              # Main camera UI component
├── iproov-provider.tsx            # Context provider for state
└── iproov-status.tsx              # Status/result display

hooks/
├── use-iproov.ts                  # State management hook
└── use-iproov-session.ts          # Session lifecycle hook

utils/
├── iproov-client.ts               # SDK initialization
└── iproov-api.ts                  # API client wrapper

types/
└── iproov.ts                      # All iProov-related types

api/iproov/
├── start/route.ts                 # POST /api/iproov/start
└── complete/route.ts              # POST /api/iproov/complete
```

#### Option B: Shared SDK Package

If iProov integration is used across multiple apps:

```
packages/iproov-sdk/
├── src/
│   ├── index.ts
│   ├── client.ts                  # iProov SDK wrapper
│   ├── types.ts                   # Types & interfaces
│   ├── hooks/
│   │   ├── use-iproov.ts
│   │   └── use-camera-stream.ts
│   ├── components/
│   │   └── camera-capture.tsx
│   ├── utils/
│   │   ├── validation.ts
│   │   └── error-handling.ts
│   └── api/
│       └── session-client.ts
├── package.json
└── tsconfig.json
```

### Why This Structure?

1. **Separation of Concerns**
   - Camera UI logic isolated in components
   - Business logic in hooks
   - API communication in utils/api

2. **Server vs Client**
   - Session management on server (API routes)
   - Camera UI as client component
   - Type safety between layers

3. **Reusability**
   - `use-iproov` hook can be used in multiple page components
   - Components can be restyled without touching logic
   - SDK can be published as package

4. **Testing**
   - Mock camera in unit tests
   - E2E tests for full flow
   - API mocking for integration tests

---

## 4. TESTING SETUP

### Test File Organization

```
apps/web/
├── src/
│   ├── app/
│   │   └── (home)/verification/
│   │       └── __tests__/
│   │           └── page.test.tsx
│   └── components/
│       ├── iproov-camera.tsx
│       └── __tests__/
│           └── iproov-camera.test.tsx
├── e2e/
│   ├── verification.spec.ts       # E2E tests
│   └── iproov-flow.spec.ts
├── playwright.config.ts           # Playwright config
└── jest.config.js                 # Optional: unit test config

packages/iproov-sdk/
└── __tests__/
    ├── hooks.test.ts
    ├── utils.test.ts
    └── client.test.ts
```

### Testing Strategy

#### Unit Tests (Vitest or Jest)
```typescript
// components/__tests__/iproov-camera.test.tsx
import { render, screen } from '@testing-library/react';
import { IProovCamera } from '../iproov-camera';

describe('IProovCamera', () => {
  it('should render camera element', () => {
    render(<IProovCamera />);
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });
});
```

#### Integration Tests (Playwright)
```typescript
// e2e/iproov-flow.spec.ts
import { test, expect } from '@playwright/test';

test('should complete iProov verification flow', async ({ page }) => {
  await page.goto('/verification');
  
  // Wait for camera element
  const cameraFrame = page.frameLocator('iframe');
  await expect(cameraFrame.locator('[data-test="camera"]')).toBeVisible();
  
  // Simulate capture
  await page.click('button:has-text("Capture")');
  
  // Verify completion
  await expect(page).toHaveURL('/results');
});
```

### Configuration Files

**`playwright.config.ts`**
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

**`package.json` scripts**
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

---

## 5. TYPESCRIPT CONFIGURATION

### Root `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "preserve",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@iproov/*": ["./packages/iproov-sdk/src/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules", ".next", "dist"]
}
```

### App-Specific `tsconfig.json`

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },
    "jsx": "preserve",
    "noEmit": true,
    "plugins": [
      { "name": "next" }
    ]
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts"
  ],
  "exclude": ["node_modules"]
}
```

### Path Aliases for iProov

```json
{
  "compilerOptions": {
    "paths": {
      "@iproov/camera": ["./src/components/iproov-camera"],
      "@iproov/hooks": ["./src/hooks/use-iproov"],
      "@iproov/types": ["./src/types/iproov"],
      "@iproov/utils": ["./src/utils/iproov-client"]
    }
  }
}
```

---

## 6. TAILWIND CSS CONFIGURATION

### Base Shared Config (`packages/ui/tailwind.config.ts`)

```typescript
import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: '#007AFF',
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        bounce: 'bounce 1s infinite',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
} satisfies Config;
```

### App-Specific Config (`apps/web/tailwind.config.ts`)

```typescript
import baseConfig from '@iproov/ui/tailwind.config';
import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  presets: [baseConfig],
  theme: {
    extend: {
      // App-specific extensions
    },
  },
} satisfies Config;
```

### iProov Camera Component Styling

```typescript
// components/iproov-camera.tsx
export function IProovCamera() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="w-full max-w-md">
        {/* Camera container */}
        <div className="relative aspect-square bg-black rounded-lg overflow-hidden shadow-xl">
          <iframe
            src={iproovSdkUrl}
            className="w-full h-full border-0"
            allow="camera; microphone"
          />
        </div>
        
        {/* Status indicator */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-600">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Camera ready
        </div>
      </div>
    </div>
  );
}
```

---

## 7. BUILD SYSTEM (TURBOREPO + BUN)

### `turbo.json` Configuration

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env", ".env.example"],
  "globalEnv": [
    "IPROOV_API_KEY",
    "IPROOV_ENDPOINT",
    "NODE_ENV",
    "NEXT_PUBLIC_API_URL"
  ],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["src/**/*.ts", "src/**/*.tsx", "package.json", "tsconfig.json"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"],
      "cache": true
    },
    "dev": {
      "dependsOn": ["build"],
      "persistent": true,
      "cache": false
    },
    "test": {
      "dependsOn": ["build"],
      "inputs": ["src/**/*.ts", "src/**/*.tsx", "**/*.test.ts", "**/*.test.tsx"],
      "cache": true
    },
    "test:e2e": {
      "dependsOn": ["build"],
      "cache": false
    },
    "lint": {
      "inputs": ["src/**/*.ts", "src/**/*.tsx"],
      "cache": true
    },
    "typecheck": {
      "dependsOn": ["^build"],
      "inputs": ["src/**/*.ts", "src/**/*.tsx", "tsconfig.json"],
      "cache": true
    }
  }
}
```

### Root `package.json`

```json
{
  "name": "iproov",
  "private": true,
  "workspaces": ["packages/*", "apps/*", "tooling/*"],
  "scripts": {
    "build": "turbo build",
    "build:apps": "turbo build --filter=\"./apps/*\"",
    "dev": "turbo dev --parallel",
    "dev:web": "turbo dev --filter=@iproov/web",
    "test": "turbo test --parallel",
    "test:e2e": "turbo test:e2e",
    "lint": "biome lint .",
    "lint:fix": "biome lint --write .",
    "format": "biome format --write .",
    "typecheck": "turbo typecheck",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "@biomejs/biome": "^1.8.3",
    "turbo": "^2.1.1",
    "typescript": "^5.5.4"
  },
  "packageManager": "bun@1.1.26"
}
```

### App-Specific `package.json`

```json
{
  "name": "@iproov/web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest",
    "test:e2e": "playwright test",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@iproov/ui": "workspace:*",
    "@iproov/iproov-sdk": "workspace:*",
    "next": "^14.2.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "next-auth": "^5.0.0",
    "tailwindcss": "^3.4.0"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^18",
    "typescript": "^5.5.4",
    "@testing-library/react": "^14.1.0",
    "@playwright/test": "^1.42.0",
    "vitest": "^1.0.0"
  }
}
```

### Bun Commands

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Build all packages and apps
bun run build

# Run tests
bun run test

# Lint and format
bun run lint:fix
bun run format
```

---

## 8. ENVIRONMENT CONFIGURATION

### `.env.example`

```bash
# iProov Configuration
IPROOV_API_KEY=your_api_key_here
IPROOV_ENDPOINT=https://eu.iproov.com
IPROOV_CLIENT_ID=your_client_id
IPROOV_SECRET=your_secret_key

# App Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
DEBUG=false

# Database (if using)
DATABASE_URL=postgresql://user:password@localhost:5432/iproov

# Auth (if using)
NEXTAUTH_SECRET=generated-secret
NEXTAUTH_URL=http://localhost:3000
```

### Loading Environment Variables

```typescript
// src/utils/env.ts
import { z } from 'zod';

const envSchema = z.object({
  IPROOV_API_KEY: z.string(),
  IPROOV_ENDPOINT: z.string().url(),
  IPROOV_CLIENT_ID: z.string(),
  NEXT_PUBLIC_API_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']),
});

export const env = envSchema.parse(process.env);
```

---

## 9. IMPLEMENTATION ROADMAP FOR IPROOV

### Phase 1: Setup & Infrastructure

- [ ] Create `packages/iproov-sdk` package
- [ ] Create `apps/web/src/app/(home)/verification` route group
- [ ] Set up environment variables
- [ ] Configure TypeScript paths
- [ ] Add dependencies (iproov SDK, axios/fetch client)

### Phase 2: Core Components & Hooks

- [ ] `components/iproov-camera.tsx` - Main camera UI
- [ ] `components/iproov-provider.tsx` - Context provider
- [ ] `hooks/use-iproov.ts` - State management hook
- [ ] `utils/iproov-client.ts` - SDK initialization
- [ ] `types/iproov.ts` - Type definitions

### Phase 3: API Integration

- [ ] `api/iproov/start/route.ts` - Session start endpoint
- [ ] `api/iproov/complete/route.ts` - Session completion endpoint
- [ ] `utils/iproov-api.ts` - API client wrapper
- [ ] Implement error handling & logging

### Phase 4: UI & UX

- [ ] `page.tsx` - Verification page layout
- [ ] `layout.tsx` - Verification layout
- [ ] Status indicators (loading, success, error)
- [ ] Results display component
- [ ] Tailwind styling & animations

### Phase 5: Testing

- [ ] Unit tests for hooks
- [ ] Component tests
- [ ] API route tests
- [ ] E2E tests with Playwright
- [ ] Test coverage reporting

### Phase 6: Documentation & Deployment

- [ ] Component documentation
- [ ] API documentation
- [ ] Deployment configuration
- [ ] Performance optimization
- [ ] Monitoring & error tracking

---

## 10. KEY FILES TO CREATE

### 1. `packages/iproov-sdk/src/client.ts`

```typescript
import { z } from 'zod';

export interface IProovConfig {
  apiKey: string;
  endpoint: string;
  clientId: string;
}

export interface IProovSession {
  sessionId: string;
  token: string;
  url: string;
}

export class IProovClient {
  private config: IProovConfig;

  constructor(config: IProovConfig) {
    this.config = config;
  }

  async startSession(userId: string): Promise<IProovSession> {
    const response = await fetch(`${this.config.endpoint}/api/v2/verify/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        client_id: this.config.clientId,
        user_id: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to start session: ${response.statusText}`);
    }

    return response.json();
  }

  async completeSession(sessionId: string): Promise<{ verified: boolean }> {
    const response = await fetch(
      `${this.config.endpoint}/api/v2/verify/complete/${sessionId}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to complete session: ${response.statusText}`);
    }

    return response.json();
  }
}
```

### 2. `apps/web/src/hooks/use-iproov.ts`

```typescript
import { useState, useCallback } from 'react';
import { IProovSession } from '@iproov/types';

export function useIProov() {
  const [session, setSession] = useState<IProovSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startVerification = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/iproov/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to start verification');
      }

      const data = await response.json();
      setSession(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  const completeVerification = useCallback(async () => {
    if (!session) return;

    try {
      const response = await fetch('/api/iproov/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.sessionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete verification');
      }

      return await response.json();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  }, [session]);

  return {
    session,
    loading,
    error,
    startVerification,
    completeVerification,
  };
}
```

### 3. `apps/web/src/app/(home)/verification/page.tsx`

```typescript
'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { IProovCamera } from '@/components/iproov-camera';
import { useIProov } from '@/hooks/use-iproov';

export default function VerificationPage() {
  const { data: session } = useSession();
  const { startVerification, session: iproovSession } = useIProov();

  useEffect(() => {
    if (session?.user?.id) {
      startVerification(session.user.id);
    }
  }, [session?.user?.id, startVerification]);

  if (!session) {
    return <div>Please sign in to continue</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8">
          Identity Verification
        </h1>
        
        {iproovSession ? (
          <IProovCamera session={iproovSession} />
        ) : (
          <div className="text-center">Loading camera...</div>
        )}
      </div>
    </div>
  );
}
```

### 4. `apps/web/api/iproov/start/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { iproovClient } from '@/utils/iproov-client';

export async function POST(request: NextRequest) {
  const session = await getServerSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const iproovSession = await iproovClient.startSession(body.userId);

    return NextResponse.json(iproovSession);
  } catch (error) {
    console.error('iProov session start error:', error);
    return NextResponse.json(
      { error: 'Failed to start verification' },
      { status: 500 }
    );
  }
}
```

---

## 11. BEST PRACTICES & PATTERNS

### Error Handling

```typescript
// utils/error-handling.ts
export class IProovError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'IProovError';
  }
}

export function handleIProovError(error: unknown) {
  if (error instanceof IProovError) {
    return error;
  }
  
  return new IProovError(
    'An unexpected error occurred',
    'UNKNOWN_ERROR',
    500
  );
}
```

### Type Safety

```typescript
// types/iproov.ts
import { z } from 'zod';

export const IProovSessionSchema = z.object({
  sessionId: z.string().uuid(),
  token: z.string(),
  url: z.string().url(),
  expiresAt: z.string().datetime(),
});

export type IProovSession = z.infer<typeof IProovSessionSchema>;

export const IProovResultSchema = z.object({
  verified: z.boolean(),
  confidence: z.number().min(0).max(1),
  feedback: z.string().optional(),
});

export type IProovResult = z.infer<typeof IProovResultSchema>;
```

### Caching Strategy

```typescript
// utils/session-cache.ts
const sessionCache = new Map<string, { data: any; expiresAt: number }>();

export function cacheSession(key: string, data: any, ttlMs: number = 3600000) {
  sessionCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

export function getCachedSession(key: string) {
  const cached = sessionCache.get(key);
  if (!cached) return null;
  
  if (Date.now() > cached.expiresAt) {
    sessionCache.delete(key);
    return null;
  }
  
  return cached.data;
}
```

### Logging & Monitoring

```typescript
// utils/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
    // Could send to Sentry, LogRocket, etc.
  },
  debug: (message: string, data?: any) => {
    if (process.env.DEBUG === 'true') {
      console.log(`[DEBUG] ${message}`, data);
    }
  },
};
```

---

## 12. PERFORMANCE OPTIMIZATION

### Code Splitting

```typescript
// Use dynamic imports for iProov-specific code
import dynamic from 'next/dynamic';

const IProovCamera = dynamic(() => import('@/components/iproov-camera'), {
  loading: () => <div>Loading camera...</div>,
  ssr: false, // Don't render on server
});

export function VerificationPage() {
  return <IProovCamera />;
}
```

### Asset Optimization

```typescript
// next.config.mjs
export default {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'iproov.com',
      },
    ],
  },
  // Optimize camera iframe loading
  experimental: {
    optimizePackageImports: ['@iproov/sdk'],
  },
};
```

### Memoization

```typescript
import { memo, useCallback } from 'react';

const IProovCamera = memo(function IProovCamera({ sessionId }: Props) {
  const handleCapture = useCallback(() => {
    // Handle capture
  }, [sessionId]);

  return (
    // Component JSX
  );
});
```

---

## 13. SECURITY CONSIDERATIONS

### API Route Security

```typescript
// middleware/iproov-auth.ts
import { NextRequest, NextResponse } from 'next/server';

export async function withIProovAuth(request: NextRequest) {
  const session = await getServerSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limiting
  const userId = session.user.id;
  const rateLimitKey = `iproov:${userId}`;
  const allowed = await checkRateLimit(rateLimitKey, 5, 3600); // 5 per hour

  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  return NextResponse.next();
}
```

### Environment Variables Security

```typescript
// Only expose public variables
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL;

// Never expose secrets to client
const IPROOV_SECRET = process.env.IPROOV_SECRET; // Server-only
```

### CORS Configuration

```typescript
// api/iproov/start/route.ts
import { NextRequest } from 'next/server';

export function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_API_URL,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
```

---

## 14. DEPLOYMENT CONFIGURATION

### Docker Setup

```dockerfile
# Dockerfile for Next.js app
FROM node:20-alpine AS base

WORKDIR /app

# Install bun
RUN npm install -g bun@1.1.26

# Copy root package files
COPY package.json bun.lockb ./

# Copy workspace packages
COPY packages ./packages
COPY apps/web ./apps/web
COPY tooling ./tooling

# Install dependencies
RUN bun install --frozen-lockfile

# Build
RUN bun run build --filter=@iproov/web

# Production stage
FROM node:20-alpine

WORKDIR /app

RUN npm install -g bun

COPY --from=base /app/apps/web/.next ./apps/web/.next
COPY --from=base /app/apps/web/public ./apps/web/public
COPY --from=base /app/apps/web/package.json ./apps/web/

EXPOSE 3000

CMD ["bun", "run", "start", "--filter=@iproov/web"]
```

### GitHub Actions CI/CD

```yaml
# .github/workflows/test-deploy.yml
name: Test and Deploy

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
      
      - run: bun install --frozen-lockfile
      - run: bun run typecheck
      - run: bun run lint
      - run: bun run test
      - run: bun run test:e2e
      - run: bun run build
```

---

## 15. QUICK START GUIDE

### 1. Initialize Project

```bash
mkdir iproov && cd iproov

# Create basic structure
mkdir -p apps/web packages/iproov-sdk packages/ui tooling/typescript

# Initialize package.json files with workspaces
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your iProov credentials
```

### 4. Run Development Server

```bash
bun run dev
# Opens on http://localhost:3000
```

### 5. Run Tests

```bash
bun run test
bun run test:e2e
```

### 6. Build for Production

```bash
bun run build
bun run start
```

---

## SUMMARY & RECOMMENDATIONS

### Architecture Decision

- **Use Turborepo monorepo** for scalability and build efficiency
- **Bun as package manager** for faster installation and script execution
- **Next.js 14+ with App Router** for modern React patterns
- **Tailwind CSS** for consistent, utility-first styling
- **Biome** for linting and formatting (simpler than ESLint + Prettier)

### Implementation Path

1. Create `packages/iproov-sdk` for shared iProov logic
2. Implement camera component in `apps/web`
3. Set up API routes for session management
4. Add comprehensive tests (unit + E2E)
5. Deploy with Docker/Vercel

### File Structure to Create

```
iproov/
├── packages/iproov-sdk/src/
│   ├── client.ts              # Main SDK wrapper
│   ├── types.ts               # Type definitions
│   ├── hooks/
│   │   └── use-iproov.ts
│   ├── components/
│   │   └── camera-capture.tsx
│   └── index.ts
├── apps/web/src/
│   ├── app/(home)/verification/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   └── iproov-camera.tsx
│   ├── hooks/
│   │   └── use-iproov.ts
│   ├── api/iproov/
│   │   ├── start/route.ts
│   │   └── complete/route.ts
│   ├── types/
│   │   └── iproov.ts
│   └── utils/
│       └── iproov-client.ts
└── [other config files]
```

This structure provides:
- Clear separation of concerns
- Easy testing and maintenance
- Reusability across multiple apps
- Type safety throughout
- Modern development experience with Bun + Turborepo

