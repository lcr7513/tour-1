import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Printer,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CHAPTERS, TOTAL_PHOTOS_COUNT } from '../data/loadAnthology';
import { Chapter, SectionBlock } from '../types/anthology';
import { buildStandaloneHtml, triggerBlobDownload } from '../utils/htmlExporter';

interface PrintEditionViewProps {
  initialScope?: string; // 'all' or chapterId
  initialTab?: 'print' | 'html-preview' | 'html-code';
  autoPrint?: boolean;
  onAutoPrintHandled: () => void;
  onBack: () => void;
}

export function PrintEditionView({
  initialScope = 'all',
  initialTab = 'print',
  autoPrint = false,
  onAutoPrintHandled,
  onBack,
}: PrintEditionViewProps) {
  const [scope, setScope] = useState<string>(initialScope);
  const [includePhotos, setIncludePhotos] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'print' | 'html-preview' | 'html-code'>(initialTab);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ done: number; total: number } | null>(null);
  const [generatedHtml, setGeneratedHtml] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copiedHtml, setCopiedHtml] = useState<boolean>(false);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    setViewMode(initialTab);
  }, [initialTab]);

  // Reset cached HTML when scope or photo option changes
  useEffect(() => {
    setGeneratedHtml('');
    setStatusMessage('');
  }, [scope, includePhotos]);

  const targetChapters = useMemo(() => {
    if (scope === 'all') return CHAPTERS;
    return CHAPTERS.filter((c) => c.id === scope);
  }, [scope]);

  useEffect(() => {
    if (viewMode !== 'print' && !generatedHtml && !isExporting) {
      void ensureHtmlGenerated();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, scope, includePhotos]);

  useEffect(() => {
    if (!autoPrint) return;
    const timer = window.setTimeout(() => {
      window.print();
      onAutoPrintHandled();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [autoPrint, onAutoPrintHandled]);

  const ensureHtmlGenerated = async (): Promise<string> => {
    if (generatedHtml) return generatedHtml;
    setIsExporting(true);
    setStatusMessage('단독 HTML 문서를 생성하고 있습니다...');
    try {
      const html = await buildStandaloneHtml(targetChapters, {
        includePhotos,
        onProgress: (done, total) => setExportProgress({ done, total }),
      });
      setGeneratedHtml(html);
      return html;
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const handleDownloadHtml = async () => {
    if (isExporting) return;
    try {
      const html = await ensureHtmlGenerated();
      const filename =
        scope === 'all'
          ? '현장에서_시작한_탐구_전체도록.html'
          : `${targetChapters[0]?.number || '01'}장_${targetChapters[0]?.title || '탐구'}.html`;
      triggerBlobDownload(html, filename);
      const sizeMb = (new Blob([html]).size / (1024 * 1024)).toFixed(2);
      setStatusMessage(`HTML 파일 생성 및 저장 요청 완료 (${sizeMb} MB · 사진 ${includePhotos ? '포함' : '제외'})`);
    } catch {
      setStatusMessage('HTML 생성 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  };

  const handleSwitchMode = async (mode: 'print' | 'html-preview' | 'html-code') => {
    setViewMode(mode);
    if (mode !== 'print' && !generatedHtml) {
      await ensureHtmlGenerated();
      setStatusMessage('단독 HTML 문서가 활성화되었습니다.');
    }
  };

  const handleCopyHtml = async () => {
    const html = await ensureHtmlGenerated();
    try {
      await navigator.clipboard.writeText(html);
      setCopiedHtml(true);
      setStatusMessage('전체 HTML 소스를 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopiedHtml(false), 2000);
    } catch {
      setStatusMessage('클립보드 복사가 제한되어 HTML 파일 저장을 이용해 주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5]">
      {/* Non-printing Print & HTML Export Control Ribbon */}
      <div className="no-print sticky top-16 z-30 border-b border-[#E2DDD3] bg-[#F6F2EA]/95 backdrop-blur-sm">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 py-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>돌아가기</span>
              </button>

              <span className="text-[#C7BFB1]" aria-hidden="true">
                /
              </span>

              <label htmlFor="print-scope" className="sr-only">
                출력 범위 선택
              </label>
              <select
                id="print-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="text-xs sm:text-sm font-medium bg-[#FBF9F5] border border-[#D5CEC2] rounded-md px-3 py-1.5 text-[#1C1917] max-w-[260px] truncate cursor-pointer focus:outline-none focus:border-[#1B3B48]"
              >
                <option value="all">전체 수록 내용 (19편 모두)</option>
                {CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.number}장 · {ch.title}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#44403C] cursor-pointer select-none pl-1">
                <input
                  type="checkbox"
                  checked={includePhotos}
                  onChange={(e) => setIncludePhotos(e.target.checked)}
                  className="w-4 h-4 accent-[#1B3B48] rounded cursor-pointer"
                />
                <span>현장 사진 포함 ({TOTAL_PHOTOS_COUNT}장)</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadHtml}
                disabled={isExporting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#1C1917] bg-[#FBF9F5] hover:bg-[#EFEAE1] disabled:opacity-60 border border-[#D5CEC2] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#1B3B48]" aria-hidden="true" />
                <span>
                  {isExporting && exportProgress
                    ? `HTML 생성 중 (${exportProgress.done}/${exportProgress.total})`
                    : '단독 HTML 파일 저장'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (viewMode !== 'print') setViewMode('print');
                  window.setTimeout(() => window.print(), 80);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>PDF로 인쇄 / 저장</span>
              </button>
            </div>
          </div>

          {/* Mode Tabs + Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DDD3]">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="출력 보기 방식">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'print'}
                onClick={() => handleSwitchMode('print')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  viewMode === 'print'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'bg-[#EFEAE1] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>A4 인쇄 미리보기</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'html-preview'}
                onClick={() => handleSwitchMode('html-preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  viewMode === 'html-preview'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'bg-[#EFEAE1] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>HTML 파일 미리보기</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'html-code'}
                onClick={() => handleSwitchMode('html-code')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  viewMode === 'html-code'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'bg-[#EFEAE1] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>HTML 소스 보기</span>
              </button>
            </div>

            <p className="text-xs text-[#6B655D]">
              {statusMessage ||
                `총 ${targetChapters.length}편 선택됨 · 인쇄 창에서 「PDF로 저장」 선택`}
            </p>
          </div>
        </div>
      </div>

      {/* Mode 2: Live Standalone HTML Iframe Preview */}
      {viewMode === 'html-preview' && (
        <div className="no-print max-w-[1140px] mx-auto px-5 sm:px-8 py-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#44403C]">
              아래 화면은 저장되는 단독 HTML 파일의 실제 실행 화면입니다. 상단
              「단독 HTML 파일 저장」으로 내려받거나 원본 파일(
              <a
                href="/monograph.html"
                download="현장에서_시작한_탐구_전체도록.html"
                className="underline text-[#1B3B48] font-medium"
              >
                monograph.html
              </a>
              )을 직접 받을 수 있습니다.
            </p>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>이 HTML 내려받기</span>
            </button>
          </div>
          {isExporting ? (
            <div className="py-24 text-center border border-[#E2DDD3] rounded-lg bg-[#F6F2EA] text-sm text-[#57534E]">
              단독 HTML 문서를 생성하고 있습니다...
              {exportProgress ? ` (${exportProgress.done}/${exportProgress.total})` : ''}
            </div>
          ) : (
            <iframe
              title="단독 HTML 파일 미리보기"
              srcDoc={generatedHtml}
              className="w-full h-[78vh] border border-[#D5CEC2] rounded-lg bg-white"
            />
          )}
        </div>
      )}

      {/* Mode 3: HTML Source Code Inspector + Copy */}
      {viewMode === 'html-code' && (
        <div className="no-print max-w-[1140px] mx-auto px-5 sm:px-8 py-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#44403C]">
              생성된 단독 HTML 소스 코드 (앞부분 40,000자 미리보기 · 복사 시 전체 코드가 복사됩니다)
            </p>
            <button
              type="button"
              onClick={handleCopyHtml}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md cursor-pointer"
            >
              {copiedHtml ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedHtml ? '복사 완료' : '전체 HTML 복사'}</span>
            </button>
          </div>
          <textarea
            readOnly
            value={
              isExporting
                ? 'HTML 소스 생성 중...'
                : generatedHtml.slice(0, 40000) +
                  (generatedHtml.length > 40000
                    ? '\n\n... (전체 코드는 상단 복사 또는 파일 저장 버튼으로 내려받으실 수 있습니다)'
                    : '')
            }
            className="w-full h-[65vh] p-4 font-mono text-xs bg-[#1C1917] text-[#FBF9F5] rounded-lg border border-[#3F3A36] focus:outline-none"
          />
        </div>
      )}

      {/* Mode 1 (and always active during @media print): A4 Editorial Manuscript */}
      <div
        className={`max-w-[860px] mx-auto px-5 sm:px-8 py-10 pb-24 print:max-w-none print:p-0 ${
          viewMode !== 'print' ? 'hidden print:block' : ''
        }`}
      >
        {scope === 'all' && (
          <>
            <header className="pb-10 mb-10 border-b-2 border-[#1C1917]">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B655D]">
                PLACE-BASED INQUIRY · COMPLETE MONOGRAPH EDITION
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-3 leading-snug">
                현장에서 시작한 탐구 · 박물관 여행 도록
              </h1>
              <p className="text-sm sm:text-base text-[#44403C] mt-3 leading-relaxed">
                19편의 박물관·현장 답사 탐구 기록, 170개 세부 단원, 113건의 참고문헌,
                그리고 {TOTAL_PHOTOS_COUNT}장의 원본 답사 사진을 한 권의 인쇄판으로 수록했습니다.
              </p>
            </header>

            <section className="pb-12 mb-12 border-b border-[#D5CEC2] print:break-after-page">
              <h2 className="font-serif text-xl font-bold text-[#1C1917] mb-5">
                수록 목차 ({CHAPTERS.length}편)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CHAPTERS.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3.5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-md flex items-baseline gap-3"
                  >
                    <span className="font-mono text-xs font-bold text-[#9A4D2E] tabular-nums shrink-0">
                      {ch.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1917]">{ch.title}</p>
                      <p className="text-xs text-[#6B655D] mt-0.5">
                        {ch.fieldSite} · {ch.region} · 사진 {ch.photos.length}장
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        <div className="space-y-16 print:space-y-0">
          {targetChapters.map((ch, idx) => (
            <PrintChapterArticle
              key={ch.id}
              chapter={ch}
              includePhotos={includePhotos}
              pageBreakBefore={scope === 'all' || idx > 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PrintChapterArticle({
  chapter,
  includePhotos,
  pageBreakBefore,
}: {
  chapter: Chapter;
  includePhotos: boolean;
  pageBreakBefore: boolean;
}) {
  return (
    <article
      className={`pt-10 border-t-2 border-[#1C1917] print:border-t-0 print:pt-0 ${
        pageBreakBefore ? 'print-chapter-break' : ''
      }`}
    >
      <header className="space-y-5 pb-8 border-b border-[#E2DDD3]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A4D2E]">
          CHAPTER {chapter.number} · {chapter.fieldNotesTag} · {chapter.fieldSite} (
          {chapter.region})
        </p>

        <div className="space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] leading-snug">
            {chapter.title}
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] font-medium">
            {chapter.subtitle}
          </p>
        </div>

        <div className="print-avoid-break p-5 bg-[#EFEAE1] border border-[#DDD5C7] rounded-md space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-wider text-[#9A4D2E]">
            핵심 질문 · CORE INQUIRY
          </p>
          <p className="font-serif text-lg font-semibold text-[#1C1917] leading-relaxed">
            {chapter.coreQuestion}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-[#1C1917]">
            탐구의 출발점 · {chapter.readDeck}
          </h3>
          <p className="text-sm sm:text-[15px] leading-[1.78] text-[#292524]">
            {chapter.origin}
          </p>
          {chapter.contentsIntro && chapter.contentsIntro !== chapter.origin && (
            <p className="text-sm sm:text-[15px] leading-[1.78] text-[#44403C]">
              {chapter.contentsIntro}
            </p>
          )}
        </div>
      </header>

      <div className="divide-y divide-[#E2DDD3]">
        {chapter.sections.map((sec) => (
          <section key={sec.index} className="py-8 space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                SECTION {sec.index} · p.{sec.page}
              </p>
              <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                {sec.title}
              </h3>
              {sec.subtitle && (
                <p className="text-xs sm:text-sm text-[#6B655D]">{sec.subtitle}</p>
              )}
            </div>

            {includePhotos &&
              sec.photos.map((ph, pIdx) => (
                <figure key={ph.src} className="print-avoid-break my-2">
                  <img
                    src={ph.src}
                    alt={ph.caption || sec.title}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain rounded-md border border-[#DDD6C9] bg-[#F2EDE3]"
                  />
                  {ph.caption && (
                    <figcaption className="mt-1.5 text-xs font-serif italic text-[#6B655D]">
                      Fig. {sec.index}.{pIdx + 1} — {ph.caption}
                    </figcaption>
                  )}
                </figure>
              ))}

            <div className="space-y-3.5">
              {sec.blocks.map((block, bIdx) => (
                <PrintBlock key={bIdx} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="pt-8 pb-6 border-t border-[#D5CEC2] space-y-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#78716C]">
            {chapter.references.subtitle || 'REFERENCES'}
          </p>
          <h3 className="font-serif text-lg font-bold text-[#1C1917] mt-1">
            {chapter.references.title || '참고문헌과 관련 자료'}
          </h3>
        </div>
        <dl className="divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
          {chapter.references.items.map((ref) => (
            <div
              key={ref.num}
              className="print-avoid-break py-3 grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <dt className="sm:col-span-1 font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                {ref.num}
              </dt>
              <dd className="sm:col-span-11 space-y-0.5">
                <p className="text-xs sm:text-sm font-medium text-[#1C1917]">
                  {ref.citation}
                </p>
                {ref.note && (
                  <p className="text-xs text-[#6B655D]">{ref.note}</p>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#6B655D]">
          <span>{chapter.references.checkedDate}</span>
          <span className="font-serif italic">{chapter.references.closingNote}</span>
        </div>
      </footer>
    </article>
  );
}

function PrintBlock({ block }: { block: SectionBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="text-sm sm:text-[15px] leading-[1.78] text-[#292524]">
          {block.text}
        </p>
      );
    case 'subheading':
      return (
        <h4 className="font-serif text-base font-bold text-[#1C1917] pt-1">
          {block.text}
        </h4>
      );
    case 'sublabel':
      return <p className="text-xs font-medium text-[#6B655D]">{block.text}</p>;
    case 'grid': {
      const n = block.columns.length;
      const cls =
        n === 4
          ? 'grid-cols-2 sm:grid-cols-4'
          : n === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3';
      return (
        <div className="print-avoid-break my-3 space-y-2">
          <div className={`grid ${cls} gap-3`}>
            {block.columns.map((col, idx) => (
              <div
                key={`${col.num}-${idx}`}
                className="p-3.5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-md space-y-1.5"
              >
                <p className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                  {col.num}
                </p>
                {col.title && (
                  <p className="font-serif text-sm font-bold text-[#1C1917]">
                    {col.title}
                  </p>
                )}
                {col.body && (
                  <p className="text-xs leading-relaxed text-[#44403C]">
                    {col.body}
                  </p>
                )}
              </div>
            ))}
          </div>
          {block.caption && (
            <p className="text-xs text-[#6B655D]">{block.caption}</p>
          )}
        </div>
      );
    }
    case 'callout':
      return (
        <div className="print-avoid-break my-3 p-4 bg-[#F2EDE3] border border-[#DDD5C7] rounded-md space-y-1.5">
          <h4 className="text-sm font-bold text-[#1C1917]">{block.title}</h4>
          {block.paragraphs.map((p, idx) => (
            <p key={idx} className="text-xs sm:text-sm leading-relaxed text-[#44403C]">
              {p}
            </p>
          ))}
        </div>
      );
    case 'numbered_list':
      return (
        <div className="my-3 border-y border-[#E2DDD3] divide-y divide-[#E2DDD3]">
          {block.items.map((item, idx) => (
            <div
              key={`${item.num}-${idx}`}
              className="print-avoid-break py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs sm:text-sm"
            >
              <div className="sm:col-span-4 flex items-baseline gap-2">
                <span className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                  {item.num}
                </span>
                <span className="font-bold text-[#1C1917]">{item.title}</span>
              </div>
              <p className="sm:col-span-8 text-[#44403C]">{item.body}</p>
            </div>
          ))}
        </div>
      );
    case 'flow':
      return (
        <div className="print-avoid-break my-3 p-4 bg-[#F6F2EA] border border-[#E2DDD3] rounded-md space-y-2">
          {block.title && (
            <h4 className="text-xs sm:text-sm font-bold text-[#1C1917]">
              {block.title}
            </h4>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            {block.steps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="px-2.5 py-1 text-xs bg-[#FBF9F5] border border-[#D5CEC2] rounded">
                  {step}
                </span>
                {idx < block.steps.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[#9A4D2E]" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
          {block.caption && (
            <p className="text-xs text-[#6B655D]">{block.caption}</p>
          )}
        </div>
      );
    case 'quote':
      return (
        <blockquote className="print-avoid-break my-4 py-4 px-4 border-y border-[#D5CEC2] text-center space-y-1">
          {block.label && (
            <p className="font-mono text-xs text-[#9A4D2E]">{block.label}</p>
          )}
          <p className="font-serif text-base italic text-[#1C1917]">
            “{block.text}”
          </p>
        </blockquote>
      );
    case 'formula':
      return (
        <div className="print-avoid-break my-3 p-4 bg-[#F6F2EA] border border-[#E2DDD3] rounded-md space-y-1">
          {block.kicker && (
            <p className="font-mono text-xs text-[#6B655D]">{block.kicker}</p>
          )}
          <p className="font-serif text-lg font-bold text-[#1B3B48] tabular-nums">
            {block.expression}
          </p>
          {block.notes.map((n, idx) => (
            <p key={idx} className="text-xs text-[#57534E]">
              {n}
            </p>
          ))}
        </div>
      );
    case 'metric_chart': {
      const vals = block.bars.map((b) => {
        const m = b.value.match(/(\d+(?:\.\d+)?)/);
        return m ? parseFloat(m[1]) : 0;
      });
      const maxVal = Math.max(...vals, 1);
      return (
        <div className="print-avoid-break my-3 p-4 bg-[#F6F2EA] border border-[#E2DDD3] rounded-md space-y-3">
          <div>
            {block.kicker && (
              <p className="font-mono text-xs text-[#6B655D]">{block.kicker}</p>
            )}
            <p className="font-serif text-xl font-bold text-[#1B3B48] tabular-nums">
              {block.headline}
            </p>
          </div>
          {block.chartTitle && (
            <p className="text-xs font-bold text-[#1C1917]">{block.chartTitle}</p>
          )}
          <div className="space-y-2">
            {block.bars.map((bar, idx) => {
              const widthPct = Math.round(((vals[idx] || 0) / maxVal) * 100);
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{bar.label}</span>
                    <span className="font-mono tabular-nums">{bar.value}</span>
                  </div>
                  <div className="h-2 bg-[#E5DEC9] rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-[#1B3B48]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {block.caption && (
            <p className="text-xs text-[#6B655D]">{block.caption}</p>
          )}
        </div>
      );
    }
    default:
      return null;
  }
}
