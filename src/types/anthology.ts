export interface PhotoRef {
  src: string;
  caption: string;
}

export interface ChapterPhoto extends PhotoRef {
  sectionIndex: string;
  sectionTitle: string;
  page: number;
}

export interface GridColumn {
  num: string;
  title: string;
  body: string;
}

export interface NumberedListItem {
  num: string;
  title: string;
  body: string;
}

export interface MetricBar {
  label: string;
  value: string;
}

export type SectionBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'sublabel'; text: string }
  | { type: 'grid'; columns: GridColumn[]; caption: string }
  | { type: 'callout'; title: string; paragraphs: string[] }
  | { type: 'numbered_list'; items: NumberedListItem[] }
  | { type: 'flow'; title: string; steps: string[]; caption: string }
  | { type: 'quote'; label: string; text: string }
  | { type: 'formula'; kicker: string; expression: string; notes: string[] }
  | {
      type: 'metric_chart';
      kicker: string;
      headline: string;
      chartTitle: string;
      bars: MetricBar[];
      caption: string;
    };

export interface SectionData {
  page: number;
  index: string;
  title: string;
  subtitle: string;
  photos: PhotoRef[];
  blocks: SectionBlock[];
}

export interface TocItem {
  num: string;
  title: string;
}

export interface ReferenceItem {
  num: string;
  citation: string;
  note: string;
}

export interface ReferencesData {
  title: string;
  subtitle: string;
  items: ReferenceItem[];
  checkedDate: string;
  closingNote: string;
}

export type ThemeCategory =
  | '전체'
  | '법·제도·행정'
  | '도시·복지·공동체'
  | '문화·언어·예술'
  | '산업·교역·교육';

export interface Chapter {
  id: string;
  number: string;
  startPage: number;
  tocPage: number;
  endPage: number;
  title: string;
  subtitle: string;
  coreQuestion: string;
  fieldSite: string;
  region: string;
  theme: Exclude<ThemeCategory, '전체'>;
  origin: string;
  categoryKeywords: string;
  fieldNotesTag: string;
  readDeck: string;
  contentsHeading: string;
  contentsIntro: string;
  tocItems: TocItem[];
  methodNote: string;
  featuredPhoto: string;
  featuredPhotoCaption: string;
  photos: ChapterPhoto[];
  sections: SectionData[];
  references: ReferencesData;
}

export interface ArchivePhotoItem extends ChapterPhoto {
  plateNumber: string;
  chapterId: string;
  chapterNumber: string;
  chapterTitle: string;
  fieldSite: string;
  region: string;
  theme: Exclude<ThemeCategory, '전체'>;
}

export type AppView = 'catalog' | 'reader' | 'photos' | 'questions' | 'print' | 'about';
