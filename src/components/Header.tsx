import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView } from '../types/anthology';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenPrimaryChapter: () => void;
  hasResumeProgress: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'catalog', label: '전체 도록' },
  { id: 'photos', label: '현장 사진첩' },
  { id: 'questions', label: '핵심 질문 색인' },
  { id: 'print', label: '인쇄·HTML' },
  { id: 'about', label: '이 책에 대하여' },
];

export function Header({
  activeView,
  onNavigate,
  onOpenPrimaryChapter,
  hasResumeProgress,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E2DDD3]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('catalog')}
          className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] hover:text-[#1B3B48] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B48]"
        >
          현장에서 시작한 탐구
        </button>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          aria-label="주요 메뉴"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'catalog' && activeView === 'reader');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B48] ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#9A4D2E]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenPrimaryChapter();
              setMobileMenuOpen(false);
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B48]"
          >
            {hasResumeProgress ? '이어 읽기' : '1장부터 읽기'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1917] hover:bg-[#EFEAE1] rounded-md transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2DDD3] bg-[#FBF9F5] px-5 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="모바일 메뉴">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeView === item.id ||
                (item.id === 'catalog' && activeView === 'reader');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`text-left px-3 py-2.5 text-sm rounded-md transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EFEAE1] text-[#1C1917] font-semibold'
                      : 'text-[#57534E] hover:bg-[#F4EFE7] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-[#E2DDD3]">
            <button
              type="button"
              onClick={() => {
                onOpenPrimaryChapter();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors cursor-pointer"
            >
              {hasResumeProgress ? '이어 읽기' : '1장부터 읽기'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
