/**
 * MarkdownResponse — Beautiful AI response renderer
 * Parses markdown-ish AI output into rich, styled HTML blocks.
 * Zero external deps — pure React.
 */
import React from 'react';

/* ── inline renderer: bold, code, emoji pass-through ── */
function renderInline(text) {
  const parts = [];
  const re = /(\*\*(.+?)\*\*|`([^`]+)`)/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[2] !== undefined) parts.push(<strong key={m.index} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{m[2]}</strong>);
    else if (m[3] !== undefined) parts.push(
      <code key={m.index} style={{ background: 'rgba(139,92,246,0.12)', color: '#a78bfa', padding: '1px 6px', borderRadius: 5, fontSize: '0.88em', fontFamily: 'var(--font-mono, monospace)' }}>{m[3]}</code>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : parts;
}

/* ── block-level parser ── */
function parseBlocks(text) {
  const lines = text.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    /* Skip blank */
    if (!line.trim()) { i++; continue; }

    /* H1-H3 headings */
    const hm = line.match(/^(#{1,3})\s+(.*)/);
    if (hm) {
      const level = hm[1].length;
      blocks.push({ type: 'heading', level, text: hm[2] });
      i++; continue;
    }

    /* Horizontal rule */
    if (/^---+$/.test(line.trim())) { blocks.push({ type: 'hr' }); i++; continue; }

    /* Unordered list */
    if (/^[-*•]\s/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^[-*•]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    /* Ordered list */
    if (/^\d+\.\s/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    /* Code block */
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3);
      const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i++;
      }
      blocks.push({ type: 'code', lang, code: code.join('\n') });
      i++; continue;
    }

    /* Regular paragraph (collect consecutive non-special lines) */
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s/.test(lines[i]) &&
      !/^[-*•]\s/.test(lines[i].trim()) &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('```') &&
      !/^---+$/.test(lines[i].trim())
    ) {
      para.push(lines[i]);
      i++;
    }
    if (para.length) blocks.push({ type: 'para', text: para.join(' ') });
  }
  return blocks;
}

const HEADING_SIZES = ['1.15rem', '1.05rem', '0.95rem'];

export default function MarkdownResponse({ text, color = '#8b5cf6' }) {
  if (!text) return null;
  const blocks = parseBlocks(text);

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {blocks.map((block, idx) => {
        switch (block.type) {

          case 'heading':
            return (
              <div key={idx} style={{
                fontSize: HEADING_SIZES[block.level - 1] || '0.95rem',
                fontWeight: 700,
                color: block.level === 1 ? color : 'var(--text-primary)',
                marginTop: idx > 0 ? 6 : 0,
                lineHeight: 1.3,
                borderBottom: block.level === 1 ? `1px solid ${color}25` : 'none',
                paddingBottom: block.level === 1 ? 6 : 0,
              }}>
                {renderInline(block.text)}
              </div>
            );

          case 'hr':
            return <div key={idx} style={{ height: 1, background: 'var(--border-color)', margin: '4px 0' }} />;

          case 'ul':
            return (
              <ul key={idx} style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 5 }}>
                {block.items.map((item, j) => (
                  <li key={j} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={{
                      display: 'inline-block', width: 6, height: 6, borderRadius: '50%',
                      background: color, marginTop: 7, flexShrink: 0,
                    }} />
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {renderInline(item)}
                    </span>
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={idx} style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 5 }}>
                {block.items.map((item, j) => (
                  <li key={j} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: 22, height: 22, borderRadius: '50%',
                      background: `${color}18`, color, fontSize: '0.75rem', fontWeight: 700,
                      flexShrink: 0, marginTop: 1,
                    }}>{j + 1}</span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {renderInline(item)}
                    </span>
                  </li>
                ))}
              </ol>
            );

          case 'code':
            return (
              <pre key={idx} style={{
                background: 'rgba(0,0,0,0.35)', borderRadius: 10, padding: '14px 16px',
                fontSize: '0.82rem', fontFamily: 'var(--font-mono, monospace)',
                color: '#e2e8f0', overflowX: 'auto', lineHeight: 1.7,
                border: '1px solid rgba(255,255,255,0.06)', margin: 0,
              }}>
                {block.code}
              </pre>
            );

          case 'para':
          default:
            return (
              <p key={idx} style={{
                fontSize: '0.9rem', color: 'var(--text-secondary)',
                lineHeight: 1.7, margin: 0,
              }}>
                {renderInline(block.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
