// React is in scope via react-jsx transform
import { ResponseInfo } from '../api';

interface Props {
  response: ResponseInfo | null;
  loading: boolean;
}

const darkPanel: React.CSSProperties = {
  background: '#0d1117',
  borderRadius: 8,
  padding: '16px',
  fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
  fontSize: 13,
  color: '#c9d1d9',
  minHeight: 120,
  overflowX: 'auto',
};

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#8b949e',
  marginBottom: 8,
  display: 'block',
};

const STATUS_EXPLANATIONS: Record<number, string> = {
  200: 'OK — Request succeeded. The response body contains the requested data.',
  201: 'Created — A new resource was successfully created.',
  204: 'No Content — Request succeeded but there is nothing to return (common for DELETE).',
  400: 'Bad Request — The server could not understand the request due to invalid syntax or missing fields.',
  404: 'Not Found — The requested resource does not exist on the server.',
  500: 'Internal Server Error — The server encountered an unexpected error.',
};

function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return '#3fb950';
  if (status >= 400 && status < 500) return '#f85149';
  if (status >= 500) return '#ff7b72';
  return '#d29922';
}

function formatJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export default function ResponsePanel({ response, loading }: Props) {
  if (loading) {
    return (
      <div style={darkPanel}>
        <span style={labelStyle}>Response</span>
        <div style={{ color: '#58a6ff', fontStyle: 'italic' }}>Sending request...</div>
      </div>
    );
  }

  if (!response) {
    return (
      <div style={darkPanel}>
        <span style={labelStyle}>Response</span>
        <div style={{ color: '#484f58', fontStyle: 'italic' }}>
          The server response will appear here after you send a request.
        </div>
      </div>
    );
  }

  const statusColor = getStatusColor(response.status);
  const explanation = STATUS_EXPLANATIONS[response.status] ?? `HTTP ${response.status} — ${response.statusText}`;
  const formatted = formatJson(response.body);

  return (
    <div style={darkPanel}>
      <span style={labelStyle}>Response</span>

      {/* Status line */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
        <span
          style={{
            background: statusColor,
            color: '#000',
            borderRadius: 4,
            padding: '2px 10px',
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          {response.status}
        </span>
        <span style={{ color: statusColor, fontWeight: 600 }}>{response.statusText}</span>
        <span style={{ color: '#8b949e', fontSize: 12 }}>{response.time_ms} ms</span>
      </div>

      {/* Status explanation */}
      <div
        style={{
          background: '#161b22',
          border: `1px solid ${statusColor}44`,
          borderLeft: `3px solid ${statusColor}`,
          borderRadius: 4,
          padding: '8px 12px',
          marginBottom: 12,
          color: '#c9d1d9',
          fontSize: 12,
        }}
      >
        {explanation}
      </div>

      {/* Response headers */}
      <div style={{ marginBottom: 10 }}>
        <div style={labelStyle}>Response Headers</div>
        {Object.entries(response.headers).map(([key, val]) => (
          <div key={key} style={{ marginBottom: 2 }}>
            <span style={{ color: '#7ee787' }}>{key}</span>
            <span style={{ color: '#8b949e' }}>: </span>
            <span style={{ color: '#ffa657' }}>{val}</span>
          </div>
        ))}
      </div>

      {/* Body */}
      <div>
        <div style={labelStyle}>Response Body</div>
        <pre
          style={{
            margin: 0,
            background: '#161b22',
            padding: '12px',
            borderRadius: 6,
            overflowX: 'auto',
            color: '#e6edf3',
            border: '1px solid #30363d',
            maxHeight: 320,
            overflowY: 'auto',
          }}
        >
          {formatted}
        </pre>
      </div>
    </div>
  );
}
