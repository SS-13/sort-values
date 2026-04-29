import { Upload } from 'lucide-react';
import type { Review } from '../types';

interface ImportButtonProps {
  onImport: (reviews: Review[]) => void;
}

export function ImportButton({ onImport }: ImportButtonProps) {
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.multiple = true;

    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;

      const reviews: Review[] = [];

      for (const file of files) {
        try {
          const text = await file.text();
          const data = JSON.parse(text);

          const review: Review = {
            id: data.reviewId || Math.random().toString(36).substring(2, 15),
            createdAt: data.exportDate ? `${data.exportDate}T00:00:00.000Z` : new Date().toISOString(),
            categoryOrder: data.categoryRanking?.map((c: { id: string }) => c.id) || [],
            categoryItemsOrder: data.categoryItemsOrder || {
              inborn: [],
              cultivated: [],
              earned: [],
              lasting: [],
            },
            itemOrder: data.itemRanking?.map((r: { name: string }) => r.name) || [],
            meanings: data.meanings || {},
            top3: data.top3 || data.itemRanking?.slice(0, 3).map((r: { name: string }) => r.name) || [],
            questions: data.questions || {
              survive: '',
              happy: '',
              myself: '',
            },
          };

          reviews.push(review);
        } catch (err) {
          console.error('Failed to parse file:', file.name, err);
        }
      }

      if (reviews.length > 0) {
        onImport(reviews);
      }
    };

    input.click();
  };

  return (
    <button
      onClick={handleImport}
      className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
    >
      <Upload className="w-4 h-4" />
      导入JSON
    </button>
  );
}
