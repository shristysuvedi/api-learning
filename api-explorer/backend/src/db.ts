import initSqlJs, { Database } from 'sql.js';

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string | null;
  year: number | null;
  rating: number | null;
}

export interface CreateBookInput {
  title: string;
  author: string;
  genre?: string;
  year?: number;
  rating?: number;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  genre?: string;
  year?: number;
  rating?: number;
}

// sql.js returns rows as arrays; this helper maps them to objects
function rowsToObjects(result: { columns: string[]; values: unknown[][] }[]): Record<string, unknown>[] {
  if (!result || result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
}

// Singleton db promise — initialised once at startup
let _db: Database | null = null;
let _nextId = 5; // autoincrement counter (seeds use 1-4)

async function getDb(): Promise<Database> {
  if (_db) return _db;

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id      INTEGER PRIMARY KEY,
      title   TEXT    NOT NULL,
      author  TEXT    NOT NULL,
      genre   TEXT,
      year    INTEGER,
      rating  REAL
    )
  `);

  const seeds: Array<[number, string, string, string, number, number]> = [
    [1, 'The Lord of the Rings', 'J.R.R. Tolkien', 'Fantasy', 1954, 4.9],
    [2, 'Dune', 'Frank Herbert', 'Science Fiction', 1965, 4.8],
    [3, 'The Name of the Wind', 'Patrick Rothfuss', 'Fantasy', 2007, 4.5],
    [4, 'Foundation', 'Isaac Asimov', 'Science Fiction', 1951, 4.7],
  ];

  for (const [id, title, author, genre, year, rating] of seeds) {
    db.run(
      'INSERT INTO books (id, title, author, genre, year, rating) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title, author, genre, year, rating]
    );
  }

  _db = db;
  return db;
}

// ---- Query helpers ----

export function dbAll(query: string, params: (string | number | null)[] = []): Record<string, unknown>[] {
  if (!_db) throw new Error('Database not initialised');
  const result = _db.exec(query, params);
  return rowsToObjects(result);
}

export function dbGet(query: string, params: (string | number | null)[] = []): Record<string, unknown> | undefined {
  const rows = dbAll(query, params);
  return rows[0];
}

export function dbRun(query: string, params: (string | number | null | undefined)[] = []): void {
  if (!_db) throw new Error('Database not initialised');
  _db.run(query, params as (string | number | null)[]);
}

export function nextId(): number {
  return _nextId++;
}

export { getDb };
export default getDb;
