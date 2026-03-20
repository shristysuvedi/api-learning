import { useState } from 'react';
import ApiExplorer from './components/ApiExplorer';
import BooksList from './components/BooksList';

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    background: #0d1117;
    color: #c9d1d9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    min-height: 100vh;
  }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-track { background: #0d1117; }
  ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: #484f58; }
  select option { background: #161b22; color: #c9d1d9; }
`;

export default function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  function handleMutate() {
    setRefreshTrigger((n) => n + 1);
  }

  return (
    <>
      <style>{globalStyles}</style>

      {/* Top header bar */}
      <header
        style={{
          background: '#161b22',
          borderBottom: '1px solid #30363d',
          padding: '16px 24px',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#e6edf3', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  background: 'linear-gradient(135deg, #58a6ff, #3fb950)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                API Learning Explorer
              </span>
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#8b949e' }}>
              See real HTTP requests &amp; responses as you interact with a live REST API
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <span
              style={{
                background: '#0d2a0d',
                border: '1px solid #238636',
                borderRadius: 20,
                padding: '4px 12px',
                fontSize: 12,
                color: '#3fb950',
                fontWeight: 500,
              }}
            >
              Backend: localhost:3001
            </span>
            <span
              style={{
                background: '#0d1e3d',
                border: '1px solid #1f6feb',
                borderRadius: 20,
                padding: '4px 12px',
                fontSize: 12,
                color: '#58a6ff',
                fontWeight: 500,
              }}
            >
              Frontend: localhost:5173
            </span>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1400, margin: '0 auto', padding: '24px' }}>

        {/* Learning note banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0d1e3d, #0d2a0d)',
            border: '1px solid #1f6feb44',
            borderRadius: 12,
            padding: '20px 24px',
            marginBottom: 24,
          }}
        >
          <h2 style={{ margin: '0 0 10px', fontSize: 16, color: '#e6edf3' }}>
            What is a REST API?
          </h2>
          <div style={{ color: '#8b949e', fontSize: 14, lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ margin: 0 }}>
              A <strong style={{ color: '#58a6ff' }}>REST API</strong> (Representational State Transfer Application Programming Interface) is a
              way for two computer programs to talk to each other over the internet using standard HTTP rules.
              When you use an app — booking a flight, checking the weather, posting a photo — your app is almost
              certainly calling an API in the background.
            </p>
            <p style={{ margin: 0 }}>
              Every API call has two parts: the{' '}
              <strong style={{ color: '#3fb950' }}>request</strong> (what you ask for, including the method, URL, headers, and optional body data)
              and the{' '}
              <strong style={{ color: '#d29922' }}>response</strong> (what the server sends back, including a status code and body).
              This explorer lets you see both in real time.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 4 }}>
              {[
                { method: 'GET', desc: 'Read data', color: '#3fb950' },
                { method: 'POST', desc: 'Create data', color: '#58a6ff' },
                { method: 'PUT', desc: 'Update data', color: '#d29922' },
                { method: 'DELETE', desc: 'Remove data', color: '#f85149' },
              ].map(({ method, desc, color }) => (
                <div
                  key={method}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#0d1117',
                    border: '1px solid #30363d',
                    borderRadius: 6,
                    padding: '6px 12px',
                    fontSize: 13,
                  }}
                >
                  <span style={{ color, fontWeight: 700, fontFamily: 'monospace' }}>{method}</span>
                  <span style={{ color: '#8b949e' }}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Two-panel layout */}
        <div
          style={{
            display: 'flex',
            gap: 24,
            alignItems: 'flex-start',
          }}
        >
          {/* Left panel — API Playground (40%) */}
          <div style={{ flex: '0 0 40%', minWidth: 0 }}>
            <div
              style={{
                background: '#161b22',
                border: '1px solid #30363d',
                borderRadius: 12,
                padding: '20px',
                position: 'sticky',
                top: 85,
                maxHeight: 'calc(100vh - 105px)',
                overflowY: 'auto',
              }}
            >
              <h2
                style={{
                  margin: '0 0 18px',
                  fontSize: 16,
                  color: '#e6edf3',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  paddingBottom: 12,
                  borderBottom: '1px solid #30363d',
                }}
              >
                API Playground
                <span style={{ fontSize: 12, color: '#8b949e', fontWeight: 400 }}>
                  — build &amp; fire requests
                </span>
              </h2>
              <ApiExplorer onMutate={handleMutate} />
            </div>
          </div>

          {/* Right panel — Books list (60%) */}
          <div style={{ flex: '0 0 calc(60% - 24px)', minWidth: 0 }}>
            <div
              style={{
                background: '#161b22',
                border: '1px solid #30363d',
                borderRadius: 12,
                padding: '20px',
              }}
            >
              <h2
                style={{
                  margin: '0 0 18px',
                  fontSize: 16,
                  color: '#e6edf3',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  paddingBottom: 12,
                  borderBottom: '1px solid #30363d',
                }}
              >
                Books
                <span style={{ fontSize: 12, color: '#8b949e', fontWeight: 400 }}>
                  — live data from the API
                </span>
              </h2>
              <BooksList refreshTrigger={refreshTrigger} />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          marginTop: 48,
          borderTop: '1px solid #21262d',
          padding: '20px 24px',
          textAlign: 'center',
          color: '#484f58',
          fontSize: 12,
        }}
      >
        API Learning Explorer — Built with React + Vite (frontend) and Express + TypeScript + SQLite (backend)
      </footer>
    </>
  );
}
