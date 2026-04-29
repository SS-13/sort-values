import { X } from 'lucide-react';
import type { Review } from '../types';
import { CATEGORY_COLORS, getCategoryByItem } from '../constants';
import type { CategoryId } from '../types';

interface HistoryModalProps {
  item: string;
  reviews: Review[];
  onClose: () => void;
}

export function HistoryModal({ item, reviews, onClose }: HistoryModalProps) {
  const categoryId = getCategoryByItem(item) as CategoryId;

  // Extract history for this item from all reviews
  const history = reviews
    .map((review) => ({
      date: review.createdAt,
      meaning: review.meanings[item],
    }))
    .filter((h) => h.meaning)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl w-[500px] max-h-[80vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-3">
          <span
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: CATEGORY_COLORS[categoryId] }}
          />
          <h3 className="text-gray-800 font-medium flex-1">{item} - 历史解释</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {history.length === 0 ? (
            <p className="text-gray-400 text-center py-8">暂无历史记录</p>
          ) : (
            <div className="flex flex-col gap-4">
              {history.map((h, index) => (
                <div key={index} className="relative pl-6">
                  <div className="absolute left-0 top-2 w-3 h-3 rounded-full bg-gray-300" />
                  {index !== history.length - 1 && (
                    <div className="absolute left-1 w-0.5 h-full bg-gray-200 top-5" />
                  )}
                  <div className="mb-2 text-sm text-gray-500">
                    {new Date(h.date).toLocaleDateString('zh-CN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-gray-700 text-sm">
                    {h.meaning}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
