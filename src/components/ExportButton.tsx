import { Download } from 'lucide-react';
import type { Review } from '../types';
import { CATEGORIES } from '../constants';
import type { ExportData } from '../types';

interface ExportButtonProps {
  review: Review;
}

export function ExportButton({ review }: ExportButtonProps) {
  const handleExport = () => {
    const getCategoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name || '';

    const exportData: ExportData = {
      exportDate: new Date().toISOString().split('T')[0],
      version: '1.0',
      reviewId: review.id,
      categoryRanking: review.categoryOrder.map((id, i) => ({
        rank: i + 1,
        id,
        name: getCategoryName(id),
      })),
      categoryItemsOrder: {
        inborn: review.categoryItemsOrder.inborn,
        cultivated: review.categoryItemsOrder.cultivated,
        earned: review.categoryItemsOrder.earned,
        lasting: review.categoryItemsOrder.lasting,
      },
      itemRanking: review.itemOrder.map((name, i) => ({
        rank: i + 1,
        name,
        category: getCategoryName(CATEGORIES.find((c) => c.items.includes(name))?.id || ''),
      })),
      meanings: review.meanings,
      top3: review.top3,
      questions: review.questions,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `value-sorting-${review.createdAt.split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
    >
      <Download className="w-4 h-4" />
      导出JSON
    </button>
  );
}
