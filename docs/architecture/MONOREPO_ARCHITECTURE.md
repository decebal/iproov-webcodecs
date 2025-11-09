# Monorepo Architecture

**Last Updated**: 2025-11-08
**Status**: ✅ CURRENT
**Architecture Style**: Clean Architecture with Dependency Inversion

---

## Overview

This project follows a **clean monorepo architecture** inspired by the [Midday v1 starter kit](https://github.com/midday-ai/v1), emphasizing:

- **Dependency Inversion**: Apps depend on packages, not vice versa
- **Shared Efficiency**: Reusable code in packages
- **Clean Tooling**: Infrastructure isolated in tooling
- **Scalability**: Easy to add new apps/packages

---

## Directory Structure

```
iproov/
├── apps/                         # Applications
│   └── web/                      # Next.js web application
│       ├── src/
│       │   ├── app/              # Next.js App Router pages
│       │   ├── components/       # React components
│       │   ├── hooks/            # Custom React hooks
│       │   └── lib/              # Application logic + tests
│       ├── package.json          # Dependencies: @iproov/*
│       └── tsconfig.json         # Extends tooling/typescript
│
├── packages/                     # Shared packages
│   ├── shared/                   # Shared types & utilities
│   │   ├── src/
│   │   │   ├── types/            # TypeScript type definitions
│   │   │   │   └── iproov.ts    # Core iProov types
│   │   │   └── utils/            # Shared utilities
│   │   │       └── constants.ts # Flash pattern, configs
│   │   ├── package.json          # Private workspace package
│   │   └── tsconfig.json         # Extends tooling/typescript
│   │
│   └── ui/                       # Shared UI components (future)
│       ├── src/
│       ├── package.json          # Peer deps: react, react-dom
│       └── tsconfig.json
│
├── tooling/                      # Development tooling
│   ├── typescript/               # Shared TypeScript configs
│   │   ├── base.json             # Base configuration
│   │   ├── nextjs.json           # Next.js-specific
│   │   ├── react-library.json    # React library config
│   │   └── package.json
│   │
│   └── e2e/                      # E2E testing suite
│       ├── e2e/                  # Playwright test files
│       │   └── iproov-capture.spec.ts
│       ├── playwright.config.ts  # Playwright configuration
│       ├── package.json          # Isolated E2E dependencies
│       └── tsconfig.json
│
├── docs/                         # Documentation
│   ├── INDEX.md                  # Documentation index
│   ├── QUICK_START.md            # Quick setup guide
│   ├── DEVELOPMENT_README.md     # Development guide
│   ├── TEST_SUMMARY.md           # Testing documentation
│   ├── PROJECT_COMPLETE.md       # Project summary
│   ├── DOCUMENTATION_SUMMARY.md  # Doc navigation
│   ├── architecture/             # Technical architecture
│   │   ├── WEBCODECS_DESIGN.md
│   │   ├── TDD_APPROACH.md
│   │   └── MONOREPO_ARCHITECTURE.md (this file)
│   ├── guides/                   # How-to guides (future)
│   └── archive/                  # Historical documentation
│       ├── 2025-11-08_CODEBASE_ARCHITECTURE.md
│       ├── 2025-11-08_IMPLEMENTATION_CHECKLIST.md
│       ├── 2025-11-08_PROJECT_OVERVIEW.md
│       └── 2025-11-08_OLD_README.md
│
├── package.json                  # Root workspace config
├── tsconfig.json                 # Root TS project references
├── turbo.json                    # Turborepo configuration
├── biome.json                    # Linting/formatting
└── bun.lock                      # Lockfile
```

---

## Workspace Configuration

### Root `package.json`

```json
{
  "workspaces": [
    "apps/*",
    "packages/*",
    "tooling/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "dev:web": "turbo run dev --filter=web",
    "build": "turbo run build",
    "test": "turbo run test",
    "test:e2e": "bun --cwd tooling/e2e test",
    "typecheck": "turbo run typecheck",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "@biomejs/biome": "^1.8.3",
    "turbo": "^2.1.0"
  }
}
```

**Key Points**:
- Minimal root dependencies (only Turbo + Biome)
- Workspace commands via Turborepo
- E2E tests isolated in tooling

---

## Package Dependencies

### Dependency Graph

```
apps/web
  ├─→ @iproov/shared       (types, utilities)
  ├─→ @iproov/ui           (components)
  └─→ @iproov/typescript-config (tooling)

packages/shared
  └─→ @iproov/typescript-config (tooling)

packages/ui
  ├─→ @iproov/shared       (types)
  └─→ @iproov/typescript-config (tooling)

tooling/e2e
  └─→ @iproov/typescript-config (tooling)
```

**Rules**:
1. **Apps** can depend on **packages** and **tooling**
2. **Packages** can depend on other **packages** and **tooling**
3. **Tooling** is independent (no dependencies on apps/packages)
4. **Packages** never depend on **apps** (dependency inversion)

---

## Package Naming Convention

### Scoped Packages

All internal packages use `@iproov/` scope:

- `@iproov/shared` - Shared types & utilities
- `@iproov/ui` - Shared UI components
- `@iproov/typescript-config` - TypeScript configurations
- `@iproov/e2e` - E2E testing suite

### Application Names

Apps use simple names (no scope):

- `web` - Next.js web application

---

## TypeScript Configuration

### Shared Configs (`tooling/typescript/`)

**base.json** - Base TypeScript configuration
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

**nextjs.json** - Next.js-specific
```json
{
  "extends": "./base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "preserve",
    "plugins": [{ "name": "next" }],
    "noEmit": true
  }
}
```

**react-library.json** - React library
```json
{
  "extends": "./base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "declaration": true,
    "outDir": "dist"
  }
}
```

### Usage

**Apps** (`apps/web/tsconfig.json`):
```json
{
  "extends": "../../tooling/typescript/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@iproov/shared": ["../../packages/shared/src"],
      "@iproov/ui": ["../../packages/ui/src"]
    }
  }
}
```

**Packages** (`packages/shared/tsconfig.json`):
```json
{
  "extends": "../../tooling/typescript/react-library.json",
  "compilerOptions": {
    "outDir": "dist"
  }
}
```

---

## Turborepo Configuration

### Build Pipeline (`turbo.json`)

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    }
  }
}
```

**Key Features**:
- **Dependency-aware**: `^build` ensures packages build before apps
- **Caching**: Build outputs cached for speed
- **Parallel execution**: Independent tasks run concurrently

---

## Shared Packages

### @iproov/shared

**Purpose**: Shared types and utilities

**Exports**:
```typescript
// packages/shared/src/index.ts
export * from "./types/iproov";    // Types
export * from "./utils/constants"; // Constants
```

**Types** (`types/iproov.ts`):
- `FlashState`, `FlashPattern`
- `CaptureState`, `CaptureFrame`
- `VideoEncoderConfig`
- `WebCodecsSupport`

**Constants** (`utils/constants.ts`):
- `FLASH_SEQUENCE` - Pattern array
- `TOTAL_DURATION_MS` - 10 seconds
- `FRAME_COUNT` - 20 frames
- `DEFAULT_VIDEO_CONFIG` - VP8 config
- `DEFAULT_CAMERA_CONFIG` - Camera settings

**Usage**:
```typescript
// In apps/web/src/lib/flash-pattern.ts
import type { FlashPattern } from "@iproov/shared";
import { FLASH_SEQUENCE, FRAME_COUNT } from "@iproov/shared/utils";
```

### @iproov/ui

**Purpose**: Shared UI components (future)

**Current State**: Placeholder for future components

**Future Exports**:
- Button, Input, Card components
- iProov-specific UI elements
- Shared layouts

---

## Tooling Packages

### @iproov/typescript-config

**Purpose**: Shared TypeScript configurations

**Files**:
- `base.json` - Base config
- `nextjs.json` - Next.js apps
- `react-library.json` - React libraries

**Benefits**:
- DRY (Don't Repeat Yourself)
- Consistent TypeScript settings
- Easy to update globally

### @iproov/e2e

**Purpose**: End-to-end testing suite

**Why Separate**:
- Isolated dependencies (Playwright)
- Different execution context
- Can run independently
- Clean separation of concerns

**Structure**:
```
tooling/e2e/
├── e2e/                    # Test files
│   └── iproov-capture.spec.ts
├── playwright.config.ts    # Configuration
├── package.json            # E2E dependencies only
└── tsconfig.json           # E2E TypeScript config
```

**Running**:
```bash
bun run test:e2e           # From root
cd tooling/e2e && bun test # Direct
```

---

## Benefits of This Architecture

### 1. Dependency Inversion

**Bad** (monolithic):
```
apps/web
  ├─ components/
  ├─ lib/
  └─ types/  ← Hard to share
```

**Good** (clean architecture):
```
apps/web → @iproov/shared
packages/shared/types/  ← Easily shared
```

### 2. Code Reuse

**Shared Constants**:
```typescript
// Before: Duplicated across files
const FLASH_SEQUENCE = [0, 0, 1, 1, ...];

// After: Single source of truth
import { FLASH_SEQUENCE } from "@iproov/shared/utils";
```

### 3. Scalability

Adding a new app is easy:
```bash
mkdir apps/admin
cd apps/admin
# Add @iproov/shared to dependencies
# Instant access to types and utilities
```

### 4. Clean Tooling

TypeScript configs centralized:
```json
// apps/web/tsconfig.json
{
  "extends": "../../tooling/typescript/nextjs.json"
}
```

No duplication of TS configuration.

### 5. Isolated Testing

E2E tests in tooling:
- Separate dependencies
- Different Node/Bun context
- Can run in CI independently
- No pollution of app dependencies

---

## Comparison: Before vs After

### Before (Flat Structure)

```
iproov/
├── apps/web/
├── e2e/                    ← Root level
├── playwright.config.ts    ← Root level
├── package.json            ← Many dependencies
└── tsconfig.json           ← Duplicated config
```

**Issues**:
- E2E mixed with app code
- Playwright config in root
- No shared packages
- Duplicated TypeScript configs
- Root package.json bloated

### After (Clean Monorepo)

```
iproov/
├── apps/web/               ← Apps directory
├── packages/               ← Shared code
│   ├── shared/
│   └── ui/
├── tooling/                ← Infrastructure
│   ├── typescript/
│   └── e2e/                ← E2E isolated
├── docs/                   ← Documentation
├── package.json            ← Minimal (Turbo + Biome)
└── tsconfig.json           ← Project references
```

**Benefits**:
- ✅ Clear separation of concerns
- ✅ E2E isolated in tooling
- ✅ Shared packages for reuse
- ✅ Minimal root dependencies
- ✅ Scalable structure

---

## Best Practices

### 1. Package Naming

- **Apps**: Simple names (`web`, `admin`)
- **Packages**: Scoped (`@iproov/shared`)
- **Tooling**: Scoped with purpose (`@iproov/typescript-config`)

### 2. Dependencies

- **Root**: Only build tools (Turbo, Biome)
- **Apps**: Framework + shared packages
- **Packages**: Minimal, peer deps when possible
- **Tooling**: Isolated, specific to purpose

### 3. TypeScript

- Extend shared configs
- Use project references in root
- Define path aliases in app tsconfig

### 4. Testing

- Unit tests with source code
- E2E tests in tooling/e2e
- Each package can have own tests

### 5. Documentation

- Architecture docs in `/docs`
- Package-specific docs in package `/docs` (future)
- README at each level

---

## Adding New Packages

### New App

```bash
mkdir -p apps/new-app
cd apps/new-app

# Create package.json
{
  "name": "new-app",
  "dependencies": {
    "@iproov/shared": "workspace:*",
    "@iproov/ui": "workspace:*"
  },
  "devDependencies": {
    "@iproov/typescript-config": "workspace:*"
  }
}

# Create tsconfig.json
{
  "extends": "../../tooling/typescript/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@iproov/shared": ["../../packages/shared/src"]
    }
  }
}
```

### New Package

```bash
mkdir -p packages/new-package
cd packages/new-package

# Create package.json
{
  "name": "@iproov/new-package",
  "private": true,
  "main": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "devDependencies": {
    "@iproov/typescript-config": "workspace:*"
  }
}

# Create tsconfig.json
{
  "extends": "../../tooling/typescript/react-library.json",
  "compilerOptions": {
    "outDir": "dist"
  }
}
```

---

## References

- [Midday v1 Starter](https://github.com/midday-ai/v1) - Inspiration
- [Turborepo Docs](https://turbo.build/repo/docs) - Build system
- [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html)

---

**Navigation**: [INDEX](../INDEX.md) | [WebCodecs Design](./WEBCODECS_DESIGN.md) | [TDD Approach](./TDD_APPROACH.md)
