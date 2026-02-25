import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';
import {
    RotateCcw,
    Trash2,
    Settings2,
    Zap
} from 'lucide-react';
import type { AlgorithmType, HeuristicType } from '../types';

const Sidebar: React.FC = () => {
    const {
        algorithm, setAlgorithm,
        heuristic, setHeuristic,
        animationSpeed, setAnimationSpeed,
        isDiagonalEnabled, toggleDiagonal,
        rows, cols, setDimensions,
        placingWeight, toggleWeightMode,
        resetGrid, clearPath
    } = useGameStore(
        useShallow(state => ({
            algorithm: state.algorithm,
            setAlgorithm: state.setAlgorithm,
            heuristic: state.heuristic,
            setHeuristic: state.setHeuristic,
            animationSpeed: state.animationSpeed,
            setAnimationSpeed: state.setAnimationSpeed,
            isDiagonalEnabled: state.isDiagonalEnabled,
            toggleDiagonal: state.toggleDiagonal,
            rows: state.rows,
            cols: state.cols,
            setDimensions: state.setDimensions,
            placingWeight: state.placingWeight,
            toggleWeightMode: state.toggleWeightMode,
            resetGrid: state.resetGrid,
            clearPath: state.clearPath,
        }))
    );

    return (
        <aside className="w-80 glass m-4 p-6 flex flex-col gap-6 text-slate-200">
            <div className="flex items-center gap-2 mb-2">
                <Settings2 className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold tracking-tight">Controls</h2>
            </div>

            <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-400">Grid Size</label>
                <div className="flex gap-2">
                    <input
                        type="number" min={5} max={100}
                        value={rows}
                        onChange={(e) => setDimensions(Number(e.target.value) || 5, cols)}
                        className="w-1/2 bg-slate-800/50 border border-slate-700 rounded-md p-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Rows"
                    />
                    <input
                        type="number" min={5} max={100}
                        value={cols}
                        onChange={(e) => setDimensions(rows, Number(e.target.value) || 5)}
                        className="w-1/2 bg-slate-800/50 border border-slate-700 rounded-md p-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Cols"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-400">Algorithm</label>
                <select
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-md p-2 outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="astar">A* Search</option>
                    <option value="dijkstra">Dijkstra's Algorithm</option>
                    <option value="bfs">Bidirectional BFS</option>
                    <option value="greedy">Greedy Best-First Search</option>
                </select>
            </div>

            {algorithm !== 'dijkstra' && algorithm !== 'bfs' && (
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-400">Heuristic</label>
                    <select
                        value={heuristic}
                        onChange={(e) => setHeuristic(e.target.value as HeuristicType)}
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-md p-2 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="manhattan">Manhattan</option>
                        <option value="euclidean">Euclidean</option>
                        <option value="diagonal">Diagonal</option>
                    </select>
                </div>
            )}

            <div className="space-y-4">
                <div className="flex justify-between">
                    <label className="text-sm font-medium text-slate-400">Speed</label>
                    <span className="text-xs text-blue-400">{animationSpeed}ms</span>
                </div>
                <input
                    type="range" min="1" max="100" value={animationSpeed}
                    onChange={(e) => setAnimationSpeed(Number(e.target.value))}
                    className="w-full"
                />
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="checkbox" checked={isDiagonalEnabled} onChange={toggleDiagonal}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-800"
                />
                <label className="text-sm font-medium text-slate-300">Allow Diagonal</label>
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="checkbox" checked={placingWeight} onChange={toggleWeightMode}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-800"
                />
                <label className="text-sm font-medium text-slate-300">Place Weights</label>
            </div>

            <hr className="border-slate-700" />

            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={clearPath}
                    className="flex items-center justify-center gap-2 p-2 rounded-md border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                    <Trash2 className="w-4 h-4" />
                    Clear
                </button>
                <button
                    onClick={resetGrid}
                    className="flex items-center justify-center gap-2 p-2 rounded-md border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                </button>
            </div>

            <div className="mt-auto pt-6">
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-200 text-sm">
                    <p className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        Tip: Drag start/end nodes to move them!
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default React.memo(Sidebar);
