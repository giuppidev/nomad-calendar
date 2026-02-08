'use client';

import { memo } from 'react';

interface CalendarHeaderProps {
  maxWeeks: number;
}

export const CalendarHeader = memo(function CalendarHeader({ maxWeeks }: CalendarHeaderProps) {
  return (
    <div className="calendar-header">
      <div className="week-header month-label-header" />
      {Array.from({ length: maxWeeks }, (_, i) => (
        <div key={`week-header-${i}`} className="week-header">
          W{i + 1}
        </div>
      ))}
    </div>
  );
});
