'use client';

import { useMemo } from 'react';
import { generateCalendarData, getMaxWeeksInYear } from '@/lib/calendar-utils';
import type { CalendarMonth } from '@/types/calendar';

interface UseCalendarDataResult {
  months: CalendarMonth[];
  maxWeeks: number;
}

export function useCalendarData(year: number): UseCalendarDataResult {
  const months = useMemo(() => generateCalendarData(year), [year]);
  const maxWeeks = useMemo(() => getMaxWeeksInYear(months), [months]);

  return {
    months,
    maxWeeks,
  };
}
