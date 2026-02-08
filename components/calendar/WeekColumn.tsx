'use client';

import { memo, useCallback, useRef } from 'react';
import { isToday, isWeekend, isSameDay, format, isFirstDayOfMonth, isLastDayOfMonth } from 'date-fns';
import type { CalendarWeek, FlaggedDay, DragSelectionState } from '@/types/calendar';
import { useFlaggedDayPopup } from '@/hooks';
import { FlaggedDayPopup } from './FlaggedDayPopup';

interface WeekColumnProps {
  week: CalendarWeek;
  monthIndex: number;
  isEditMode: boolean;
  flaggedDays: FlaggedDay[];
  onFlagToggle?: (date: Date, description?: string) => void;
  dragSelection?: DragSelectionState;
  onDragStart?: (date: Date) => void;
  onDragMove?: (date: Date) => void;
}

export const WeekColumn = memo(function WeekColumn({
  week,
  monthIndex,
  isEditMode,
  flaggedDays,
  onFlagToggle,
  dragSelection,
  onDragStart,
  onDragMove,
}: WeekColumnProps) {
  const hasToday = week.days.some((day) => isToday(day));
  const { popup, openPopup, closePopup } = useFlaggedDayPopup();
  const touchStartRef = useRef<{ time: number; x: number; y: number } | null>(null);

  const isInSelectionRange = useCallback(
    (date: Date): boolean => {
      if (!dragSelection?.isDragging || !dragSelection.startDate || !dragSelection.currentDate) {
        return false;
      }

      const start = dragSelection.startDate;
      const end = dragSelection.currentDate;
      const rangeStart = start <= end ? start : end;
      const rangeEnd = start <= end ? end : start;

      const dateTime = date.getTime();
      return dateTime >= rangeStart.getTime() && dateTime <= rangeEnd.getTime();
    },
    [dragSelection]
  );

  const handleDayClick = useCallback(
    (e: React.MouseEvent, date: Date) => {
      e.stopPropagation();
      // Only handle flag toggle if not dragging (drag creates trips)
      if (isEditMode && onFlagToggle && !dragSelection?.isDragging) {
        const existingFlag = flaggedDays.find((fd) => isSameDay(fd.date, date));

        if (existingFlag) {
          // Remove flag
          onFlagToggle(date);
        } else {
          // Add flag - ask for description
          const description = window.prompt(
            `Add description for ${format(date, 'EEEE, MMMM d, yyyy')}:`,
            ''
          );
          if (description !== null) {
            onFlagToggle(date, description || undefined);
          }
        }
      }
    },
    [isEditMode, onFlagToggle, flaggedDays, dragSelection?.isDragging]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, date: Date) => {
      if (isEditMode && onDragStart) {
        e.preventDefault();
        onDragStart(date);
      }
    },
    [isEditMode, onDragStart]
  );

  const handleMouseEnter = useCallback(
    (date: Date) => {
      if (dragSelection?.isDragging && onDragMove) {
        onDragMove(date);
      }
    },
    [dragSelection?.isDragging, onDragMove]
  );

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = {
      time: Date.now(),
      x: touch.clientX,
      y: touch.clientY,
    };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent, date: Date, flagged: FlaggedDay | undefined) => {
      if (isEditMode || !flagged || !touchStartRef.current) return;

      const touch = e.changedTouches[0];
      const timeDiff = Date.now() - touchStartRef.current.time;
      const xDiff = Math.abs(touch.clientX - touchStartRef.current.x);
      const yDiff = Math.abs(touch.clientY - touchStartRef.current.y);

      // Is a tap if: short duration and minimal movement (not a scroll)
      if (timeDiff < 300 && xDiff < 10 && yDiff < 10) {
        e.preventDefault();
        openPopup(date, flagged.description || null, e.currentTarget as HTMLElement);
      }

      touchStartRef.current = null;
    },
    [isEditMode, openPopup]
  );

  // Render days grid (same for both modes, but only clickable in edit mode)
  return (
    <div className={`week-cell week-cell-days ${hasToday ? 'today' : ''} ${isEditMode ? 'edit-mode' : ''}`}>
      <div className="days-grid">
        {week.days.map((day, idx) => {
          const flagged = flaggedDays.find((fd) => isSameDay(fd.date, day));
          const isFlagged = !!flagged;
          const dayIsWeekend = isWeekend(day);
          const isInMonth = day.getMonth() === monthIndex;
          const isTodayDay = isToday(day);
          const inSelection = isEditMode && isInMonth && isInSelectionRange(day);
          const isFirstOfMonth = isInMonth && isFirstDayOfMonth(day);
          const isLastOfMonth = isInMonth && isLastDayOfMonth(day);

          const tooltipText = flagged?.description
            ? `${format(day, 'EEE d MMM')}: ${flagged.description}`
            : format(day, 'EEE d MMM');

          const showTouchHandlers = !isEditMode && isFlagged && isInMonth;

          return (
            <div
              key={idx}
              className={`day-cell ${!isInMonth ? 'out-of-month' : ''} ${dayIsWeekend ? 'weekend' : ''} ${isTodayDay ? 'is-today' : ''} ${isFlagged && isInMonth ? 'flagged' : ''} ${inSelection ? 'in-selection' : ''} ${isFirstOfMonth ? 'first-of-month' : ''} ${isLastOfMonth ? 'last-of-month' : ''}`}
              onClick={(e) => isEditMode && isInMonth && handleDayClick(e, day)}
              onMouseDown={(e) => isEditMode && isInMonth && handleMouseDown(e, day)}
              onMouseEnter={() => isEditMode && isInMonth && handleMouseEnter(day)}
              onTouchStart={showTouchHandlers ? handleTouchStart : undefined}
              onTouchEnd={showTouchHandlers ? (e) => handleTouchEnd(e, day, flagged) : undefined}
              title={tooltipText}
            >
              <span className="day-number">{day.getDate()}</span>
            </div>
          );
        })}
      </div>
      <FlaggedDayPopup popup={popup} onClose={closePopup} />
    </div>
  );
});
