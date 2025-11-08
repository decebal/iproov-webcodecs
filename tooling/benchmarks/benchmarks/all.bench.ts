/**
 * All Benchmarks Runner
 *
 * Runs all performance benchmarks for the iProov capture system.
 */

console.log("🚀 iProov Performance Benchmarks\n");
console.log("═".repeat(60));
console.log("\n");

// Run all benchmarks in sequence
await import("./flash-pattern.bench.ts");
console.log("\n");

await import("./camera.bench.ts");
console.log("\n");

await import("./encoder.bench.ts");
console.log("\n");

console.log("═".repeat(60));
console.log("\n✅ All benchmarks complete!\n");

export {};
