import type { Node } from '../../types';

export const recursiveBacktracking = (
    grid: Node[][],
    startNode: { row: number, col: number },
    endNode: { row: number, col: number }
): Node[] => {
    const mazeSequence: Node[] = [];
    const rows = grid.length;
    const cols = grid[0].length;

    // 1. Initially, all nodes are walls
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c].type !== 'start' && grid[r][c].type !== 'end') {
                grid[r][c].type = 'wall';
            }
        }
    }

    const visited = new Set<string>();

    const dfs = (r: number, c: number) => {
        visited.add(`${r},${c}`);

        const node = grid[r][c];
        if (node.type !== 'start' && node.type !== 'end') {
            node.type = 'empty';
            mazeSequence.push(node);
        }

        const neighbors = getUnvisitedNeighbors(r, c, grid, visited);
        while (neighbors.length > 0) {
            const randomIndex = Math.floor(Math.random() * neighbors.length);
            const [nextR, nextC, wallR, wallC] = neighbors.splice(randomIndex, 1)[0];

            if (!visited.has(`${nextR},${nextC}`)) {
                const wallNode = grid[wallR][wallC];
                if (wallNode.type !== 'start' && wallNode.type !== 'end') {
                    wallNode.type = 'empty';
                    mazeSequence.push(wallNode);
                }
                dfs(nextR, nextC);
            }
        }
    };

    // Start DFS from startNode to ensure it's connected
    dfs(startNode.row, startNode.col);

    // If endNode was not reached, ensure at least one path to it
    if (!visited.has(`${endNode.row},${endNode.col}`)) {
        const potentialNeighbors = [
            [endNode.row - 1, endNode.col],
            [endNode.row + 1, endNode.col],
            [endNode.row, endNode.col - 1],
            [endNode.row, endNode.col + 1],
        ];

        for (const [nr, nc] of potentialNeighbors) {
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                const node = grid[nr][nc];
                if (node.type !== 'wall') {
                    // connected!
                    break;
                }
                // force a connection if needed (simple fallback)
                node.type = 'empty';
                mazeSequence.push(node);
                break;
            }
        }
    }

    return mazeSequence;
};

const getUnvisitedNeighbors = (r: number, c: number, grid: Node[][], visited: Set<string>) => {
    const neighbors: [number, number, number, number][] = [];
    const numRows = grid.length;
    const numCols = grid[0].length;

    // Directions (2 units away)
    const directions = [
        [-2, 0, -1, 0], [2, 0, 1, 0], [0, -2, 0, -1], [0, 2, 0, 1]
    ];

    for (const [dr, dc, wr, wc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        const wallR = r + wr;
        const wallC = c + wc;

        if (nr >= 0 && nr < numRows && nc >= 0 && nc < numCols && !visited.has(`${nr},${nc}`)) {
            neighbors.push([nr, nc, wallR, wallC]);
        }
    }

    return neighbors;
};
