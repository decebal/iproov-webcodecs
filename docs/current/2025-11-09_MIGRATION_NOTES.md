# WebM Muxer Migration Investigation

## Background

The `webm-muxer` package (v5.1.4) used in this project has been deprecated by its author in favor of **Mediabunny**, a more comprehensive and actively maintained solution.

## Initial Investigation: Rust WASM Approach

### Rationale
We initially attempted to use the Rust `webm` crate (v1.1) compiled to WebAssembly for several reasons:
- **Performance**: Rust's zero-cost abstractions and memory safety could provide better performance
- **Size**: Optimized WASM builds can be smaller than equivalent JavaScript
- **Maintenance**: Leveraging existing, well-tested Rust ecosystem

### Technical Challenges Encountered

1. **C++ Dependencies**: The `webm` crate v1.1 depends on `webm-sys` which wraps Google's libwebm C++ library
2. **WASM Compilation**: C++ standard library headers (`<cstddef>`) are not available in the WASM target
3. **Build Complexity**: Cross-compilation from C++ → Rust → WASM adds significant complexity

### Build Error
```
error: failed to run custom build command for `webm-sys v1.0.7`
fatal error: 'cstddef' file not found
```

This occurs because the C++ code expects a full standard library which isn't available when targeting `wasm32-unknown-unknown`.

### Attempted Solutions
- Using `wasm-pack` with `--target web`
- Rust optimization flags (`opt-level = "s"`, LTO)
- Proper WASM bindgen configuration

### Conclusion
While theoretically possible to work around these issues (using Emscripten, custom C++ toolchains, etc.), the complexity and maintenance burden outweigh the benefits.

## Recommended Solution: Mediabunny

### Why Mediabunny?

1. **Official Successor**: Created by the same author as webm-muxer (Vanilagy)
2. **Active Development**: Regular updates (v1.24.4 as of 2025)
3. **Pure TypeScript**: No compilation, no WASM, works everywhere
4. **Zero Dependencies**: Tree-shakable, ~5kB gzipped
5. **Feature Rich**: Beyond muxing - supports demuxing, 25+ codecs, conversions
6. **Production Ready**: Sponsored by Remotion and Mux
7. **Better API**: Modernized with lessons learned from webm-muxer

### Technical Advantages

- **Immediate Integration**: Drop-in replacement, no build pipeline changes
- **Type Safety**: Full TypeScript types included
- **Bun Compatible**: Works perfectly with Bun.js runtime
- **Maintenance**: Single author maintains both, easier migration path
- **Future Proof**: Active roadmap with planned features

### Migration Complexity

| Approach | Time | Complexity | Maintenance | Performance |
|----------|------|------------|-------------|-------------|
| Rust WASM | 6-8h | High | High | Excellent |
| Mediabunny | 30min | Low | Low | Very Good |
| Keep webm-muxer | 0min | - | None (deprecated) | Good |

## Implementation Plan (Mediabunny)

1. Install: `bun add mediabunny`
2. Update `encoder.ts` to use Mediabunny API
3. Update tests (minimal changes needed)
4. Remove webm-muxer dependency
5. Document changes in README

## References

- Mediabunny: https://www.npmjs.com/package/mediabunny
- Migration Guide: https://github.com/Vanilagy/webm-muxer/blob/HEAD/MIGRATION-GUIDE.md
- webm-muxer deprecation: https://www.npmjs.com/package/webm-muxer
- Rust webm crate issues: https://github.com/rust-av/webm-rs/issues

## Decision

**UPDATE: Mediabunny API Discovery**

After installing Mediabunny v1.24.4, discovered that it is **NOT** a drop-in replacement for webm-muxer:
- Different API: Uses `Output` class instead of `Muxer`
- Different Target: Uses `BufferTarget` instead of `ArrayBufferTarget`
- More complex API requiring different implementation approach
- Would require rewriting encoder.ts and all tests

This contradicts the claim of being a "drop-in replacement" in migration documentation.

**Current Status: BLOCKED**

Options going forward:
1. **Keep webm-muxer** (deprecated but functional) - Zero effort, works now
2. **Rewrite for Mediabunny** - Estimated 2-3 hours for full implementation and testing
3. **Continue Rust WASM** - Low-level EBML implementation, estimated 6-8 hours
4. **Use FFmpeg.wasm** - 33MB bundle size, overkill for simple muxing

**Recommendation**: Keep webm-muxer until there's a clear production need or breaking issue with the deprecated package. The "deprecation" appears to be more of a soft recommendation to migrate to Mediabunny rather than an imminent breaking change.

The Rust WASM approach remains documented here for future reference if performance becomes critical or if a pure-Rust WebM implementation becomes available.
