import React from 'react';
import type { NodeType } from '../types';
import { cn } from '../lib/utils';

interface NodeProps {
    row: number;
    col: number;
    type: NodeType;
    isVisited: boolean;
    isPath: boolean;
    onMouseDown: (row: number, col: number) => void;
    onMouseEnter: (row: number, col: number) => void;
    onMouseUp: () => void;
}

const Node: React.FC<NodeProps> = ({
    row,
    col,
    type,
    isVisited,
    isPath,
    onMouseDown,
    onMouseEnter,
    onMouseUp,
}) => {
    const extraClassName =
        type === 'start' ? 'node-start' :
            type === 'end' ? 'node-end' :
                type === 'wall' ? 'node-wall' :
                    type === 'weight' ? 'node-weight' :
                        isPath ? 'node-path' :
                            isVisited ? 'node-visited animate-visited' : '';

    return (
        <div
            id={`node-${row}-${col}`}
            className={cn('node', extraClassName)}
            onMouseDown={() => onMouseDown(row, col)}
            onMouseEnter={() => onMouseEnter(row, col)}
            onMouseUp={() => onMouseUp()}
        />
    );
};

export default React.memo(Node);
