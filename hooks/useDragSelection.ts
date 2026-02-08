'use client';

import { useState, useCallback } from 'react';
import { isSameDay } from 'date-fns';
import type { DragSelectionState } from '@/types/calendar';

interface DateRange<TDate = Date> {
  startDate: TDate;
  endDate: TDate;
}

interface UseDragSelectionResult<TDate = Date> {
  dragSelection: DragSelectionState<TDate>;
  startDrag: (date: TDate) => void;
  updateDrag: (date: TDate) => void;
  endDrag: () => DateRange<TDate> | null;
  cancelDrag: () => void;
  getSelectionRange: () => DateRange<TDate> | null;
}

export function useDragSelection(): UseDragSelectionResult<Date> {
  const [dragSelection, setDragSelection] = useState<DragSelectionState<Date>>({
    isDragging: false,
    startDate: null,
    currentDate: null,
  });

  const startDrag = useCallback((date: Date) => {
    setDragSelection({
      isDragging: true,
      startDate: date,
      currentDate: date,
    });
  }, []);

  const updateDrag = useCallback((date: Date) => {
    setDragSelection((prev) => {
      if (!prev.isDragging) return prev;
      return {
        ...prev,
        currentDate: date,
      };
    });
  }, []);

  const getSelectionRange = useCallback((): DateRange<Date> | null => {
    if (!dragSelection.startDate || !dragSelection.currentDate) {
      return null;
    }

    const start = dragSelection.startDate;
    const end = dragSelection.currentDate;

    // Normalize: ensure startDate <= endDate
    if (start <= end) {
      return { startDate: start, endDate: end };
    }
    return { startDate: end, endDate: start };
  }, [dragSelection.startDate, dragSelection.currentDate]);

  const endDrag = useCallback((): DateRange<Date> | null => {
    const range = getSelectionRange();

    // Reset state
    setDragSelection({
      isDragging: false,
      startDate: null,
      currentDate: null,
    });

    // Only return range if start and end are different days
    if (range && !isSameDay(range.startDate, range.endDate)) {
      return range;
    }

    return null;
  }, [getSelectionRange]);

  const cancelDrag = useCallback(() => {
    setDragSelection({
      isDragging: false,
      startDate: null,
      currentDate: null,
    });
  }, []);

  return {
    dragSelection,
    startDrag,
    updateDrag,
    endDrag,
    cancelDrag,
    getSelectionRange,
  };
}
