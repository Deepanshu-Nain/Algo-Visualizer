# Algo Visualizer

A visual, interactive guide to understanding algorithms — built from scratch with vanilla HTML, CSS, and JavaScript. No frameworks, no build tools, just code.

### 🔗 [algo-visualizer-coral-kappa.vercel.app](https://algo-visualizer-coral-kappa.vercel.app/)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://algo-visualizer-coral-kappa.vercel.app/)

---

![Algorithms Visualizer](https://img.shields.io/badge/vanilla-JS-f0db4f?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## What's inside

### Sorting Algorithms

| Algorithm | Time Complexity | Space | Special |
|---|---|---|---|
| **Bubble Sort** | O(n²) | O(1) | Bird character walks across bars |
| **Selection Sort** | O(n²) | O(1) | Color-coded minimum scan |
| **Insertion Sort** | O(n²) | O(1) | Adaptive — fast on nearly-sorted data |
| **Merge Sort** | O(n log n) | O(n) | Stable, divide-and-conquer |
| **Quick Sort** | O(n log n) avg | O(1) | Pivot highlighted, in-place partitioning |

### Pathfinding

| Algorithm | Complexity | Special |
|---|---|---|
| **Dijkstra's Algorithm** | O((V + E) log V) | Interactive 32×22 grid — draw walls, watch exploration |

---

## Features

- **Animated sorting bars** — each algorithm drives a shared `SortingEngine` that handles the animation loop, color state, and move queue
- **Color language** — every visualization uses a consistent set of colors:
  - 🟤 Default bar
  - 🟡 Comparing
  - 🩵 Swapping / Overwriting
  - 🟢 Sorted / Final position
  - ⬜ Pivot (Quick Sort)
- **Bird character** — a hand-drawn bird walks between bars on Bubble Sort, feet landing on whichever two elements are being compared or swapped
- **Dijkstra grid** — click or drag to draw walls; start (S) and end (E) are randomised every reset; visited cells are tinted by exploration distance (teal near start → blue-grey at frontier); ripple pulses animate the exploration wave; shortest path highlighted in off-white
- **Speed slider** — control animation speed on every page (1 = slow, 5 = fast)
- **C++ code panel** — each algorithm page shows the full C++ implementation with keyword highlighting
- **Clean dark UI** — no gradients, no purple, monochrome palette with a warm brown `#C0623A` accent
- **Responsive** — stacks to a single column on smaller screens

---

## Project Structure

```
sorting_visuals/
├── index.html                  # Landing page — algorithm card grid
├── css/
│   ├── global.css              # Design tokens, reset, typography, shared styles
│   └── algo-page.css           # 3-panel layout for all algorithm pages
├── js/
│   ├── core/
│   │   ├── math.js             # Vector math utilities (lerp, average, distance…)
│   │   ├── particle.js         # Particle class (Verlet integration)
│   │   ├── sticks.js           # Stick/bar visualization class
│   │   └── bird.js             # Bird character — head, eyes, beak, legs
│   ├── sorting/
│   │   ├── sorting-engine.js   # Shared animation engine (move queue, colors, RAF loop)
│   │   ├── bubble-sort.js      # Algorithm → move array
│   │   ├── selection-sort.js
│   │   ├── insertion-sort.js
│   │   ├── merge-sort.js
│   │   └── quick-sort.js
│   └── pathfinding/
│       └── dijkstra.js         # Grid visualizer + Dijkstra's algorithm
├── pages/
│   ├── bubble-sort.html
│   ├── selection-sort.html
│   ├── insertion-sort.html
│   ├── merge-sort.html
│   ├── quick-sort.html
│   └── dijkstra.html
└── images/
```

---

## How it works

### Sorting Engine

Every sorting algorithm is implemented as a pure function that takes an array and returns an ordered list of **moves**:

```js
// Example move types
{ type: 'comparison', indices: [i, j] }   // highlight two bars
{ type: 'swap',       indices: [i, j] }   // animate swap
{ type: 'overwrite',  indices: [k], value: v }  // set bar height (merge sort)
{ type: 'pivot',      indices: [i] }      // mark pivot white (quick sort)
{ type: 'sorted',     indices: [...] }    // turn bars green
```

The `SortingEngine` class consumes this move queue frame-by-frame in a `requestAnimationFrame` loop, animating each operation on the canvas. Algorithms are fully decoupled from the visual layer — adding a new algorithm just means writing a new `*Sort(array)` function.

### Dijkstra Visualizer

The `DijkstraVisualizer` class manages the grid, mouse/touch interaction, and animation:

- **`resetAll()`** — randomises start (left zone) and end (right zone) positions so every run is different
- **`run(speedMs)`** — runs full Dijkstra's on the current grid state, collects a visit queue, then replays it with `setTimeout` delays
- **`clearWalls()`** — removes walls while keeping start/end and any previous result
- Distance is stored per cell in `distMap`, used to compute visited cell colour via linear interpolation between two tones
- A ripple animation (`requestAnimationFrame` loop) pulses out from explored cells for visual feedback

---

## Running locally

No build step needed — just open `index.html` in a browser:

```bash
# Clone the repo
git clone https://github.com/Deepanshu-Nain/Algo-Visualizer.git

# Open in browser
cd Algo-Visualizer
# Double-click index.html  OR  use a local server:
npx serve .
```

> If opening directly from the filesystem (`file://`), all features work without a server since there are no module imports or fetch calls.

---

## Design decisions

- **No frameworks** — this started as a learning project. Keeping it in vanilla JS means every line is intentional and readable.
- **Shared engine, separate algorithms** — the `SortingEngine` owns the canvas loop; each algorithm just describes *what* to do, not *how* to draw it. This made adding new algorithms trivial.
- **Move-based animation** — pre-computing all moves before animating means the algorithm logic runs instantly; only the replay is time-stretched. This keeps the code simple and avoids async complexity inside the sort functions.
- **Bird on Bubble Sort** — Bubble Sort is the only O(n²) algorithm where adjacent swaps happen naturally in-order, making the bird's foot-to-foot movement feel intuitive. For algorithms with long-range moves (Quick Sort) or auxiliary-array writes (Merge Sort), color coding communicates more clearly.

---

## Author

**Deepanshu Nain**

---

*Built to learn. Not to ship.*
