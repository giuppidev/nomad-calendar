'use client';

import { useRef, useMemo, useCallback, useState, useEffect } from 'react';
import { DndContext, DragEndEvent, pointerWithin, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { addDays } from 'date-fns';
import type { Trip, CalendarMonth, FlaggedDay, DragData } from '@/types/calendar';
import { calculateTripPositions } from '@/lib/calendar-utils';
import { useDragSelection } from '@/hooks';
import { CalendarHeader } from './CalendarHeader';
import { MonthRow } from './MonthRow';
import { TripBlock } from './TripBlock';
import { DragPreviewBlock } from './DragPreviewBlock';

interface YearCalendarProps {
  year: number;
  months: CalendarMonth[];
  maxWeeks: number;
  trips: Trip[];
  flaggedDays: FlaggedDay[];
  isEditMode: boolean;
  isCompactView?: boolean;
  selectedTripId: string | null;
  onTripSelect: (id: string) => void;
  onTripEdit: (trip: Trip) => void;
  onTripMove: (id: string, newStartDate: Date, newEndDate: Date) => void;
  onFlagToggle?: (date: Date) => void;
  onDragCreateTrip?: (startDate: Date, endDate: Date) => void;
}

export function YearCalendar({
  year,
  months,
  maxWeeks,
  trips,
  flaggedDays,
  isEditMode,
  isCompactView = false,
  selectedTripId,
  onTripSelect,
  onTripEdit,
  onTripMove,
  onFlagToggle,
  onDragCreateTrip,
}: YearCalendarProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);

  // Configure pointer sensor with activation distance to allow clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // Only render trip blocks after mount to avoid hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Track viewport width for responsive calculations
  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Drag-to-create selection
  const {
    dragSelection,
    startDrag,
    updateDrag,
    endDrag,
    cancelDrag,
  } = useDragSelection();

  // Handle global mouse up for drag-to-create
  useEffect(() => {
    if (!dragSelection.isDragging || !isEditMode) return;

    const handleGlobalMouseUp = () => {
      const range = endDrag();
      if (range && onDragCreateTrip) {
        onDragCreateTrip(range.startDate, range.endDate);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelDrag();
      }
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dragSelection.isDragging, isEditMode, endDrag, cancelDrag, onDragCreateTrip]);

  const tripPositions = useMemo(
    () => calculateTripPositions(trips, months, year),
    [trips, months, year]
  );

  const gridStyle = useMemo(() => ({
    display: 'grid',
    gridTemplateColumns: `var(--month-label-width) repeat(${maxWeeks}, 1fr)`,
  }), [maxWeeks]);

  // Calculate new date based on drag delta
  const calculateNewDates = useCallback((
    dragData: DragData,
    deltaX: number
  ): { newStartDate: Date; newEndDate: Date } | null => {
    if (!gridRef.current) return null;

    const gridWidth = gridRef.current.offsetWidth;

    // Get monthLabelWidth based on viewport - must match CSS values
    const isMobile = viewportWidth > 0 && viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth <= 1024;
    const monthLabelWidth = isMobile ? 50 : isTablet ? 70 : 90;

    const availableWidth = gridWidth - monthLabelWidth;
    const weekCellWidth = availableWidth / maxWeeks;
    const dayWidth = weekCellWidth / 7;

    // Calculate days to move based on pixel delta
    const daysDelta = Math.round(deltaX / dayWidth);

    if (daysDelta === 0) return null;

    const { type, originalStartDate, originalEndDate } = dragData;
    let newStartDate = new Date(originalStartDate);
    let newEndDate = new Date(originalEndDate);

    if (type === 'move') {
      // Move entire trip
      newStartDate = addDays(originalStartDate, daysDelta);
      newEndDate = addDays(originalEndDate, daysDelta);
    } else if (type === 'resize-start') {
      // Resize from start edge (change start date)
      newStartDate = addDays(originalStartDate, daysDelta);
      // Ensure start doesn't go past end
      if (newStartDate >= newEndDate) {
        newStartDate = addDays(newEndDate, -1);
      }
    } else if (type === 'resize-end') {
      // Resize from end edge (change end date)
      newEndDate = addDays(originalEndDate, daysDelta);
      // Ensure end doesn't go before start
      if (newEndDate <= newStartDate) {
        newEndDate = addDays(newStartDate, 1);
      }
    }

    return { newStartDate, newEndDate };
  }, [maxWeeks, viewportWidth]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, delta } = event;
    const dragData = active.data.current as DragData | undefined;
    console.log("[YearCalendar.handleDragEnd] called", { dragData, delta, isEditMode });

    if (!dragData || !isEditMode) return;

    const result = calculateNewDates(dragData, delta.x);
    console.log("[YearCalendar.handleDragEnd] result:", result);
    if (result) {
      console.log("[YearCalendar.handleDragEnd] calling onTripMove...");
      onTripMove(dragData.tripId, result.newStartDate, result.newEndDate);
    }
  }, [isEditMode, calculateNewDates, onTripMove]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragEnd={handleDragEnd}
    >
      <div className={`year-calendar ${isEditMode ? 'edit-mode' : ''} ${isCompactView ? 'compact-view' : ''} ${dragSelection.isDragging ? 'is-dragging' : ''}`}>
        <div
          ref={gridRef}
          className="year-calendar-inner"
          style={{ ...gridStyle, position: 'relative' }}
        >
          <CalendarHeader maxWeeks={maxWeeks} />

          {months.map((month) => (
            <MonthRow
              key={month.monthIndex}
              month={month}
              maxWeeks={maxWeeks}
              isEditMode={isEditMode}
              flaggedDays={flaggedDays}
              onFlagToggle={onFlagToggle}
              dragSelection={dragSelection}
              onDragStart={startDrag}
              onDragMove={updateDrag}
            />
          ))}

          {/* Trip blocks rendered as overlay - INSIDE scrollable area */}
          {isMounted && (
            <div className="trip-block-layer">
              {tripPositions.map((position, index) => (
                <TripBlock
                  key={`${position.trip.id}-${position.monthIndex}-${index}-${isCompactView}`}
                  position={position}
                  flaggedDays={flaggedDays}
                  isSelected={selectedTripId === position.trip.id}
                  isEditMode={isEditMode}
                  isCompactView={isCompactView}
                  maxWeeks={maxWeeks}
                  onSelect={onTripSelect}
                  onEdit={onTripEdit}
                  gridRef={gridRef}
                />
              ))}

              {/* Drag-to-create preview block */}
              {dragSelection.isDragging && dragSelection.startDate && dragSelection.currentDate && (
                <DragPreviewBlock
                  startDate={dragSelection.startDate}
                  endDate={dragSelection.currentDate}
                  months={months}
                  year={year}
                  maxWeeks={maxWeeks}
                  gridRef={gridRef}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </DndContext>
  );
}
