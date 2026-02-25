import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';
import {
    Play,
    Map as MapIcon,
    BarChart3,
    Moon,
    Sun,
    Layers
} from 'lucide-react';
import type { MazeType } from '../types';

interface NavbarProps {
    onRun: () => void;
    onGenerateMaze: (type: MazeType) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onRun, onGenerateMaze }) => {
    const { isRunning, algorithm, rows, cols, theme, toggleTheme } = useGameStore(
        useShallow(state => ({
            isRunning: state.isRunning,
            algorithm: state.algorithm,
            rows: state.rows,
            cols: state.cols,
            theme: state.theme,
            toggleTheme: state.toggleTheme,
        }))
    );
    const [mazeType, setMazeType] = React.useState<MazeType>('backtracking');

    return (
        <nav className="h-16 glass m-4 mb-2 px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Layers className="text-white w-6 h-6" />
                </div>
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                        Pathfinding<span className="text-blue-400">Engine</span>
                    </h1>
                    <p className="text-xs text-slate-300">Grid {rows}×{cols}</p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex bg-slate-800/50 rounded-lg p-1 border border-slate-700 items-center gap-2">
                    <select
                        value={mazeType}
                        onChange={(e) => setMazeType(e.target.value as MazeType)}
                        className="bg-slate-800/50 border border-slate-700 rounded-md p-1 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="backtracking">Backtracking</option>
                        <option value="prims">Prim's</option>
                        <option value="kruskals">Kruskal's</option>
                        <option value="random_weighted">Random Weighted</option>
                    </select>
                    <button
                        onClick={() => onGenerateMaze(mazeType)}
                        className="px-4 py-1.5 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors flex items-center gap-2"
                    >
                        <MapIcon className="w-4 h-4 text-emerald-400" />
                        Generate
                    </button>
                </div>

                <button
                    onClick={onRun}
                    disabled={isRunning}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 rounded-lg text-white font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                    <Play className="w-5 h-5 fill-current" />
                    Visualize {algorithm.toUpperCase()}
                </button>
            </div>

            <div className="flex items-center gap-3">
                <button className="p-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-400">
                    <BarChart3 className="w-5 h-5" />
                </button>
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-400"
                    title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                >
                    {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-yellow-400" />}
                </button>
            </div>
        </nav>
    );
};

export default React.memo(Navbar);
