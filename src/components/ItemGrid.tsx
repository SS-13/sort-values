import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import type { CategoryId } from '../types';
import { getCategoryByItem } from '../constants';
import { SortableItem } from './SortableItem';

interface ItemGridProps {
  items: string[];
  onItemClick: (item: string) => void;
  large?: boolean;
}

export function ItemGrid({ items, onItemClick, large }: ItemGridProps) {
  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-4 gap-5">
          {items.map((item, index) => (
            <SortableItem
              key={item}
              id={item}
              name={item}
              rank={index + 1}
              categoryId={getCategoryByItem(item) as CategoryId}
              isItem
              large={large}
              onClick={() => onItemClick(item)}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
