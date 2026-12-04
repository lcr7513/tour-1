import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  MapPin,
  Printer,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_ARCHIVE_PHOTOS, CHAPTERS } from '../data/loadAnthology';
import { ArchivePhotoItem, Chapter, SectionBlock } from '../types/anthology';
import { EditorialImage } from './EditorialImage';

interface ChapterReaderProps {
  chapter: Chapter;
  initialSectionIndex?: string | null;
  onBackToCatalog: () => void;
  onSelectChapter: (chapterId: string) => void;
  onPrintScope: (scope: string) => void;
  onOpenLightbox: (photo: ArchivePhotoItem) => void;
  isBookmarked: boolean;
  onToggleBookmark: (chapterId: string) => void;
  isRead: boolean;
  onToggleRead: (chapterId: string) => void;
}

export function ChapterReader({
  chapter,
  initialSectionIndex,
  onBackToCatalog,
  onSelectChapter,
  onPrintScope,
  onOpenLightbox,
  isBookmarked,
  onToggleBookmark,
  isRead,
  onToggleRead,
}: ChapterReaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeAnchor, setActiveAnchor] = useState<string>('intro');

  const chapterIdx = useMemo(
    () => CHAPTERS.findIndex((c) => c.id === chapter.id),
    [chapter.id]
  );
  const prevChapter = chapterIdx > 0 ? CHAPTERS[chapterIdx - 1] : null;
  const nextChapter =
    chapterIdx >= 0 && chapterIdx < CHAPTERS.length - 1
      ? CHAPTERS[chapterIdx + 1]
      : null;

  const findArchivePhoto = (src: string): ArchivePhotoItem => {
    return (
      ALL_ARCHIVE_PHOTOS.find((p) => p.src === src && p.chapterId === chapter.id) ||
      ALL_ARCHIVE_PHOTOS.find((p) => p.src === src) || {
        src,
        caption: chapter.featuredPhotoCaption || chapter.title,
        sectionIndex: '01',
        sectionTitle: chapter.title,
        page: chapter.startPage,
        plateNumber: '01',
        chapterId: chapter.id,
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        fieldSite: chapter.fieldSite,
        region: chapter.region,
        theme: chapter.theme,
      }
    );
  };

  useEffect(() => {
    if (initialSectionIndex) {
      const target = document.getElementById(`sec-${initialSectionIndex}`);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveAnchor('intro');
  }, [chapter.id, initialSectionIndex]);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setScrollProgress(pct);

      const anchors = [
        'intro',
        ...chapter.sections.map((s) => `sec-${s.index}`),
        'references',
      ];
      let current = 'intro';
      for (const id of anchors) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = id;
          }
        }
      }
      setActiveAnchor(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [chapter]);

  const scrollToSection = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5]">
      {/* Thin Reading Depth Bar */}
      <div
        className="fixed top-16 left-0 right-0 h-[2px] bg-[#EAE3D7] z-30 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#9A4D2E] transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Sub-navigation Ribbon */}
      <div className="border-b border-[#E2DDD3] bg-[#F6F2EA]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>전체 도록</span>
            </button>
            <span className="text-[#C7BFB1]" aria-hidden="true">
              /
            </span>
            <label htmlFor="chapter-switcher" className="sr-only">
              장 선택
            </label>
            <select
              id="chapter-switcher"
              value={chapter.id}
              onChange={(e) => onSelectChapter(e.target.value)}
              className="text-xs sm:text-sm font-medium bg-[#FBF9F5] border border-[#D5CEC2] rounded-md px-2.5 py-1.5 text-[#1C1917] max-w-[220px] sm:max-w-xs truncate focus:outline-none focus:border-[#1B3B48] cursor-pointer"
            >
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.number}장 · {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onPrintScope(chapter.id)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border bg-[#FBF9F5] text-[#57534E] border-[#D5CEC2] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="현재 장을 A4 PDF로 인쇄"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>이 장 인쇄</span>
            </button>

            <button
              type="button"
              onClick={() => onPrintScope('all')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border bg-[#FBF9F5] text-[#57534E] border-[#D5CEC2] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="전체 19편을 A4 PDF로 인쇄"
            >
              <Printer className="w-3.5 h-3.5 text-[#9A4D2E]" aria-hidden="true" />
              <span>전체 PDF 인쇄</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleRead(chapter.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRead
                  ? 'bg-[#1B3B48] text-[#FBF9F5] border-[#1B3B48]'
                  : 'bg-[#FBF9F5] text-[#57534E] border-[#D5CEC2] hover:text-[#1C1917]'
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isRead ? '읽음 완료' : '읽음 표시'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(chapter.id)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'bg-[#9A4D2E] text-[#FBF9F5] border-[#9A4D2E]'
                  : 'bg-[#FBF9F5] text-[#57534E] border-[#D5CEC2] hover:text-[#1C1917]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isBookmarked ? '저장됨' : '저장'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Asymmetric Museum Grid */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Sticky Curatorial Index Rail */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Field Metadata Box */}
              <div className="p-5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3.5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#6B655D]">
                  CHAPTER {chapter.number} · {chapter.fieldNotesTag}
                </p>
                <div className="space-y-2.5 text-xs border-t border-[#E2DDD3] pt-3.5">
                  <div>
                    <dt className="text-[#78716C]">탐방 장소</dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5 flex items-start gap-1.5">
                      <MapPin
                        className="w-3.5 h-3.5 text-[#9A4D2E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{chapter.fieldSite}</span>
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <dt className="text-[#78716C]">지역</dt>
                      <dd className="font-medium text-[#1C1917] mt-0.5">{chapter.region}</dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">수록 페이지</dt>
                      <dd className="font-mono text-[#1C1917] mt-0.5 tabular-nums">
                        p.{chapter.startPage}–{chapter.endPage}
                      </dd>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Outline Navigation */}
              <nav aria-label="단원 목차" className="hidden lg:block space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#78716C] px-2.5 pb-2">
                  CONTENTS
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('intro')}
                  className={`w-full text-left px-2.5 py-2 text-xs rounded-md transition-colors cursor-pointer ${
                    activeAnchor === 'intro'
                      ? 'bg-[#EFEAE1] text-[#1C1917] font-semibold'
                      : 'text-[#57534E] hover:bg-[#F4EFE7] hover:text-[#1C1917]'
                  }`}
                >
                  00 · 탐방에서 시작한 이야기
                </button>

                {chapter.sections.map((sec) => {
                  const id = `sec-${sec.index}`;
                  const active = activeAnchor === id;
                  return (
                    <button
                      key={sec.index}
                      type="button"
                      onClick={() => scrollToSection(id)}
                      className={`w-full text-left px-2.5 py-2 text-xs rounded-md transition-colors flex items-start gap-2 cursor-pointer ${
                        active
                          ? 'bg-[#EFEAE1] text-[#1C1917] font-semibold'
                          : 'text-[#57534E] hover:bg-[#F4EFE7] hover:text-[#1C1917]'
                      }`}
                    >
                      <span className="font-mono text-[#9A4D2E] shrink-0 tabular-nums">
                        {sec.index}
                      </span>
                      <span className="line-clamp-2">{sec.title}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => scrollToSection('references')}
                  className={`w-full text-left px-2.5 py-2 text-xs rounded-md transition-colors cursor-pointer ${
                    activeAnchor === 'references'
                      ? 'bg-[#EFEAE1] text-[#1C1917] font-semibold'
                      : 'text-[#57534E] hover:bg-[#F4EFE7] hover:text-[#1C1917]'
                  }`}
                >
                  참고문헌과 관련 자료
                </button>
              </nav>

              {/* Chapter Photos Strip */}
              {chapter.photos.length > 0 && (
                <div className="hidden lg:block pt-2 border-t border-[#E2DDD3] space-y-2.5">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#78716C]">
                    FIELD PHOTOGRAPHS ({chapter.photos.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {chapter.photos.map((ph, idx) => (
                      <button
                        key={ph.src}
                        type="button"
                        onClick={() => onOpenLightbox(findArchivePhoto(ph.src))}
                        className="group relative aspect-[4/3] rounded overflow-hidden border border-[#DDD6C9] bg-[#EAE3D7] cursor-pointer"
                        title={ph.caption}
                      >
                        <EditorialImage
                          src={ph.src}
                          alt={ph.caption || `${chapter.fieldSite} 사진 ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Right/Center Reading Canvas */}
          <article className="lg:col-span-9 max-w-[740px]">
            {/* Chapter Header & Intro Framing */}
            <header id="intro" className="scroll-mt-24 space-y-6 pb-12 border-b border-[#E2DDD3]">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#78716C]">
                {chapter.categoryKeywords || chapter.fieldNotesTag}
              </p>

              <div className="space-y-3">
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#1C1917] leading-[1.24] balance-text">
                  {chapter.title}
                </h1>
                <p className="text-base sm:text-lg text-[#57534E] font-medium leading-relaxed">
                  {chapter.subtitle}
                </p>
              </div>

              {/* Core Question Callout */}
              <div className="p-6 bg-[#EFEAE1] border border-[#DDD5C7] rounded-lg space-y-2">
                <p className="text-xs font-mono uppercase tracking-wider text-[#9A4D2E]">
                  핵심 질문 · CORE INQUIRY
                </p>
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] leading-relaxed">
                  {chapter.coreQuestion}
                </p>
              </div>

              {/* Origin Paragraph */}
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#1C1917]">
                  탐구의 출발점 · {chapter.readDeck}
                </h2>
                <p className="text-[15.5px] sm:text-base leading-[1.82] text-[#292524]">
                  {chapter.origin}
                </p>
                {chapter.contentsIntro && chapter.contentsIntro !== chapter.origin && (
                  <p className="text-[15.5px] sm:text-base leading-[1.82] text-[#44403C]">
                    {chapter.contentsIntro}
                  </p>
                )}
              </div>

              {/* Mobile & Quick Jump TOC Grid */}
              <div className="pt-4">
                <div className="p-5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1C1917]">
                      {chapter.contentsHeading || '단원 목차'}
                    </p>
                    {chapter.methodNote && (
                      <p className="text-xs text-[#78716C]">{chapter.methodNote}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-2 border-t border-[#E2DDD3]">
                    {chapter.sections.map((sec) => (
                      <button
                        key={sec.index}
                        type="button"
                        onClick={() => scrollToSection(`sec-${sec.index}`)}
                        className="text-left py-1.5 text-xs sm:text-sm text-[#44403C] hover:text-[#1B3B48] flex items-baseline gap-2.5 transition-colors cursor-pointer"
                      >
                        <span className="font-mono text-xs text-[#9A4D2E] shrink-0 tabular-nums">
                          {sec.index}
                        </span>
                        <span className="hover:underline">{sec.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </header>

            {/* All Sections (01..09) */}
            <div className="divide-y divide-[#E2DDD3]">
              {chapter.sections.map((sec) => (
                <section
                  key={sec.index}
                  id={`sec-${sec.index}`}
                  className="scroll-mt-24 py-12 space-y-6"
                >
                  <div className="space-y-2">
                    <p className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                      SECTION {sec.index} · p.{sec.page}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-[1.75rem] font-bold text-[#1C1917] leading-snug balance-text">
                      {sec.title}
                    </h2>
                    {sec.subtitle && (
                      <p className="text-sm text-[#6B655D]">{sec.subtitle}</p>
                    )}
                  </div>

                  {/* Section Inline Photos */}
                  {sec.photos.length > 0 && (
                    <div className="space-y-4">
                      {sec.photos.map((ph, pIdx) => (
                        <figure key={ph.src} className="my-2">
                          <div
                            onClick={() => onOpenLightbox(findArchivePhoto(ph.src))}
                            className="relative max-h-[480px] bg-[#EAE3D7] rounded-lg overflow-hidden border border-[#DDD6C9] cursor-pointer group flex items-center justify-center"
                          >
                            <EditorialImage
                              src={ph.src}
                              alt={ph.caption || sec.title}
                              className="w-full max-h-[480px] object-contain bg-[#F2EDE3] transition-transform duration-500 group-hover:scale-[1.01]"
                              fallbackLabel={sec.title}
                            />
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#FBF9F5] bg-[#1C1917]/75 rounded-md opacity-90 group-hover:opacity-100 transition-opacity">
                              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>확대</span>
                            </span>
                          </div>
                          {ph.caption && (
                            <figcaption className="mt-2 text-xs font-serif italic text-[#6B655D]">
                              Fig. {sec.index}.{pIdx + 1} — {ph.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* Section Blocks */}
                  <div className="space-y-5">
                    {sec.blocks.map((block, bIdx) => (
                      <RenderSectionBlock key={bIdx} block={block} />
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* References Section */}
            <section
              id="references"
              className="scroll-mt-24 pt-12 pb-10 border-t border-[#D5CEC2] space-y-6"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#78716C]">
                  {chapter.references.subtitle || 'REFERENCES'}
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#1C1917]">
                  {chapter.references.title || '참고문헌과 관련 자료'}
                </h2>
              </div>

              <dl className="divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
                {chapter.references.items.map((ref) => (
                  <div
                    key={ref.num}
                    className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                  >
                    <dt className="sm:col-span-1 font-mono text-xs font-semibold text-[#9A4D2E] pt-0.5 tabular-nums">
                      {ref.num}
                    </dt>
                    <dd className="sm:col-span-11 space-y-1">
                      <p className="text-sm font-medium text-[#1C1917] leading-relaxed">
                        {ref.citation}
                      </p>
                      {ref.note && (
                        <p className="text-xs text-[#6B655D] leading-relaxed">
                          {ref.note}
                        </p>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                {chapter.references.checkedDate && (
                  <p className="text-xs text-[#78716C]">{chapter.references.checkedDate}</p>
                )}
                {chapter.references.closingNote && (
                  <p className="text-sm font-serif italic text-[#44403C]">
                    {chapter.references.closingNote}
                  </p>
                )}
              </div>
            </section>

            {/* Prev / Next Chapter Navigation */}
            <nav
              aria-label="이전·다음 장 이동"
              className="pt-8 border-t border-[#E2DDD3] grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => onSelectChapter(prevChapter.id)}
                  className="text-left p-5 bg-[#F6F2EA] hover:bg-[#EFEAE1] border border-[#E2DDD3] rounded-lg transition-colors space-y-1.5 cursor-pointer"
                >
                  <p className="text-xs text-[#6B655D] inline-flex items-center gap-1">
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>이전 장 · {prevChapter.number}장</span>
                  </p>
                  <p className="font-serif text-base font-bold text-[#1C1917] line-clamp-1">
                    {prevChapter.title}
                  </p>
                  <p className="text-xs text-[#78716C]">{prevChapter.fieldSite}</p>
                </button>
              ) : (
                <div />
              )}

              {nextChapter && (
                <button
                  type="button"
                  onClick={() => onSelectChapter(nextChapter.id)}
                  className="text-left sm:text-right p-5 bg-[#F6F2EA] hover:bg-[#EFEAE1] border border-[#E2DDD3] rounded-lg transition-colors space-y-1.5 cursor-pointer"
                >
                  <p className="text-xs text-[#6B655D] inline-flex items-center sm:justify-end gap-1 w-full">
                    <span>다음 장 · {nextChapter.number}장</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </p>
                  <p className="font-serif text-base font-bold text-[#1C1917] line-clamp-1">
                    {nextChapter.title}
                  </p>
                  <p className="text-xs text-[#78716C]">{nextChapter.fieldSite}</p>
                </button>
              )}
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}

function RenderSectionBlock({ block }: { block: SectionBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="text-[15.5px] sm:text-base leading-[1.82] text-[#292524]">
          {block.text}
        </p>
      );

    case 'subheading':
      return (
        <h3 className="font-serif text-lg font-bold text-[#1C1917] pt-2">
          {block.text}
        </h3>
      );

    case 'sublabel':
      return (
        <p className="text-xs text-[#6B655D] font-medium pt-1">{block.text}</p>
      );

    case 'grid': {
      const colCount = block.columns.length;
      const gridColsClass =
        colCount === 4
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          : colCount === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 md:grid-cols-3';
      return (
        <div className="my-4 space-y-2.5">
          <div className={`grid ${gridColsClass} gap-3.5`}>
            {block.columns.map((col, idx) => (
              <div
                key={`${col.num}-${idx}`}
                className="p-4 sm:p-5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-2"
              >
                <p className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums">
                  {col.num}
                </p>
                {col.title && (
                  <h4 className="font-serif text-base font-bold text-[#1C1917]">
                    {col.title}
                  </h4>
                )}
                {col.body && (
                  <p className="text-xs sm:text-sm leading-relaxed text-[#44403C]">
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
        <div className="my-4 p-5 sm:p-6 bg-[#F2EDE3] border border-[#DDD5C7] rounded-lg space-y-2.5">
          <h3 className="text-sm sm:text-base font-bold text-[#1C1917]">
            {block.title}
          </h3>
          <div className="space-y-2">
            {block.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-sm leading-[1.75] text-[#44403C]"
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      );

    case 'numbered_list':
      return (
        <div className="my-4 border-y border-[#E2DDD3] divide-y divide-[#E2DDD3]">
          {block.items.map((item, idx) => (
            <div
              key={`${item.num}-${idx}`}
              className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
            >
              <div className="sm:col-span-4 flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#9A4D2E] tabular-nums shrink-0">
                  {item.num}
                </span>
                <span className="text-sm font-bold text-[#1C1917]">
                  {item.title}
                </span>
              </div>
              <p className="sm:col-span-8 text-sm text-[#44403C] leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      );

    case 'flow':
      return (
        <div className="my-4 p-5 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3">
          {block.title && (
            <h4 className="text-sm font-bold text-[#1C1917]">{block.title}</h4>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {block.steps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#FBF9F5] border border-[#D5CEC2] rounded-md text-[#1C1917]">
                  {step}
                </span>
                {idx < block.steps.length - 1 && (
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#9A4D2E] shrink-0"
                    aria-hidden="true"
                  />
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
        <blockquote className="my-6 py-6 px-4 sm:px-8 border-y border-[#D5CEC2] text-center space-y-2">
          {block.label && (
            <p className="text-xs font-mono uppercase tracking-widest text-[#9A4D2E]">
              {block.label}
            </p>
          )}
          <p className="font-serif text-lg sm:text-xl italic font-medium text-[#1C1917] leading-relaxed balance-text">
            “{block.text}”
          </p>
        </blockquote>
      );

    case 'formula':
      return (
        <div className="my-4 p-5 sm:p-6 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-2">
          {block.kicker && (
            <p className="font-mono text-xs uppercase tracking-widest text-[#6B655D]">
              {block.kicker}
            </p>
          )}
          <p className="font-serif text-xl sm:text-2xl font-bold text-[#1B3B48] tabular-nums">
            {block.expression}
          </p>
          {block.notes.length > 0 && (
            <div className="pt-1 space-y-1">
              {block.notes.map((n, idx) => (
                <p key={idx} className="text-xs text-[#57534E]">
                  {n}
                </p>
              ))}
            </div>
          )}
        </div>
      );

    case 'metric_chart': {
      const numericVals = block.bars.map((b) => {
        const m = b.value.match(/(\d+(?:\.\d+)?)/);
        return m ? parseFloat(m[1]) : 0;
      });
      const maxVal = Math.max(...numericVals, 1);

      return (
        <div className="my-4 p-5 sm:p-6 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-5">
          <div>
            {block.kicker && (
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B655D]">
                {block.kicker}
              </p>
            )}
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1B3B48] mt-1 tabular-nums">
              {block.headline}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#E2DDD3]">
            {block.chartTitle && (
              <h4 className="text-sm font-bold text-[#1C1917]">
                {block.chartTitle}
              </h4>
            )}
            <div className="space-y-3">
              {block.bars.map((bar, idx) => {
                const val = numericVals[idx] || 0;
                const widthPct = Math.round((val / maxVal) * 100);
                return (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#1C1917]">{bar.label}</span>
                      <span className="font-mono text-[#44403C] tabular-nums">
                        {bar.value}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#E5DEC9] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#1B3B48] rounded-sm"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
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
