import { useState } from 'react';
import { CATEGORY_COLORS, getCategoryByItem } from '../constants';
import type { CategoryId } from '../types';

interface CoreQuestionsProps {
  top3: string[];
  questions: {
    survive: string;
    happy: string;
    myself: string;
  };
  allItems: string[];
  onTop3Change: (top3: string[]) => void;
  onQuestionChange: (key: 'survive' | 'happy' | 'myself', value: string) => void;
}

export function CoreQuestions({
  top3,
  questions,
  allItems,
  onTop3Change,
  onQuestionChange,
}: CoreQuestionsProps) {
  const [showPicker, setShowPicker] = useState(false);

  const toggleItem = (item: string) => {
    if (top3.includes(item)) {
      if (top3.length > 1) {
        onTop3Change(top3.filter((i) => i !== item));
      }
    } else {
      onTop3Change([...top3, item]);
    }
  };

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-4">
      <h3 className="text-gray-800 font-medium mb-4">Step 5: 核心三问</h3>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-600 text-sm">TOP3 价值（点击切换）</span>
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="text-xs text-purple-500 hover:text-purple-600"
          >
            {showPicker ? '收起' : '选择其他'}
          </button>
        </div>

        <div className="flex gap-3 flex-wrap">
          {top3.map((item, index) => {
            const categoryId = getCategoryByItem(item) as CategoryId;
            return (
              <div
                key={item}
                className="px-4 py-2 rounded-lg text-white text-sm font-medium flex items-center gap-2"
                style={{ backgroundColor: CATEGORY_COLORS[categoryId] }}
              >
                <span className="opacity-70">{index + 1}.</span>
                {item}
                <button
                  onClick={() => toggleItem(item)}
                  className="ml-1 opacity-70 hover:opacity-100"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        {showPicker && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-4 gap-2">
              {allItems
                .filter((item) => !top3.includes(item))
                .map((item) => {
                  const categoryId = getCategoryByItem(item) as CategoryId;
                  return (
                    <button
                      key={item}
                      onClick={() => toggleItem(item)}
                      className="px-3 py-1.5 text-xs border border-gray-200 rounded hover:border-purple-300 hover:bg-purple-50 transition-colors"
                      style={{ borderLeftColor: CATEGORY_COLORS[categoryId], borderLeftWidth: 3 }}
                    >
                      {item}
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-gray-600 text-sm mb-2">
            ① 少了什么，我活不下去？
          </label>
          <textarea
            value={questions.survive}
            onChange={(e) => onQuestionChange('survive', e.target.value)}
            placeholder="思考：什么是维持你生存最基本的条件..."
            className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-gray-600 text-sm mb-2">
            ② 少了什么，我不快乐？
          </label>
          <textarea
            value={questions.happy}
            onChange={(e) => onQuestionChange('happy', e.target.value)}
            placeholder="思考：什么让你感受到幸福和满足..."
            className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-gray-600 text-sm mb-2">
            ③ 少了什么，我不是我？
          </label>
          <textarea
            value={questions.myself}
            onChange={(e) => onQuestionChange('myself', e.target.value)}
            placeholder="思考：什么是你区别于他人的核心标识..."
            className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}
