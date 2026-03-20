import { CSSProperties } from 'react';
import { RequestInfo } from '../api';

interface Props {
  request: RequestInfo | null;
}

const darkPanel: CSSProperties = {
  background: '#0d1117',
  borderRadius: 8,
  padding: '16px',
  fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
  fontSize: 13,
  color: '#c9d1d9',
  minHeight: 120,
  overflowX: 'auto',
};

const labelStyle: CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#8b949e',
  marginBottom: 8,
  display: 'block',
};

const methodColors: Record<string, string> = {
  GET: '#3fb950',
  POST: '#58a6ff',
  PUT: '#d29922',
  DELETE: '#f85149',
};

export default function RequestPanel({ request }: Props) {
  if (!request) {
    return (
      <div style={darkPanel}>
        <span style={labelStyle}>Request</span>
        <div style={{ color: '#484f58', fontStyle: 'italic' }}>
          No request sent yet. Choose an example or build your own above, then click "Send Request".
        </div>
      </div>
    );
  }

  const methodColor = methodColors[request.method] ?? '#c9d1d9';

  return (
    <div style={darkPanel}>
      <span style={labelStyle}>Request</span>

      {/* Request line */}
      <div style={{ marginBottom: 10 }}>
        <span style={{ color: methodColor, fontWeight: 700, marginRight: 10 }}>{request.method}</span>
        <span style={{ color: '#79c0ff' }}>{request.url}</span>
        <span style={{ color: '#8b949e', marginLeft: 10 }}>HTTP/1.1</span>
      </div>

      {/* Headers */}
      <div style={{ marginBottom: 10 }}>
        {Object.entries(request.headers).map(([key, val]) => (
          <div key={key}>
            <span style={{ color: '#7ee787' }}>{key}</span>
            <span style={{ color: '#8b949e' }}>: </span>
            <span style={{ color: '#ffa657' }}>{val}</span>
          </div>
        ))}
      </div>

      {/* Body */}
      {request.body && (
        <div>
          <div style={{ ...labelStyle, marginTop: 8 }}>Body</div>
          <pre
            style={{
              margin: 0,
              background: '#161b22',
              padding: '12px',
              borderRadius: 6,
              overflowX: 'auto',
              color: '#e6edf3',
              border: '1px solid #30363d',
            }}
          >
            {request.body}
          </pre>
        </div>
      )}

      {!request.body && (
        <div style={{ color: '#484f58', fontStyle: 'italic', fontSize: 12 }}>(no request body)</div>
      )}
    </div>
  );
}
