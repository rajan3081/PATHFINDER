export type NodeType = 'start' | 'end' | 'wall' | 'empty' | 'visited' | 'path' | 'weight';

export interface Node {
  row: number;
  col: number;
  type: NodeType;
  isVisited: boolean;
  isPath: boolean;
  distance: number;
  weight: number;
  previousNode: Node | null;
  heuristic: number;
}

export interface GridDimensions {
  rows: number;
  cols: number;
}

export interface AlgorithmResults {
  timeTaken: number;
  nodesVisited: number;
  pathLength: number;
  memoryUsage: number;
}

export type AlgorithmType = 'astar' | 'dijkstra' | 'bfs' | 'idastar' | 'greedy';
export type MazeType = 'backtracking' | 'prims' | 'kruskals' | 'random_weighted';
export type HeuristicType = 'manhattan' | 'euclidean' | 'diagonal';
