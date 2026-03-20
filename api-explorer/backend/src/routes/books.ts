import { Router, Request, Response } from 'express';
import { Book, CreateBookInput, UpdateBookInput, dbAll, dbGet, dbRun, nextId } from '../db';

const router = Router();

// GET /api/books
router.get('/', (req: Request, res: Response) => {
  const { genre, search } = req.query;

  let query = 'SELECT * FROM books WHERE 1=1';
  const params: (string | number | null)[] = [];

  if (genre && typeof genre === 'string') {
    query += ' AND LOWER(genre) = LOWER(?)';
    params.push(genre);
  }

  if (search && typeof search === 'string') {
    query += ' AND (LOWER(title) LIKE LOWER(?) OR LOWER(author) LIKE LOWER(?))';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY id ASC';

  const books = dbAll(query, params) as unknown as Book[];

  res.status(200).json({
    data: books,
    message: `Found ${books.length} book${books.length !== 1 ? 's' : ''}`,
  });
});

// GET /api/books/:id
router.get('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    res.status(400).json({
      error: 'Bad Request',
      details: 'The id parameter must be a valid integer',
    });
    return;
  }

  const book = dbGet('SELECT * FROM books WHERE id = ?', [id]) as unknown as Book | undefined;

  if (!book) {
    res.status(404).json({
      error: 'Not Found',
      details: `No book found with id ${id}`,
    });
    return;
  }

  res.status(200).json({
    data: book,
    message: 'Book retrieved successfully',
  });
});

// POST /api/books
router.post('/', (req: Request, res: Response) => {
  const body = req.body as Partial<CreateBookInput>;

  if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
    res.status(400).json({
      error: 'Bad Request',
      details: 'The "title" field is required and must be a non-empty string',
    });
    return;
  }

  if (!body.author || typeof body.author !== 'string' || body.author.trim() === '') {
    res.status(400).json({
      error: 'Bad Request',
      details: 'The "author" field is required and must be a non-empty string',
    });
    return;
  }

  const id = nextId();
  const title = body.title.trim();
  const author = body.author.trim();
  const genre = typeof body.genre === 'string' ? body.genre.trim() : null;
  const year = typeof body.year === 'number' ? body.year : null;
  const rating = typeof body.rating === 'number' ? body.rating : null;

  dbRun(
    'INSERT INTO books (id, title, author, genre, year, rating) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title, author, genre, year, rating]
  );

  const created = dbGet('SELECT * FROM books WHERE id = ?', [id]) as unknown as Book;

  res.status(201).json({
    data: created,
    message: 'Book created successfully',
  });
});

// PUT /api/books/:id
router.put('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    res.status(400).json({
      error: 'Bad Request',
      details: 'The id parameter must be a valid integer',
    });
    return;
  }

  const existing = dbGet('SELECT * FROM books WHERE id = ?', [id]) as unknown as Book | undefined;

  if (!existing) {
    res.status(404).json({
      error: 'Not Found',
      details: `No book found with id ${id}`,
    });
    return;
  }

  const body = req.body as Partial<UpdateBookInput>;

  const title =
    typeof body.title === 'string' && body.title.trim() !== '' ? body.title.trim() : existing.title;
  const author =
    typeof body.author === 'string' && body.author.trim() !== '' ? body.author.trim() : existing.author;
  const genre = typeof body.genre === 'string' ? body.genre.trim() : existing.genre;
  const year = typeof body.year === 'number' ? body.year : existing.year;
  const rating = typeof body.rating === 'number' ? body.rating : existing.rating;

  dbRun(
    'UPDATE books SET title = ?, author = ?, genre = ?, year = ?, rating = ? WHERE id = ?',
    [title, author, genre, year, rating, id]
  );

  const updated = dbGet('SELECT * FROM books WHERE id = ?', [id]) as unknown as Book;

  res.status(200).json({
    data: updated,
    message: 'Book updated successfully',
  });
});

// DELETE /api/books/:id
router.delete('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    res.status(400).json({
      error: 'Bad Request',
      details: 'The id parameter must be a valid integer',
    });
    return;
  }

  const existing = dbGet('SELECT * FROM books WHERE id = ?', [id]) as unknown as Book | undefined;

  if (!existing) {
    res.status(404).json({
      error: 'Not Found',
      details: `No book found with id ${id}`,
    });
    return;
  }

  dbRun('DELETE FROM books WHERE id = ?', [id]);

  res.status(204).send();
});

export default router;
