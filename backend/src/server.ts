import express, { Request, Response } from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 5000;

app.use(cors());
app.use(express.json());

// Mock benchmark data
const benchmarks = [
    { algorithm: 'A*', time: 45, nodes: 120, path: 25 },
    { algorithm: 'Dijkstra', time: 60, nodes: 350, path: 25 },
    { algorithm: 'BFS', time: 55, nodes: 280, path: 25 },
    { algorithm: 'Greedy', time: 30, nodes: 80, path: 30 },
];

app.get('/api/benchmarks', (req: Request, res: Response) => {
    res.json(benchmarks);
});

app.post('/api/save-config', (req: Request, res: Response) => {
    const { grid, startNode, endNode } = req.body;
    console.log('Configuration saved:', { startNode, endNode });
    res.status(200).json({ message: 'Configuration saved successfully' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
