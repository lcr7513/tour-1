import { ArrowRight, Bookmark, Download, Printer, Search, X, ZoomIn } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_ARCHIVE_PHOTOS,
  CHAPTERS,
  THEME_OPTIONS,
  TOTAL_PHOTOS_COUNT,
  TOTAL_REFS_COUNT,
  TOTAL_SECTIONS_COUNT,
} from '../data/loadAnthology';
import { ArchivePhotoItem, Chapter, ThemeCategory } from '../types/anthology';
import { EditorialImage } from './EditorialImage';

interface FrontPageProps {
  onSelectChapter: (chapterId: string) => void;
  onOpenPhotos: () => void;
  onPrintAll: () => void;
  onOpenHtmlWorkspace: () => void;
  onOpenLightbox: (photo: ArchivePhotoItem) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (chapterId: string) => void;
  readIds: string[];
  lastReadId: string | null;
}

const SPOTLIGHT_IDS = ['ch01', 'ch02', 'ch05', 'ch14', 'ch17', 'ch18'];

export function FrontPage({
  onSelectChapter,
  onOpenPhotos,
  onPrintAll,
  onOpenHtmlWorkspace,
  onOpenLightbox,
  bookmarkedIds,
  onToggleBookmark,
  readIds,
  lastReadId,
}: FrontPageProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeCategory>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const spotlightChapters = useMemo(
    () => CHAPTERS.filter((ch) => SPOTLIGHT_IDS.includes(ch.id)),
    []
  );
  const activeSpotlight = spotlightChapters[spotlightIndex] || CHAPTERS[0];
  const spotlightArchivePhoto = useMemo(
    () =>
      ALL_ARCHIVE_PHOTOS.find(
        (p) => p.chapterId === activeSpotlight.id && p.src === activeSpotlight.featuredPhoto
      ) || ALL_ARCHIVE_PHOTOS[0],
    [activeSpotlight]
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CHAPTERS.filter((ch) => {
      if (selectedTheme !== '전체' && ch.theme !== selectedTheme) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(ch.id)) return false;
      if (!q) return true;
      const hay = [
        ch.title,
        ch.subtitle,
        ch.fieldSite,
        ch.region,
        ch.coreQuestion,
        ch.origin,
        ch.theme,
        ch.fieldNotesTag,
        ...ch.sections.map((s) => `${s.title} ${s.subtitle}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [selectedTheme, searchQuery, onlyBookmarked, bookmarkedIds]);

  const leadChapter = filteredChapters[0] || null;
  const secondaryChapters = filteredChapters.slice(1, 4);
  const remainingChapters = filteredChapters.slice(4);

  const lastReadChapter = lastReadId
    ? CHAPTERS.find((c) => c.id === lastReadId)
    : null;

  return (
    <main className="pb-24">
      {/* Curatorial Exhibition Hero */}
      <section className="border-b border-[#E2DDD3] bg-[#F6F2EA]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Editorial Thesis */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#6B655D]">
                  PLACE-BASED INQUIRY · MUSEUM &amp; FIELD MONOGRAPH
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.22] tracking-tight text-[#1C1917] balance-text">
                  박물관과 현장에서 길어 올린
                  <br />
                  19편의 질문과 답사 기록
                </h1>
                <p className="text-base sm:text-[17px] leading-[1.75] text-[#44403C] max-w-xl">
                  헌법재판소에서 인천개항박물관, 서울기록원, 문화비축기지, 안동
                  이육사문학관까지. 직접 걸으며 관찰한 현장의 사진과 문헌 탐색,
                  제도·공간·시민의 질문을 한 권의 디지털 도록으로 엮었습니다.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectChapter(lastReadChapter ? lastReadChapter.id : CHAPTERS[0].id)
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B48]"
                  >
                    <span>
                      {lastReadChapter
                        ? `이어 읽기 · ${lastReadChapter.number}장`
                        : '1장부터 읽기'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenPhotos}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1C1917] bg-[#FBF9F5] hover:bg-[#EFEAE1] border border-[#D5CEC2] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B48]"
                  >
                    <span>현장 사진첩 ({TOTAL_PHOTOS_COUNT}점)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onPrintAll}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#1C1917] bg-[#FBF9F5] hover:bg-[#EFEAE1] border border-[#D5CEC2] rounded-md transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#9A4D2E]" aria-hidden="true" />
                    <span>전체 PDF 인쇄</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenHtmlWorkspace}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#1C1917] bg-[#FBF9F5] hover:bg-[#EFEAE1] border border-[#D5CEC2] rounded-md transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#1B3B48]" aria-hidden="true" />
                    <span>HTML 저장·미리보기</span>
                  </button>
                </div>

                {/* Spotlight Switcher Tabs */}
                <div className="pt-4 border-t border-[#E2DDD3]">
                  <p className="text-xs text-[#6B655D] mb-2.5">주요 답사 현장 미리보기</p>
                  <div className="flex flex-wrap gap-1.5">
                    {spotlightChapters.map((ch, idx) => {
                      const active = idx === spotlightIndex;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSpotlightIndex(idx)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1C1917] text-[#FBF9F5]'
                              : 'bg-[#FBF9F5] text-[#57534E] border border-[#E2DDD3] hover:text-[#1C1917]'
                          }`}
                        >
                          {ch.number}. {ch.fieldSite}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Featured Exhibition Frame */}
            <div className="lg:col-span-6 flex flex-col bg-[#FBF9F5] border border-[#DDD6C9] rounded-lg overflow-hidden">
              <div className="relative aspect-[4/3] lg:aspect-auto lg:flex-1 min-h-[280px] bg-[#EAE3D7] overflow-hidden group">
                <EditorialImage
                  src={activeSpotlight.featuredPhoto}
                  alt={`${activeSpotlight.fieldSite} — ${activeSpotlight.title}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  fallbackLabel={activeSpotlight.fieldSite}
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => onOpenLightbox(spotlightArchivePhoto)}
                  className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FBF9F5] bg-[#1C1917]/75 hover:bg-[#1C1917] backdrop-blur-sm rounded-md transition-colors cursor-pointer"
                  aria-label="사진 크게 보기"
                >
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>사진 확대</span>
                </button>
                <div className="absolute bottom-3.5 left-4 right-4 text-[#FBF9F5]">
                  <p className="text-xs font-mono tracking-wider opacity-85">
                    CHAPTER {activeSpotlight.number} · {activeSpotlight.fieldSite}
                  </p>
                  <p className="font-serif text-lg sm:text-xl font-semibold mt-0.5 line-clamp-1">
                    {activeSpotlight.title}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E2DDD3] bg-[#FBF9F5]">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-[#6B655D]">핵심 질문</p>
                  <p className="text-sm font-medium text-[#1C1917] line-clamp-2">
                    “{activeSpotlight.coreQuestion}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectChapter(activeSpotlight.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3B48] bg-[#EFEAE1] hover:bg-[#E5DEC9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>이 장 읽기</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Operational & Archival Metrics Strip (4 Columns) */}
          <div className="mt-10 pt-8 border-t border-[#E2DDD3] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#6B655D]">수록 탐구 전자책</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1 tabular-nums">
                {CHAPTERS.length}편
              </p>
              <p className="text-xs text-[#78716C] mt-0.5">p.1 – p.246 완역 수록</p>
            </div>
            <div>
              <p className="text-xs text-[#6B655D]">현장 사진 아카이브</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1 tabular-nums">
                {TOTAL_PHOTOS_COUNT}점
              </p>
              <p className="text-xs text-[#78716C] mt-0.5">모든 장 원본 답사 사진 수록</p>
            </div>
            <div>
              <p className="text-xs text-[#6B655D]">세부 탐구 단원</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1 tabular-nums">
                {TOTAL_SECTIONS_COUNT}개
              </p>
              <p className="text-xs text-[#78716C] mt-0.5">현장 관찰 · 도해 · 개념 구조</p>
            </div>
            <div>
              <p className="text-xs text-[#6B655D]">법령·문헌 참고자료</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1 tabular-nums">
                {TOTAL_REFS_COUNT}건
              </p>
              <p className="text-xs text-[#78716C] mt-0.5">
                {readIds.length > 0
                  ? `현재 ${readIds.length}편 읽음 완료`
                  : '전체 출처 및 서지 정보'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E2DDD3]">
          {/* Theme Segmented Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="주제별 분류"
          >
            {THEME_OPTIONS.map((theme) => {
              const count =
                theme === '전체'
                  ? CHAPTERS.length
                  : CHAPTERS.filter((c) => c.theme === theme).length;
              const isSelected = selectedTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTheme(theme)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B3B48] text-[#FBF9F5]'
                      : 'bg-[#F2EDE3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#EAE3D7]'
                  }`}
                >
                  {theme} <span className="tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search & Bookmark Filter */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="박물관, 주제, 질문 검색..."
                aria-label="탐구 기록 검색"
                className="w-full pl-9 pr-8 py-2 text-sm bg-[#FBF9F5] border border-[#D5CEC2] rounded-md text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none focus:border-[#1B3B48]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              aria-pressed={onlyBookmarked}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyBookmarked
                  ? 'bg-[#9A4D2E] text-[#FBF9F5] border-[#9A4D2E]'
                  : 'bg-[#FBF9F5] text-[#57534E] border-[#D5CEC2] hover:text-[#1C1917]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>저장한 탐구 ({bookmarkedIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Catalog Content: 3-Tier Editorial Layout */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        {filteredChapters.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#D5CEC2] rounded-lg bg-[#F6F2EA]">
            <p className="font-serif text-lg font-semibold text-[#1C1917]">
              조건에 맞는 탐구 기록을 찾지 못했습니다.
            </p>
            <p className="text-sm text-[#6B655D] mt-2">
              검색어를 바꾸거나 필터를 초기화해 전체 19편의 기록을 살펴보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('전체');
                setSearchQuery('');
                setOnlyBookmarked(false);
              }}
              className="mt-5 px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors cursor-pointer"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Tier 1: Lead Featured Inquiry */}
            {leadChapter && (
              <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pb-10 border-b border-[#E2DDD3] items-stretch">
                <div
                  onClick={() => onSelectChapter(leadChapter.id)}
                  className="lg:col-span-7 relative aspect-[16/10] bg-[#EAE3D7] rounded-lg overflow-hidden border border-[#DDD6C9] cursor-pointer group"
                >
                  <EditorialImage
                    src={leadChapter.featuredPhoto}
                    alt={`${leadChapter.title} — ${leadChapter.fieldSite}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    fallbackLabel={leadChapter.fieldSite}
                  />
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between py-1">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs text-[#6B655D] tabular-nums">
                        <span className="font-mono font-semibold text-[#9A4D2E]">
                          {leadChapter.number}장
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{leadChapter.fieldSite}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{leadChapter.region}</span>
                      </p>
                      <BookmarkButton
                        isBookmarked={bookmarkedIds.includes(leadChapter.id)}
                        onToggle={() => onToggleBookmark(leadChapter.id)}
                      />
                    </div>

                    <h2
                      onClick={() => onSelectChapter(leadChapter.id)}
                      className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] hover:text-[#1B3B48] transition-colors cursor-pointer leading-snug balance-text"
                    >
                      {leadChapter.title}
                    </h2>

                    <p className="text-sm font-medium text-[#57534E]">
                      {leadChapter.subtitle}
                    </p>

                    <p className="text-sm sm:text-[15px] leading-[1.7] text-[#44403C]">
                      {leadChapter.origin}
                    </p>

                    <div className="p-4 bg-[#F2EDE3] border border-[#E2DDD3] rounded-md">
                      <p className="text-xs text-[#6B655D] mb-1">핵심 질문</p>
                      <p className="text-sm font-medium text-[#1C1917] leading-relaxed">
                        {leadChapter.coreQuestion}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 flex items-center justify-between gap-4">
                    <p className="text-xs text-[#78716C] tabular-nums">
                      {leadChapter.theme} · {leadChapter.sections.length}개 단원 · 사진{' '}
                      {leadChapter.photos.length}장
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectChapter(leadChapter.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>전문 읽기</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Tier 2: Secondary Curated Row (3 Columns) */}
            {secondaryChapters.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7 pb-10 border-b border-[#E2DDD3]">
                {secondaryChapters.map((ch) => (
                  <ChapterCard
                    key={ch.id}
                    chapter={ch}
                    isBookmarked={bookmarkedIds.includes(ch.id)}
                    isRead={readIds.includes(ch.id)}
                    onSelect={() => onSelectChapter(ch.id)}
                    onToggleBookmark={() => onToggleBookmark(ch.id)}
                  />
                ))}
              </div>
            )}

            {/* Tier 3: Remaining Catalog Grid (3 Columns) */}
            {remainingChapters.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {remainingChapters.map((ch) => (
                  <ChapterCard
                    key={ch.id}
                    chapter={ch}
                    isBookmarked={bookmarkedIds.includes(ch.id)}
                    isRead={readIds.includes(ch.id)}
                    onSelect={() => onSelectChapter(ch.id)}
                    onToggleBookmark={() => onToggleBookmark(ch.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function BookmarkButton({
  isBookmarked,
  onToggle,
}: {
  isBookmarked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={isBookmarked ? '저장 취소' : '이 탐구 저장'}
      aria-pressed={isBookmarked}
      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
        isBookmarked
          ? 'text-[#9A4D2E] bg-[#F2EDE3]'
          : 'text-[#8C857B] hover:text-[#1C1917] hover:bg-[#F2EDE3]'
      }`}
    >
      <Bookmark
        className="w-4 h-4"
        fill={isBookmarked ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
    </button>
  );
}

function ChapterCard({
  chapter,
  isBookmarked,
  isRead,
  onSelect,
  onToggleBookmark,
}: {
  chapter: Chapter;
  isBookmarked: boolean;
  isRead: boolean;
  onSelect: () => void;
  onToggleBookmark: () => void;
}) {
  return (
    <article className="flex flex-col justify-between group border border-[#E2DDD3] bg-[#FBF9F5] rounded-lg overflow-hidden hover:border-[#C7BFB1] transition-colors">
      <div>
        <div
          onClick={onSelect}
          className="relative aspect-[4/3] bg-[#EAE3D7] overflow-hidden cursor-pointer border-b border-[#E2DDD3]"
        >
          <EditorialImage
            src={chapter.featuredPhoto}
            alt={`${chapter.title} — ${chapter.fieldSite}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            fallbackLabel={chapter.fieldSite}
          />
          <span className="sr-only">{chapter.title}</span>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#6B655D] truncate tabular-nums">
              <span className="font-mono font-semibold text-[#9A4D2E]">
                {chapter.number}장
              </span>
              <span aria-hidden="true"> · </span>
              <span>{chapter.fieldSite}</span>
            </p>
            <BookmarkButton
              isBookmarked={isBookmarked}
              onToggle={onToggleBookmark}
            />
          </div>

          <h3
            onClick={onSelect}
            className="font-serif text-lg sm:text-xl font-bold text-[#1C1917] group-hover:text-[#1B3B48] transition-colors cursor-pointer leading-snug balance-text"
          >
            {chapter.title}
          </h3>

          <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2 leading-relaxed">
            {chapter.subtitle}
          </p>

          <p className="text-xs text-[#44403C] bg-[#F5F1E9] px-3 py-2.5 rounded border border-[#E6E0D4] line-clamp-2 leading-relaxed">
            “{chapter.coreQuestion}”
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[#EEE9DF] flex items-center justify-between gap-3 bg-[#F9F6F0]">
        <p className="text-xs text-[#78716C] truncate tabular-nums">
          {chapter.region} · 사진 {chapter.photos.length}장
          {isRead ? ' · 읽음' : ''}
        </p>
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B48] hover:text-[#9A4D2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>읽기</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
