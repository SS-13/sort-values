import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { CATEGORY_COLORS, getCategoryByItem } from '../constants';
import type { CategoryId } from '../types';

interface MeaningEditorProps {
  items: string[];
  meanings: Record<string, string>;
  onMeaningChange: (item: string, meaning: string) => void;
}

export function MeaningEditor({ items, meanings, onMeaningChange }: MeaningEditorProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-800 font-medium">名词解释</h3>
        <span className="text-xs text-gray-400">点击展开编辑</span>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => {
          const categoryId = getCategoryByItem(item) as CategoryId;
          const isExpanded = expanded === item;
          return (
            <div
              key={item}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : item)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[categoryId] }}
                />
                <span className="text-gray-800 font-medium flex-1 text-left">{item}</span>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </button>
              {isExpanded && (
                <div className="px-4 pb-4">
                  <textarea
                    value={meanings[item] || ''}
                    onChange={(e) => onMeaningChange(item, e.target.value)}
                    placeholder="输入你对这项价值的理解..."
                    className="w-full min-h-[80px] p-3 border border-gray-200 rounded-lg text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
