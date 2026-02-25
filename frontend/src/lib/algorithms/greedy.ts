import type { Node, HeuristicType } from '../../types';
import { PriorityQueue } from '../priorityQueue';
import { getNeighbors, reconstructPath } from './dijkstra';
import { heuristics } from './astar';

export const greedyBestFirstSearch = (
    grid: Node[][],
    startNode: Node,
    endNode: Node,
    isDiagonalEnabled: boolean,
    heuristicType: HeuristicType
): { visitedNodes: Node[], path: Node[] } => {
    const visitedNodes: Node[] = [];
    const pq = new PriorityQueue<Node>();

    startNode.heuristic = heuristics[heuristicType](startNode, endNode);
    pq.enqueue(startNode, startNode.heuristic);

    while (!pq.isEmpty()) {
        const current = pq.dequeue()?.val;
        if (!current) break;

        if (current.isVisited) continue;
        if (current.type === 'wall') continue;

        current.isVisited = true;
        visitedNodes.push(current);

        if (current.row === endNode.row && current.col === endNode.col) {
            return { visitedNodes, path: reconstructPath(current) };
        }

        const neighbors = getNeighbors(current, grid, isDiagonalEnabled);
        for (const neighbor of neighbors) {
            if (neighbor.isVisited || neighbor.type === 'wall') continue;

            if (neighbor.previousNode === null) {
                neighbor.previousNode = current;
                neighbor.heuristic = heuristics[heuristicType](neighbor, endNode);
                pq.enqueue(neighbor, neighbor.heuristic);
            }
        }
    }

    return { visitedNodes, path: [] };
};
