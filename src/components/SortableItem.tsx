import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CategoryId } from '../types';
import { CATEGORY_COLORS } from '../constants';

interface SortableItemProps {
  id: string;
  name: string;
  rank?: number;
  categoryId?: CategoryId;
  isItem?: boolean;
  large?: boolean;
  onClick?: () => void;
}

export function SortableItem({ id, name, rank, categoryId, isItem, large, onClick }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        borderLeftColor: categoryId ? CATEGORY_COLORS[categoryId] : undefined,
      }}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`
        relative flex items-center gap-3 p-3 rounded-xl cursor-grab
        bg-white border-2 border-gray-200 hover:border-gray-300 hover:shadow-md
        select-none w-full
        ${isItem ? 'border-l-4' : ''}
        ${large ? 'flex-row justify-center items-center h-[60px]' : 'flex-row'}
      `}
    >
      {rank !== undefined && (
        <span
          className={`
            shrink-0 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center font-bold
            ${large ? 'w-8 h-8 text-sm' : 'w-6 h-6 text-xs'}
          `}
        >
          {rank}
        </span>
      )}
      <span className={`text-gray-800 ${large ? 'text-sm font-semibold' : 'text-sm'}`}>{name}</span>
    </div>
  );
}
