import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CHAPTERS, THEME_OPTIONS } from '../data/loadAnthology';
import { ThemeCategory } from '../types/anthology';
import { EditorialImage } from './EditorialImage';

interface InquiryIndexProps {
  onSelectChapter: (chapterId: string) => void;
}

export function InquiryIndex({ onSelectChapter }: InquiryIndexProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeCategory>('전체');

  const rows = useMemo(() => {
    if (selectedTheme === '전체') return CHAPTERS;
    return CHAPTERS.filter((c) => c.theme === selectedTheme);
  }, [selectedTheme]);

  return (
    <main className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-14 pb-24">
      <div className="space-y-4 pb-8 border-b border-[#E2DDD3]">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B655D]">
          CURATORIAL INQUIRY INDEX · 19 QUESTIONS
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] balance-text">
              탐방 장소와 핵심 질문 색인
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              19편의 탐구가 각각 어떤 박물관·현장에서 출발해 어떤 질문으로
              이어졌는지 한눈에 비교하고 원하는 장으로 바로 이동할 수 있습니다.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="주제별 질문 필터"
          >
            {THEME_OPTIONS.map((theme) => {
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
                  {theme}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Structured Curatorial Index List */}
      <div className="divide-y divide-[#E2DDD3] border-b border-[#E2DDD3]">
        {rows.map((ch) => (
          <div
            key={ch.id}
            onClick={() => onSelectChapter(ch.id)}
            className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center hover:bg-[#F6F2EA]/70 px-3 -mx-3 rounded-lg transition-colors cursor-pointer group"
          >
            <div className="lg:col-span-2 flex items-center gap-4">
              <span className="font-mono text-sm font-semibold text-[#9A4D2E] tabular-nums shrink-0">
                {ch.number}
              </span>
              <div className="w-24 aspect-[4/3] rounded overflow-hidden border border-[#DDD6C9] bg-[#EAE3D7] shrink-0">
                <EditorialImage
                  src={ch.featuredPhoto}
                  alt={ch.fieldSite}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-3 space-y-1">
              <p className="text-xs text-[#6B655D]">
                {ch.theme} · {ch.region}
              </p>
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#1C1917] group-hover:text-[#1B3B48] transition-colors">
                {ch.title}
              </h2>
              <p className="text-xs text-[#78716C]">{ch.fieldSite}</p>
            </div>

            <div className="lg:col-span-5">
              <p className="text-xs text-[#78716C] mb-1">핵심 질문</p>
              <p className="font-serif text-sm sm:text-base text-[#292524] leading-relaxed">
                “{ch.coreQuestion}”
              </p>
            </div>

            <div className="lg:col-span-2 flex lg:justify-end">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B48] group-hover:text-[#9A4D2E] transition-colors whitespace-nowrap shrink-0">
                <span>탐구 읽기</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
