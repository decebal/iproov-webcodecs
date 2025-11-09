# iProov Web SDK Documentation Index

**Last Updated**: 2025-11-09
**Project**: iProov Camera Capture with WebCodecs
**Status**: ✅ Production Ready

---

## 📖 Documentation Structure

This repository uses a structured documentation approach with:
- **Timestamps** for versioning
- **Clear status markers** (CURRENT, DEPRECATED, DRAFT)
- **Organized by type** (architecture, guides, operations, etc.)
- **Quick reference** sections for developers

---

## 📂 Directory Organization

### Root Documentation (`/docs`)
```
docs/
├── current/          # ✅ Active, current documentation
├── archive/          # Historical/deprecated docs (timestamped)
├── guides/           # How-to guides and tutorials
├── architecture/     # Technical architecture & design decisions
└── operations/       # Operational guides (deployment, testing)
```

### Project Files (Root)
```
/
├── QUICK_START.md           # ⚡ Fast setup guide
├── DEVELOPMENT_README.md    # 📖 Complete development guide
├── TEST_SUMMARY.md          # 🧪 Testing approach & results
├── PROJECT_COMPLETE.md      # ✅ Project completion summary
└── docs/                    # 📚 Detailed documentation
```

---

## 🗂️ Current Documentation (Active)

### Quick Start
- **[QUICK_START.md](./QUICK_START.md)** ⚡
  - TL;DR setup (5 minutes)
  - Essential commands
  - Troubleshooting basics
  - **Status**: ✅ CURRENT

### Development Guide
- **[DEVELOPMENT_README.md](./DEVELOPMENT_README.md)** 📖
  - Complete development guide
  - Feature implementation details
  - Testing strategies
  - Debugging tips
  - **Status**: ✅ CURRENT

### Architecture
- **[architecture/WEBCODECS_DESIGN.md](./architecture/WEBCODECS_DESIGN.md)** 🏗️
  - WebCodecs API integration
  - Frame capture architecture
  - Component design
  - **Status**: ✅ CURRENT

- **[architecture/TDD_APPROACH.md](./architecture/TDD_APPROACH.md)** 🔴🟢🔄
  - Test-Driven Development methodology
  - Red-Green-Refactor examples
  - Testing patterns
  - **Status**: ✅ CURRENT

- **[architecture/TRADEOFFS.md](./architecture/TRADEOFFS.md)** ⚖️
  - Technical decision rationale
  - Alternative approaches considered
  - Performance vs compatibility tradeoffs
  - Browser support strategy
  - **Status**: ✅ CURRENT

- **[architecture/MONOREPO_ARCHITECTURE.md](./architecture/MONOREPO_ARCHITECTURE.md)** 🏗️
  - Monorepo structure and organization
  - Package dependencies
  - Build system
  - **Status**: ✅ CURRENT

### Testing
- **[TEST_SUMMARY.md](./TEST_SUMMARY.md)** 🧪
  - 39 unit tests documentation
  - E2E test configuration
  - Mock strategies
  - Coverage summary
  - **Status**: ✅ CURRENT

### Current Work
- **[current/2025-11-09_MIGRATION_NOTES.md](./current/2025-11-09_MIGRATION_NOTES.md)** 📝
  - Mediabunny migration notes
  - WebM muxer replacement
  - **Status**: ✅ CURRENT

---

## 🏗️ Architecture Documentation

### System Design
- **[WebCodecs Integration](./architecture/WEBCODECS_DESIGN.md)**
  - Browser compatibility
  - Encoder configuration
  - Frame capture timing

### Component Architecture
- **[Component Hierarchy](./architecture/COMPONENT_DESIGN.md)**
  - React component structure
  - Custom hooks
  - State management

### Data Flow
- **[Capture Flow](./architecture/CAPTURE_FLOW.md)**
  - Camera → Flash → Capture → Encode → Display
  - State transitions
  - Error handling

---

## 📚 Guides

### Development
- **[Getting Started](./guides/GETTING_STARTED.md)**
  - First-time setup
  - Prerequisites
  - Installation

- **[Testing Guide](./guides/TESTING_GUIDE.md)**
  - Writing unit tests
  - E2E testing with Playwright
  - Test-Driven Development workflow

- **[Contributing](./guides/CONTRIBUTING.md)**
  - Code standards
  - Pull request process
  - Commit conventions

### Feature Guides
- **[Flash Pattern Implementation](./guides/FLASH_PATTERN.md)**
  - Pattern sequence logic
  - Timing implementation
  - Validation

- **[Camera Access](./guides/CAMERA_ACCESS.md)**
  - getUserMedia API
  - Device selection
  - Permission handling

- **[Video Encoding](./guides/VIDEO_ENCODING.md)**
  - WebCodecs VideoEncoder
  - Codec configuration
  - Blob creation

---

## 🛠️ Operations

### Deployment
- **[Production Build](./operations/DEPLOYMENT.md)**
  - Build configuration
  - Environment variables
  - Deployment checklist

### Monitoring
- **[Testing & Quality](./operations/TESTING.md)**
  - Test execution
  - Coverage reports
  - CI/CD integration

---

## 🗄️ Archived Documentation

Historical documentation is kept in `/docs/archive/` with timestamps:

### 2025-11-08
- **[2025-11-08_CODEBASE_ARCHITECTURE.md](./archive/2025-11-08_CODEBASE_ARCHITECTURE.md)**
  - Original architecture overview (32 KB)
  - **Status**: 🔄 SUPERSEDED by [WEBCODECS_DESIGN.md](./architecture/WEBCODECS_DESIGN.md)

- **[2025-11-08_IMPLEMENTATION_CHECKLIST.md](./archive/2025-11-08_IMPLEMENTATION_CHECKLIST.md)**
  - Initial implementation checklist (12.7 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_PROJECT_OVERVIEW.md](./archive/2025-11-08_PROJECT_OVERVIEW.md)**
  - Initial project overview (15 KB)
  - **Status**: 🔄 SUPERSEDED by [DEVELOPMENT_README.md](./DEVELOPMENT_README.md)

- **[2025-11-08_OLD_README.md](./archive/2025-11-08_OLD_README.md)**
  - Original README (6.9 KB)
  - **Status**: 🔄 SUPERSEDED by [README.md](./README.md)

- **[2025-11-08_PROJECT_COMPLETE.md](./archive/2025-11-08_PROJECT_COMPLETE.md)**
  - Project completion summary (13.7 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_REQUIREMENTS_CHECKLIST.md](./archive/2025-11-08_REQUIREMENTS_CHECKLIST.md)**
  - Requirements verification (9.5 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_FINAL_STATUS.md](./archive/2025-11-08_FINAL_STATUS.md)**
  - Final status report (14.3 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_FINAL_SUMMARY.md](./archive/2025-11-08_FINAL_SUMMARY.md)**
  - Final project summary (6.3 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_DOCUMENTATION_SUMMARY.md](./archive/2025-11-08_DOCUMENTATION_SUMMARY.md)**
  - Documentation organization (12.8 KB)
  - **Status**: 🔄 SUPERSEDED by this INDEX.md

- **[2025-11-08_E2E_TEST_STATUS.md](./archive/2025-11-08_E2E_TEST_STATUS.md)**
  - E2E test status report (7.1 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_RESTRUCTURE_SUMMARY.md](./archive/2025-11-08_RESTRUCTURE_SUMMARY.md)**
  - Monorepo restructure summary (8.9 KB)
  - **Status**: 🔄 SUPERSEDED by [MONOREPO_ARCHITECTURE.md](./architecture/MONOREPO_ARCHITECTURE.md)

- **[2025-11-08_UPDATE_PART1.md](./archive/2025-11-08_UPDATE_PART1.md)**
  - Development update part 1 (10.6 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_UPDATE_PART2.md](./archive/2025-11-08_UPDATE_PART2.md)**
  - Development update part 2 (12.8 KB)
  - **Status**: 🏁 COMPLETED

- **[2025-11-08_UPDATE_PART3.md](./archive/2025-11-08_UPDATE_PART3.md)**
  - Development update part 3 (11.8 KB)
  - **Status**: 🏁 COMPLETED

---

## 🏷️ Documentation Conventions

### Timestamps
All timestamped documentation uses format: `YYYY-MM-DD_FILENAME.md`

Example: `2025-11-08_WEBCODECS_DESIGN.md`

### Status Markers
- ✅ **CURRENT** - Active, up-to-date documentation
- ⚠️ **DEPRECATED** - No longer accurate, kept for history
- 🔄 **SUPERSEDED** - Replaced by newer document (link provided)
- 📝 **DRAFT** - Work in progress
- 🏁 **COMPLETED** - Task/phase finished

### Document Headers
Every document should include:
```markdown
# Document Title

**Last Updated**: YYYY-MM-DD
**Status**: ✅ CURRENT | ⚠️ DEPRECATED | 🔄 SUPERSEDED | 📝 DRAFT
**Supersedes**: [Old Doc](link) (if applicable)

---
```

### Linking
Always use relative paths:
```markdown
[Architecture Guide](./architecture/WEBCODECS_DESIGN.md)
[Quick Start](../QUICK_START.md)
```

---

## 🔍 Finding Documentation

### By Topic

**Quick Reference**
- ⚡ [Quick Start](../QUICK_START.md) - Get running in 5 minutes
- 📖 [Development Guide](../DEVELOPMENT_README.md) - Complete reference

**Architecture**
- 🏗️ [WebCodecs Design](./architecture/WEBCODECS_DESIGN.md)
- 🔴🟢🔄 [TDD Approach](./architecture/TDD_APPROACH.md)
- 🧩 [Component Design](./architecture/COMPONENT_DESIGN.md)

**Testing**
- 🧪 [Test Summary](../TEST_SUMMARY.md) - Results & coverage
- 📝 [Testing Guide](./guides/TESTING_GUIDE.md) - How to test

**Operations**
- 🚀 [Deployment](./operations/DEPLOYMENT.md)
- ✅ [Quality Checks](./operations/TESTING.md)

**Historical**
- 📦 [Archive](./archive/) - Previous versions

### By Role

**New Developer**
1. [Quick Start](../QUICK_START.md)
2. [Getting Started Guide](./guides/GETTING_STARTED.md)
3. [Development README](../DEVELOPMENT_README.md)

**Contributor**
1. [Contributing Guide](./guides/CONTRIBUTING.md)
2. [Testing Guide](./guides/TESTING_GUIDE.md)
3. [TDD Approach](./architecture/TDD_APPROACH.md)

**Architect/Reviewer**
1. [WebCodecs Design](./architecture/WEBCODECS_DESIGN.md)
2. [Component Design](./architecture/COMPONENT_DESIGN.md)
3. [Project Complete](../PROJECT_COMPLETE.md)

**DevOps/Deployment**
1. [Deployment Guide](./operations/DEPLOYMENT.md)
2. [Testing Operations](./operations/TESTING.md)

### By Date
All timestamped files are prefixed with `YYYY-MM-DD_` in `/docs/archive/`

---

## 📝 Contributing Documentation

### Creating New Documentation

1. **Determine type** (guide, architecture, operations)
2. **Place in appropriate directory**
   - Current docs → `/docs/[type]/`
   - Guides → `/docs/guides/`
   - Architecture → `/docs/architecture/`
3. **Add proper header** with status marker
4. **Update this INDEX.md**
5. **Use relative links**

### Deprecating Documentation

1. **Move to `/docs/archive/`** with timestamp prefix
2. **Add deprecation marker** to title: `⚠️ DEPRECATED`
3. **Update INDEX.md** in Archive section
4. **Add link to replacement** document if applicable

### Updating Documentation

1. **Update the document**
2. **Update "Last Updated"** timestamp in document header
3. **If major changes**, consider creating new timestamped version
4. **Update INDEX.md** if structure changed

---

## 🎯 Quick Links

### Essential Reading
- 📋 [README.md](../README.md) - Project overview
- ⚡ [QUICK_START.md](../QUICK_START.md) - Fast setup
- 📖 [DEVELOPMENT_README.md](../DEVELOPMENT_README.md) - Full guide
- ✅ [PROJECT_COMPLETE.md](../PROJECT_COMPLETE.md) - What was built

### Technical Deep Dives
- 🏗️ [WebCodecs Architecture](./architecture/WEBCODECS_DESIGN.md)
- 🧪 [Test Summary](../TEST_SUMMARY.md)
- 🔴🟢🔄 [TDD Methodology](./architecture/TDD_APPROACH.md)

### Operational
- 🚀 [Deployment](./operations/DEPLOYMENT.md)
- 🧪 [Testing Operations](./operations/TESTING.md)

---

## 🔧 Tech Stack

### Frontend
- **Next.js 14.2** - App Router
- **React 18.3** - UI library
- **TypeScript 5.5** - Type safety (strict mode)
- **Tailwind CSS 3.4** - Styling

### Build & Development
- **Bun 1.3.1** - Package manager & runtime
- **Turborepo 2.6** - Build orchestration
- **Biome 1.9** - Linting & formatting

### Testing
- **Vitest 1.6** - Unit testing
- **Playwright 1.56** - E2E testing
- **jsdom** - DOM testing environment

### Browser APIs
- **WebCodecs API** - Video encoding/decoding
- **MediaDevices API** - Camera access
- **VP8 Codec** - Video compression

---

## 📊 Project Stats

- **Total Code**: ~1,234 lines (implementation + tests)
- **Test Coverage**: 39 unit tests + 10 E2E scenarios
- **Pass Rate**: 100%
- **TypeScript Errors**: 0
- **Build Status**: ✅ Success
- **Documentation**: 80+ KB across 9 files

---

## 📧 Documentation Maintainers

For questions or suggestions about documentation:
- Review existing docs first
- Check code comments for inline documentation
- Create an issue with `[docs]` prefix if needed

---

## 🚀 Getting Started

```bash
# Quick setup
bun install && cd apps/web && bun install

# Run tests
bun run test        # 39 tests should pass

# Start development
bun run dev         # Open https://localhost:3000
```

---

**Navigation**: [Home](./README.md) | [Quick Start](./QUICK_START.md) | [Architecture](./architecture/) | [Guides](./guides/) | [Archive](./archive/)

**Last Updated**: 2025-11-09
**Project Status**: ✅ Production Ready
