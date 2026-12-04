import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import { useEffect } from 'react';
import { ALL_ARCHIVE_PHOTOS } from '../data/loadAnthology';
import { ArchivePhotoItem } from '../types/anthology';
import { EditorialImage } from './EditorialImage';

interface PhotoLightboxProps {
  photo: ArchivePhotoItem | null;
  onClose: () => void;
  onSelectPhoto: (photo: ArchivePhotoItem) => void;
  onJumpToSection: (chapterId: string, sectionIndex: string) => void;
}

export function PhotoLightbox({
  photo,
  onClose,
  onSelectPhoto,
  onJumpToSection,
}: PhotoLightboxProps) {
  const currentIndex = photo
    ? ALL_ARCHIVE_PHOTOS.findIndex(
        (p) => p.src === photo.src && p.plateNumber === photo.plateNumber
      )
    : -1;

  const prevPhoto =
    currentIndex > 0 ? ALL_ARCHIVE_PHOTOS[currentIndex - 1] : null;
  const nextPhoto =
    currentIndex >= 0 && currentIndex < ALL_ARCHIVE_PHOTOS.length - 1
      ? ALL_ARCHIVE_PHOTOS[currentIndex + 1]
      : null;

  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && prevPhoto) onSelectPhoto(prevPhoto);
      if (e.key === 'ArrowRight' && nextPhoto) onSelectPhoto(nextPhoto);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [photo, prevPhoto, nextPhoto, onClose, onSelectPhoto]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141210]/92 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 lg:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${photo.fieldSite} 사진 확대 보기`}
      onClick={onClose}
    >
      {/* Top Controls */}
      <div
        className="flex items-center justify-between gap-4 text-[#FBF9F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-mono text-xs tracking-wider text-[#D6CEBE] tabular-nums">
          PLATE {photo.plateNumber} / {ALL_ARCHIVE_PHOTOS.length} ·{' '}
          {photo.chapterNumber}장 · p.{photo.page}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-[#FBF9F5] rounded-md transition-colors cursor-pointer"
          aria-label="닫기"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>닫기</span>
        </button>
      </div>

      {/* Main Image Frame */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6 my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => prevPhoto && onSelectPhoto(prevPhoto)}
          disabled={!prevPhoto}
          aria-label="이전 사진"
          className="p-2.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none text-[#FBF9F5] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="max-w-4xl max-h-full flex items-center justify-center overflow-hidden rounded-lg bg-[#1C1917] border border-white/15">
          <EditorialImage
            src={photo.src}
            alt={photo.caption || photo.fieldSite}
            className="max-w-full max-h-[68vh] object-contain"
            fallbackLabel={photo.fieldSite}
          />
        </div>

        <button
          type="button"
          onClick={() => nextPhoto && onSelectPhoto(nextPhoto)}
          disabled={!nextPhoto}
          aria-label="다음 사진"
          className="p-2.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none text-[#FBF9F5] transition-colors cursor-pointer shrink-0"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Caption & Jump Bar */}
      <div
        className="max-w-4xl w-full mx-auto bg-[#1C1917]/90 border border-white/15 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#FBF9F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1 min-w-0">
          <p className="text-xs text-[#D6CEBE]">
            {photo.chapterTitle} · {photo.fieldSite} ({photo.region})
          </p>
          <p className="text-sm sm:text-base font-medium text-[#FBF9F5]">
            {photo.caption}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onJumpToSection(photo.chapterId, photo.sectionIndex);
            onClose();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FBF9F5] text-[#1C1917] hover:bg-[#EFEAE1] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>해당 단원 본문 읽기</span>
        </button>
      </div>
    </div>
  );
}
