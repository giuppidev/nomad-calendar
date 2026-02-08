'use client';

import { memo, useMemo, useCallback, useState, useEffect, useLayoutEffect } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Trip, TripBlockPosition, FlaggedDay, DragType } from '@/types/calendar';
import { tripHasFlaggedDays } from '@/lib/calendar-utils';

interface TripBlockProps {
  position: TripBlockPosition;
  flaggedDays: FlaggedDay[];
  isSelected: boolean;
  isEditMode: boolean;
  isCompactView?: boolean;
  maxWeeks: number;
  onSelect: (id: string) => void;
  onEdit: (trip: Trip) => void;
  gridRef: React.RefObject<HTMLDivElement | null>;
}

interface ResizeHandleProps {
  tripId: string;
  edge: 'start' | 'end';
  trip: Trip;
  disabled: boolean;
}

function ResizeHandle({ tripId, edge, trip, disabled }: ResizeHandleProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `resize-${edge}-${tripId}`,
    data: {
      tripId,
      type: `resize-${edge}` as DragType,
      originalStartDate: trip.startDate,
      originalEndDate: trip.endDate,
    },
    disabled,
  });

  // Wrap listeners to stop propagation to prevent parent drag
  const wrappedListeners = useMemo(() => {
    if (!listeners) return undefined;
    return {
      ...listeners,
      onPointerDown: (e: React.PointerEvent) => {
        e.stopPropagation();
        (listeners.onPointerDown as (e: React.PointerEvent) => void)?.(e);
      },
    };
  }, [listeners]);

  const style = useMemo(() => ({
    transform: CSS.Translate.toString(transform),
  }), [transform]);

  return (
    <div
      ref={setNodeRef}
      className={`resize-handle resize-handle-${edge === 'start' ? 'left' : 'right'} ${isDragging ? 'active' : ''}`}
      style={style}
      {...wrappedListeners}
      {...attributes}
    />
  );
}

export const TripBlock = memo(function TripBlock({
  position,
  flaggedDays,
  isSelected,
  isEditMode,
  isCompactView = false,
  maxWeeks,
  onSelect,
  onEdit,
  gridRef,
}: TripBlockProps) {
  const { trip, monthIndex, startWeekIndex, endWeekIndex, startDayOffset, endDayOffset, continuesFromPrevMonth, continuesToNextMonth } = position;

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `trip-${trip.id}-${monthIndex}`,
    data: {
      tripId: trip.id,
      type: 'move' as DragType,
      originalStartDate: trip.startDate,
      originalEndDate: trip.endDate,
    },
    disabled: !isEditMode,
  });

  const hasWarning = useMemo(
    () => tripHasFlaggedDays(trip, flaggedDays),
    [trip, flaggedDays]
  );

  // Track viewport and grid width changes
  const [viewportWidth, setViewportWidth] = useState(0);
  const [gridWidth, setGridWidth] = useState(800);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Read grid width AFTER layout changes (including isCompactView CSS changes)
  useLayoutEffect(() => {
    // Use requestAnimationFrame to ensure CSS has been applied
    const frame = requestAnimationFrame(() => {
      if (gridRef.current) {
        setGridWidth(gridRef.current.offsetWidth);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [gridRef, isCompactView, viewportWidth]);

  const style = useMemo(() => {
    // Sizing based on viewport and compact mode - must match CSS values in globals.css
    const isMobile = viewportWidth > 0 && viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth <= 1024;

    let monthLabelWidth: number;
    let headerHeight: number;
    let rowHeight: number;
    let blockHeight: number;

    if (isMobile && isCompactView) {
      // Compact view (mobile only, view mode)
      monthLabelWidth = 44;
      headerHeight = 28;
      rowHeight = 36;
      blockHeight = 20;
    } else if (isMobile) {
      // Mobile detailed view
      monthLabelWidth = 50;
      headerHeight = 32;
      rowHeight = 48;
      blockHeight = 24;
    } else if (isTablet) {
      // Tablet view
      monthLabelWidth = 70;
      headerHeight = 40;
      rowHeight = 52;
      blockHeight = 28;
    } else {
      // Desktop
      monthLabelWidth = 90;
      headerHeight = 40;
      rowHeight = 60;
      blockHeight = 32;
    }

    const availableWidth = gridWidth - monthLabelWidth;
    const weekCellWidth = availableWidth / maxWeeks;
    const dayWidth = weekCellWidth / 7;

    // Use exact day offsets for both views
    const startOffset = continuesFromPrevMonth ? 0 : startDayOffset;
    const endOffset = continuesToNextMonth ? 6 : endDayOffset;

    const left = monthLabelWidth + startWeekIndex * weekCellWidth + startOffset * dayWidth + 2;
    const right = monthLabelWidth + (endWeekIndex + 1) * weekCellWidth - (6 - endOffset) * dayWidth - 2;
    const width = right - left;

    const verticalPadding = Math.max(4, (rowHeight - blockHeight) / 2);
    const top = headerHeight + monthIndex * rowHeight + verticalPadding;

    return {
      left: `${left}px`,
      width: `${Math.max(width, 20)}px`,
      top: `${top}px`,
      height: `${blockHeight}px`,
      backgroundColor: trip.color,
      transform: CSS.Translate.toString(transform),
    };
  }, [monthIndex, startWeekIndex, endWeekIndex, startDayOffset, endDayOffset, continuesFromPrevMonth, continuesToNextMonth, trip.color, transform, gridWidth, maxWeeks, viewportWidth, isCompactView]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEditMode) {
      onEdit(trip);
    } else {
      onSelect(trip.id);
    }
  }, [isEditMode, onSelect, onEdit, trip]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(trip);
  }, [onEdit, trip]);

  return (
    <div
      ref={setNodeRef}
      className={`trip-block ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''} ${hasWarning ? 'has-warning' : ''} ${continuesFromPrevMonth ? 'trip-block-continues-left' : ''} ${continuesToNextMonth ? 'trip-block-continues-right' : ''}`}
      style={style}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      {...(isEditMode ? { ...listeners, ...attributes } : {})}
    >
      {/* Left resize handle */}
      {isEditMode && !continuesFromPrevMonth && (
        <ResizeHandle
          tripId={trip.id}
          edge="start"
          trip={trip}
          disabled={!isEditMode}
        />
      )}

      {/* Trip name */}
      {!continuesFromPrevMonth && (
        <span className="trip-block-title">
          {trip.name || trip.destination}
        </span>
      )}

      {/* Right resize handle */}
      {isEditMode && !continuesToNextMonth && (
        <ResizeHandle
          tripId={trip.id}
          edge="end"
          trip={trip}
          disabled={!isEditMode}
        />
      )}
    </div>
  );
});
