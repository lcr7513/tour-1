import { ArrowRight, ZoomIn } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_ARCHIVE_PHOTOS, THEME_OPTIONS, TOTAL_PHOTOS_COUNT } from '../data/loadAnthology';
import { ArchivePhotoItem, ThemeCategory } from '../types/anthology';
import { EditorialImage } from './EditorialImage';

interface PhotoArchiveProps {
  onOpenLightbox: (photo: ArchivePhotoItem) => void;
  onJumpToSection: (chapterId: string, sectionIndex: string) => void;
}

export function PhotoArchive({
  onOpenLightbox,
  onJumpToSection,
}: PhotoArchiveProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeCategory>('전체');

  const filteredPhotos = useMemo(() => {
    if (selectedTheme === '전체') return ALL_ARCHIVE_PHOTOS;
    return ALL_ARCHIVE_PHOTOS.filter((p) => p.theme === selectedTheme);
  }, [selectedTheme]);

  return (
    <main className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-14 pb-24">
      {/* Header */}
      <div className="space-y-4 pb-8 border-b border-[#E2DDD3]">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B655D]">
          FIELD PHOTOGRAPHY ARCHIVE · {TOTAL_PHOTOS_COUNT} PLATES
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] balance-text">
              현장에서 기록한 {TOTAL_PHOTOS_COUNT}점의 답사 사진
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              헌법재판소 사무처와 백송, 국립세계문자박물관의 고서, 인천개항박물관과
              경기장, 문화비축기지, 안동 이육사문학관에 이르기까지 책에 수록된 모든
              원본 현장 사진을 주제별로 모아 볼 수 있습니다.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="사진 주제 필터"
          >
            {THEME_OPTIONS.map((theme) => {
              const count =
                theme === '전체'
                  ? ALL_ARCHIVE_PHOTOS.length
                  : ALL_ARCHIVE_PHOTOS.filter((p) => p.theme === theme).length;
              const active = selectedTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTheme(theme)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B3B48] text-[#FBF9F5]'
                      : 'bg-[#F2EDE3] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {theme} <span className="tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exhibition Gallery Grid */}
      <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredPhotos.map((photo) => (
          <figure
            key={`${photo.plateNumber}-${photo.src}`}
            className="flex flex-col justify-between bg-[#FBF9F5] border border-[#E2DDD3] rounded-lg overflow-hidden group"
          >
            <div>
              <div
                onClick={() => onOpenLightbox(photo)}
                className="relative aspect-[4/3] bg-[#EAE3D7] overflow-hidden cursor-pointer border-b border-[#E2DDD3]"
              >
                <EditorialImage
                  src={photo.src}
                  alt={photo.caption || photo.fieldSite}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  fallbackLabel={photo.fieldSite}
                />
                <span className="absolute top-3 right-3 p-1.5 bg-[#1C1917]/70 text-[#FBF9F5] rounded-md opacity-85 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              <div className="p-5 space-y-2.5">
                <p className="text-xs text-[#6B655D] tabular-nums">
                  <span className="font-mono font-semibold text-[#9A4D2E]">
                    PLATE {photo.plateNumber}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{photo.chapterNumber}장</span>
                  <span aria-hidden="true"> · </span>
                  <span>p.{photo.page}</span>
                </p>

                <h2 className="font-serif text-base font-bold text-[#1C1917] leading-snug">
                  {photo.fieldSite}
                </h2>

                <figcaption className="text-xs sm:text-sm text-[#44403C] leading-relaxed">
                  {photo.caption}
                </figcaption>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#EEE9DF] bg-[#F9F6F0] flex items-center justify-between gap-3">
              <p className="text-xs text-[#78716C] truncate">
                {photo.sectionIndex}단원 · {photo.sectionTitle}
              </p>
              <button
                type="button"
                onClick={() => onJumpToSection(photo.chapterId, photo.sectionIndex)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B48] hover:text-[#9A4D2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>본문 보기</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </figure>
        ))}
      </div>
    </main>
  );
}
