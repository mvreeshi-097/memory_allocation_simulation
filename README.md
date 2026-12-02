# Memory Allocation Simulator

An interactive, dependency-free simulation of **dynamic contiguous memory allocation** in an operating system. Request memory for processes, free them, and watch how different placement strategies fragment (or don't fragment) physical memory.

## Features

- Placement strategies: **first fit**, **next fit**, **best fit**, **worst fit**
- Visual memory map (256 / 512 / 1024 KB) with processes and free holes
- Automatic coalescing of adjacent free holes on `free`
- **Compaction** to eliminate external fragmentation
- Random-workload step and auto-run modes
- Live stats: used/free memory, hole count, largest hole, external fragmentation, failed requests
- Event log explaining each placement, free and failure
- Light and dark theme, responsive layout

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html        page markup
css/style.css     styles (light/dark theme via CSS variables)
js/simulator.js   allocator logic and rendering
docs/             notes on the algorithms
```

## How it works

Memory is an ordered list of blocks `{start, size, pid}`; `pid === null` marks a free hole.

| Operation | Behaviour |
|-----------|-----------|
| Allocate  | Pick a hole by the chosen strategy, split it into an allocated block plus a remainder hole |
| Free      | Mark the block free and merge it with neighbouring holes |
| Compact   | Slide all processes to address 0 and merge all free space into one hole |

External fragmentation is reported as `1 - (largest hole / total free)`.

## Try this

1. Allocate P1, P2, P3 at 100 KB each.
2. Free P2.
3. Request 120 KB. It fails: about 300 KB is free, but no single hole is big enough.
4. Compact, then request again. It succeeds.

## Ideas for extension

- Paging with a page table and TLB
- Segmentation
- Buddy allocator
- Side-by-side strategy comparison on an identical workload
- Process lifetimes and arrival traces

## License

MIT, see `LICENSE`.
