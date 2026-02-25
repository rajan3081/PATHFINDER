import React, { useState, useCallback } from 'react';
import { useGameStore } from '../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';
import Node from './Node';
import type { NodeType } from '../types';
import { cn } from '../lib/utils';

const Grid: React.FC = () => {
    const { grid, updateNode, setStartNode, setEndNode, startNode, endNode, isRunning, placingWeight, theme } = useGameStore(
        useShallow(state => ({
            grid: state.grid,
            updateNode: state.updateNode,
            setStartNode: state.setStartNode,
            setEndNode: state.setEndNode,
            startNode: state.startNode,
            endNode: state.endNode,
            isRunning: state.isRunning,
            placingWeight: state.placingWeight,
            theme: state.theme,
        }))
    );
    const [mouseIsPressed, setMouseIsPressed] = useState(false);
    const [movingNode, setMovingNode] = useState<NodeType | null>(null);

    // refs used while dragging to avoid toggling same cell over and over
    const drawTypeRef = React.useRef<NodeType | null>(null);
    const lastCellRef = React.useRef<{ r: number; c: number } | null>(null);

    const handleMouseDown = useCallback((row: number, col: number) => {
        if (isRunning) return;
        const node = grid[row][col];
        if (node.type === 'start') {
            setMovingNode('start');
        } else if (node.type === 'end') {
            setMovingNode('end');
        } else {
            // determine and remember the type we're drawing so we apply it consistently
            let newType: NodeType;
            if (placingWeight) {
                newType = node.type === 'weight' ? 'empty' : 'weight';
            } else {
                newType = node.type === 'wall' ? 'empty' : 'wall';
            }

            drawTypeRef.current = newType;
            lastCellRef.current = { r: row, c: col };
            updateNode(row, col, { type: newType });
        }
        setMouseIsPressed(true);
    }, [grid, isRunning, updateNode, placingWeight]);

    const handleMouseEnter = useCallback((row: number, col: number) => {
        if (!mouseIsPressed || isRunning) return;
        const node = grid[row][col];
        if (movingNode === 'start') {
            if (row !== startNode.row || col !== startNode.col) {
                setStartNode(row, col);
            }
        } else if (movingNode === 'end') {
            if (row !== endNode.row || col !== endNode.col) {
                setEndNode(row, col);
            }
        } else if (node.type !== 'start' && node.type !== 'end' && drawTypeRef.current) {
            // only update if we're entering a different cell or the type differs
            const last = lastCellRef.current;
            if (!last || last.r !== row || last.c !== col) {
                updateNode(row, col, { type: drawTypeRef.current });
                lastCellRef.current = { r: row, c: col };
            }
        }
    }, [mouseIsPressed, movingNode, isRunning, grid, setStartNode, setEndNode, startNode, endNode, updateNode, placingWeight]);


    const handleMouseUp = useCallback(() => {
        setMouseIsPressed(false);
        setMovingNode(null);
        drawTypeRef.current = null;
        lastCellRef.current = null;
    }, []);

    return (
        <div
            className="grid-container select-none p-4 flex justify-center items-center"
            onMouseLeave={handleMouseUp}
        >
            <div
                className={cn(
                    "grid shadow-2xl rounded-lg overflow-hidden border border-slate-700 transition-colors duration-300",
                    theme === 'dark' ? "bg-[#0f172a]" : "bg-white"
                )}
                style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${grid[0]?.length || 0}, 25px)`,
                }}
            >
                {grid.map((row, rowIdx) => (
                    row.map((node, colIdx) => (
                        <Node
                            key={`${rowIdx}-${colIdx}`}
                            row={rowIdx}
                            col={colIdx}
                            type={node.type}
                            isVisited={node.isVisited}
                            isPath={node.isPath}
                            onMouseDown={handleMouseDown}
                            onMouseEnter={handleMouseEnter}
                            onMouseUp={handleMouseUp}
                        />
                    ))
                ))}
            </div>
        </div>
    );
};

export default Grid;
