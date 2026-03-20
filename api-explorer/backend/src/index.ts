import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { getDb } from './db';
import booksRouter from './routes/books';

const app = express();
const PORT = 3001;

// CORS — allow the Vite dev server
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// JSON body parsing
app.use(express.json());

// Request logger middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
  });
  next();
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date(),
  });
});

// Books CRUD
app.use('/api/books', booksRouter);

// 404 fallback
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    details: 'The requested endpoint does not exist',
  });
});

// Initialise the in-memory database first, then start listening
getDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API Explorer backend running on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`Books API:    http://localhost:${PORT}/api/books`);
    });
  })
  .catch((err: unknown) => {
    console.error('Failed to initialise database:', err);
    process.exit(1);
  });

export default app;
