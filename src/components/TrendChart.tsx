import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { X, Maximize2, Minimize2, Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { Review } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../constants';
import type { CategoryId } from '../types';

const STORAGE_KEY = 'value-sorting-tool';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload) return null;
  const sortedPayload = [...payload].sort((a, b) => a.value - b.value);
  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 text-sm">
      <p className="font-medium text-gray-700 mb-2">{label} 的排名</p>
      {sortedPayload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 py-1">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-600 w-16">{entry.name}</span>
          <span className="font-medium text-gray-800">#{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

interface TrendChartProps {
  reviews: Review[];
  onClose: () => void;
}

interface ChartDataPoint {
  date: string;
  [key: string]: string | number;
}

export function TrendChart({ reviews, onClose }: TrendChartProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCustomSelect, setShowCustomSelect] = useState(false);
  const [localReviews, setLocalReviews] = useState<Review[]>(reviews);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLocalReviews(parsed.reviews || []);
      } catch {
        setLocalReviews([]);
      }
    } else {
      setLocalReviews([]);
    }
  }, []);

  const sortedReviews = [...localReviews].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const allItems = sortedReviews.length > 0 ? sortedReviews[0].itemOrder : [];

  const chartData: ChartDataPoint[] = sortedReviews.map((review) => {
    const date = `${new Date(review.createdAt).getMonth() + 1}/${new Date(review.createdAt).getDate()}`;
    const point: ChartDataPoint = { date };
    review.itemOrder.forEach((item, index) => {
      point[item] = index + 1;
    });
    return point;
  });

  const colors = [
    '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3',
    '#A78BFA', '#F472B6', '#34D399', '#FBBF24',
    '#60A5FA', '#F87171', '#A3E635', '#22D3D3',
    '#E879F9', '#FDA4AF', '#6EE7B7', '#FCD34D'
  ];

  const containerClass = isFullscreen
    ? 'fixed inset-0 z-50 bg-white'
    : 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';

  const dialogClass = isFullscreen
    ? 'w-full h-full overflow-hidden flex flex-col'
    : 'bg-white rounded-xl w-[900px] max-h-[90vh] overflow-hidden shadow-2xl';

  const displayItems = selectedItems.length > 0 ? selectedItems : allItems;

  const toggleItem = (item: string) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter((i) => i !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  if (sortedReviews.length === 0) {
    return (
      <div className={containerClass} onClick={onClose}>
        <div
          className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden shadow-2xl p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-center text-gray-400">
            <div className="text-4xl mb-4">📊</div>
            <div className="text-lg">暂无复盘数据</div>
            <div className="text-sm mt-2">保存复盘后查看变化轨迹</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass} onClick={onClose}>
      <div className={dialogClass} onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-gray-800 font-semibold text-lg">价值排序变化轨迹</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5 text-gray-500" />
              ) : (
                <Maximize2 className="w-5 h-5 text-gray-500" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className={`p-6 ${isFullscreen ? 'flex-1 flex flex-col' : ''}`}>
          {/* Selection Controls */}
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">选择对比价值（{displayItems.length}项）：</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedItems([])}
                  className="px-3 py-1 rounded text-xs bg-purple-100 text-purple-700 hover:bg-purple-200"
                >
                  全选
                </button>
                <button
                  onClick={() => setSelectedItems(allItems.slice(0, 5))}
                  className="px-3 py-1 rounded text-xs bg-pink-100 text-pink-700 hover:bg-pink-200"
                >
                  Top5
                </button>
                <button
                  onClick={() => setShowCustomSelect(!showCustomSelect)}
                  className={`px-3 py-1 rounded text-xs flex items-center gap-1 ${
                    showCustomSelect ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  自定义
                  {showCustomSelect ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Custom Selection Panel - grouped by category */}
            {showCustomSelect && (
              <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
                <div className="space-y-3">
                  {CATEGORIES.map((cat) => {
                    const catItems = allItems.filter((item) => cat.items.includes(item));
                    if (catItems.length === 0) return null;
                    return (
                      <div key={cat.id}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="text-xs font-medium text-gray-700">{cat.name}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5 pl-5">
                          {catItems.map((item) => {
                            const isSelected = selectedItems.includes(item);
                            return (
                              <button
                                key={item}
                                onClick={() => toggleItem(item)}
                                className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
                                  isSelected ? 'bg-blue-50' : 'bg-gray-50 hover:bg-gray-100'
                                }`}
                              >
                                <span
                                  className={`w-3.5 h-3.5 rounded flex items-center justify-center text-white ${
                                    isSelected ? 'bg-blue-500' : 'bg-gray-300'
                                  }`}
                                >
                                  {isSelected && <Check className="w-2.5 h-2.5" />}
                                </span>
                                {item}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Tags Display */}
            {selectedItems.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedItems.map((item) => {
                  const cat = CATEGORIES.find((c) => c.items.includes(item));
                  return (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border-l-2"
                      style={{
                        borderLeftColor: cat ? CATEGORY_COLORS[cat.id as CategoryId] : '#ccc',
                        backgroundColor: cat ? `${cat.color}15` : '#f3f4f6',
                      }}
                    >
                      {item}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem(item);
                        }}
                        className="ml-1 hover:text-red-500"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bump Chart */}
          <div className={isFullscreen ? 'flex-1 min-h-0' : 'h-[450px]'}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: '#e5e7eb' }}
                  tickLine={{ stroke: '#e5e7eb' }}
                />
                <YAxis
                  domain={[1, 16]}
                  reversed
                  tick={{ fontSize: 11 }}
                  ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]}
                  tickFormatter={(v) => `#${v}`}
                  axisLine={{ stroke: '#e5e7eb' }}
                  tickLine={{ stroke: '#e5e7eb' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ fontSize: 11, color: '#374151' }}>{value}</span>}
                  wrapperStyle={{ paddingTop: 10 }}
                />
                {displayItems.map((item, index) => {
                  const color = colors[index % colors.length];
                  return (
                    <Line
                      key={item}
                      type="monotone"
                      dataKey={item}
                      stroke={color}
                      strokeWidth={2.5}
                      dot={{ fill: color, stroke: '#fff', strokeWidth: 2, r: 4 }}
                      activeDot={{ fill: color, stroke: '#fff', strokeWidth: 2, r: 6 }}
                      connectNulls
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 text-xs text-gray-400 text-center">
            Bump Chart：排名变化可视化。Y轴越靠上 = 排名越靠前
          </div>
        </div>
      </div>
    </div>
  );
}