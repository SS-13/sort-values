import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { CategoryId } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { SortableItem } from './SortableItem';

interface CategoryCardProps {
  id: CategoryId;
  name: string;
  items: string[];
  rank: number;
  onItemOrderChange: (categoryId: CategoryId, items: string[]) => void;
  onItemClick: (item: string) => void;
}

export function CategoryCard({
  id,
  name,
  items,
  rank,
  onItemOrderChange,
  onItemClick,
}: CategoryCardProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleItemDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.indexOf(String(active.id).replace(`${id}-`, ''));
    const newIndex = items.indexOf(String(over.id).replace(`${id}-`, ''));

    const newItems = [...items];
    newItems.splice(oldIndex, 1);
    newItems.splice(newIndex, 0, String(active.id).replace(`${id}-`, ''));

    onItemOrderChange(id, newItems);
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        outline: isDragging ? `3px solid ${CATEGORY_COLORS[id]}` : undefined,
        outlineOffset: '2px',
      }}
      {...attributes}
      {...listeners}
      className={`
        bg-white rounded-xl border-2 border-gray-200 overflow-hidden
        transition-all cursor-grab
        ${isDragging ? 'opacity-50 shadow-xl scale-105' : ''}
      `}
    >
      <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <div className="relative">
          <span
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md"
            style={{ backgroundColor: CATEGORY_COLORS[id] }}
          >
            {rank}
          </span>
        </div>
        <div className="flex-1">
          <span className="text-gray-800 font-semibold text-base block">{name}</span>
          <span className="text-gray-400 text-xs">拖拽调整顺序</span>
        </div>
      </div>

      <div className="p-3 bg-gray-50">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleItemDragEnd}>
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {items.map((item, index) => (
                <SortableItem
                  key={item}
                  id={`${id}-${item}`}
                  name={item}
                  rank={index + 1}
                  categoryId={id}
                  isItem
                  onClick={() => onItemClick(item)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
