import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { Review } from '../types';
import { CATEGORIES } from '../constants';
import type { CategoryId } from '../types';

interface ShareTextProps {
  review: Review;
  onSave: () => void;
}

export function ShareText({ review, onSave }: ShareTextProps) {
  const [copied, setCopied] = useState(false);

  const getCategoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name || '';

  const generateText = () => {
    const date = new Date(review.createdAt).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
    });

    const categoryLines = review.categoryOrder
      .map((id, i) => `${i + 1}. **${getCategoryName(id)}**`)
      .join('  ');

    const categoryItemsLines = CATEGORIES.map((cat) => {
      const items = review.categoryItemsOrder[cat.id as CategoryId];
      return `- **${cat.name}**：${items.join(' > ')}`;
    }).join('\n');

    const itemRanking = review.itemOrder.map((item, i) => ({
      rank: i + 1,
      name: item,
    }));

    const itemGrid: string[] = [];
    for (let i = 0; i < 4; i++) {
      const row = itemRanking.slice(i * 4, (i + 1) * 4);
      itemGrid.push(row.map((r) => `${String(r.rank).padStart(2, '0')}. **${r.name}**`).join('    '));
    }

    const meaningLines = review.itemOrder.map((item) => `- **${item}**：${review.meanings[item] || '（未填写）'}`);

    const top3Line = review.top3.join('、');
    const questionsText = `### 核心三问

**TOP3**：${top3Line}

1. 少了什么，我活不下去？
   ${review.questions.survive || '（未填写）'}

2. 少了什么，我不快乐？
   ${review.questions.happy || '（未填写）'}

3. 少了什么，我不是我？
   ${review.questions.myself || '（未填写）'}`;

    return `# 价值排序复盘 ${date}

## 四类排序

${categoryLines}

## 类内排序

${categoryItemsLines}

## 16项综合排序

${itemGrid.join('\n')}

${questionsText}

## 名词解释

${meaningLines.join('\n')}`;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generateText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onSave();
  };

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-800 font-medium">生成分享文字</h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              已复制
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              复制到剪贴板
            </>
          )}
        </button>
      </div>
      <textarea
        readOnly
        value={generateText()}
        className="w-full h-64 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 resize-none font-mono"
      />
    </div>
  );
}
