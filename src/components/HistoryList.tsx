import { useState, useEffect } from "react";
import { X, Calendar, Copy, Check } from "lucide-react";
import type { Review } from "../types";
import { CATEGORIES } from "../constants";
import type { CategoryId } from "../types";

interface HistoryListProps {
  reviews: Review[];
  onClose: () => void;
}

export function HistoryList({ reviews, onClose }: HistoryListProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (reviews.length > 0) {
      const latestDate = [...reviews]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )[0]
        .createdAt.split("T")[0];
      setSelectedDate(latestDate);
    } else {
      setSelectedDate(null);
    }
  }, [reviews]);

  const sortedReviews = [...reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const selectedReview = reviews.find(
    (r) => r.createdAt.split("T")[0] === selectedDate,
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getCategoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name || "";

  const generateShareText = (review: Review) => {
    const date = new Date(review.createdAt).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
    });

    const categoryLines = review.categoryOrder
      .map((id, i) => `${i + 1}. **${getCategoryName(id)}**`)
      .join("  ");

    const categoryItemsLines = CATEGORIES.map((cat) => {
      const items = review.categoryItemsOrder[cat.id as CategoryId];
      return `- **${cat.name}**：${items.join(" > ")}`;
    }).join("\n");

    const itemRanking = review.itemOrder.map((item, i) => ({
      rank: i + 1,
      name: item,
    }));

    const itemGrid: string[] = [];
    for (let i = 0; i < 4; i++) {
      const row = itemRanking.slice(i * 4, (i + 1) * 4);
      itemGrid.push(row.map((r) => `${String(r.rank).padStart(2, "0")}. **${r.name}**`).join("    "));
    }

    const meaningLines = review.itemOrder.map((item) => `- **${item}**：${review.meanings[item] || "（未填写）"}`);

    const top3Line = review.top3.join("、");
    const questionsText = `### 核心三问

**TOP3**：${top3Line}

1. 少了什么，我活不下去？
   ${review.questions.survive || "（未填写）"}

2. 少了什么，我不快乐？
   ${review.questions.happy || "（未填写）"}

3. 少了什么，我不是我？
   ${review.questions.myself || "（未填写）"}`;

    return `# 价值排序复盘 ${date}

## 四类排序

${categoryLines}

## 类内排序

${categoryItemsLines}

## 16项综合排序

${itemGrid.join("\n")}

${questionsText}

## 名词解释

${meaningLines.join("\n")}`;
  };

  const handleCopy = async () => {
    if (!selectedReview) return;
    await navigator.clipboard.writeText(generateShareText(selectedReview));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (sortedReviews.length === 0) {
    return (
      <div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden shadow-2xl p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-center text-gray-400">
            <div className="text-4xl mb-4">📭</div>
            <div className="text-lg">暂无历史数据</div>
            <div className="text-sm mt-2">完成复盘后会自动保存到这里</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl w-[900px] max-h-[90vh] overflow-hidden shadow-2xl flex"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Date List Sidebar */}
        <div className="w-48 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          <div className="p-3 border-b border-gray-200 bg-white">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Calendar className="w-4 h-4" />
              选择日期
            </div>
          </div>
          <div className="py-2">
            {sortedReviews.map((review) => {
              const date = review.createdAt.split("T")[0];
              return (
                <button
                  key={review.id}
                  onClick={() => setSelectedDate(date)}
                  className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                    selectedDate === date
                      ? "bg-purple-100 text-purple-700 font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {formatDate(date)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">
              {selectedReview
                ? formatDate(selectedReview.createdAt)
                : "选择日期"}
            </h3>
            <div className="flex items-center gap-2">
              {selectedReview && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      复制文字
                    </>
                  )}
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {selectedReview && (
            <div className="p-6 space-y-6">
              {/* Category Order */}
              <section>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  四类排序
                </h4>
                <div className="flex items-center gap-3 flex-wrap">
                  {selectedReview.categoryOrder.map((id, index) => {
                    const cat = CATEGORIES.find((c) => c.id === id);
                    return (
                      <div key={id} className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: cat?.color }}
                        >
                          {index + 1}
                        </span>
                        <span className="text-sm text-gray-700">
                          {cat?.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Category Items Order */}
              <section>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  类内排序
                </h4>
                <div className="space-y-2">
                  {CATEGORIES.map((cat) => {
                    const items =
                      selectedReview.categoryItemsOrder[cat.id as CategoryId];
                    return (
                      <div key={cat.id} className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-sm font-medium text-gray-700 w-20">
                          {cat.name}
                        </span>
                        <span className="text-sm text-gray-600">
                          {items.join(" > ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Item Ranking */}
              <section>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  16项综合排序
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  {selectedReview.itemOrder.map((item, index) => {
                    const cat = CATEGORIES.find((c) => c.items.includes(item));
                    return (
                      <div
                        key={item}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border-l-2"
                        style={{ borderLeftColor: cat?.color }}
                      >
                        <span className="text-xs font-bold text-gray-400">
                          {index + 1}
                        </span>
                        <span className="text-sm text-gray-700">{item}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Top 3 & Questions */}
              <section>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  核心三问
                </h4>
                <div className="bg-purple-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-purple-700">
                      TOP3
                    </span>
                    <span className="text-sm text-purple-600">
                      {selectedReview.top3.join("、")}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-purple-600">
                        ① 少了什么，我活不下去？
                      </div>
                      <div className="text-sm text-gray-700 mt-1">
                        {selectedReview.questions.survive || "（未填写）"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-purple-600">
                        ② 少了什么，我不快乐？
                      </div>
                      <div className="text-sm text-gray-700 mt-1">
                        {selectedReview.questions.happy || "（未填写）"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-purple-600">
                        ③ 少了什么，我不是我？
                      </div>
                      <div className="text-sm text-gray-700 mt-1">
                        {selectedReview.questions.myself || "（未填写）"}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Meanings */}
              <section>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  名词解释
                </h4>
                <div className="space-y-2">
                  {selectedReview.itemOrder.map((item) => {
                    const cat = CATEGORIES.find((c) => c.items.includes(item));
                    return (
                      <div
                        key={item}
                        className="flex items-start gap-3 px-3 py-2 bg-gray-50 rounded-lg border-l-2"
                        style={{ borderLeftColor: cat?.color }}
                      >
                        <span className="text-sm font-medium text-gray-700 w-12">
                          {item}
                        </span>
                        <span className="text-sm text-gray-600 flex-1">
                          {selectedReview.meanings[item] || "（未填写）"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}