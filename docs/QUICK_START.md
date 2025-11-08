# Quick Start Guide - iProov Camera Capture

## TL;DR

```bash
# Install
bun install && cd apps/web && bun install

# Test
bun run test        # 39 tests should pass

# Run
bun run dev         # Open https://localhost:3000 in Chrome
```

## Requirements

- **Bun** 1.1.26+ (package manager & runtime)
- **Google Chrome** 94+ (desktop or Android)

## Project Structure

```
iproov/
├── apps/web/              # Next.js app
│   └── src/
│       ├── app/           # Pages
│       ├── components/    # UI components
│       ├── hooks/         # React hooks
│       ├── lib/           # Core logic + tests
│       └── types/         # TypeScript types
├── e2e/                   # E2E tests
└── [config files]
```

## Commands

### Development
```bash
cd apps/web
bun run dev          # Start dev server
```

### Testing
```bash
cd apps/web
bun run test         # Run unit tests (39 tests)
bun run typecheck    # Type checking
bun run lint         # Linting
```

### Build
```bash
cd apps/web
bun run build        # Production build
bun run start        # Start production server
```

## What It Does

1. **Requests camera access** (front-facing, 1080p)
2. **Flashes screen** (black/white, 20 times, 10 seconds)
3. **Captures 20 frames** (synchronized with flashes)
4. **Encodes frames** (using WebCodecs VP8)
5. **Displays video** (playable in browser)
6. **Cleans up** (stops camera, closes encoder)

## Tech Stack

- Next.js 14 (App Router)
- TypeScript 5.5 (Strict)
- Tailwind CSS 3.4
- Vitest + Playwright
- WebCodecs API

## Flash Pattern

```
0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1
│ │ │ │ └─ 10 white frames (state 1)
└─ 10 black frames (state 0)
```

- 20 frames total
- 500ms per frame
- 10 seconds total

## Test Results

```
✅ 39 unit tests passing
✅ TypeScript: 0 errors
✅ Build: Success
✅ TDD: Red-Green-Refactor followed
```

## Browser Support

**✅ Supported:**
- Google Chrome 94+ (desktop)
- Google Chrome 94+ (Android)

**❌ Not Supported:**
- Firefox (no WebCodecs)
- Safari (no WebCodecs)
- Edge (no WebCodecs)

## Troubleshooting

**Camera not working?**
- Use Chrome (not other browsers)
- Access via HTTPS/localhost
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
bun run typecheck  # Check for type errors
bun run lint       # Check for lint errors
```

## File Locations

| Feature | Implementation | Tests |
|---------|---------------|-------|
| Flash Pattern | `lib/flash-pattern.ts` | `lib/flash-pattern.test.ts` |
| Camera | `lib/camera.ts` | `lib/camera.test.ts` |
| Encoder | `lib/encoder.ts` | `lib/encoder.test.ts` |
| UI | `components/iproov-camera.tsx` | `e2e/iproov-capture.spec.ts` |
| Hook | `hooks/use-iproov-capture.ts` | (integration tested) |

## Documentation

- **DEVELOPMENT_README.md** - Full development guide
- **TEST_SUMMARY.md** - Testing details
- **PROJECT_COMPLETE.md** - Project summary
- **QUICK_START.md** - This file

## Next Steps

1. **Read**: [DEVELOPMENT_README.md](./DEVELOPMENT_README.md)
2. **Install**: `bun install`
3. **Test**: `cd apps/web && bun run test`
4. **Run**: `bun run dev`
5. **Open**: https://localhost:3000 in Chrome

## Key Features

✅ Precise frame control (not fixed intervals)
✅ WebCodecs encoding (native, fast)
✅ TDD approach (tests first)
✅ TypeScript strict mode
✅ Production ready

## Status

**Project**: ✅ Complete
**Tests**: ✅ 39/39 passing
**Build**: ✅ Success
**Ready**: ✅ Production

---

**Quick Question?** Check the code - it's well-documented!
