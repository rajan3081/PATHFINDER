import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell,
    Radar, RadarChart, PolarGrid, PolarAngleAxis
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Zap, Ruler, Target, Trash2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';
import { cn } from '../lib/utils';

const DEFAULT_DATA = [
    { name: 'A*', visited: 0, time: 0, pathLength: 0, efficiency: 0, color: '#3b82f6' },
    { name: 'Dijkstra', visited: 0, time: 0, pathLength: 0, efficiency: 0, color: '#6366f1' },
    { name: 'BFS', visited: 0, time: 0, pathLength: 0, efficiency: 0, color: '#8b5cf6' },
    { name: 'Greedy', visited: 0, time: 0, pathLength: 0, efficiency: 0, color: '#ec4899' },
];

const PerformanceDashboard: React.FC = () => {
    // only subscribe to the pieces this component needs
    const { performanceData, clearPerformanceData, theme } = useGameStore(
        useShallow(state => ({
            performanceData: state.performanceData,
            clearPerformanceData: state.clearPerformanceData,
            theme: state.theme,
        }))
    );

    const displayData = React.useMemo(() =>
        performanceData.length > 0 ? performanceData : DEFAULT_DATA,
        [performanceData]);

    const getBest = (key: 'time' | 'visited' | 'pathLength' | 'efficiency') => {
        if (performanceData.length === 0) return null;
        return [...performanceData].sort((a, b) => {
            if (key === 'efficiency') return b[key] - a[key];
            return a[key] - b[key];
        })[0];
    };

    const speedKing = React.useMemo(() => getBest('time'), [performanceData]);
    const efficiencyKing = React.useMemo(() => getBest('efficiency'), [performanceData]);
    const pathMaster = React.useMemo(() => getBest('pathLength'), [performanceData]);

    const radarData = React.useMemo(() => performanceData.length > 0 ? performanceData.map(d => ({
        name: d.name,
        speed: Math.max(0, 100 - (d.time / 2)),
        efficiency: d.efficiency,
        optimality: Math.max(0, 100 - (d.pathLength / 10)),
        color: d.color,
        fullMark: 100
    })) : [], [performanceData]);

    const radarChartData = React.useMemo(() => [
        { subject: 'Speed', ...Object.fromEntries(radarData.map(d => [d.name, d.speed || 0])), fullMark: 100 },
        { subject: 'Efficiency', ...Object.fromEntries(radarData.map(d => [d.name, d.efficiency || 0])), fullMark: 100 },
        { subject: 'Path', ...Object.fromEntries(radarData.map(d => [d.name, d.optimality || 0])), fullMark: 100 },
    ], [radarData]);

    return (
        <div className={cn(
            "glass m-4 p-8 relative overflow-hidden group",
            theme === 'dark' ? "text-slate-100" : "text-slate-800"
        )}>
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black flex items-center gap-3 bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                    <span className="w-3 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></span>
                    Live Analytics
                </h2>
                {performanceData.length > 0 && (
                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={clearPerformanceData}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 transition-all text-sm font-bold group"
                    >
                        <Trash2 size={16} className="group-hover:rotate-12 transition-transform" />
                        Clear Stats
                    </motion.button>
                )}
            </div>

            {/* Badges / Insights */}
            <AnimatePresence>
                {performanceData.length > 1 && (
                    <div className="flex flex-wrap gap-4 mb-8">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-yellow-500 text-xs font-bold shadow-sm">
                            <Zap size={14} fill="currentColor" /> {speedKing?.name} is Speed King!
                        </motion.div>
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1, transition: { delay: 0.1 } }} className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-600 text-xs font-bold shadow-sm">
                            <Target size={14} fill="currentColor" /> {efficiencyKing?.name} is Efficiency King!
                        </motion.div>
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1, transition: { delay: 0.2 } }} className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-500 text-xs font-bold shadow-sm">
                            <Ruler size={14} fill="currentColor" /> {pathMaster?.name} is Shortest Path!
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div className={cn(
                        "glass p-6 rounded-2xl flex flex-col hover:border-blue-500/30 transition-colors h-[350px]",
                        theme === 'light' ? "bg-white/40" : "bg-slate-900/40"
                    )}>
                        <div className="flex items-center gap-2 mb-6">
                            <Zap size={18} className="text-yellow-500" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Execution Time (ms)</p>
                        </div>
                        <div className="flex-1 flex justify-center items-center overflow-hidden">
                            <BarChart width={300} height={250} data={displayData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f1f5f9', opacity: 0.4 }}
                                    contentStyle={{
                                        backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                        border: '1px solid ' + (theme === 'dark' ? '#334155' : '#e2e8f0'),
                                        borderRadius: '12px'
                                    }}
                                />
                                <Bar dataKey="time" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                                    {displayData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </div>
                    </motion.div>

                    <motion.div className={cn(
                        "glass p-6 rounded-2xl flex flex-col hover:border-purple-500/30 transition-colors h-[350px]",
                        theme === 'light' ? "bg-white/40" : "bg-slate-900/40"
                    )}>
                        <div className="flex items-center gap-2 mb-6">
                            <Award size={18} className="text-purple-500" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Efficiency Score (%)</p>
                        </div>
                        <div className="flex-1 flex justify-center items-center overflow-hidden">
                            <BarChart width={300} height={250} data={displayData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} domain={[0, 100]} />
                                <Tooltip
                                    cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f1f5f9', opacity: 0.4 }}
                                    contentStyle={{
                                        backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                        border: '1px solid ' + (theme === 'dark' ? '#334155' : '#e2e8f0'),
                                        borderRadius: '12px'
                                    }}
                                />
                                <Bar dataKey="efficiency" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                                    {displayData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </div>
                    </motion.div>
                </div>

                {/* Radar Comparison */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                        "glass p-6 rounded-2xl flex flex-col h-[350px] transition-all",
                        theme === 'light' ? "bg-white/40" : "bg-slate-900/40"
                    )}
                >
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Target size={16} /> Multi-Dimensional Profile
                    </p>
                    {radarData.length > 0 ? (
                        <div className="flex-1 flex justify-center items-center overflow-hidden">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" width={300} height={250} data={radarChartData}>
                                <PolarGrid stroke={theme === 'dark' ? "#334155" : "#cbd5e1"} />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                                {radarData.map((d) => (
                                    <Radar
                                        key={d.name}
                                        name={d.name}
                                        dataKey={d.name}
                                        stroke={d.color}
                                        fill={d.color}
                                        fillOpacity={0.3}
                                    />
                                ))}
                                <Tooltip contentStyle={{
                                    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                    border: '1px solid ' + (theme === 'dark' ? '#334155' : '#e2e8f0'),
                                    borderRadius: '12px'
                                }} />
                            </RadarChart>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
                            <Zap size={32} className="opacity-20 animate-pulse" />
                            <p className="text-[10px] font-bold uppercase tracking-widest text-center">Run algorithms to compare</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default React.memo(PerformanceDashboard);
