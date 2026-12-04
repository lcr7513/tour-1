import { useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { ChapterReader } from './components/ChapterReader';
import { FrontPage } from './components/FrontPage';
import { Header } from './components/Header';
import { InquiryIndex } from './components/InquiryIndex';
import { PhotoArchive } from './components/PhotoArchive';
import { PhotoLightbox } from './components/PhotoLightbox';
import { PrintEditionView } from './components/PrintEditionView';
import { CHAPTERS } from './data/loadAnthology';
import { AppView, ArchivePhotoItem } from './types/anthology';

const STORAGE_BOOKMARKS = 'museum_monograph_bookmarks_v1';
const STORAGE_READ = 'museum_monograph_read_v1';
const STORAGE_LAST = 'museum_monograph_last_v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('catalog');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(CHAPTERS[0].id);
  const [targetSectionIndex, setTargetSectionIndex] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<ArchivePhotoItem | null>(null);
  const [printScope, setPrintScope] = useState<string>('all');
  const [printInitialTab, setPrintInitialTab] = useState<'print' | 'html-preview'>('print');
  const [autoPrint, setAutoPrint] = useState<boolean>(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_READ);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [lastReadId, setLastReadId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_LAST);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_READ, JSON.stringify(readIds));
    } catch {
      // ignore storage errors
    }
  }, [readIds]);

  const openChapter = (chapterId: string, sectionIndex: string | null = null) => {
    setSelectedChapterId(chapterId);
    setTargetSectionIndex(sectionIndex);
    setActiveView('reader');
    setLastReadId(chapterId);
    try {
      localStorage.setItem(STORAGE_LAST, chapterId);
    } catch {
      // ignore
    }
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    setTargetSectionIndex(null);
    if (view === 'print') {
      setPrintScope('all');
      setPrintInitialTab('print');
      setAutoPrint(false);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenHtmlWorkspace = () => {
    setPrintScope('all');
    setPrintInitialTab('html-preview');
    setAutoPrint(false);
    setActiveView('print');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleTriggerPrint = (scope: string) => {
    setPrintScope(scope);
    setPrintInitialTab('print');
    setAutoPrint(true);
    setActiveView('print');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleBookmark = (chapterId: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const toggleRead = (chapterId: string) => {
    setReadIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const activeChapter =
    CHAPTERS.find((c) => c.id === selectedChapterId) || CHAPTERS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenPrimaryChapter={() => openChapter(lastReadId || CHAPTERS[0].id)}
        hasResumeProgress={Boolean(lastReadId)}
      />

      <div className="flex-1">
        {activeView === 'catalog' && (
          <FrontPage
            onSelectChapter={(id) => openChapter(id)}
            onOpenPhotos={() => handleNavigate('photos')}
            onPrintAll={() => handleTriggerPrint('all')}
            onOpenHtmlWorkspace={handleOpenHtmlWorkspace}
            onOpenLightbox={(photo) => setLightboxPhoto(photo)}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
            readIds={readIds}
            lastReadId={lastReadId}
          />
        )}

        {activeView === 'reader' && (
          <ChapterReader
            chapter={activeChapter}
            initialSectionIndex={targetSectionIndex}
            onBackToCatalog={() => handleNavigate('catalog')}
            onSelectChapter={(id) => openChapter(id)}
            onPrintScope={(scope) => handleTriggerPrint(scope)}
            onOpenLightbox={(photo) => setLightboxPhoto(photo)}
            isBookmarked={bookmarkedIds.includes(activeChapter.id)}
            onToggleBookmark={toggleBookmark}
            isRead={readIds.includes(activeChapter.id)}
            onToggleRead={toggleRead}
          />
        )}

        {activeView === 'photos' && (
          <PhotoArchive
            onOpenLightbox={(photo) => setLightboxPhoto(photo)}
            onJumpToSection={(chId, secIdx) => openChapter(chId, secIdx)}
          />
        )}

        {activeView === 'questions' && (
          <InquiryIndex onSelectChapter={(id) => openChapter(id)} />
        )}

        {activeView === 'print' && (
          <PrintEditionView
            initialScope={printScope}
            initialTab={printInitialTab}
            autoPrint={autoPrint}
            onAutoPrintHandled={() => setAutoPrint(false)}
            onBack={() => handleNavigate('catalog')}
          />
        )}

        {activeView === 'about' && (
          <AboutView
            onStartReading={() => openChapter(CHAPTERS[0].id)}
            onOpenPhotos={() => handleNavigate('photos')}
          />
        )}
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[#E2DDD3] bg-[#F6F2EA] py-8">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6B655D]">
          <p className="font-serif text-sm text-[#44403C]">
            현장에서 시작한 탐구 · 박물관 여행 도록
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('catalog')}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              전체 도록
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('photos')}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              현장 사진첩
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('questions')}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              핵심 질문 색인
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('print')}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              인쇄·HTML 저장
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('about')}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              이 책에 대하여
            </button>
          </div>
        </div>
      </footer>

      <PhotoLightbox
        photo={lightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
        onSelectPhoto={(photo) => setLightboxPhoto(photo)}
        onJumpToSection={(chId, secIdx) => openChapter(chId, secIdx)}
      />
    </div>
  );
}
