import { useEffect, useState, useCallback } from 'react';
import { apiCall } from '../api';

interface Book {
  id: number;
  title: string;
  author: string;
  genre: string | null;
  year: number | null;
  rating: number | null;
}

interface Props {
  refreshTrigger: number;
}

function StarRating({ rating }: { rating: number | null }) {
  if (rating === null) return <span style={{ color: '#484f58' }}>No rating</span>;
  const full = Math.floor(rating);
  const partial = rating - full;
  return (
    <span title={`${rating}/5`} style={{ color: '#d29922', fontSize: 14 }}>
      {'★'.repeat(full)}
      {partial >= 0.5 ? '½' : ''}
      {'☆'.repeat(5 - full - (partial >= 0.5 ? 1 : 0))}
      <span style={{ color: '#8b949e', fontSize: 12, marginLeft: 4 }}>({rating})</span>
    </span>
  );
}

const genreColors: Record<string, string> = {
  Fantasy: '#7c3aed',
  'Science Fiction': '#0ea5e9',
  Mystery: '#d97706',
  Romance: '#ec4899',
  Horror: '#ef4444',
  Thriller: '#f97316',
  'Non-Fiction': '#10b981',
  Biography: '#6366f1',
};

function genreColor(genre: string | null): string {
  if (!genre) return '#484f58';
  return genreColors[genre] ?? '#8b949e';
}

export default function BooksList({ refreshTrigger }: Props) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiCall({ method: 'GET', path: '/api/books' });
      if (result.response.status === 200 && result.data?.data) {
        setBooks(result.data.data as Book[]);
      } else {
        setError('Failed to load books');
      }
    } catch {
      setError('Could not connect to backend. Is it running on port 3001?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks, refreshTrigger]);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, color: '#e6edf3', fontSize: 18 }}>Books Database</h2>
          <p style={{ margin: '4px 0 0', color: '#8b949e', fontSize: 13 }}>
            {loading ? 'Loading...' : `${books.length} book${books.length !== 1 ? 's' : ''} in the database`}
          </p>
        </div>
        <button
          onClick={fetchBooks}
          disabled={loading}
          style={{
            background: '#21262d',
            border: '1px solid #30363d',
            borderRadius: 6,
            color: '#c9d1d9',
            padding: '6px 14px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            background: '#3d1515',
            border: '1px solid #f8514944',
            borderRadius: 8,
            padding: '12px 16px',
            color: '#ffa198',
            marginBottom: 16,
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && books.length === 0 && (
        <div
          style={{
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: 8,
            padding: '32px',
            textAlign: 'center',
            color: '#8b949e',
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>📚</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4, color: '#c9d1d9' }}>No books found</div>
          <div style={{ fontSize: 13 }}>Try creating one with a POST request in the playground!</div>
        </div>
      )}

      {/* Book cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {books.map((book) => (
          <div
            key={book.id}
            style={{
              background: '#161b22',
              border: '1px solid #30363d',
              borderRadius: 10,
              padding: '16px 18px',
              transition: 'border-color 0.15s',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#58a6ff')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#30363d')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* ID badge */}
                <span
                  style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    borderRadius: 4,
                    padding: '1px 7px',
                    fontSize: 11,
                    color: '#8b949e',
                    fontFamily: 'monospace',
                    marginBottom: 6,
                    display: 'inline-block',
                  }}
                >
                  id: {book.id}
                </span>

                {/* Title */}
                <h3
                  style={{
                    margin: '4px 0 4px',
                    color: '#e6edf3',
                    fontSize: 16,
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {book.title}
                </h3>

                {/* Author */}
                <div style={{ color: '#8b949e', fontSize: 14, marginBottom: 8 }}>by {book.author}</div>

                {/* Meta row */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  {book.genre && (
                    <span
                      style={{
                        background: `${genreColor(book.genre)}22`,
                        border: `1px solid ${genreColor(book.genre)}66`,
                        color: genreColor(book.genre),
                        borderRadius: 20,
                        padding: '2px 10px',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      {book.genre}
                    </span>
                  )}
                  {book.year && (
                    <span style={{ color: '#8b949e', fontSize: 13 }}>{book.year}</span>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <StarRating rating={book.rating} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Learning note */}
      <div
        style={{
          marginTop: 20,
          background: '#0d2137',
          border: '1px solid #1f6feb44',
          borderRadius: 8,
          padding: '12px 16px',
          fontSize: 12,
          color: '#8b949e',
        }}
      >
        <strong style={{ color: '#58a6ff' }}>How it works: </strong>
        This list fetches data by calling{' '}
        <code
          style={{
            background: '#161b22',
            padding: '1px 6px',
            borderRadius: 3,
            color: '#79c0ff',
            fontFamily: 'monospace',
          }}
        >
          GET /api/books
        </code>{' '}
        every time you make a change in the playground. Try creating a book with POST, then watch it appear here!
      </div>
    </div>
  );
}
