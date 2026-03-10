import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// ─── TOKENS ─────────────────────────────────────────────────────────────────
const T = {
  surface: 'var(--surface)',
  surface2: 'var(--surface2)',
  surface3: 'var(--surface3)',
  border: 'var(--border)',
  border2: 'var(--border2)',
  accent: 'var(--accent)',
  accentB: 'var(--accent-bright)',
  teal: 'var(--teal)',
  coral: 'var(--coral)',
  gold: 'var(--gold)',
  text: 'var(--text)',
  text2: 'var(--text2)',
  text3: 'var(--text3)',
};

// ─── SMALL HELPERS ──────────────────────────────────────────────────────────
const Panel = ({ children, style }) => (
  <div style={{
    background: T.surface,
    border: `1px solid ${T.border}`,
    borderRadius: 12,
    overflow: 'hidden',
    ...style,
  }}>
    {children}
  </div>
);

const PanelHead = ({ title, sub }) => (
  <div style={{
    padding: '16px 24px',
    borderBottom: `1px solid ${T.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  }}>
    <div style={{
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 11,
      color: T.text3,
      letterSpacing: '2px',
      textTransform: 'uppercase',
    }}>{title}</div>
    {sub && <div style={{ fontSize: 12, color: T.text3 }}>{sub}</div>}
  </div>
);

const Chip = ({ label, color = T.accent }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 10px',
    borderRadius: 20,
    background: color + '20',
    color,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '1px',
    fontWeight: 500,
  }}>
    {label}
  </span>
);

// ─── SIGNAL TYPE CONFIG ──────────────────────────────────────────────────────
const SIGNAL_CFG = {
  critical: { label: 'КРИТИЧНО', color: 'var(--coral)', bg: 'rgba(255,107,107,0.08)', border: 'rgba(255,107,107,0.3)', icon: '🔴' },
  growing:  { label: 'РАСТЁТ',   color: 'var(--gold)',  bg: 'rgba(245,200,66,0.08)',  border: 'rgba(245,200,66,0.3)',  icon: '📈' },
  new:      { label: 'НОВАЯ',    color: 'var(--accent-bright)', bg: 'rgba(165,148,255,0.08)', border: 'rgba(165,148,255,0.3)', icon: '✨' },
  stable:   { label: 'СТАБИЛЬНО', color: T.text3, bg: T.surface2, border: T.border, icon: '→' },
  positive: { label: 'ПОЗИТИВ',  color: 'var(--teal)', bg: 'rgba(78,205,196,0.08)', border: 'rgba(78,205,196,0.3)', icon: '✓' },
};

// ─── MAIN DASHBOARD ─────────────────────────────────────────────────────────
export default function Dashboard({ analysis: r, sheets, fileName, onReset }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({});
  const [activeSheet, setActiveSheet] = useState(Object.keys(sheets)[0]);
  const [searchText, setSearchText] = useState('');

  // Derive filter columns from active sheet
  const sheetData = sheets[activeSheet] || [];
  const cols = useMemo(() => sheetData.length ? Object.keys(sheetData[0]) : [], [sheetData]);

  const filterCols = useMemo(() => cols.filter(c => {
    const vals = [...new Set(sheetData.map(r => String(r[c])).filter(Boolean))];
    return vals.length >= 2 && vals.length <= 80;
  }).slice(0, 5), [cols, sheetData]);

  const filteredRows = useMemo(() => {
    let rows = sheetData;
    Object.entries(filters).forEach(([col, val]) => {
      if (val) rows = rows.filter(r => String(r[col]) === val);
    });
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      rows = rows.filter(r => cols.some(c => String(r[c]).toLowerCase().includes(q)));
    }
    return rows;
  }, [sheetData, filters, searchText, cols]);

  const totalRows = Object.values(sheets).reduce((s, r) => s + r.length, 0);

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Syne', sans-serif" }}>
      {/* TOP NAV */}
      <nav style={{
        padding: '0 32px',
        borderBottom: `1px solid ${T.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 60,
        background: T.surface,
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
            Courier<span style={{ color: T.accentB }}>Insight</span>
          </div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: T.text3,
            background: T.surface2,
            padding: '3px 10px',
            borderRadius: 20,
            border: `1px solid ${T.border}`,
          }}>
            {fileName}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {['overview', 'signals', 'topics', 'data'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: activeTab === tab ? T.surface2 : 'transparent',
                border: activeTab === tab ? `1px solid ${T.border2}` : '1px solid transparent',
                color: activeTab === tab ? T.text : T.text3,
                padding: '6px 16px',
                fontFamily: "'Syne', sans-serif",
                fontSize: 13,
                fontWeight: activeTab === tab ? 600 : 400,
                cursor: 'pointer',
                borderRadius: 8,
                transition: 'all 0.15s',
              }}
            >
              {{ overview: 'Обзор', signals: 'Сигналы', topics: 'Темы', data: 'Данные' }[tab]}
            </button>
          ))}
        </div>

        <button
          onClick={onReset}
          style={{
            background: 'transparent',
            border: `1px solid ${T.border}`,
            color: T.text3,
            padding: '6px 16px',
            fontFamily: "'Syne', sans-serif",
            fontSize: 13,
            cursor: 'pointer',
            borderRadius: 8,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.target.style.borderColor = T.accent}
          onMouseLeave={e => e.target.style.borderColor = T.border}
        >
          ← Новый файл
        </button>
      </nav>

      <div style={{ padding: '32px', maxWidth: 1400, margin: '0 auto' }}>
        {activeTab === 'overview' && <OverviewTab r={r} totalRows={totalRows} sheets={sheets} />}
        {activeTab === 'signals' && <SignalsTab r={r} />}
        {activeTab === 'topics' && <TopicsTab r={r} />}
        {activeTab === 'data' && (
          <DataTab
            sheets={sheets}
            activeSheet={activeSheet}
            setActiveSheet={setActiveSheet}
            filterCols={filterCols}
            filters={filters}
            setFilters={setFilters}
            searchText={searchText}
            setSearchText={setSearchText}
            filteredRows={filteredRows}
            cols={cols}
            sheetData={sheetData}
          />
        )}
      </div>
    </div>
  );
}

// ─── OVERVIEW TAB ────────────────────────────────────────────────────────────
function OverviewTab({ r, totalRows, sheets }) {
  const sentData = [
    { name: 'Негатив', value: r.sentiment?.negative || 0, color: 'var(--coral)' },
    { name: 'Нейтрально', value: r.sentiment?.neutral || 0, color: 'var(--text3)' },
    { name: 'Позитив', value: r.sentiment?.positive || 0, color: 'var(--teal)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Summary Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124,109,250,0.12) 0%, rgba(78,205,196,0.05) 100%)',
        border: `1px solid ${T.border}`,
        borderTop: `3px solid ${T.accentB}`,
        borderRadius: 12,
        padding: '28px 32px',
        animation: 'fadeUp 0.5s ease both',
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          color: T.accentB,
          letterSpacing: '3px',
          marginBottom: 12,
        }}>
          // ОПЕРАЦИОННЫЕ СИГНАЛЫ
        </div>
        <div style={{ fontSize: 15, lineHeight: 1.8, color: T.text, whiteSpace: 'pre-wrap' }}>
          {r.summary}
        </div>
        {r.dateRange && (
          <div style={{ marginTop: 12, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: T.text3 }}>
            Период: {r.dateRange}
          </div>
        )}
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, animation: 'fadeUp 0.5s 0.1s ease both' }}>
        {[
          { label: 'Всего записей', value: totalRows.toLocaleString('ru'), sub: `${Object.keys(sheets).length} листов`, color: T.accentB },
          { label: 'Топ проблема', value: r.topTopic || '—', sub: `${r.topTopicPct || 0}% упоминаний`, color: T.gold, small: true },
          { label: 'Негативных', value: `${r.sentiment?.negative || 0}%`, sub: 'от всего фидбэка', color: T.coral },
          { label: 'Новых тем', value: r.newTopicsCount || 0, sub: 'за период', color: T.teal },
        ].map((m, i) => (
          <div key={i} style={{
            background: T.surface,
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            padding: '24px',
            transition: 'border-color 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = m.color}
            onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
          >
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              color: T.text3,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}>
              {m.label}
            </div>
            <div style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: m.small ? 22 : 40,
              lineHeight: 1,
              color: m.color,
              letterSpacing: m.small ? 0 : '-1px',
              marginBottom: 8,
            }}>
              {m.value}
            </div>
            <div style={{ fontSize: 12, color: T.text3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Two-col: topics + sentiment */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, animation: 'fadeUp 0.5s 0.2s ease both' }}>
        {/* Topics bar chart */}
        <Panel>
          <PanelHead title="// Топ темы" />
          <div style={{ padding: '24px', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(r.topics || []).slice(0, 7).map(t => ({ name: t.name, value: t.pct, fill: t.color || T.accent }))}
                layout="vertical"
                margin={{ left: 0, right: 20 }}
              >
                <XAxis type="number" tickFormatter={v => v + '%'} tick={{ fill: T.text3, fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fill: T.text2, fontSize: 12, fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{ background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: 12 }}
                  formatter={v => [v + '%', 'Доля']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {(r.topics || []).slice(0, 7).map((t, i) => (
                    <Cell key={i} fill={t.color || T.accent} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Sentiment */}
        <Panel>
          <PanelHead title="// Тональность" />
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <PieChart width={180} height={180}>
              <Pie data={sentData} cx={90} cy={90} innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                {sentData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: 12 }}
                formatter={v => [v + '%']}
              />
            </PieChart>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sentData.map(s => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 13, color: T.text2 }}>{s.name}</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 600, color: s.color }}>
                    {s.value}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      {/* Survey insights */}
      {r.surveyInsights?.length > 0 && (
        <Panel style={{ animation: 'fadeUp 0.5s 0.3s ease both' }}>
          <PanelHead title="// Инсайты из опросов" />
          <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
            {r.surveyInsights.map((si, i) => (
              <div key={i} style={{
                background: T.surface2,
                border: `1px solid ${T.border}`,
                borderLeft: `3px solid ${T.teal}`,
                borderRadius: '0 8px 8px 0',
                padding: '14px 16px',
              }}>
                <div style={{ fontSize: 12, color: T.text3, marginBottom: 6, fontStyle: 'italic' }}>{si.question}</div>
                <div style={{ fontSize: 13, color: T.text, lineHeight: 1.5 }}>{si.insight}</div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* City breakdown */}
      {r.cityBreakdown?.length > 0 && (
        <Panel style={{ animation: 'fadeUp 0.5s 0.35s ease both' }}>
          <PanelHead title="// По городам" />
          <div style={{ padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {r.cityBreakdown.map((c, i) => (
              <div key={i} style={{
                background: T.surface2,
                border: `1px solid ${T.border}`,
                borderRadius: 8,
                padding: '12px 16px',
                minWidth: 150,
              }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{c.city}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: T.text3 }}>{c.count} записей</div>
                {c.topIssue && <div style={{ fontSize: 12, color: T.coral, marginTop: 4 }}>{c.topIssue}</div>}
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

// ─── SIGNALS TAB ─────────────────────────────────────────────────────────────
function SignalsTab({ r }) {
  const [filter, setFilter] = useState('all');
  const signals = r.signals || [];
  const filtered = filter === 'all' ? signals : signals.filter(s => s.type === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['all', 'critical', 'growing', 'new', 'stable', 'positive'].map(t => {
          const cfg = SIGNAL_CFG[t] || { label: 'ВСЕ', color: T.accentB };
          const active = filter === t;
          return (
            <button
              key={t}
              onClick={() => setFilter(t)}
              style={{
                background: active ? cfg.color + '20' : T.surface,
                border: `1px solid ${active ? cfg.color : T.border}`,
                color: active ? cfg.color : T.text3,
                padding: '6px 16px',
                fontFamily: "'Syne', sans-serif",
                fontWeight: active ? 600 : 400,
                fontSize: 13,
                cursor: 'pointer',
                borderRadius: 20,
                transition: 'all 0.15s',
              }}
            >
              {t === 'all' ? 'Все' : cfg.label}
            </button>
          );
        })}
      </div>

      {filtered.map((s, i) => {
        const cfg = SIGNAL_CFG[s.type] || SIGNAL_CFG.stable;
        return (
          <div key={i} style={{
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
            borderLeft: `4px solid ${cfg.color}`,
            borderRadius: '0 12px 12px 0',
            padding: '24px 28px',
            animation: `fadeUp 0.4s ${i * 0.05}s ease both`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <Chip label={`${cfg.icon} ${cfg.label}`} color={cfg.color} />
              <div style={{ fontWeight: 700, fontSize: 17 }}>{s.title}</div>
            </div>
            <div style={{ display: 'flex', gap: 20, marginBottom: 12, flexWrap: 'wrap' }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: T.text3 }}>
                Доля: <span style={{ color: T.text }}>{s.pct}%</span>
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: T.text3 }}>
                Динамика: <span style={{ color: cfg.color }}>{s.delta}</span>
              </div>
            </div>
            <div style={{ fontSize: 14, color: T.text2, lineHeight: 1.6, marginBottom: 12 }}>{s.description}</div>
            {s.quote && (
              <div style={{
                fontStyle: 'italic',
                fontSize: 13,
                color: T.text3,
                borderLeft: `2px solid ${T.border2}`,
                paddingLeft: 14,
                marginBottom: 12,
                lineHeight: 1.6,
              }}>
                "{s.quote}"
              </div>
            )}
            {s.recommendation && (
              <div style={{
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${T.border}`,
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
                color: T.teal,
              }}>
                💡 {s.recommendation}
              </div>
            )}
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', color: T.text3, padding: 60, fontSize: 14 }}>
          Нет сигналов этого типа
        </div>
      )}
    </div>
  );
}

// ─── TOPICS TAB ──────────────────────────────────────────────────────────────
function TopicsTab({ r }) {
  const topics = (r.topics || []).sort((a, b) => b.pct - a.pct);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Panel>
        <PanelHead title="// Все темы" sub={`${topics.length} категорий`} />
        <div style={{ padding: '24px' }}>
          {topics.map((t, i) => {
            const color = t.color || T.accent;
            const deltaSign = t.delta > 0 ? '+' : '';
            const deltaColor = t.delta > 0 ? T.coral : t.delta < 0 ? T.teal : T.text3;
            const sevColor = { critical: T.coral, high: T.gold, medium: T.accentB, low: T.text3 }[t.severity] || T.text3;
            return (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 0',
                borderBottom: i < topics.length - 1 ? `1px solid ${T.border}` : 'none',
                animation: `fadeUp 0.4s ${i * 0.04}s ease both`,
              }}>
                <div style={{ fontSize: 20, width: 32, textAlign: 'center' }}>{t.emoji || '📌'}</div>
                <div style={{ flex: '0 0 140px', fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                <div style={{ flex: 1, height: 8, background: T.surface2, borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: t.pct + '%',
                    background: color,
                    borderRadius: 4,
                    opacity: 0.8,
                    transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
                  }} />
                </div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 14,
                  fontWeight: 600,
                  color,
                  minWidth: 48,
                  textAlign: 'right',
                }}>
                  {t.pct}%
                </div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  color: deltaColor,
                  minWidth: 50,
                  textAlign: 'right',
                }}>
                  {t.delta !== 0 ? `${deltaSign}${t.delta}%` : '—'}
                </div>
                <Chip label={t.severity || 'low'} color={sevColor} />
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

// ─── DATA TAB ────────────────────────────────────────────────────────────────
function DataTab({ sheets, activeSheet, setActiveSheet, filterCols, filters, setFilters, searchText, setSearchText, filteredRows, cols, sheetData }) {
  const MAX_DISPLAY = 300;
  const displayRows = filteredRows.slice(0, MAX_DISPLAY);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sheet tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(sheets).map(([name, rows]) => (
          <button
            key={name}
            onClick={() => { setActiveSheet(name); setFilters({}); setSearchText(''); }}
            style={{
              background: activeSheet === name ? T.surface2 : T.surface,
              border: `1px solid ${activeSheet === name ? T.border2 : T.border}`,
              color: activeSheet === name ? T.text : T.text3,
              padding: '8px 18px',
              fontFamily: "'Syne', sans-serif",
              fontWeight: activeSheet === name ? 600 : 400,
              fontSize: 13,
              cursor: 'pointer',
              borderRadius: 8,
              transition: 'all 0.15s',
            }}
          >
            {name}
            <span style={{
              marginLeft: 8,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              color: T.text3,
            }}>
              {rows.length.toLocaleString()}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <Panel>
        <PanelHead title="// Фильтры" sub={`${filteredRows.length.toLocaleString()} из ${sheetData.length.toLocaleString()} строк`} />
        <div style={{ padding: '16px 24px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            placeholder="Поиск по тексту..."
            style={{
              background: T.surface2,
              border: `1px solid ${T.border}`,
              color: T.text,
              padding: '8px 14px',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              outline: 'none',
              borderRadius: 8,
              minWidth: 200,
            }}
          />
          {filterCols.map(col => {
            const vals = [...new Set(sheetData.map(r => String(r[col])).filter(Boolean))].sort();
            return (
              <select
                key={col}
                value={filters[col] || ''}
                onChange={e => setFilters(f => ({ ...f, [col]: e.target.value }))}
                style={{
                  background: T.surface2,
                  border: `1px solid ${filters[col] ? T.accentB : T.border}`,
                  color: T.text,
                  padding: '8px 14px',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  outline: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                <option value="">Все: {col}</option>
                {vals.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            );
          })}
          {(Object.values(filters).some(Boolean) || searchText) && (
            <button
              onClick={() => { setFilters({}); setSearchText(''); }}
              style={{
                background: 'transparent',
                border: `1px solid ${T.coral}`,
                color: T.coral,
                padding: '8px 14px',
                fontSize: 12,
                cursor: 'pointer',
                borderRadius: 8,
                fontFamily: "'Syne', sans-serif",
              }}
            >
              Сбросить
            </button>
          )}
        </div>
      </Panel>

      {/* Table */}
      <Panel>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {cols.map(c => (
                  <th key={c} style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                    color: T.text3,
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                    borderBottom: `1px solid ${T.border}`,
                    whiteSpace: 'nowrap',
                    background: T.surface,
                  }}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: `1px solid rgba(37,37,64,0.5)` }}
                  onMouseEnter={e => e.currentTarget.style.background = T.surface2}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {cols.map(c => (
                    <td key={c} style={{
                      padding: '10px 16px',
                      color: T.text2,
                      verticalAlign: 'top',
                      lineHeight: 1.5,
                      maxWidth: 400,
                    }}>
                      <div style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                      }}>
                        {String(row[c] ?? '')}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRows.length > MAX_DISPLAY && (
            <div style={{
              padding: '16px',
              textAlign: 'center',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              color: T.text3,
              borderTop: `1px solid ${T.border}`,
            }}>
              Показано {MAX_DISPLAY} из {filteredRows.length} строк
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
