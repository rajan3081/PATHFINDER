import type { Node, HeuristicType } from '../../types';
import { PriorityQueue } from '../priorityQueue';
import { getNeighbors, reconstructPath } from './dijkstra';

export const heuristics = {
    manhattan: (node: Node, endNode: Node): number => {
        return Math.abs(node.row - endNode.row) + Math.abs(node.col - endNode.col);
    },
    euclidean: (node: Node, endNode: Node): number => {
        return Math.sqrt(Math.pow(node.row - endNode.row, 2) + Math.pow(node.col - endNode.col, 2));
    },
    diagonal: (node: Node, endNode: Node): number => {
        const dr = Math.abs(node.row - endNode.row);
        const dc = Math.abs(node.col - endNode.col);
        return Math.max(dr, dc) + (Math.sqrt(2) - 1) * Math.min(dr, dc);
    }
};

export const astar = (
    grid: Node[][],
    startNode: Node,
    endNode: Node,
    isDiagonalEnabled: boolean,
    heuristicType: HeuristicType
): { visitedNodes: Node[], path: Node[] } => {
    const visitedNodes: Node[] = [];
    const pq = new PriorityQueue<Node>();

    startNode.distance = 0;
    startNode.heuristic = heuristics[heuristicType](startNode, endNode);
    pq.enqueue(startNode, startNode.distance + startNode.heuristic);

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

            const tentativeDistance = current.distance + neighbor.weight;
            if (tentativeDistance < neighbor.distance) {
                neighbor.distance = tentativeDistance;
                neighbor.heuristic = heuristics[heuristicType](neighbor, endNode);
                neighbor.previousNode = current;
                pq.enqueue(neighbor, neighbor.distance + neighbor.heuristic);
            }
        }
    }

    return { visitedNodes, path: [] };
};
