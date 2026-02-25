import type { Node } from '../../types';

export const getNeighbors = (node: Node, grid: Node[][], isDiagonalEnabled: boolean): Node[] => {
    const neighbors: Node[] = [];
    const { row, col } = node;
    const numRows = grid.length;
    const numCols = grid[0].length;

    // Directions: Up, Down, Left, Right
    const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1]
    ];

    if (isDiagonalEnabled) {
        // Add Diagonals
        directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }

    for (const [dr, dc] of directions) {
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < numRows && c >= 0 && c < numCols) {
            neighbors.push(grid[r][c]);
        }
    }

    return neighbors;
};

export const reconstructPath = (endNode: Node): Node[] => {
    const path: Node[] = [];
    let current: Node | null = endNode;
    while (current !== null) {
        path.unshift(current);
        current = current.previousNode;
    }
    return path;
};

import { PriorityQueue } from '../priorityQueue';

export const dijkstra = (grid: Node[][], startNode: Node, endNode: Node, isDiagonalEnabled: boolean): { visitedNodes: Node[], path: Node[] } => {
    const visitedNodes: Node[] = [];
    const pq = new PriorityQueue<Node>();

    startNode.distance = 0;
    pq.enqueue(startNode, 0);

    while (!pq.isEmpty()) {
        const current = pq.dequeue()?.val;
        if (!current) break;

        if (current.isVisited) continue;
        if (current.type === 'wall') continue;
        if (current.distance === Infinity) break;

        current.isVisited = true;
        visitedNodes.push(current);

        if (current.row === endNode.row && current.col === endNode.col) {
            return { visitedNodes, path: reconstructPath(current) };
        }

        const neighbors = getNeighbors(current, grid, isDiagonalEnabled);
        for (const neighbor of neighbors) {
            if (neighbor.isVisited || neighbor.type === 'wall') continue;

            const newDistance = current.distance + neighbor.weight;
            if (newDistance < neighbor.distance) {
                neighbor.distance = newDistance;
                neighbor.previousNode = current;
                pq.enqueue(neighbor, newDistance);
            }
        }
    }

    return { visitedNodes, path: [] };
};
