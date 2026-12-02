# Placement strategies

- **First fit**: scan from the lowest address and take the first hole that is large enough. Fast; tends to leave small holes near the start.
- **Next fit**: like first fit, but resume scanning after the last allocation, wrapping around. Spreads allocations across memory.
- **Best fit**: take the smallest hole that fits. Minimises leftover size per allocation but creates many tiny, hard-to-use holes.
- **Worst fit**: take the largest hole. Leaves bigger remainders, but breaks up large holes that big requests may need later.

All four suffer from external fragmentation. Compaction resolves it at the cost of moving every process.
