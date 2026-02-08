'use client';

import { useMemo, useState, useEffect } from 'react';
import type { CalendarMonth, TripBlockPosition } from '@/types/calendar';
import { calculateTripPositions } from '@/lib/calendar-utils';
import { DEFAULT_TRIP_COLOR } from '@/lib/constants';

interface DragPreviewBlockProps {
  startDate: Date;
  endDate: Date;
  months: CalendarMonth[];
  year: number;
  maxWeeks: number;
  gridRef: React.RefObject<HTMLDivElement | null>;
}

export function DragPreviewBlock({
  startDate,
  endDate,
  months,
  year,
  maxWeeks,
  gridRef,
}: DragPreviewBlockProps) {
  // Normalize dates (handle backwards drag)
  const normalizedStart = startDate <= endDate ? startDate : endDate;
  const normalizedEnd = startDate <= endDate ? endDate : startDate;

  // Create a fake trip to calculate positions
  const previewTrip = useMemo(() => ({
    id: 'drag-preview',
    name: 'New Trip',
    destination: '',
    startDate: normalizedStart,
    endDate: normalizedEnd,
    color: DEFAULT_TRIP_COLOR,
  }), [normalizedStart, normalizedEnd]);

  // Calculate positions for the preview
  const positions = useMemo(
    () => calculateTripPositions([previewTrip], months, year),
    [previewTrip, months, year]
  );

  if (positions.length === 0) return null;

  return (
    <>
      {positions.map((position, index) => (
        <PreviewSegment
          key={`preview-${position.monthIndex}-${index}`}
          position={position}
          maxWeeks={maxWeeks}
          gridRef={gridRef}
        />
      ))}
    </>
  );
}

interface PreviewSegmentProps {
  position: TripBlockPosition;
  maxWeeks: number;
  gridRef: React.RefObject<HTMLDivElement | null>;
}

function PreviewSegment({ position, maxWeeks, gridRef }: PreviewSegmentProps) {
  const { monthIndex, startWeekIndex, endWeekIndex, startDayOffset, endDayOffset, continuesFromPrevMonth, continuesToNextMonth } = position;

  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const style = useMemo(() => {
    // Sizing based on viewport - must match CSS values in globals.css
    const isMobile = viewportWidth > 0 && viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth <= 1024;

    let monthLabelWidth: number;
    let headerHeight: number;
    let rowHeight: number;
    let blockHeight: number;

    if (isMobile) {
      // Mobile view (edit mode doesn't have compact)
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

    const gridWidth = gridRef.current?.offsetWidth ?? 800;
    const availableWidth = gridWidth - monthLabelWidth;
    const weekCellWidth = availableWidth / maxWeeks;
    const dayWidth = weekCellWidth / 7;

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
    };
  }, [monthIndex, startWeekIndex, endWeekIndex, startDayOffset, endDayOffset, continuesFromPrevMonth, continuesToNextMonth, gridRef, maxWeeks, viewportWidth]);

  return (
    <div
      className={`drag-preview-block ${continuesFromPrevMonth ? 'continues-left' : ''} ${continuesToNextMonth ? 'continues-right' : ''}`}
      style={style}
    >
      <span className="drag-preview-label">New Trip</span>
    </div>
  );
}
