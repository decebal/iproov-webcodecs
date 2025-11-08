# iProov Monorepo Documentation

This directory contains comprehensive documentation for building an iProov camera capture feature in a Next.js monorepo.

## Documentation Files

### 1. PROJECT_OVERVIEW.md (Start Here)
**Quick reference guide with visual diagrams**
- Monorepo structure diagram
- Data flow architecture
- Component hierarchy
- Technology stack table
- File structure checklist
- Common commands
- Troubleshooting guide

**Best for**: Quick lookup, understanding the big picture, getting started

### 2. CODEBASE_ARCHITECTURE.md (Deep Dive)
**Comprehensive technical reference (~1300 lines)**
- Detailed monorepo structure explanation
- Next.js 14+ app router patterns
- Complete file organization
- iProov implementation location recommendations
- Testing setup (Playwright, Vitest)
- TypeScript configuration guide
- Tailwind CSS setup
- Turborepo and Bun configuration
- Security best practices
- 10+ code examples
- Performance optimization tips
- Deployment strategies

**Best for**: Implementation reference, understanding patterns, code examples

### 3. IMPLEMENTATION_CHECKLIST.md (Action Plan)
**Phase-by-phase implementation guide**
- 8 phases of development (30 min - 6.5 hours total)
- Detailed checklist for each phase
- Time estimates per phase
- Validation checklist
- Pre-deployment requirements
- Common commands reference

**Best for**: Following step-by-step, tracking progress, project planning

## Quick Start

### 1. Read the Overview
Start with `PROJECT_OVERVIEW.md` to understand the structure and technologies

### 2. Reference the Architecture
Use `CODEBASE_ARCHITECTURE.md` when implementing features or making design decisions

### 3. Follow the Checklist
Use `IMPLEMENTATION_CHECKLIST.md` to systematically build the project

## Project Structure (What We're Building)

```
iproov/
├── apps/
│   └── web/                    # Next.js 14+ web application
├── packages/
│   ├── ui/                     # Shared UI components
│   ├── iproov-sdk/             # iProov integration library
│   └── shared/                 # Shared utilities & types
├── tooling/
│   └── typescript/             # Shared TypeScript configs
├── .github/
│   └── workflows/              # CI/CD pipelines
└── [Root config files]
```

## Key Technologies

- **Node.js 20+** - Runtime
- **Bun 1.1.26+** - Package manager
- **TypeScript 5.5+** - Type safety
- **Next.js 14+** - React framework
- **React 18.3+** - UI library
- **Tailwind CSS 3.4+** - Styling
- **Turborepo 2.1+** - Monorepo orchestration
- **Biome 1.8+** - Linting & formatting
- **Playwright 1.42+** - E2E testing
- **Vitest 1.0+** - Unit testing

## Timeline

- **Total Implementation Time**: ~6.5 hours
- **Phases**: 8 (Setup → Deployment)
- **Recommended Pace**: 1 phase per session

## Recommended Reading Order

1. **First Time?** → Start with PROJECT_OVERVIEW.md
2. **Building a feature?** → Check CODEBASE_ARCHITECTURE.md
3. **Starting implementation?** → Follow IMPLEMENTATION_CHECKLIST.md
4. **Need code examples?** → See section 10 in CODEBASE_ARCHITECTURE.md
5. **Troubleshooting?** → See PROJECT_OVERVIEW.md Troubleshooting section

## Key Decisions Made

### Architecture Choices
- **Monorepo Pattern**: Turborepo for build orchestration
- **Package Manager**: Bun for speed and TypeScript support
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with shared config
- **Testing**: Playwright for E2E, Vitest for unit tests
- **Linting**: Biome (faster than ESLint + Prettier)

### iProov Feature Location
- **Server**: `/api/iproov/start` and `/api/iproov/complete`
- **Client**: `/app/(home)/verification` page with camera component
- **Hooks**: `use-iproov.ts` for state management
- **SDK**: `packages/iproov-sdk` for reusable iProov integration

### Recommended Approach
- Use **Option A** (Full-stack integration in web app) for simpler setup
- Use **Option B** (Shared SDK package) if multiple apps need iProov

## Development Workflow

```bash
# Setup
bun install

# Development
bun run dev              # Start all apps
bun run dev:web          # Start web app only

# Build
bun run build            # Build for production
bun run start            # Start production server

# Testing
bun run test             # Unit tests
bun run test:e2e         # End-to-end tests
bun run test:coverage    # Coverage report

# Code Quality
bun run lint             # Check linting
bun run format           # Format code
bun run typecheck        # TypeScript check
```

## Implementation Phases

1. **Phase 1**: Monorepo Setup (30 min)
2. **Phase 2**: Shared Packages (45 min)
3. **Phase 3**: Next.js Web App (60 min)
4. **Phase 4**: iProov Feature (120 min)
5. **Phase 5**: Testing (60 min)
6. **Phase 6**: Docs & Config (45 min)
7. **Phase 7**: Quality & Performance (30 min)
8. **Phase 8**: Deployment (variable)

See IMPLEMENTATION_CHECKLIST.md for detailed phase breakdown.

## Environment Variables

```bash
# Server-only (never expose to client)
IPROOV_API_KEY=your_key
IPROOV_ENDPOINT=https://eu.iproov.com
IPROOV_CLIENT_ID=your_client_id
IPROOV_SECRET=your_secret

# Public (safe to expose)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Application
NODE_ENV=development
DEBUG=false
```

## Key Features

- Type-safe throughout with TypeScript (strict mode)
- Optimized builds with Turborepo caching
- Fast development with Bun
- Modern React patterns (Server/Client components)
- Comprehensive testing setup (Unit + E2E)
- Security best practices
- Performance optimizations
- Production-ready deployment

## Support & Troubleshooting

### Common Issues

**Port already in use?**
```bash
lsof -i :3000
kill -9 <PID>
```

**Clean install needed?**
```bash
bun run clean
rm -rf node_modules
bun install
```

**TypeScript errors?**
```bash
bun run typecheck
```

**Build failures?**
```bash
bun run build --no-cache
```

See PROJECT_OVERVIEW.md for more troubleshooting tips.

## Next Steps

1. Read PROJECT_OVERVIEW.md for understanding
2. Review CODEBASE_ARCHITECTURE.md for implementation details
3. Follow IMPLEMENTATION_CHECKLIST.md step by step
4. Start with Phase 1: Monorepo Setup
5. Build systematically through all phases

## Additional Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **Turborepo Documentation**: https://turbo.build/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Playwright**: https://playwright.dev
- **TypeScript**: https://www.typescriptlang.org/docs
- **Bun**: https://bun.sh

## Document Statistics

- **Total Lines**: 2,100+
- **Code Examples**: 20+
- **Diagrams**: 5+
- **Checklists**: 100+ items
- **Configuration Files**: 10+ examples

---

**Last Updated**: November 8, 2025

**Status**: Ready for implementation

**Recommended Next Action**: Start with Phase 1 in IMPLEMENTATION_CHECKLIST.md
