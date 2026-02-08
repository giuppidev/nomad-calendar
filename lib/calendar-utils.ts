import {
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isWithinInterval,
  addDays,
  getMonth,
} from 'date-fns';
import type { CalendarMonth, CalendarWeek, Trip, TripBlockPosition, FlaggedDay } from '@/types/calendar';
import { MONTH_NAMES } from './constants';

/**
 * Get weeks for a specific month
 */
export function getWeeksForMonth(year: number, monthIndex: number): CalendarWeek[] {
  const monthStart = startOfMonth(new Date(year, monthIndex, 1));
  const monthEnd = endOfMonth(new Date(year, monthIndex, 1));

  const weeks = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: 1 } // Monday
  );

  return weeks.map((weekStart, index) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return {
      weekNumber: index + 1,
      startDate: weekStart,
      endDate: weekEnd,
      days,
      monthIndex,
    };
  });
}

/**
 * Generate calendar data for a full year (each month has 4-6 weeks)
 */
export function generateCalendarData(year: number): CalendarMonth[] {
  return MONTH_NAMES.map((name, monthIndex) => ({
    monthIndex,
    name,
    year,
    weeks: getWeeksForMonth(year, monthIndex),
  }));
}

/**
 * Get max weeks across all months (for grid columns)
 */
export function getMaxWeeksInYear(months: CalendarMonth[]): number {
  return Math.max(...months.map((m) => m.weeks.length));
}

/**
 * Get the day offset within a week (0-6, Monday = 0)
 */
export function getDayOffset(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

/**
 * Check if a week has any days in the specified month
 */
function weekHasDaysInMonth(week: CalendarWeek, monthIndex: number): boolean {
  return week.days.some(day => day.getMonth() === monthIndex);
}

/**
 * Check if trip overlaps with a specific week within a month
 */
function tripOverlapsWeekInMonth(
  tripStart: Date,
  tripEnd: Date,
  week: CalendarWeek,
  monthIndex: number
): boolean {
  // Only consider days that are actually in this month
  const daysInMonth = week.days.filter(day => day.getMonth() === monthIndex);
  if (daysInMonth.length === 0) return false;

  const weekMonthStart = daysInMonth[0];
  const weekMonthEnd = daysInMonth[daysInMonth.length - 1];

  // Check if trip overlaps with this week's days in this month
  return tripStart <= weekMonthEnd && tripEnd >= weekMonthStart;
}

/**
 * Calculate trip block positions for rendering
 */
export function calculateTripPositions(
  trips: Trip[],
  calendarData: CalendarMonth[],
  year: number
): TripBlockPosition[] {
  const positions: TripBlockPosition[] = [];

  trips.forEach((trip) => {
    const tripStartYear = trip.startDate.getFullYear();
    const tripEndYear = trip.endDate.getFullYear();

    if (tripEndYear < year || tripStartYear > year) {
      return;
    }

    const effectiveStart = tripStartYear < year ? new Date(year, 0, 1) : trip.startDate;
    const effectiveEnd = tripEndYear > year ? new Date(year, 11, 31) : trip.endDate;

    const startMonth = getMonth(effectiveStart);
    const endMonth = getMonth(effectiveEnd);

    for (let monthIndex = startMonth; monthIndex <= endMonth; monthIndex++) {
      const month = calendarData[monthIndex];
      if (!month || month.weeks.length === 0) continue;

      let startWeekIndex = -1;
      let endWeekIndex = -1;

      month.weeks.forEach((week, weekIdx) => {
        // Only check weeks that have days in this month
        if (!weekHasDaysInMonth(week, monthIndex)) return;

        if (tripOverlapsWeekInMonth(effectiveStart, effectiveEnd, week, monthIndex)) {
          if (startWeekIndex === -1) startWeekIndex = weekIdx;
          endWeekIndex = weekIdx;
        }
      });

      if (startWeekIndex === -1) continue;

      positions.push({
        trip,
        monthIndex,
        startWeekIndex,
        endWeekIndex,
        startDayOffset: monthIndex === startMonth ? getDayOffset(effectiveStart) : 0,
        endDayOffset: monthIndex === endMonth ? getDayOffset(effectiveEnd) : 6,
        continuesFromPrevMonth: monthIndex > startMonth || tripStartYear < year,
        continuesToNextMonth: monthIndex < endMonth || tripEndYear > year,
      });
    }
  });

  return positions;
}

/**
 * Check if a date is flagged
 */
export function isDateFlagged(date: Date, flaggedDays: FlaggedDay[]): FlaggedDay | undefined {
  return flaggedDays.find((fd) => isSameDay(fd.date, date));
}

/**
 * Check if a trip contains any flagged days
 */
export function tripHasFlaggedDays(trip: Trip, flaggedDays: FlaggedDay[]): boolean {
  const tripDays = eachDayOfInterval({ start: trip.startDate, end: trip.endDate });
  return tripDays.some((day) => isDateFlagged(day, flaggedDays));
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
