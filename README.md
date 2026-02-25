# AI-Powered Pathfinding Engine

A full-stack, game-ready algorithm visualizer built with React, TypeScript, and Node.js.

## Algorithms Implemented

### Pathfinding
- **A* Search**: Uses a heuristic-driven approach to find the shortest path efficiently.
- **Dijkstra's**: Guarantees the shortest path by exploring all nodes in increasing order of distance.
- **Bidirectional BFS**: Searches from both Start and End nodes simultaneously, reducing search space.
- **Greedy Best-First Search**: prioritizes nodes closest to the goal based on a heuristic.

### Maze Generation
- **Recursive Backtracking**: A Depth-First Search based maze generator that creates complex paths.

## Tech Stack
- **Frontend**: React 19, Vite, TypeScript, TailwindCSS 4, Zustand, Framer Motion, Recharts, Lucide.
- **Backend**: Node.js, Express, TypeScript.

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

## Features
- **Interactive Grid**: Drag-and-drop Start/End nodes, draw walls, and add weighted cells.
- **Real-time Visualization**: Smooth animations for node exploration and pathfinding.
- **Performance Dashboards**: Side-by-side comparison of algorithm efficiency.
- **Glassmorphism UI**: High-end modern design with optimized responsiveness.
- **Diagonal Movement**: Toggle diagonal paths for more complex scenarios.
