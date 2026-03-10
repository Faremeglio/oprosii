import React, { useEffect, useRef } from 'react';

export default function LoadingScreen({ state }) {
  const logRef = useRef();
  
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [state.logs]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 32,
      padding: 40,
      background: 'radial-gradient(ellipse at center, rgba(124,109,250,0.06) 0%, transparent 70%)',
    }}>
      {/* Spinner */}
      <div style={{ position: 'relative', width: 80, height: 80 }}>
        <div style={{
          position: 'absolute', inset: 0,
          border: '2px solid var(--border)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          border: '2px solid transparent',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 8,
          border: '1px solid transparent',
          borderTopColor: 'var(--teal)',
          borderRadius: '50%',
          animation: 'spin 1.5s linear infinite reverse',
        }} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontFamily: "'Syne', sans-serif",
          fontWeight: 800,
          fontSize: 28,
          letterSpacing: '-0.5px',
          marginBottom: 8,
          color: 'var(--text)',
        }}>
          Анализирую данные
        </div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12,
          color: 'var(--text3)',
          letterSpacing: '1px',
        }}>
          {state.status}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ width: 360, maxWidth: '100%' }}>
        <div style={{
          height: 4,
          background: 'var(--surface2)',
          borderRadius: 2,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: state.progress + '%',
            background: 'linear-gradient(90deg, var(--accent), var(--teal))',
            borderRadius: 2,
            transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
            boxShadow: '0 0 12px var(--accent)',
          }} />
        </div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
          color: 'var(--text3)',
          marginTop: 8,
          textAlign: 'right',
        }}>
          {state.progress}%
        </div>
      </div>

      {/* Log */}
      <div
        ref={logRef}
        style={{
          width: 480,
          maxWidth: '100%',
          maxHeight: 160,
          overflowY: 'auto',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          padding: '16px 20px',
        }}
      >
        {state.logs.map(log => (
          <div key={log.id} style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: 'var(--text3)',
            lineHeight: 2,
            animation: 'fadeUp 0.3s ease both',
          }}>
            {log.text}
          </div>
        ))}
      </div>
    </div>
  );
}
