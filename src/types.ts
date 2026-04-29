export interface Category {
  id: 'inborn' | 'cultivated' | 'earned' | 'lasting';
  name: string;
  items: string[];
}

export interface Review {
  id: string;
  createdAt: string;
  categoryOrder: string[];
  categoryItemsOrder: {
    inborn: string[];
    cultivated: string[];
    earned: string[];
    lasting: string[];
  };
  itemOrder: string[];
  meanings: Record<string, string>;
  top3: string[];
  questions: {
    survive: string;
    happy: string;
    myself: string;
  };
}

export interface AppState {
  currentReviewId: string;
  reviews: Review[];
  lastMeanings: Record<string, string>;
  draftReview: Review | null;
}

export interface ExportData {
  exportDate: string;
  version: string;
  reviewId: string;
  categoryRanking: { rank: number; id: string; name: string }[];
  categoryItemsOrder: Record<string, string[]>;
  itemRanking: { rank: number; name: string; category: string }[];
  meanings: Record<string, string>;
  top3: string[];
  questions: {
    survive: string;
    happy: string;
    myself: string;
  };
}

export type CategoryId = 'inborn' | 'cultivated' | 'earned' | 'lasting';
