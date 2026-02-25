import React, { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Grid from './components/Grid';
import PerformanceDashboard from './components/PerformanceDashboard';
import { useGameStore } from './store/useGameStore';
import type { Node, NodeType } from './types';
import { astar } from './lib/algorithms/astar';
import { dijkstra } from './lib/algorithms/dijkstra';
import { bidirectionalBFS } from './lib/algorithms/bidirectionalBfs';
import { greedyBestFirstSearch } from './lib/algorithms/greedy';
import { recursiveBacktracking } from './lib/mazes/recursiveBacktracking';
import { cn } from './lib/utils';

const App: React.FC = () => {
  const { theme, setIsRunning, batchUpdateNodes, updatePerformanceData, clearPath, setAllWalls } = useGameStore(
    useShallow(state => ({
      theme: state.theme,
      setIsRunning: state.setIsRunning,
      batchUpdateNodes: state.batchUpdateNodes,
      updatePerformanceData: state.updatePerformanceData,
      clearPath: state.clearPath,
      setAllWalls: state.setAllWalls,
    }))
  );

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const animatePath = useCallback((path: Node[]) => {
    const { animationSpeed } = useGameStore.getState();
    const BATCH_SIZE = Math.max(1, Math.floor(100 / animationSpeed)); // Adjust batch size based on speed
    const totalBatches = Math.ceil(path.length / BATCH_SIZE);

    for (let b = 0; b < totalBatches; b++) {
      setTimeout(() => {
        const batch = path.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
        const updates = batch
          .filter(node => node.type !== 'start' && node.type !== 'end')
          .map(node => ({ row: node.row, col: node.col, update: { isPath: true } }));

        batchUpdateNodes(updates);

        if (b === totalBatches - 1) {
          setIsRunning(false);
        }
      }, animationSpeed * 5 * b);
    }
  }, [setIsRunning, batchUpdateNodes]);

  const animate = useCallback((visitedNodes: Node[], path: Node[]) => {
    const { animationSpeed } = useGameStore.getState();
    setIsRunning(true);

    if (visitedNodes.length === 0) {
      if (path.length > 0) animatePath(path);
      else setIsRunning(false);
      return;
    }

    const BATCH_SIZE = Math.max(1, Math.floor(100 / animationSpeed));
    const totalBatches = Math.ceil(visitedNodes.length / BATCH_SIZE);

    for (let b = 0; b < totalBatches; b++) {
      setTimeout(() => {
        const batch = visitedNodes.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
        const updates = batch
          .filter(node => node.type !== 'start' && node.type !== 'end')
          .map(node => ({ row: node.row, col: node.col, update: { isVisited: true } }));

        batchUpdateNodes(updates);

        if (b === totalBatches - 1) {
          if (path.length > 0) {
            animatePath(path);
          } else {
            setIsRunning(false);
          }
        }
      }, animationSpeed * b);
    }
  }, [setIsRunning, batchUpdateNodes, animatePath]);


  const handleRun = useCallback(() => {
    const { isRunning, grid, startNode, endNode, algorithm, heuristic, isDiagonalEnabled } = useGameStore.getState();
    if (isRunning) return;
    clearPath();

    const gridCopy = grid.map(row => row.map(node => ({ ...node })));
    const start = gridCopy[startNode.row][startNode.col];
    const end = gridCopy[endNode.row][endNode.col];

    let result: { visitedNodes: Node[], path: Node[] };

    switch (algorithm) {
      case 'astar':
        result = astar(gridCopy, start, end, isDiagonalEnabled, heuristic);
        break;
      case 'dijkstra':
        result = dijkstra(gridCopy, start, end, isDiagonalEnabled);
        break;
      case 'bfs':
        result = bidirectionalBFS(gridCopy, start, end, isDiagonalEnabled);
        break;
      case 'greedy':
        result = greedyBestFirstSearch(gridCopy, start, end, isDiagonalEnabled, heuristic);
        break;
      default:
        return;
    }

    const pathLength = result?.path?.length || 0;
    const nodesVisited = result?.visitedNodes?.length || 0;
    const efficiency = nodesVisited > 0 ? Math.round((pathLength / nodesVisited) * 100) : 0;

    const mappedNames: Record<string, string> = {
      'astar': 'A*',
      'dijkstra': 'Dijkstra',
      'bfs': 'BFS',
      'greedy': 'Greedy'
    };

    updatePerformanceData(
      mappedNames[algorithm] || algorithm,
      nodesVisited,
      Math.max(1, Math.round(nodesVisited * 0.15)),
      pathLength,
      efficiency
    );

    if (result?.visitedNodes && result?.path) {
      animate(result.visitedNodes, result.path);
    }
  }, [clearPath, updatePerformanceData, animate]);

  const handleGenerateMaze = useCallback(() => {
    const { isRunning, grid, startNode, endNode, animationSpeed } = useGameStore.getState();
    if (isRunning) return;
    clearPath();
    setAllWalls();

    // Use a fresh snapshot for the algorithm
    const walledGrid = grid.map(row => row.map(node => ({
      ...node,
      type: (node.row === startNode.row && node.col === startNode.col) ? ('start' as NodeType) :
        (node.row === endNode.row && node.col === endNode.col) ? ('end' as NodeType) : ('wall' as NodeType)
    })));

    const mazeNodes = recursiveBacktracking(walledGrid, startNode, endNode);
    if (!mazeNodes.length) return;

    setIsRunning(true);
    const BATCH_SIZE = 20;
    const totalBatches = Math.ceil(mazeNodes.length / BATCH_SIZE);

    for (let b = 0; b < totalBatches; b++) {
      setTimeout(() => {
        const batch = mazeNodes.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
        const updates = batch
          .filter(node => node.type !== 'start' && node.type !== 'end')
          .map(node => ({ row: node.row, col: node.col, update: { type: 'empty' as NodeType } }));

        batchUpdateNodes(updates);

        if (b === totalBatches - 1) {
          setIsRunning(false);
        }
      }, (animationSpeed) * b);
    }
  }, [clearPath, setAllWalls, setIsRunning, batchUpdateNodes]);

  return (
    <div className={cn(
      "min-h-screen w-full flex flex-col overflow-hidden",
      theme === 'dark' ? "bg-[#0f172a] text-slate-200" : "bg-slate-50 text-slate-900"
    )}>
      <Navbar onRun={handleRun} onGenerateMaze={handleGenerateMaze} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-auto">
          <div className="flex-1 flex justify-center items-center p-4">
            <Grid />
          </div>
          <PerformanceDashboard />
        </main>
      </div>
    </div>
  );
};

export default App;
