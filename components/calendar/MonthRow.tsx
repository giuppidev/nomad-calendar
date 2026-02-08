'use client';

import { memo } from 'react';
import type { CalendarMonth, FlaggedDay, DragSelectionState } from '@/types/calendar';
import { WeekColumn } from './WeekColumn';
import { MONTH_NAMES_SHORT } from '@/lib/constants';

interface MonthRowProps {
  month: CalendarMonth;
  maxWeeks: number;
  isEditMode: boolean;
  flaggedDays: FlaggedDay[];
  onFlagToggle?: (date: Date) => void;
  dragSelection?: DragSelectionState;
  onDragStart?: (date: Date) => void;
  onDragMove?: (date: Date) => void;
}

export const MonthRow = memo(function MonthRow({
  month,
  maxWeeks,
  isEditMode,
  flaggedDays,
  onFlagToggle,
  dragSelection,
  onDragStart,
  onDragMove,
}: MonthRowProps) {
  return (
    <div className="month-row">
      <div className="month-label">{MONTH_NAMES_SHORT[month.monthIndex]}</div>

      {month.weeks.map((week, index) => (
        <WeekColumn
          key={`${month.monthIndex}-week-${index}`}
          week={week}
          monthIndex={month.monthIndex}
          isEditMode={isEditMode}
          flaggedDays={flaggedDays}
          onFlagToggle={onFlagToggle}
          dragSelection={dragSelection}
          onDragStart={onDragStart}
          onDragMove={onDragMove}
        />
      ))}

      {Array.from({ length: maxWeeks - month.weeks.length }, (_, i) => (
        <div key={`empty-${i}`} className="week-cell" style={{ opacity: 0.3 }} />
      ))}
    </div>
  );
});
