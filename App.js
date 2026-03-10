import React, { useState, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import './index.css';
import UploadScreen from './components/UploadScreen';
import LoadingScreen from './components/LoadingScreen';
import Dashboard from './components/Dashboard';

export default function App() {
  const [screen, setScreen] = useState('upload'); // upload | loading | dashboard
  const [loadingState, setLoadingState] = useState({ progress: 0, status: '', logs: [] });
  const [allSheets, setAllSheets] = useState({}); // { sheetName: [rows] }
  const [analysis, setAnalysis] = useState(null);
  const [fileName, setFileName] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('cie_api_key') || '');

  const addLog = (msg) => setLoadingState(s => ({
    ...s,
    logs: [...s.logs, { id: Date.now() + Math.random(), text: msg }]
  }));

  const setProgress = (progress, status) => setLoadingState(s => ({ ...s, progress, status }));

  const handleFile = useCallback(async (file, key) => {
    if (!file) return;

    // Save API key
    localStorage.setItem('cie_api_key', key);

    setFileName(file.name);
    setLoadingState({ progress: 0, status: 'Читаю файл...', logs: [] });
    setScreen('loading');

    try {
      // Parse Excel
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array', cellDates: true });

      const sheets = {};
      wb.SheetNames.forEach(name => {
        const ws = wb.Sheets[name];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (rows.length > 0) sheets[name] = rows;
      });

      if (Object.keys(sheets).length === 0) throw new Error('Файл пустой');

      setAllSheets(sheets);
      setProgress(20, `Загружено ${wb.SheetNames.length} листов`);
      addLog(`✓ Файл прочитан: ${wb.SheetNames.length} листов`);

      const totalRows = Object.values(sheets).reduce((s, r) => s + r.length, 0);
      addLog(`✓ Строк всего: ${totalRows}`);
      setProgress(30, 'Подготавливаю данные...');

      // Prepare sample for AI
      const sample = buildSample(sheets);
      setProgress(40, 'Отправляю на анализ ИИ...');
      addLog('→ Отправляю данные в Claude API...');

      const result = await analyzeWithClaude(key, sample, sheets);
      addLog('✓ Анализ получен');
      setProgress(90, 'Строю дашборд...');

      await sleep(400);
      setAnalysis(result);
      setProgress(100, 'Готово!');
      await sleep(300);
      setScreen('dashboard');

    } catch (err) {
      addLog(`✗ Ошибка: ${err.message}`);
      setProgress(0, 'Ошибка: ' + err.message);
      await sleep(3000);
      setScreen('upload');
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh' }}>
      {screen === 'upload' && (
        <UploadScreen onFile={handleFile} apiKey={apiKey} setApiKey={setApiKey} />
      )}
      {screen === 'loading' && (
        <LoadingScreen state={loadingState} />
      )}
      {screen === 'dashboard' && analysis && (
        <Dashboard
          analysis={analysis}
          sheets={allSheets}
          fileName={fileName}
          onReset={() => setScreen('upload')}
        />
      )}
    </div>
  );
}

// ─── HELPERS ────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function buildSample(sheets) {
  const result = {};
  Object.entries(sheets).forEach(([name, rows]) => {
    const sample = rows.length <= 80 ? rows : sampleEvenly(rows, 80);
    result[name] = {
      columns: Object.keys(rows[0] || {}),
      totalRows: rows.length,
      sample
    };
  });
  return result;
}

function sampleEvenly(arr, n) {
  const step = Math.max(1, Math.floor(arr.length / n));
  return arr.filter((_, i) => i % step === 0).slice(0, n);
}

async function analyzeWithClaude(apiKey, sample, sheets) {
  const totalRows = Object.values(sheets).reduce((s, r) => s + r.length, 0);

  const prompt = `Ты — аналитик операций курьерской доставки. Проанализируй данные фидбэка курьеров из нескольких листов Excel.

ДАННЫЕ (выборка из ${totalRows} строк):
${JSON.stringify(sample, null, 1)}

Верни ТОЛЬКО валидный JSON (без markdown, без объяснений):
{
  "summary": "3-5 предложений: самые важные инсайты, что срочно, что системно",
  "totalRows": ${totalRows},
  "sheetsInfo": [
    {"name": "имя листа", "type": "comments|survey|mixed", "description": "что за данные"}
  ],
  "topics": [
    {
      "name": "тема",
      "emoji": "подходящий эмодзи",
      "count": <число>,
      "pct": <0-100>,
      "delta": <число, может быть 0>,
      "severity": "critical|high|medium|low",
      "color": "#hexцвет"
    }
  ],
  "sentiment": { "negative": <0-100>, "neutral": <0-100>, "positive": <0-100> },
  "signals": [
    {
      "title": "название проблемы",
      "type": "critical|growing|new|stable|positive",
      "pct": <0-100>,
      "delta": "+X% / -X% / стабильно",
      "quote": "типичная цитата из данных",
      "description": "1-2 предложения что происходит и почему важно",
      "recommendation": "конкретное действие"
    }
  ],
  "cityBreakdown": [
    {"city": "название", "count": <число>, "topIssue": "главная проблема"}
  ],
  "newTopicsCount": <число>,
  "topTopic": "название топ темы",
  "topTopicPct": <0-100>,
  "dateRange": "диапазон дат или null",
  "surveyInsights": [
    {"question": "вопрос из опроса", "insight": "ключевой инсайт из ответов"}
  ]
}`;

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error?.message || `API Error ${resp.status}`);
  }

  const data = await resp.json();
  const text = data.content.map(c => c.text || '').join('');
  const clean = text.replace(/```json\n?|```/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    // Try to extract JSON
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Не удалось разобрать ответ API');
  }
}
