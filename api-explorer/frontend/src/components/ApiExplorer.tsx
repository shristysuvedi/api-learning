import { useState } from 'react';
import { apiCall, RequestInfo, ResponseInfo } from '../api';
import RequestPanel from './RequestPanel';
import ResponsePanel from './ResponsePanel';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Props {
  onMutate: () => void;
}

const METHOD_COLORS: Record<HttpMethod, { bg: string; text: string; border: string }> = {
  GET:    { bg: '#0d2a0d', text: '#3fb950', border: '#238636' },
  POST:   { bg: '#0d1e3d', text: '#58a6ff', border: '#1f6feb' },
  PUT:    { bg: '#2d1e00', text: '#d29922', border: '#9e6a03' },
  DELETE: { bg: '#2d0f0f', text: '#f85149', border: '#da3633' },
};

const METHOD_DESCRIPTIONS: Record<HttpMethod, string> = {
  GET:    'Retrieves data. Safe and idempotent — calling it multiple times has no side effects.',
  POST:   'Creates new data. Sends data in the request body. Returns 201 on success.',
  PUT:    'Updates existing data. Replaces the entire resource with the new data you send.',
  DELETE: 'Removes data permanently. Returns 204 (No Content) on success — no body is sent back.',
};

const METHOD_DEFAULT_PATHS: Record<HttpMethod, string> = {
  GET:    '/api/books',
  POST:   '/api/books',
  PUT:    '/api/books/1',
  DELETE: '/api/books/1',
};

const METHOD_DEFAULT_BODIES: Record<HttpMethod, string> = {
  GET:    '',
  POST:   JSON.stringify({ title: 'New Book', author: 'Author Name', genre: 'Fiction', year: 2024, rating: 4.0 }, null, 2),
  PUT:    JSON.stringify({ title: 'Updated Title', author: 'Updated Author', genre: 'Fantasy', year: 2024, rating: 4.5 }, null, 2),
  DELETE: '',
};

interface Example {
  label: string;
  method: HttpMethod;
  path: string;
  body?: string;
  description: string;
}

const EXAMPLES: Example[] = [
  {
    label: 'Get all books',
    method: 'GET',
    path: '/api/books',
    description: 'Fetches the full list of books from the database.',
  },
  {
    label: 'Get one book',
    method: 'GET',
    path: '/api/books/1',
    description: 'Fetches a single book by its ID. The :id in the URL is a route parameter.',
  },
  {
    label: 'Create book',
    method: 'POST',
    path: '/api/books',
    body: JSON.stringify({ title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', year: 1937, rating: 4.8 }, null, 2),
    description: 'Creates a new book record. The data is sent in the request body as JSON.',
  },
  {
    label: 'Update book',
    method: 'PUT',
    path: '/api/books/1',
    body: JSON.stringify({ title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien', genre: 'Fantasy', year: 1954, rating: 5.0 }, null, 2),
    description: 'Replaces the data for book with ID 1. You must send all fields.',
  },
  {
    label: 'Delete book',
    method: 'DELETE',
    path: '/api/books/1',
    description: 'Deletes book with ID 1. The server responds with 204 and no body.',
  },
  {
    label: 'Search books',
    method: 'GET',
    path: '/api/books?search=ring',
    description: 'Uses a query parameter (?search=) to filter books by title or author.',
  },
];

const STATUS_CONCEPTS = [
  { code: '200', label: 'OK', color: '#3fb950', desc: 'Request succeeded, data in body' },
  { code: '201', label: 'Created', color: '#3fb950', desc: 'New resource created (POST)' },
  { code: '204', label: 'No Content', color: '#3fb950', desc: 'Success, no body (DELETE)' },
  { code: '400', label: 'Bad Request', color: '#f85149', desc: 'Invalid input from client' },
  { code: '404', label: 'Not Found', color: '#f85149', desc: 'Resource does not exist' },
  { code: '500', label: 'Server Error', color: '#ff7b72', desc: 'Problem on the server side' },
];

export default function ApiExplorer({ onMutate }: Props) {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [path, setPath] = useState('/api/books');
  const [bodyText, setBodyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastRequest, setLastRequest] = useState<RequestInfo | null>(null);
  const [lastResponse, setLastResponse] = useState<ResponseInfo | null>(null);
  const [activeExample, setActiveExample] = useState<string | null>(null);

  function applyMethod(m: HttpMethod) {
    setMethod(m);
    setPath(METHOD_DEFAULT_PATHS[m]);
    setBodyText(METHOD_DEFAULT_BODIES[m]);
    setActiveExample(null);
  }

  function applyExample(ex: Example) {
    setMethod(ex.method);
    setPath(ex.path);
    setBodyText(ex.body ?? '');
    setActiveExample(ex.label);
  }

  async function sendRequest() {
    setLoading(true);
    setLastRequest(null);
    setLastResponse(null);

    let parsedBody: unknown = undefined;
    if ((method === 'POST' || method === 'PUT') && bodyText.trim()) {
      try {
        parsedBody = JSON.parse(bodyText);
      } catch {
        setLastResponse({
          status: 0,
          statusText: 'Parse Error',
          headers: {},
          body: 'The request body is not valid JSON. Please fix it before sending.',
          time_ms: 0,
        });
        setLoading(false);
        return;
      }
    }

    try {
      const result = await apiCall({ method, path, body: parsedBody });
      setLastRequest(result.request);
      setLastResponse(result.response);

      // Auto-refresh books list on any mutation
      if (method !== 'GET') {
        onMutate();
      }
    } catch (err) {
      setLastResponse({
        status: 0,
        statusText: 'Network Error',
        headers: {},
        body: `Could not reach the server at http://localhost:3001. Make sure the backend is running.\n\nError: ${String(err)}`,
        time_ms: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  const mc = METHOD_COLORS[method];
  const showBody = method === 'POST' || method === 'PUT';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Quick examples */}
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#8b949e',
            marginBottom: 10,
          }}
        >
          Quick Examples — click to load
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {EXAMPLES.map((ex) => {
            const c = METHOD_COLORS[ex.method];
            const isActive = activeExample === ex.label;
            return (
              <button
                key={ex.label}
                onClick={() => applyExample(ex)}
                title={ex.description}
                style={{
                  background: isActive ? c.bg : '#161b22',
                  border: `1px solid ${isActive ? c.border : '#30363d'}`,
                  borderRadius: 6,
                  padding: '5px 12px',
                  cursor: 'pointer',
                  fontSize: 13,
                  color: c.text,
                  fontFamily: 'inherit',
                  transition: 'all 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = c.bg;
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = '#161b22';
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    background: c.bg,
                    border: `1px solid ${c.border}`,
                    color: c.text,
                    borderRadius: 3,
                    padding: '1px 5px',
                  }}
                >
                  {ex.method}
                </span>
                {ex.label}
              </button>
            );
          })}
        </div>
        {activeExample && (
          <div
            style={{
              marginTop: 10,
              background: '#0d2137',
              border: '1px solid #1f6feb44',
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 12,
              color: '#8b949e',
            }}
          >
            <strong style={{ color: '#58a6ff' }}>About this example: </strong>
            {EXAMPLES.find((e) => e.label === activeExample)?.description}
          </div>
        )}
      </div>

      {/* Request builder */}
      <div
        style={{
          background: '#161b22',
          border: '1px solid #30363d',
          borderRadius: 10,
          padding: '20px',
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#8b949e',
            marginBottom: 14,
          }}
        >
          Request Builder
        </div>

        {/* Method + URL row */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'stretch', marginBottom: 10 }}>
          {/* Method selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={method}
              onChange={(e) => applyMethod(e.target.value as HttpMethod)}
              style={{
                background: mc.bg,
                border: `1px solid ${mc.border}`,
                borderRadius: 6,
                color: mc.text,
                padding: '8px 32px 8px 12px',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                appearance: 'none',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>
            <span
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                color: mc.text,
                fontSize: 10,
              }}
            >
              ▼
            </span>
          </div>

          {/* URL input */}
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/api/books"
            style={{
              flex: 1,
              background: '#0d1117',
              border: '1px solid #30363d',
              borderRadius: 6,
              color: '#79c0ff',
              padding: '8px 12px',
              fontSize: 14,
              outline: 'none',
              fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
            }}
            onFocus={(e) => ((e.target as HTMLInputElement).style.borderColor = '#58a6ff')}
            onBlur={(e) => ((e.target as HTMLInputElement).style.borderColor = '#30363d')}
          />
        </div>

        {/* Method annotation */}
        <div
          style={{
            background: mc.bg,
            border: `1px solid ${mc.border}`,
            borderRadius: 6,
            padding: '8px 14px',
            marginBottom: showBody ? 12 : 16,
            fontSize: 13,
            color: '#c9d1d9',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 16 }}>
            {method === 'GET' && '📥'}
            {method === 'POST' && '📤'}
            {method === 'PUT' && '✏️'}
            {method === 'DELETE' && '🗑️'}
          </span>
          <div>
            <strong style={{ color: mc.text }}>{method}: </strong>
            <span>{METHOD_DESCRIPTIONS[method]}</span>
          </div>
        </div>

        {/* Body editor (POST / PUT only) */}
        {showBody && (
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#8b949e',
                marginBottom: 8,
              }}
            >
              Request Body (JSON)
            </label>
            <textarea
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              rows={8}
              spellCheck={false}
              style={{
                width: '100%',
                background: '#0d1117',
                border: '1px solid #30363d',
                borderRadius: 6,
                color: '#e6edf3',
                padding: '10px 12px',
                fontSize: 13,
                fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = '#58a6ff')}
              onBlur={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = '#30363d')}
            />
            <div style={{ fontSize: 11, color: '#8b949e', marginTop: 4 }}>
              The body contains the data you are sending to the server, formatted as JSON.
            </div>
          </div>
        )}

        {/* Send button */}
        <button
          onClick={sendRequest}
          disabled={loading}
          style={{
            background: loading ? '#21262d' : '#238636',
            border: '1px solid ' + (loading ? '#30363d' : '#2ea043'),
            borderRadius: 6,
            color: loading ? '#8b949e' : '#fff',
            padding: '10px 28px',
            fontSize: 15,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
            fontFamily: 'inherit',
            width: '100%',
          }}
          onMouseEnter={(e) => {
            if (!loading) (e.currentTarget as HTMLButtonElement).style.background = '#2ea043';
          }}
          onMouseLeave={(e) => {
            if (!loading) (e.currentTarget as HTMLButtonElement).style.background = '#238636';
          }}
        >
          {loading ? 'Sending...' : `Send ${method} Request`}
        </button>
      </div>

      {/* Request / Response panels */}
      <div>
        <RequestPanel request={lastRequest} />
        <div style={{ marginTop: 12 }}>
          <ResponsePanel response={lastResponse} loading={loading} />
        </div>
      </div>

      {/* HTTP Concepts Reference */}
      <div
        style={{
          background: '#161b22',
          border: '1px solid #30363d',
          borderRadius: 10,
          padding: '16px 20px',
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#8b949e',
            marginBottom: 14,
          }}
        >
          HTTP Concepts Reference
        </div>

        {/* Status codes */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ color: '#c9d1d9', fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
            Status Codes
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {STATUS_CONCEPTS.map(({ code, label, color, desc }) => (
              <div key={code} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span
                  style={{
                    background: `${color}22`,
                    border: `1px solid ${color}66`,
                    color,
                    borderRadius: 4,
                    padding: '1px 7px',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    minWidth: 36,
                    textAlign: 'center',
                  }}
                >
                  {code}
                </span>
                <span style={{ color: '#e6edf3', fontWeight: 500, minWidth: 90 }}>{label}</span>
                <span style={{ color: '#8b949e' }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Headers explanation */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ color: '#c9d1d9', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
            Headers
          </div>
          <div style={{ fontSize: 12, color: '#8b949e', lineHeight: 1.6 }}>
            Headers are metadata sent alongside the request or response. Common ones:
            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div>
                <code style={{ color: '#7ee787', fontFamily: 'monospace' }}>Content-Type</code>
                <span style={{ color: '#8b949e' }}> — tells the server the format of the body (e.g. </span>
                <code style={{ color: '#ffa657', fontFamily: 'monospace' }}>application/json</code>
                <span style={{ color: '#8b949e' }}>)</span>
              </div>
              <div>
                <code style={{ color: '#7ee787', fontFamily: 'monospace' }}>Accept</code>
                <span style={{ color: '#8b949e' }}> — tells the server what format the client wants back</span>
              </div>
              <div>
                <code style={{ color: '#7ee787', fontFamily: 'monospace' }}>Content-Length</code>
                <span style={{ color: '#8b949e' }}> — the size of the body in bytes</span>
              </div>
            </div>
          </div>
        </div>

        {/* JSON note */}
        <div>
          <div style={{ color: '#c9d1d9', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
            JSON Format
          </div>
          <div style={{ fontSize: 12, color: '#8b949e', lineHeight: 1.6 }}>
            JSON (JavaScript Object Notation) is the standard data format for APIs. Keys and string values are
            wrapped in double quotes. Numbers and booleans are unquoted. Example:
            <pre
              style={{
                background: '#0d1117',
                border: '1px solid #30363d',
                borderRadius: 6,
                padding: '10px',
                marginTop: 8,
                color: '#e6edf3',
                fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
                fontSize: 12,
                overflow: 'auto',
              }}
            >
{`{
  "title": "Dune",
  "author": "Frank Herbert",
  "year": 1965,
  "rating": 4.8
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
