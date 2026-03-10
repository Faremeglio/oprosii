import React, { useState, useRef } from 'react';

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    background: 'radial-gradient(ellipse at 20% 50%, rgba(124,109,250,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(78,205,196,0.05) 0%, transparent 50%)',
  },
  wordmark: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(32px, 6vw, 64px)',
    letterSpacing: '-1px',
    color: 'var(--text)',
    lineHeight: 1,
    textAlign: 'center',
    marginBottom: 8,
  },
  accent: { color: 'var(--accent-bright)' },
  subtitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
    color: 'var(--text3)',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 48,
  },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: '40px',
    width: '100%',
    maxWidth: 520,
    boxShadow: '0 32px 64px rgba(0,0,0,0.4)',
  },
  dropzone: {
    border: '1.5px dashed var(--border2)',
    borderRadius: 12,
    padding: '48px 32px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.25s',
    marginBottom: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  dropzoneActive: {
    borderColor: 'var(--accent)',
    background: 'var(--accent-glow)',
  },
  dropzoneIcon: { fontSize: 40, marginBottom: 12, display: 'block' },
  dropzoneTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--text)',
    marginBottom: 6,
  },
  dropzoneSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
    color: 'var(--text3)',
  },
  label: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: 'var(--text3)',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    marginBottom: 8,
    display: 'block',
  },
  apiInput: {
    width: '100%',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    padding: '12px 16px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 13,
    outline: 'none',
    borderRadius: 8,
    transition: 'border-color 0.2s',
    marginBottom: 24,
  },
  btn: {
    width: '100%',
    background: 'var(--accent)',
    border: 'none',
    color: 'white',
    padding: '14px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: '1px',
    cursor: 'pointer',
    borderRadius: 8,
    transition: 'all 0.2s',
    boxShadow: '0 0 24px rgba(124,109,250,0.3)',
  },
  hint: {
    marginTop: 24,
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderLeft: '3px solid var(--teal)',
    borderRadius: '0 8px 8px 0',
    padding: '16px 20px',
  },
  hintTitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: 'var(--teal)',
    letterSpacing: '2px',
    marginBottom: 8,
  },
  hintText: {
    fontSize: 13,
    color: 'var(--text3)',
    lineHeight: 1.7,
  },
  code: {
    background: 'var(--surface3)',
    padding: '2px 6px',
    borderRadius: 4,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: 'var(--accent-bright)',
  },
  error: {
    background: 'rgba(255,107,107,0.1)',
    border: '1px solid rgba(255,107,107,0.3)',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: 13,
    color: 'var(--coral)',
    marginTop: 16,
  },
  selectedFile: {
    background: 'rgba(124,109,250,0.1)',
    border: '1px solid rgba(124,109,250,0.3)',
    borderRadius: 8,
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    fontSize: 13,
    color: 'var(--accent-bright)',
  }
};

export default function UploadScreen({ onFile, apiKey, setApiKey }) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  const validate = (file, key) => {
    if (!file) { setError('Выберите файл'); return false; }
    if (!key || !key.startsWith('sk-')) { setError('Введите корректный API ключ Anthropic (начинается с sk-)'); return false; }
    setError('');
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setSelectedFile(f);
  };

  const handleSubmit = () => {
    if (validate(selectedFile, apiKey)) {
      onFile(selectedFile, apiKey);
    }
  };

  return (
    <div style={styles.container}>
      <div style={{ animation: 'fadeUp 0.6s ease both' }}>
        <div style={styles.wordmark}>
          Courier<span style={styles.accent}>Insight</span>
        </div>
        <div style={styles.subtitle}>Операционный анализ · AI Engine</div>
      </div>

      <div style={{ ...styles.card, animation: 'fadeUp 0.6s 0.1s ease both' }}>
        {/* DROPZONE */}
        <div
          style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneActive : {}) }}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span style={styles.dropzoneIcon}>{dragging ? '📂' : '📊'}</span>
          <div style={styles.dropzoneTitle}>
            {dragging ? 'Отпустите файл' : 'Загрузите Excel-файл'}
          </div>
          <div style={styles.dropzoneSub}>.xlsx / .xls — несколько листов поддерживаются</div>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls"
            style={{ display: 'none' }}
            onChange={e => setSelectedFile(e.target.files[0])}
          />
        </div>

        {selectedFile && (
          <div style={styles.selectedFile}>
            <span>📄</span>
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedFile.name}
            </span>
            <span style={{ fontSize: 11, opacity: 0.6 }}>
              {(selectedFile.size / 1024).toFixed(0)} KB
            </span>
          </div>
        )}

        {/* API KEY */}
        <label style={styles.label}>Anthropic API Key</label>
        <input
          style={styles.apiInput}
          type="password"
          placeholder="sk-ant-api03-..."
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />

        <button
          style={styles.btn}
          onClick={handleSubmit}
          onMouseEnter={e => e.target.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.target.style.transform = 'none'}
        >
          Запустить анализ →
        </button>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.hint}>
          <div style={styles.hintTitle}>// СТРУКТУРА ФАЙЛА</div>
          <div style={styles.hintText}>
            Лист <span style={styles.code}>Комментарии</span>: дата, город, текст, тип курьера<br />
            Лист <span style={styles.code}>Опросы</span>: вопрос, ответ, регион, дата<br />
            ИИ сам определит структуру любых столбцов
          </div>
        </div>
      </div>
    </div>
  );
}
