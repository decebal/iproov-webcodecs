# iProov Web SDK Technical Evaluation

**Status**: ✅ Production Ready | **Tests**: 39/39 Passing | **Build**: ✅ Success

---

## 🚀 Quick Start

```bash
# Install dependencies
bun install && cd apps/web && bun install

# Run tests (39 tests should pass)
bun run test

# Start development server
bun run dev

# Open in Chrome
https://localhost:3000
```

**⚠️ Chrome Only**: This feature requires WebCodecs API (Chrome 94+)

---

## 📖 What Is This?

A production-ready implementation of camera capture with **precise frame control** using the WebCodecs API, built following **Test-Driven Development** principles.

### Key Features

- ✅ **Precise Frame Control** - Capture specific frames synchronized with screen flashes
- ✅ **WebCodecs Integration** - Native VP8 encoding for efficient video compression
- ✅ **Flash Pattern** - 20 frames over 10 seconds with alternating black/white illumination
- ✅ **TDD Approach** - 39 unit tests + E2E tests, all passing
- ✅ **Production Quality** - TypeScript strict mode, zero errors, optimized build

---

## 🎯 Project Goals

From the [PRD](./docs/archive/2025-11-08_PRD.md):

1. **Precise Frame Control**: Programmatic control over which video frames are captured
2. **Frame Encoding & Display**: Capture and encode frames using WebCodecs, then display
3. **Best Practices**: TDD, TypeScript, comprehensive testing, clean code

**All goals achieved** ✅

---

## 📚 Documentation

### Quick References

- ⚡ **[QUICK_START.md](./QUICK_START.md)** - Get running in 5 minutes
- 📖 **[DEVELOPMENT_README.md](./DEVELOPMENT_README.md)** - Complete development guide
- 🧪 **[TEST_SUMMARY.md](./TEST_SUMMARY.md)** - Testing approach & results
- ✅ **[PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)** - What was built

### Detailed Documentation

- 📋 **[Documentation Index](./docs/INDEX.md)** - Navigate all docs
- 🏗️ **[WebCodecs Architecture](./docs/architecture/WEBCODECS_DESIGN.md)** - Technical design
- 🔴🟢🔄 **[TDD Approach](./docs/architecture/TDD_APPROACH.md)** - Test-driven methodology

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 14.2 (App Router) |
| **Language** | TypeScript 5.5 (Strict Mode) |
| **Runtime** | Bun 1.3.1 |
| **Styling** | Tailwind CSS 3.4 |
| **Testing** | Vitest 1.6 + Playwright 1.56 |
| **Build** | Turborepo 2.6 |
| **Linting** | Biome 1.9 |
| **Browser API** | WebCodecs (VP8 codec) |

---

## 🏗️ Project Structure

```
iproov/
├── apps/web/                    # Next.js application
│   ├── src/
│   │   ├── app/                 # Pages & layouts
│   │   ├── components/          # UI components
│   │   │   └── iproov-camera.tsx
│   │   ├── hooks/               # React hooks
│   │   │   └── use-iproov-capture.ts
│   │   ├── lib/                 # Core logic
│   │   │   ├── flash-pattern.ts (+ tests)
│   │   │   ├── camera.ts (+ tests)
│   │   │   └── encoder.ts (+ tests)
│   │   └── types/               # TypeScript definitions
│   └── package.json
├── docs/                        # Documentation
│   ├── INDEX.md                 # Documentation index
│   ├── architecture/            # Technical design docs
│   ├── guides/                  # How-to guides
│   └── archive/                 # Historical docs
├── e2e/                         # Playwright E2E tests
├── QUICK_START.md               # Fast setup guide
├── DEVELOPMENT_README.md        # Complete dev guide
└── TEST_SUMMARY.md              # Testing documentation
```

---

## 🧪 Testing

### Test Results

```
✅ 39 unit tests passing (100%)
✅ 0 TypeScript errors
✅ Production build successful
✅ TDD methodology followed
```

### Test Breakdown

| Module | Tests | Coverage |
|--------|-------|----------|
| Flash Pattern | 18 tests | 100% |
| Camera Utils | 11 tests | 100% |
| Video Encoder | 10 tests | 100% |
| **Total** | **39 tests** | **100%** |

### Running Tests

```bash
# Unit tests
cd apps/web
bun run test

# With coverage
bun run test:coverage

# Watch mode
bun run test:watch

# Type checking
bun run typecheck

# Build
bun run build
```

---

## 🎥 How It Works

### Capture Flow

```
1. Request Camera Access
   ↓
2. Flash Screen (Black/White × 20 times)
   ↓
3. Capture Frame at Each Flash
   ↓
4. Encode Frames (WebCodecs VP8)
   ↓
5. Create Video Blob
   ↓
6. Display in Video Player
   ↓
7. Cleanup (Stop Camera, Close Encoder)
```

### Flash Pattern

```
0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1
│ │ │ │ └─ 10 white frames (state 1)
└─ 10 black frames (state 0)
```

- **20 frames** total
- **500ms** per frame
- **10 seconds** duration

---

## 🎓 Test-Driven Development

This project was built using **strict TDD** following Red-Green-Refactor:

### Red-Green-Refactor Cycle

```typescript
// 1. RED - Write failing test
it("should create pattern with 20 states", () => {
  const pattern = createFlashPattern();
  expect(pattern.states).toHaveLength(20);
}); // FAILS - function doesn't exist

// 2. GREEN - Minimal implementation
export function createFlashPattern(): FlashPattern {
  return {
    states: [0, 0, 1, 1, /* ... */],
    totalDuration: 10000,
    frameCount: 20,
  };
} // PASSES

// 3. REFACTOR - Improve code quality
const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];

export function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: TOTAL_DURATION_MS,
    frameCount: FRAME_COUNT,
  };
} // Still PASSES, better code
```

**Learn more**: [TDD Approach Documentation](./docs/architecture/TDD_APPROACH.md)

---

## 🌐 Browser Support

### ✅ Supported

- **Google Chrome 94+** (Desktop)
- **Google Chrome 94+** (Android)

### ❌ Not Supported

- Firefox (no WebCodecs API)
- Safari (no WebCodecs API)
- Edge (no WebCodecs API)

The application detects browser support and displays a helpful message for unsupported browsers.

---

## 📦 Installation

### Prerequisites

- **Bun** >= 1.1.26 (package manager & runtime)
- **Google Chrome** 94+ (WebCodecs support)

> **Note**: This project uses Bun exclusively. Node.js is not required.

### Setup

```bash
# Clone repository
git clone <repository-url>
cd iproov

# Install dependencies
bun install

# Install web app dependencies
cd apps/web
bun install

# Run tests
bun run test

# Start development server
bun run dev
```

### First Run

1. Open https://localhost:3000 in Chrome
2. Allow camera permissions when prompted
3. Click "Start Capture"
4. Watch screen flash black/white for 10 seconds
5. View captured video

---

## 🚀 Deployment

### Production Build

```bash
cd apps/web
bun run build
bun run start
```

### Build Output

```
Route (app)                              Size     First Load JS
┌ ○ /                                    2.91 kB        90.1 kB
└ ○ /_not-found                          874 B          88.1 kB
```

### Environment Variables

See `.env.example` in `apps/web/`

---

## 🤝 Contributing

This is a technical evaluation project. For development guidelines:

1. Read [DEVELOPMENT_README.md](./DEVELOPMENT_README.md)
2. Follow TDD approach (see [TDD_APPROACH.md](./docs/architecture/TDD_APPROACH.md))
3. Ensure tests pass: `bun run test`
4. Type check: `bun run typecheck`
5. Build: `bun run build`

---

## 📄 License

This is a technical evaluation project.

---

## 📞 Support

### Documentation

- 📋 [Documentation Index](./docs/INDEX.md) - All documentation
- ⚡ [Quick Start](./QUICK_START.md) - Fast setup
- 📖 [Development Guide](./DEVELOPMENT_README.md) - Complete reference
- 🧪 [Test Summary](./TEST_SUMMARY.md) - Testing details

### Troubleshooting

**Camera not working?**
- Ensure you're using Chrome 94+
- Access via HTTPS or localhost
- Allow camera permissions

**Tests failing?**
```bash
rm -rf node_modules
bun install
cd apps/web && bun install
bun run test
```

**Build errors?**
```bash
bun run typecheck  # Check types
bun run lint       # Check linting
```

---

## ✅ Project Status

| Metric | Status |
|--------|--------|
| Requirements Met | ✅ 100% |
| Tests Passing | ✅ 39/39 (100%) |
| Type Errors | ✅ 0 |
| Build Status | ✅ Success |
| TDD Followed | ✅ Yes |
| Documentation | ✅ Complete |
| Production Ready | ✅ Yes |

**Last Updated**: 2025-11-08
**Status**: ✅ **PRODUCTION READY**

---

**Quick Links**: [Quick Start](./QUICK_START.md) | [Documentation](./docs/INDEX.md) | [Tests](./TEST_SUMMARY.md) | [Architecture](./docs/architecture/WEBCODECS_DESIGN.md)
