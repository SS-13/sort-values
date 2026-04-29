import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Plus, TrendingUp, History } from "lucide-react";
import { useStore } from "../store";
import { CATEGORIES } from "../constants";
import type { CategoryId } from "../types";
import { CategoryCard } from "./CategoryCard";
import { ItemGrid } from "./ItemGrid";
import { MeaningEditor } from "./MeaningEditor";
import { HistoryModal } from "./HistoryModal";
import { ShareText } from "./ShareText";
import { CoreQuestions } from "./CoreQuestions";
import { TrendChart } from "./TrendChart";
import { DataDropdown } from "./DataDropdown";
import { HistoryList } from "./HistoryList";

export function ValueSorter() {
  const { state, dispatch, currentReview } = useStore();
  console.log(state.reviews, "state in ValueSorter");
  const [historyModalItem, setHistoryModalItem] = useState<string | null>(null);
  const [showTrend, setShowTrend] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Close modals when currentReview becomes unavailable
  useEffect(() => {
    if (!currentReview) {
      setHistoryModalItem(null);
      setShowTrend(false);
      setShowHistory(false);
    }
  }, [currentReview]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleSave = () => {
    if (!currentReview) return;
    dispatch({ type: "SAVE_REVIEW" });
    const exportData = {
      exportDate: new Date().toISOString().split("T")[0],
      version: "1.0",
      reviewId: currentReview.id,
      categoryRanking: currentReview.categoryOrder.map((id, i) => ({
        rank: i + 1,
        id,
        name:
          id === "inborn"
            ? "与生俱来"
            : id === "cultivated"
              ? "培养而成"
              : id === "earned"
                ? "奋斗所得"
                : "长期相伴",
      })),
      categoryItemsOrder: currentReview.categoryItemsOrder,
      itemRanking: currentReview.itemOrder.map((name, i) => ({
        rank: i + 1,
        name,
        category: "",
      })),
      meanings: currentReview.meanings,
      top3: currentReview.top3,
      questions: currentReview.questions,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `价值排序-${currentReview.createdAt.split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!currentReview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">📋</div>
          <div className="text-lg text-gray-400 mb-6">暂无复盘数据</div>
          <button
            onClick={() => dispatch({ type: "NEW_REVIEW" })}
            className="flex items-center gap-2 px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors mx-auto"
          >
            <Plus className="w-5 h-5" />
            新复盘
          </button>
        </div>
      </div>
    );
  }

  const handleCategoryDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = currentReview.categoryOrder.indexOf(
      active.id as CategoryId,
    );
    const newIndex = currentReview.categoryOrder.indexOf(over.id as CategoryId);

    const newOrder = [...currentReview.categoryOrder];
    newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, active.id as CategoryId);

    dispatch({ type: "SET_CATEGORY_ORDER", payload: newOrder });
  };

  const handleCategoryItemsChange = (
    categoryId: CategoryId,
    items: string[],
  ) => {
    dispatch({
      type: "SET_CATEGORY_ITEMS_ORDER",
      payload: { categoryId, items },
    });
  };

  const handleItemDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !currentReview) return;

    const oldIndex = currentReview.itemOrder.indexOf(active.id as string);
    const newIndex = currentReview.itemOrder.indexOf(over.id as string);

    const newOrder = [...currentReview.itemOrder];
    newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, active.id as string);

    dispatch({ type: "SET_ITEM_ORDER", payload: newOrder });
  };

  const allItems = currentReview.itemOrder;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">🗂</span>
            价值排序
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <History className="w-4 h-4" />
              历史回顾
            </button>
            <button
              onClick={() => setShowTrend(true)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              变化轨迹
            </button>
            <DataDropdown
              review={currentReview}
              onImport={(reviews) =>
                dispatch({ type: "IMPORT_REVIEWS", payload: reviews })
              }
              onClearAll={() => dispatch({ type: "CLEAR_ALL" })}
            />
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 border-2 border-purple-500 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
            >
              保存
            </button>
            <button
              onClick={() => dispatch({ type: "NEW_REVIEW" })}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              新复盘
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Step 1: 四类排序 */}
        <section>
          <h2 className="text-gray-600 text-sm font-medium mb-3">
            Step 1: 四类排序{" "}
            <span className="text-gray-400 font-normal ml-2">
              （拖拽调整顺序）
            </span>
          </h2>
          <div className="flex items-center gap-2 mb-3 px-1">
            {CATEGORIES.map((cat, index) => (
              <div key={cat.id} className="flex items-center gap-1">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: cat.color }}
                >
                  {index + 1}
                </span>
                <span className="text-xs text-gray-500">{cat.name}</span>
                {index < CATEGORIES.length - 1 && (
                  <span className="text-gray-300 mx-1">→</span>
                )}
              </div>
            ))}
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleCategoryDragEnd}
          >
            <div className="grid grid-cols-4 gap-4">
              {CATEGORIES.map((category, index) => {
                const items =
                  currentReview.categoryItemsOrder[category.id as CategoryId];
                return (
                  <CategoryCard
                    key={category.id}
                    id={category.id as CategoryId}
                    name={category.name}
                    items={items}
                    rank={index + 1}
                    onItemOrderChange={handleCategoryItemsChange}
                    onItemClick={(item) => setHistoryModalItem(item)}
                  />
                );
              })}
            </div>
          </DndContext>
        </section>

        {/* Step 2: 16项综合排序 */}
        <section>
          <h2 className="text-gray-600 text-sm font-medium mb-3">
            Step 2: 16项综合排序{" "}
            <span className="text-gray-400 font-normal ml-2">
              （拖拽调整重要程度）
            </span>
          </h2>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleItemDragEnd}
          >
            <ItemGrid
              items={allItems}
              onItemClick={(item) => setHistoryModalItem(item)}
              large
            />
          </DndContext>
        </section>

        {/* Step 3: 名词解释 */}
        <section>
          <h2 className="text-gray-600 text-sm font-medium mb-3">
            Step 3: 名词解释
          </h2>
          <MeaningEditor
            items={allItems}
            meanings={currentReview.meanings}
            onMeaningChange={(item, meaning) =>
              dispatch({ type: "SET_MEANING", payload: { item, meaning } })
            }
          />
        </section>

        {/* Step 4: 核心三问 */}
        <section>
          <CoreQuestions
            top3={currentReview.top3}
            questions={currentReview.questions}
            allItems={allItems}
            onTop3Change={(top3) =>
              dispatch({ type: "SET_TOP3", payload: top3 })
            }
            onQuestionChange={(key, value) =>
              dispatch({ type: "SET_QUESTION", payload: { key, value } })
            }
          />
        </section>

        {/* Step 5: 分享 */}
        <section>
          <h2 className="text-gray-600 text-sm font-medium mb-3">
            Step 5: 生成分享
          </h2>
          <ShareText
            review={currentReview}
            onSave={() => dispatch({ type: "SAVE_REVIEW" })}
          />
        </section>
      </main>

      {historyModalItem && (
        <HistoryModal
          item={historyModalItem}
          reviews={state.reviews}
          onClose={() => setHistoryModalItem(null)}
        />
      )}

      {showTrend && (
        <TrendChart
          reviews={state.reviews}
          onClose={() => setShowTrend(false)}
        />
      )}

      {showHistory && (
        <HistoryList
          reviews={state.reviews}
          onClose={() => setShowHistory(false)}
        />
      )}
    </div>
  );
}
