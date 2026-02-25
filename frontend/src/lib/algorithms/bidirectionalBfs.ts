import type { Node } from '../../types';
import { getNeighbors } from './dijkstra';

export const bidirectionalBFS = (
    grid: Node[][],
    startNode: Node,
    endNode: Node,
    isDiagonalEnabled: boolean
): { visitedNodes: Node[], path: Node[] } => {
    const visitedNodes: Node[] = [];
    const startQueue: Node[] = [startNode];
    const endQueue: Node[] = [endNode];

    const startVisited = new Set<string>();
    const endVisited = new Set<string>();

    const startParentMap = new Map<string, Node | null>();
    const endParentMap = new Map<string, Node | null>();

    startVisited.add(`${startNode.row},${startNode.col}`);
    endVisited.add(`${endNode.row},${endNode.col}`);

    startParentMap.set(`${startNode.row},${startNode.col}`, null);
    endParentMap.set(`${endNode.row},${endNode.col}`, null);

    while (startQueue.length > 0 && endQueue.length > 0) {
        // Search from start
        const startCurrent = startQueue.shift()!;
        visitedNodes.push(startCurrent);

        const startNeighbors = getNeighbors(startCurrent, grid, isDiagonalEnabled);
        for (const neighbor of startNeighbors) {
            const key = `${neighbor.row},${neighbor.col}`;
            if (neighbor.type === 'wall') continue;

            if (endVisited.has(key)) {
                visitedNodes.push(neighbor);
                return {
                    visitedNodes,
                    path: reconstructBidirectionalPath(startCurrent, neighbor, startParentMap, endParentMap)
                };
            }

            if (!startVisited.has(key)) {
                startVisited.add(key);
                startParentMap.set(key, startCurrent);
                startQueue.push(neighbor);
            }
        }

        // Search from end
        const endCurrent = endQueue.shift()!;
        visitedNodes.push(endCurrent);

        const endNeighbors = getNeighbors(endCurrent, grid, isDiagonalEnabled);
        for (const neighbor of endNeighbors) {
            const key = `${neighbor.row},${neighbor.col}`;
            if (neighbor.type === 'wall') continue;

            if (startVisited.has(key)) {
                visitedNodes.push(neighbor);
                return {
                    visitedNodes,
                    path: reconstructBidirectionalPath(neighbor, endCurrent, startParentMap, endParentMap)
                };
            }

            if (!endVisited.has(key)) {
                endVisited.add(key);
                endParentMap.set(key, endCurrent);
                endQueue.push(neighbor);
            }
        }
    }

    return { visitedNodes, path: [] };
};

const reconstructBidirectionalPath = (
    startNodePoint: Node,
    endNodePoint: Node,
    startParentMap: Map<string, Node | null>,
    endParentMap: Map<string, Node | null>
): Node[] => {
    const path: Node[] = [];

    // Reconstruct from meeting point to start
    let current: Node | null = startNodePoint;
    while (current !== null) {
        path.unshift(current);
        current = startParentMap.get(`${current.row},${current.col}`) || null;
    }

    // Reconstruct from meeting point to end
    current = endNodePoint;
    while (current !== null) {
        path.push(current);
        current = endParentMap.get(`${current.row},${current.col}`) || null;
    }

    return path;
};
