/**
 * Represents a single trip/travel block
 */
export interface Trip<TId = string> {
  id: TId;
  name: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  color: string;
}

/**
 * Represents a flagged day (no-travel day)
 */
export interface FlaggedDay<TId = string> {
  id: TId;
  date: Date;
  description?: string;
}

/**
 * Represents a week column in the grid
 */
export interface CalendarWeek {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  days: Date[];
  monthIndex: number;
}

/**
 * Represents a month row in the grid
 */
export interface CalendarMonth {
  monthIndex: number;
  name: string;
  year: number;
  weeks: CalendarWeek[];
}

/**
 * Position of a trip block in the grid
 */
export interface TripBlockPosition {
  trip: Trip;
  monthIndex: number;
  startWeekIndex: number;
  endWeekIndex: number;
  startDayOffset: number;
  endDayOffset: number;
  continuesFromPrevMonth: boolean;
  continuesToNextMonth: boolean;
}

/**
 * Drag operation type
 */
export type DragType = 'move' | 'resize-start' | 'resize-end';

/**
 * Props for drag operations
 */
export interface DragData {
  tripId: string;
  type: DragType;
  originalStartDate: Date;
  originalEndDate: Date;
}

/**
 * Color palette option for trips
 */
export interface TripColor {
  name: string;
  value: string;
}

/**
 * State for drag-to-create selection
 */
export interface DragSelectionState<TDate = Date> {
  isDragging: boolean;
  startDate: TDate | null;
  currentDate: TDate | null;
}

/**
 * State for flagged day popup (mobile)
 */
export interface FlaggedDayPopupState<TDate = Date> {
  isOpen: boolean;
  date: TDate | null;
  description: string | null;
  anchorRect: DOMRect | null;
}
