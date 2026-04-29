import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { AppState, Review, CategoryId } from './types';
import { CATEGORIES, ALL_ITEMS } from './constants';

const STORAGE_KEY = 'value-sorting-tool';

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function getDefaultState(): AppState {
  return {
    currentReviewId: '',
    reviews: [],
    lastMeanings: {},
    draftReview: null,
  };
}

type Action =
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'SET_CATEGORY_ORDER'; payload: string[] }
  | { type: 'SET_CATEGORY_ITEMS_ORDER'; payload: { categoryId: CategoryId; items: string[] } }
  | { type: 'SET_ITEM_ORDER'; payload: string[] }
  | { type: 'SET_MEANING'; payload: { item: string; meaning: string } }
  | { type: 'SET_TOP3'; payload: string[] }
  | { type: 'SET_QUESTION'; payload: { key: 'survive' | 'happy' | 'myself'; value: string } }
  | { type: 'SAVE_REVIEW' }
  | { type: 'NEW_REVIEW' }
  | { type: 'IMPORT_REVIEWS'; payload: Review[] }
  | { type: 'CLEAR_ALL' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'SET_CATEGORY_ORDER': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: { ...state.draftReview, categoryOrder: action.payload },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId ? { ...r, categoryOrder: action.payload } : r
        ),
      };
    }

    case 'SET_CATEGORY_ITEMS_ORDER': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: {
            ...state.draftReview,
            categoryItemsOrder: {
              ...state.draftReview.categoryItemsOrder,
              [action.payload.categoryId]: action.payload.items,
            },
          },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId
            ? {
                ...r,
                categoryItemsOrder: {
                  ...r.categoryItemsOrder,
                  [action.payload.categoryId]: action.payload.items,
                },
              }
            : r
        ),
      };
    }

    case 'SET_ITEM_ORDER': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: { ...state.draftReview, itemOrder: action.payload },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId ? { ...r, itemOrder: action.payload } : r
        ),
      };
    }

    case 'SET_MEANING': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: {
            ...state.draftReview,
            meanings: { ...state.draftReview.meanings, [action.payload.item]: action.payload.meaning },
          },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId
            ? { ...r, meanings: { ...r.meanings, [action.payload.item]: action.payload.meaning } }
            : r
        ),
      };
    }

    case 'SET_TOP3': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: { ...state.draftReview, top3: action.payload },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId ? { ...r, top3: action.payload } : r
        ),
      };
    }

    case 'SET_QUESTION': {
      if (state.draftReview) {
        return {
          ...state,
          draftReview: {
            ...state.draftReview,
            questions: { ...state.draftReview.questions, [action.payload.key]: action.payload.value },
          },
        };
      }
      return {
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === state.currentReviewId
            ? { ...r, questions: { ...r.questions, [action.payload.key]: action.payload.value } }
            : r
        ),
      };
    }

    case 'SAVE_REVIEW': {
      // If there's a draftReview, move it to reviews
      if (state.draftReview) {
        const today = state.draftReview.createdAt.split('T')[0];

        // Check if there's already a review for today
        const existingTodayIndex = state.reviews.findIndex(
          (r) => r.createdAt.split('T')[0] === today
        );

        let newReviews: Review[];
        if (existingTodayIndex !== -1) {
          // Replace existing today's review
          newReviews = state.reviews.map((r, i) =>
            i === existingTodayIndex ? { ...state.draftReview! } : r
          );
        } else {
          // Add new review
          newReviews = [...state.reviews, { ...state.draftReview }];
        }

        // Save to localStorage
        const stateToSave = {
          ...state,
          reviews: newReviews,
          draftReview: null,
          lastMeanings: { ...state.draftReview.meanings },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));

        return {
          ...state,
          reviews: newReviews,
          draftReview: null,
          lastMeanings: { ...state.draftReview.meanings },
        };
      }

      // No draft, save current review from reviews array
      const currentReview = state.reviews.find((r) => r.id === state.currentReviewId);
      if (!currentReview) return state;

      const today = currentReview.createdAt.split('T')[0];
      const existingTodayIndex = state.reviews.findIndex(
        (r) => r.createdAt.split('T')[0] === today
      );

      let newReviews: Review[];
      if (existingTodayIndex !== -1) {
        newReviews = state.reviews.map((r, i) =>
          i === existingTodayIndex ? { ...currentReview } : r
        );
      } else {
        newReviews = [...state.reviews, { ...currentReview }];
      }

      const stateToSave = {
        ...state,
        reviews: newReviews,
        lastMeanings: { ...currentReview.meanings },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));

      return {
        ...state,
        reviews: newReviews,
        lastMeanings: { ...currentReview.meanings },
      };
    }

    case 'NEW_REVIEW': {
      const newReview: Review = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        categoryOrder: CATEGORIES.map((c) => c.id),
        categoryItemsOrder: {
          inborn: ['年龄', '外表', '健康', '聪明'],
          cultivated: ['家庭', '教育', '职业', '专长'],
          earned: ['权力', '地位', '名声', '财富'],
          lasting: ['朋友', '志趣', '社团', '信仰'],
        },
        itemOrder: ALL_ITEMS,
        meanings: { ...state.lastMeanings },
        top3: ALL_ITEMS.slice(0, 3),
        questions: {
          survive: '',
          happy: '',
          myself: '',
        },
      };
      return {
        ...state,
        currentReviewId: newReview.id,
        draftReview: newReview,
      };
    }

    case 'IMPORT_REVIEWS': {
      const existingIds = new Set(state.reviews.map((r) => r.id));
      const newReviews = action.payload.filter((r) => !existingIds.has(r.id));
      const allReviews = [...state.reviews, ...newReviews].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const newState = {
        ...state,
        reviews: allReviews,
        currentReviewId: allReviews[0]?.id || state.currentReviewId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      return newState;
    }

    case 'CLEAR_ALL': {
      localStorage.removeItem(STORAGE_KEY);
      return {
        currentReviewId: '',
        reviews: [],
        lastMeanings: {},
        draftReview: null,
      };
    }

    default:
      return state;
  }
}

interface StoreContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  currentReview: Review | undefined;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, getDefaultState());

  // Load from localStorage only once on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'LOAD_STATE', payload: parsed });
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  const currentReview = state.draftReview || state.reviews.find((r) => r.id === state.currentReviewId);

  return (
    <StoreContext.Provider value={{ state, dispatch, currentReview }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
}
