import { create } from 'zustand';
import type { Node, NodeType, AlgorithmType, HeuristicType } from '../types';

interface GameState {
    grid: Node[][];
    rows: number;
    cols: number;
    startNode: { row: number; col: number };
    endNode: { row: number; col: number };
    isRunning: boolean;
    algorithm: AlgorithmType;
    heuristic: HeuristicType;
    animationSpeed: number;
    isDiagonalEnabled: boolean;
    placingWeight: boolean;
    performanceData: {
        name: string;
        visited: number;
        time: number;
        pathLength: number;
        efficiency: number;
        color: string;
    }[];
    theme: 'light' | 'dark';

    setGrid: (grid: Node[][]) => void;
    updateNode: (row: number, col: number, update: Partial<Node>) => void;
    setStartNode: (row: number, col: number) => void;
    setEndNode: (row: number, col: number) => void;
    setIsRunning: (isRunning: boolean) => void;
    setAlgorithm: (algorithm: AlgorithmType) => void;
    setHeuristic: (heuristic: HeuristicType) => void;
    setAnimationSpeed: (speed: number) => void;
    toggleDiagonal: () => void;
    toggleWeightMode: () => void;
    setDimensions: (rows: number, cols: number) => void;
    resetGrid: () => void;
    clearPath: () => void;
    updatePerformanceData: (name: string, visited: number, time: number, pathLength: number, efficiency: number) => void;
    setAllWalls: () => void;
    batchUpdateNodes: (updates: { row: number, col: number, update: Partial<Node> }[]) => void;
    clearPerformanceData: () => void;
    toggleTheme: () => void;
}

const DEFAULT_ROWS = 25;
const DEFAULT_COLS = 50;

const createInitialGrid = (rows: number, cols: number, start: { row: number, col: number }, end: { row: number, col: number }): Node[][] => {
    const grid: Node[][] = [];
    for (let r = 0; r < rows; r++) {
        const currentRow: Node[] = [];
        for (let c = 0; c < cols; c++) {
            let type: NodeType = 'empty';
            if (r === start.row && c === start.col) type = 'start';
            else if (r === end.row && c === end.col) type = 'end';

            currentRow.push({
                row: r,
                col: c,
                type,
                isVisited: false,
                isPath: false,
                distance: Infinity,
                weight: 1,
                previousNode: null,
                heuristic: 0,
            });
        }
        grid.push(currentRow);
    }
    return grid;
};

export const useGameStore = create<GameState>((set) => ({
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    grid: createInitialGrid(DEFAULT_ROWS, DEFAULT_COLS, { row: 12, col: 10 }, { row: 12, col: 40 }),
    startNode: { row: 12, col: 10 },
    endNode: { row: 12, col: 40 },
    isRunning: false,
    algorithm: 'astar',
    heuristic: 'manhattan',
    animationSpeed: 10,
    isDiagonalEnabled: false,
    placingWeight: false,
    performanceData: [],
    theme: 'dark',

    setGrid: (grid) => set({ grid }),

    updateNode: (row, col, update) => set((state) => {
        const newGrid = [...state.grid];
        newGrid[row] = [...newGrid[row]];
        newGrid[row][col] = { ...newGrid[row][col], ...update };
        return { grid: newGrid };
    }),

    setStartNode: (row, col) => set((state) => {
        // no-op if position is unchanged
        if (state.startNode.row === row && state.startNode.col === col) {
            return state;
        }
        const newGrid = state.grid.map(r => r.map(n => {
            if (n.type === 'start') return { ...n, type: 'empty' as NodeType };
            if (n.row === row && n.col === col) return { ...n, type: 'start' as NodeType };
            return n;
        }));
        return { startNode: { row, col }, grid: newGrid };
    }),

    setEndNode: (row, col) => set((state) => {
        if (state.endNode.row === row && state.endNode.col === col) {
            return state;
        }
        const newGrid = state.grid.map(r => r.map(n => {
            if (n.type === 'end') return { ...n, type: 'empty' as NodeType };
            if (n.row === row && n.col === col) return { ...n, type: 'end' as NodeType };
            return n;
        }));
        return { endNode: { row, col }, grid: newGrid };
    }),

    setIsRunning: (isRunning) => set({ isRunning }),
    setAlgorithm: (algorithm) => set({ algorithm }),
    setHeuristic: (heuristic) => set({ heuristic }),
    setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
    toggleDiagonal: () => set((state) => ({ isDiagonalEnabled: !state.isDiagonalEnabled })),
    toggleWeightMode: () => set((state) => ({ placingWeight: !state.placingWeight })),
    setDimensions: (rows, cols) => set((state) => {
        // clamp start/end within new bounds
        const newStart = { row: Math.min(state.startNode.row, rows - 1), col: Math.min(state.startNode.col, cols - 1) };
        const newEnd = { row: Math.min(state.endNode.row, rows - 1), col: Math.min(state.endNode.col, cols - 1) };
        return {
            rows,
            cols,
            startNode: newStart,
            endNode: newEnd,
            grid: createInitialGrid(rows, cols, newStart, newEnd),
            isRunning: false,
        };
    }),

    resetGrid: () => set((state) => ({
        grid: createInitialGrid(state.rows, state.cols, state.startNode, state.endNode),
        isRunning: false,
    })),

    clearPath: () => set((state) => ({
        grid: state.grid.map(row => row.map(node => ({
            ...node,
            isVisited: false,
            isPath: false,
            distance: Infinity,
            previousNode: null,
        }))),
        isRunning: false,
    })),

    updatePerformanceData: (name, visited, time, pathLength, efficiency) => set((state) => {
        const colors: Record<string, string> = {
            'A*': '#3b82f6',
            'Dijkstra': '#6366f1',
            'BFS': '#8b5cf6',
            'Greedy': '#ec4899',
        };

        const existingIndex = state.performanceData.findIndex(d => d.name === name);
        const newData = [...state.performanceData];

        if (existingIndex >= 0) {
            newData[existingIndex] = { ...newData[existingIndex], visited, time, pathLength, efficiency };
        } else {
            newData.push({
                name,
                visited,
                time,
                pathLength,
                efficiency,
                color: colors[name] || '#94a3b8'
            });
        }

        return { performanceData: newData };
    }),

    setAllWalls: () => set((state) => ({
        grid: state.grid.map(row => row.map(node => {
            if (node.type === 'start' || node.type === 'end') return node;
            return { ...node, type: 'wall' };
        }))
    })),

    batchUpdateNodes: (updates) => set((state) => {
        const newGrid = [...state.grid];
        const updatedRows = new Set<number>();

        updates.forEach(({ row, col, update }) => {
            if (!updatedRows.has(row)) {
                newGrid[row] = [...newGrid[row]];
                updatedRows.add(row);
            }
            newGrid[row][col] = { ...newGrid[row][col], ...update };
        });

        return { grid: newGrid };
    }),

    clearPerformanceData: () => set({ performanceData: [] }),

    toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
