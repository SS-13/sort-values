import { useState, useRef, useEffect } from 'react';
import { Download, Upload, ChevronDown, Trash2 } from 'lucide-react';
import type { Review } from '../types';

interface DataDropdownProps {
  review: Review;
  onImport: (reviews: Review[]) => void;
  onClearAll: () => void;
}

export function DataDropdown({ review, onImport, onClearAll }: DataDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
            questions: data.questions || { survive: '', happy: '', myself: '' },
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
    setIsOpen(false);
  };

  const handleExport = () => {
    const exportData = {
      exportDate: new Date().toISOString().split('T')[0],
      version: '1.0',
      reviewId: review.id,
      categoryRanking: review.categoryOrder.map((id, i) => ({
        rank: i + 1,
        id,
        name: id === 'inborn' ? '与生俱来' : id === 'cultivated' ? '培养而成' : id === 'earned' ? '奋斗所得' : '长期相伴',
      })),
      categoryItemsOrder: review.categoryItemsOrder,
      itemRanking: review.itemOrder.map((name, i) => ({
        rank: i + 1,
        name,
        category: '',
      })),
      meanings: review.meanings,
      top3: review.top3,
      questions: review.questions,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `价值排序-${review.createdAt.split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Download className="w-4 h-4" />
        数据
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50">
          <button
            onClick={handleImport}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            导入JSON
          </button>
          <button
            onClick={handleExport}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出JSON
          </button>
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={() => {
              setShowConfirm(true);
              setIsOpen(false);
            }}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            清除历史
          </button>
        </div>
      )}

      {/* Confirm Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]" onClick={() => setShowConfirm(false)}>
          <div className="bg-white rounded-xl p-6 max-w-sm shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">确认清除</h3>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              确定要清除所有历史数据吗？此操作不可恢复。
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                取消
              </button>
              <button
                onClick={() => {
                  onClearAll();
                  setShowConfirm(false);
                }}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                确认清除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
