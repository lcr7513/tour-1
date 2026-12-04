import { Chapter, SectionBlock } from '../types/anthology';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function imageToCompactDataUri(src: string): Promise<string> {
  try {
    const res = await fetch(src);
    if (!res.ok) return src;
    const blob = await res.blob();

    // Compress via offscreen canvas when possible so standalone HTML stays fast (~3-4MB for all 29 photos)
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = objectUrl;
      });

      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        return canvas.toDataURL('image/jpeg', 0.84);
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
    }

    // Fallback to raw FileReader DataURL
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : src);
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

function renderBlockHtml(b: SectionBlock): string {
  switch (b.type) {
    case 'paragraph':
      return `<p class="prose">${esc(b.text)}</p>`;
    case 'subheading':
      return `<h4 class="subhead">${esc(b.text)}</h4>`;
    case 'sublabel':
      return `<p class="sublabel">${esc(b.text)}</p>`;
    case 'grid': {
      const n = b.columns.length;
      const cls = n === 4 ? 'grid-4' : n === 2 ? 'grid-2' : 'grid-3';
      const cards = b.columns
        .map(
          (c) => `
          <div class="grid-card">
            <div class="card-num">${esc(c.num)}</div>
            ${c.title ? `<div class="card-title">${esc(c.title)}</div>` : ''}
            ${c.body ? `<div class="card-body">${esc(c.body)}</div>` : ''}
          </div>`
        )
        .join('');
      const cap = b.caption ? `<p class="fig-caption">${esc(b.caption)}</p>` : '';
      return `<div class="grid-wrap"><div class="grid ${cls}">${cards}</div>${cap}</div>`;
    }
    case 'callout': {
      const paras = b.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
      return `<aside class="callout"><h5>${esc(b.title)}</h5>${paras}</aside>`;
    }
    case 'numbered_list': {
      const rows = b.items
        .map(
          (it) => `
          <div class="num-row">
            <div class="num-idx">${esc(it.num)}</div>
            <div class="num-title">${esc(it.title)}</div>
            <div class="num-body">${esc(it.body)}</div>
          </div>`
        )
        .join('');
      return `<div class="num-list">${rows}</div>`;
    }
    case 'flow': {
      const steps = b.steps
        .map((s) => `<span class="flow-step">${esc(s)}</span>`)
        .join('<span class="flow-arrow">→</span>');
      const title = b.title ? `<div class="flow-title">${esc(b.title)}</div>` : '';
      const cap = b.caption ? `<p class="fig-caption">${esc(b.caption)}</p>` : '';
      return `<div class="flow-box">${title}<div class="flow-steps">${steps}</div>${cap}</div>`;
    }
    case 'quote': {
      const lbl = b.label ? `<div class="quote-lbl">${esc(b.label)}</div>` : '';
      return `<blockquote class="pull-quote">${lbl}<p>“${esc(b.text)}”</p></blockquote>`;
    }
    case 'formula': {
      const kicker = b.kicker ? `<div class="kicker">${esc(b.kicker)}</div>` : '';
      const notes = b.notes.map((n) => `<p class="formula-note">${esc(n)}</p>`).join('');
      return `<div class="formula-box">${kicker}<div class="formula-expr">${esc(b.expression)}</div>${notes}</div>`;
    }
    case 'metric_chart': {
      const vals = b.bars.map((bar) => {
        const m = bar.value.match(/(\d+(?:\.\d+)?)/);
        return m ? parseFloat(m[1]) : 0;
      });
      const mx = Math.max(...vals, 1);
      const barsHtml = b.bars
        .map((bar, idx) => {
          const pct = Math.round(((vals[idx] || 0) / mx) * 100);
          return `
          <div class="bar-row">
            <div class="bar-meta"><span>${esc(bar.label)}</span><span class="mono">${esc(bar.value)}</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>`;
        })
        .join('');
      const kicker = b.kicker ? `<div class="kicker">${esc(b.kicker)}</div>` : '';
      const ctitle = b.chartTitle ? `<div class="chart-title">${esc(b.chartTitle)}</div>` : '';
      const cap = b.caption ? `<p class="fig-caption">${esc(b.caption)}</p>` : '';
      return `<div class="chart-box">${kicker}<div class="chart-headline">${esc(b.headline)}</div>${ctitle}<div class="bars">${barsHtml}</div>${cap}</div>`;
    }
    default:
      return '';
  }
}

export async function buildStandaloneHtml(
  chapters: Chapter[],
  options: {
    includePhotos: boolean;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<string> {
  const photoMap = new Map<string, string>();

  if (options.includePhotos) {
    const uniqueSrcs = Array.from(
      new Set(
        chapters.flatMap((ch) =>
          ch.sections.flatMap((sec) => sec.photos.map((p) => p.src))
        )
      )
    );
    let done = 0;
    options.onProgress?.(0, uniqueSrcs.length);
    for (const src of uniqueSrcs) {
      const dataUri = await imageToCompactDataUri(src);
      photoMap.set(src, dataUri);
      done += 1;
      options.onProgress?.(done, uniqueSrcs.length);
    }
  }

  const isAll = chapters.length > 1;
  const docTitle = isAll
    ? '현장에서 시작한 탐구 · 박물관 여행 도록 (전체판)'
    : `${chapters[0].number}장 · ${chapters[0].title}`;

  const tocHtml = isAll
    ? `
    <section class="toc-box">
      <h2>수록 목차 (${chapters.length}편)</h2>
      <div class="toc-grid">
        ${chapters
          .map(
            (ch) => `
          <a href="#${esc(ch.id)}" class="toc-item">
            <span class="toc-num">${esc(ch.number)}</span>
            <span class="toc-main">
              <strong>${esc(ch.title)}</strong>
              <small>${esc(ch.fieldSite)} · ${esc(ch.region)} · 사진 ${ch.photos.length}장</small>
            </span>
          </a>`
          )
          .join('')}
      </div>
    </section>`
    : '';

  const chaptersHtml = chapters
    .map((ch) => {
      const secsHtml = ch.sections
        .map((sec) => {
          const secPhotos = options.includePhotos
            ? sec.photos
                .map((ph, idxP) => {
                  const resolved = photoMap.get(ph.src) || ph.src;
                  const cap = ph.caption || sec.title;
                  return `
                  <figure class="sec-figure">
                    <img src="${resolved}" alt="${esc(cap)}" />
                    <figcaption>Fig. ${esc(sec.index)}.${idxP + 1} — ${esc(cap)}</figcaption>
                  </figure>`;
                })
                .join('')
            : '';

          const blocksHtml = sec.blocks.map(renderBlockHtml).join('');
          return `
          <section class="sec">
            <div class="sec-head">
              <div class="sec-idx">SECTION ${esc(sec.index)} · p.${sec.page}</div>
              <h3>${esc(sec.title)}</h3>
              ${sec.subtitle ? `<p class="sec-sub">${esc(sec.subtitle)}</p>` : ''}
            </div>
            ${secPhotos}
            ${blocksHtml}
          </section>`;
        })
        .join('');

      const refsHtml = ch.references.items
        .map(
          (r) => `
          <div class="ref-row">
            <div class="ref-num">${esc(r.num)}</div>
            <div class="ref-body">
              <div class="ref-cit">${esc(r.citation)}</div>
              ${r.note ? `<div class="ref-note">${esc(r.note)}</div>` : ''}
            </div>
          </div>`
        )
        .join('');

      return `
      <article id="${esc(ch.id)}" class="chapter">
        <header class="ch-header">
          <div class="ch-kicker">CHAPTER ${esc(ch.number)} · ${esc(ch.fieldNotesTag)} · ${esc(ch.fieldSite)} (${esc(ch.region)})</div>
          <h2>${esc(ch.title)}</h2>
          <p class="ch-sub">${esc(ch.subtitle)}</p>
          <div class="core-question">
            <div class="cq-label">핵심 질문 · CORE INQUIRY</div>
            <p>${esc(ch.coreQuestion)}</p>
          </div>
          <div class="origin-box">
            <h4>탐구의 출발점 · ${esc(ch.readDeck)}</h4>
            <p>${esc(ch.origin)}</p>
            ${
              ch.contentsIntro && ch.contentsIntro !== ch.origin
                ? `<p>${esc(ch.contentsIntro)}</p>`
                : ''
            }
          </div>
        </header>
        <div class="ch-sections">${secsHtml}</div>
        <footer class="ch-refs">
          <div class="refs-kicker">${esc(ch.references.subtitle || 'REFERENCES')}</div>
          <h4>${esc(ch.references.title || '참고문헌과 관련 자료')}</h4>
          <div class="ref-list">${refsHtml}</div>
          <div class="refs-meta">
            <span>${esc(ch.references.checkedDate)}</span>
            <em>${esc(ch.references.closingNote)}</em>
          </div>
        </footer>
      </article>`;
    })
    .join('');

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(docTitle)}</title>
<style>
  :root {
    --paper: #FBF9F5;
    --surface: #F4EFE6;
    --surface-2: #EAE3D7;
    --ink: #1C1917;
    --muted: #57534E;
    --subtle: #78716C;
    --border: #DDD5C7;
    --accent: #1B3B48;
    --bronze: #9A4D2E;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
    line-height: 1.75;
    word-break: keep-all;
  }
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(251, 249, 245, 0.96);
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(6px);
  }
  .toolbar-inner {
    max-width: 980px;
    margin: 0 auto;
    padding: 12px 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .brand {
    font-family: "Noto Serif KR", Georgia, serif;
    font-weight: 700;
    font-size: 16px;
    color: var(--ink);
  }
  .toolbar-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  select, button { font-family: inherit; font-size: 13px; border-radius: 6px; }
  select {
    padding: 7px 10px;
    border: 1px solid var(--border);
    background: #fff;
    color: var(--ink);
    max-width: 240px;
  }
  .btn-primary {
    padding: 8px 14px;
    border: none;
    background: var(--accent);
    color: #fff;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-primary:hover { background: #142D37; }
  .container { max-width: 860px; margin: 0 auto; padding: 40px 24px 80px; }
  .book-cover { padding: 40px 0 32px; border-bottom: 2px solid var(--ink); margin-bottom: 32px; }
  .book-kicker {
    font-family: ui-monospace, monospace;
    font-size: 11px;
    letter-spacing: 0.16em;
    color: var(--subtle);
    text-transform: uppercase;
  }
  .book-cover h1 {
    font-family: "Noto Serif KR", Georgia, serif;
    font-size: 34px;
    line-height: 1.25;
    margin: 10px 0;
  }
  .book-desc { font-size: 15px; color: var(--muted); max-width: 640px; }
  .toc-box { margin-bottom: 48px; padding-bottom: 28px; border-bottom: 1px solid var(--border); }
  .toc-box h2 { font-family: "Noto Serif KR", Georgia, serif; font-size: 20px; margin: 0 0 16px; }
  .toc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
  .toc-item {
    display: flex;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--surface);
    text-decoration: none;
    color: inherit;
    align-items: baseline;
  }
  .toc-item:hover { border-color: var(--accent); }
  .toc-num { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700; color: var(--bronze); }
  .toc-main { display: flex; flex-direction: column; gap: 2px; }
  .toc-main strong { font-size: 13.5px; }
  .toc-main small { font-size: 11.5px; color: var(--subtle); }
  .chapter { padding-top: 40px; margin-top: 40px; border-top: 2px solid var(--ink); }
  .chapter:first-of-type { margin-top: 0; border-top: none; padding-top: 0; }
  .ch-kicker {
    font-family: ui-monospace, monospace;
    font-size: 11px;
    letter-spacing: 0.12em;
    color: var(--bronze);
    text-transform: uppercase;
  }
  .ch-header h2 { font-family: "Noto Serif KR", Georgia, serif; font-size: 28px; line-height: 1.28; margin: 10px 0 6px; }
  .ch-sub { font-size: 15px; color: var(--muted); margin: 0 0 20px; }
  figure { margin: 18px 0; break-inside: avoid; }
  figure img {
    display: block;
    width: 100%;
    max-height: 440px;
    object-fit: contain;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  figcaption, .fig-caption { font-size: 12px; color: var(--subtle); font-style: italic; margin-top: 6px; }
  .core-question {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 16px 18px;
    margin: 18px 0;
    break-inside: avoid;
  }
  .cq-label { font-family: ui-monospace, monospace; font-size: 11px; color: var(--bronze); letter-spacing: 0.1em; margin-bottom: 6px; }
  .core-question p { margin: 0; font-family: "Noto Serif KR", Georgia, serif; font-size: 17px; font-weight: 600; }
  .origin-box h4 { font-size: 14px; margin: 16px 0 6px; }
  .origin-box p { font-size: 15px; color: var(--muted); margin: 0 0 10px; }
  .sec { padding: 26px 0; border-top: 1px solid var(--border); }
  .sec-idx { font-family: ui-monospace, monospace; font-size: 11px; color: var(--bronze); font-weight: 700; }
  .sec-head h3 { font-family: "Noto Serif KR", Georgia, serif; font-size: 21px; margin: 4px 0; }
  .sec-sub { font-size: 13.5px; color: var(--subtle); margin: 0 0 14px; }
  .prose { font-size: 15px; margin: 0 0 12px; }
  .subhead { font-family: "Noto Serif KR", Georgia, serif; font-size: 16px; margin: 16px 0 6px; }
  .sublabel { font-size: 12px; color: var(--subtle); font-weight: 600; margin: 8px 0 4px; }
  .grid-wrap { margin: 16px 0; break-inside: avoid; }
  .grid { display: grid; gap: 12px; }
  .grid-2 { grid-template-columns: repeat(2, 1fr); }
  .grid-3 { grid-template-columns: repeat(3, 1fr); }
  .grid-4 { grid-template-columns: repeat(4, 1fr); }
  .grid-card { background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 14px; }
  .card-num { font-family: ui-monospace, monospace; font-size: 11px; color: var(--bronze); font-weight: 700; }
  .card-title { font-family: "Noto Serif KR", Georgia, serif; font-size: 14.5px; font-weight: 700; margin: 4px 0; }
  .card-body { font-size: 13px; color: var(--muted); }
  .callout { background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 16px 18px; margin: 16px 0; break-inside: avoid; }
  .callout h5 { margin: 0 0 6px; font-size: 14.5px; }
  .callout p { margin: 0 0 6px; font-size: 13.5px; color: var(--muted); }
  .callout p:last-child { margin-bottom: 0; }
  .num-list { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); margin: 16px 0; }
  .num-row { display: grid; grid-template-columns: 36px 160px 1fr; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 13.5px; break-inside: avoid; }
  .num-row:last-child { border-bottom: none; }
  .num-idx { font-family: ui-monospace, monospace; color: var(--bronze); font-weight: 700; }
  .num-title { font-weight: 700; }
  .flow-box, .formula-box, .chart-box { background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 16px; margin: 16px 0; break-inside: avoid; }
  .flow-title, .chart-title { font-size: 13.5px; font-weight: 700; margin-bottom: 10px; }
  .flow-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .flow-step { padding: 5px 10px; background: #fff; border: 1px solid var(--border); border-radius: 4px; font-size: 12.5px; }
  .flow-arrow { color: var(--bronze); font-weight: 700; }
  .pull-quote { margin: 20px 0; padding: 16px; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); text-align: center; break-inside: avoid; }
  .quote-lbl { font-family: ui-monospace, monospace; font-size: 11px; color: var(--bronze); margin-bottom: 6px; }
  .pull-quote p { font-family: "Noto Serif KR", Georgia, serif; font-size: 17px; font-style: italic; margin: 0; }
  .kicker { font-family: ui-monospace, monospace; font-size: 11px; color: var(--subtle); }
  .formula-expr { font-family: "Noto Serif KR", Georgia, serif; font-size: 20px; font-weight: 700; color: var(--accent); margin: 4px 0; }
  .formula-note { font-size: 12.5px; color: var(--muted); margin: 4px 0 0; }
  .chart-headline { font-family: "Noto Serif KR", Georgia, serif; font-size: 24px; font-weight: 700; color: var(--accent); margin: 4px 0 12px; }
  .bars { display: flex; flex-direction: column; gap: 10px; }
  .bar-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
  .bar-track { height: 9px; background: var(--surface-2); border-radius: 3px; overflow: hidden; }
  .bar-fill { height: 100%; background: var(--accent); }
  .mono { font-family: ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .ch-refs { padding-top: 24px; border-top: 1px solid var(--border); }
  .refs-kicker { font-family: ui-monospace, monospace; font-size: 11px; color: var(--subtle); }
  .ch-refs h4 { font-family: "Noto Serif KR", Georgia, serif; font-size: 18px; margin: 6px 0 14px; }
  .ref-row { display: grid; grid-template-columns: 32px 1fr; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 13px; break-inside: avoid; }
  .ref-num { font-family: ui-monospace, monospace; color: var(--bronze); font-weight: 700; }
  .ref-cit { font-weight: 600; }
  .ref-note { font-size: 12px; color: var(--subtle); margin-top: 2px; }
  .refs-meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--subtle); margin-top: 12px; flex-wrap: wrap; gap: 8px; }
  @media (max-width: 700px) {
    .grid-3, .grid-4, .grid-2 { grid-template-columns: 1fr; }
    .num-row { grid-template-columns: 32px 1fr; }
    .num-body { grid-column: 1 / -1; }
  }
  @page { size: A4; margin: 16mm 15mm; }
  @media print {
    body { background: #fff; font-size: 10.5pt; }
    .toolbar { display: none !important; }
    .container { max-width: none; padding: 0; }
    .chapter { break-before: page; page-break-before: always; border-top: none; padding-top: 0; margin-top: 0; }
    .chapter:first-of-type { break-before: auto; page-break-before: auto; }
    .toc-box { break-after: page; page-break-after: always; }
    .grid-3 { grid-template-columns: repeat(3, 1fr); }
    .grid-4 { grid-template-columns: repeat(4, 1fr); }
    .grid-2 { grid-template-columns: repeat(2, 1fr); }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-inner">
      <div class="brand">${esc(docTitle)}</div>
      <div class="toolbar-actions">
        ${
          isAll
            ? `<select aria-label="장 바로가기" onchange="if(this.value) location.hash = this.value;">
                <option value="">장 선택 바로가기...</option>
                ${chapters
                  .map((c) => `<option value="${esc(c.id)}">${esc(c.number)}장 · ${esc(c.title)}</option>`)
                  .join('')}
              </select>`
            : ''
        }
        <button type="button" class="btn-primary" onclick="window.print()">PDF로 인쇄 / 저장</button>
      </div>
    </div>
  </div>
  <div class="container">
    ${
      isAll
        ? `<header class="book-cover">
            <div class="book-kicker">PLACE-BASED INQUIRY · COMPLETE HTML MONOGRAPH</div>
            <h1>현장에서 시작한 탐구 · 박물관 여행 도록</h1>
            <p class="book-desc">19편의 박물관·현장 답사 탐구 기록과 원본 현장 사진을 한 파일에 담은 단독 HTML 도록입니다.</p>
          </header>`
        : ''
    }
    ${tocHtml}
    ${chaptersHtml}
  </div>
</body>
</html>`;
}

export function triggerBlobDownload(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1500);
}
