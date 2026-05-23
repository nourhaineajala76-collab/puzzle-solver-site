# 8-Puzzle Solver Website

A static website that visualizes BFS, DFS, and A* solving the 8-puzzle (sliding tile) problem.

## Files

```
puzzle-solver-site/
├── index.html   — Main HTML page
├── style.css    — Stylesheet
├── solver.js    — All algorithm logic & animations
└── README.md    — This file
```

## How to Run

Simply open `index.html` in any modern browser — no server or dependencies needed.

```bash
open index.html       # macOS
start index.html      # Windows
xdg-open index.html   # Linux
```

## Algorithms

| Algorithm | Optimal | Memory | Speed |
|-----------|---------|--------|-------|
| BFS       | Yes     | High   | Slow  |
| DFS       | No      | Low    | Fast  |
| A*        | Yes     | Medium | Fast  |

## Heuristic

A* uses **Manhattan distance** — the sum of how far each tile is from its goal position (horizontally + vertically).
"# puzzle-solver-site" 
