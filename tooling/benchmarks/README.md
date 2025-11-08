# iProov Benchmarks

Performance benchmarks for the iProov camera capture system.

## Overview

This package contains performance benchmarks for critical components:

- **Flash Pattern**: Pattern generation and sequence operations
- **Camera Utilities**: Constraint generation and device selection
- **Video Encoder**: WebCodecs encoding performance (mocked)

## Requirements

- **Bun** >= 1.1.26

## Running Benchmarks

```bash
# Run all benchmarks
bun run bench

# Run specific benchmarks
bun run bench:flash         # Flash pattern benchmarks
bun run bench:camera        # Camera utilities benchmarks
bun run bench:encoder       # Video encoder benchmarks
```

## Benchmark Framework

We use [**mitata**](https://github.com/evanwashere/mitata) - a fast and accurate JavaScript benchmarking library.

**Why mitata?**
- ✅ Accurate statistical measurements
- ✅ Fast execution
- ✅ Simple API
- ✅ Works natively with Bun

## Benchmarks

### Flash Pattern

Measures performance of:
- Pattern creation
- Sequence generation
- State lookup at different times
- Full pattern processing

### Camera Utilities

Measures performance of:
- Constraint generation (1080p, 720p, 4K)
- Device selection (1, 3, 10 devices)
- Front-facing camera preference

### Video Encoder

Measures performance of:
- Encoder configuration (different resolutions)
- Single frame encoding
- Batch encoding (20 frames)
- Cleanup operations

> **Note**: WebCodecs benchmarks use mocked implementations since WebCodecs is browser-only. Real-world performance will vary based on hardware acceleration.

## Performance Targets

| Operation | Target | Current |
|-----------|--------|---------|
| Flash pattern creation | < 1ms | TBD |
| Sequence generation (20 items) | < 1ms | TBD |
| Camera constraints | < 0.1ms | TBD |
| Device selection (10 devices) | < 1ms | TBD |

## Interpreting Results

Mitata outputs:
- **Time/iter**: Average time per iteration
- **Iterations**: Number of runs performed
- **Throughput**: Operations per second

**Example output:**
```
┌─────────┬───────────────┬─────────┬────────────────────┬──────────┬─────────┐
│ (index) │   Benchmark   │ Time/iter │      Iter/s        │ Samples  │  Range  │
├─────────┼───────────────┼─────────┼────────────────────┼──────────┼─────────┤
│    0    │ createPattern │  0.003ms │ 333,333.33 op/s   │ 100000   │ ±0.01%  │
└─────────┴───────────────┴─────────┴────────────────────┴──────────┴─────────┘
```

## Adding New Benchmarks

1. Create `benchmarks/<feature>.bench.ts`
2. Import mitata: `import { bench, run } from "mitata"`
3. Add benchmark cases: `bench("description", () => { ... })`
4. Run benchmarks: `await run()`
5. Add script to `package.json`

**Example:**
```typescript
import { bench, run } from "mitata";

bench("my operation", () => {
  // Code to benchmark
});

await run();
```

## Best Practices

- ✅ Benchmark realistic workloads
- ✅ Use representative data sizes
- ✅ Run multiple iterations for accuracy
- ✅ Avoid external I/O in benchmarks
- ✅ Document performance expectations

## CI Integration

Benchmarks can be run in CI to track performance regressions:

```bash
# Add to CI pipeline
bun run bench > benchmark-results.txt
```

## Resources

- [Mitata Documentation](https://github.com/evanwashere/mitata)
- [WebCodecs API](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API)
- [Performance Best Practices](https://web.dev/performance/)

---

**Last Updated**: 2025-11-08
