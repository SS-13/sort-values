import type { CategoryId } from './types';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  items: string[];
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'inborn', name: '与生俱来', items: ['年龄', '外表', '健康', '聪明'], color: '#FF6B6B' },
  { id: 'cultivated', name: '培养而成', items: ['家庭', '教育', '职业', '专长'], color: '#4ECDC4' },
  { id: 'earned', name: '奋斗所得', items: ['权力', '地位', '名声', '财富'], color: '#FFE66D' },
  { id: 'lasting', name: '长期相伴', items: ['朋友', '志趣', '社团', '信仰'], color: '#95E1D3' },
];

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  inborn: '#FF6B6B',
  cultivated: '#4ECDC4',
  earned: '#FFE66D',
  lasting: '#95E1D3',
};

export const DEFAULT_MEANINGS: Record<string, string> = {
  年龄: '',
  外表: '',
  健康: '',
  聪明: '',
  家庭: '',
  教育: '',
  职业: '',
  专长: '',
  权力: '',
  地位: '',
  名声: '',
  财富: '',
  朋友: '',
  志趣: '',
  社团: '',
  信仰: '',
};

export const ALL_ITEMS = CATEGORIES.flatMap((c) => c.items);

export function getCategoryByItem(item: string): CategoryId {
  const category = CATEGORIES.find((c) => c.items.includes(item));
  return category?.id || 'inborn';
}

export function getCategoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name || '';
}
