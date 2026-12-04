import anthologyRaw from './anthology.json';
import { ArchivePhotoItem, Chapter, ThemeCategory } from '../types/anthology';

export const CHAPTERS: Chapter[] = anthologyRaw as Chapter[];

export const THEME_OPTIONS: ThemeCategory[] = [
  '전체',
  '법·제도·행정',
  '도시·복지·공동체',
  '문화·언어·예술',
  '산업·교역·교육',
];

export const ALL_ARCHIVE_PHOTOS: ArchivePhotoItem[] = (() => {
  let plateCounter = 1;
  const items: ArchivePhotoItem[] = [];
  for (const ch of CHAPTERS) {
    for (const ph of ch.photos) {
      items.push({
        ...ph,
        plateNumber: String(plateCounter++).padStart(2, '0'),
        chapterId: ch.id,
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        fieldSite: ch.fieldSite,
        region: ch.region,
        theme: ch.theme,
      });
    }
  }
  return items;
})();

export const TOTAL_SECTIONS_COUNT = CHAPTERS.reduce((acc, ch) => acc + ch.sections.length, 0);
export const TOTAL_REFS_COUNT = CHAPTERS.reduce((acc, ch) => acc + ch.references.items.length, 0);
export const TOTAL_PHOTOS_COUNT = ALL_ARCHIVE_PHOTOS.length;
