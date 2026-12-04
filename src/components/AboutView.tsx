import { ArrowRight, BookOpen, Camera, Compass } from 'lucide-react';
import {
  CHAPTERS,
  TOTAL_PHOTOS_COUNT,
  TOTAL_REFS_COUNT,
  TOTAL_SECTIONS_COUNT,
} from '../data/loadAnthology';

interface AboutViewProps {
  onStartReading: () => void;
  onOpenPhotos: () => void;
}

export function AboutView({ onStartReading, onOpenPhotos }: AboutViewProps) {
  return (
    <main className="max-w-[960px] mx-auto px-5 sm:px-8 py-12 lg:py-16 pb-24 space-y-12">
      <header className="space-y-5 pb-10 border-b border-[#E2DDD3]">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B655D]">
          ABOUT THIS MONOGRAPH · 여행지리 박물관 탐구 도록
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] leading-snug balance-text">
          장소에서 질문을 발견하고
          <br />
          기록과 문헌으로 세계를 읽는 여정
        </h1>
        <p className="text-base sm:text-[17px] leading-[1.8] text-[#44403C]">
          『현장에서 시작한 탐구』는 서울·인천·경기·안동 등 다양한 박물관과
          기관, 지역 현장을 직접 답사하며 작성한 19편의 탐구 전자책을 한데
          모은 디지털 도록입니다. 원문 전체({CHAPTERS.length}편,{' '}
          {TOTAL_SECTIONS_COUNT}개 단원, {TOTAL_REFS_COUNT}건의 참고문헌)와
          현장에서 촬영한 {TOTAL_PHOTOS_COUNT}점의 원본 사진을 그대로
          수집·구조화하여 웹에서 깊이 읽을 수 있도록 구성했습니다.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3">
          <Compass className="w-5 h-5 text-[#9A4D2E]" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-[#1C1917]">
            01. 현장 관찰에서 출발
          </h2>
          <p className="text-sm text-[#44403C] leading-relaxed">
            전시실의 한 장면, 안내 데스크의 높이, 골목의 경사, 묘비에 남은 이름처럼
            현장에서 마주한 구체적 단서에서 탐구의 질문이 시작됩니다.
          </p>
        </div>

        <div className="p-6 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3">
          <BookOpen className="w-5 h-5 text-[#9A4D2E]" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-[#1C1917]">
            02. 사실과 해석의 구분
          </h2>
          <p className="text-sm text-[#44403C] leading-relaxed">
            개인의 현장 감상과 법령·통계·학술 문헌에서 확인되는 사실을 나란히
            구분해 읽으며, 근거를 바탕으로 설명을 다듬는 과정을 담았습니다.
          </p>
        </div>

        <div className="p-6 bg-[#F6F2EA] border border-[#E2DDD3] rounded-lg space-y-3">
          <Camera className="w-5 h-5 text-[#9A4D2E]" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-[#1C1917]">
            03. 사진 아카이브 연계
          </h2>
          <p className="text-sm text-[#44403C] leading-relaxed">
            모든 장의 본문과 별도 사진첩에 수록된 {TOTAL_PHOTOS_COUNT}점의
            원본 사진을 확대해 보며 현장의 맥락을 생생하게 확인할 수 있습니다.
          </p>
        </div>
      </section>

      <section className="p-6 sm:p-8 bg-[#EFEAE1] border border-[#DDD5C7] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="font-serif text-xl font-bold text-[#1C1917]">
            지금 첫 번째 탐구부터 읽어 보세요
          </h2>
          <p className="text-sm text-[#44403C]">
            헌법재판소 답사에서 시작한 「헌법과 지역의 거리」 또는 현장 사진첩으로
            바로 이동할 수 있습니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartReading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#FBF9F5] bg-[#1B3B48] hover:bg-[#142D37] rounded-md transition-colors cursor-pointer"
          >
            <span>1장 읽기</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenPhotos}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#1C1917] bg-[#FBF9F5] border border-[#D5CEC2] hover:bg-[#F6F2EA] rounded-md transition-colors cursor-pointer"
          >
            <span>사진첩 열기</span>
          </button>
        </div>
      </section>
    </main>
  );
}
