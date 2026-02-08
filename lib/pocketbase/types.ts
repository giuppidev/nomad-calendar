import type { RecordModel } from "pocketbase";

// PocketBase record types extend RecordModel which includes:
// - id: string (15-char alphanumeric)
// - created: string (ISO timestamp)
// - updated: string (ISO timestamp)
// - collectionId: string
// - collectionName: string

// Calendar collection types
export interface PbCalendar extends RecordModel {
  slug: string;
  name: string | null;
}

export type PbCalendarCreate = {
  slug: string;
  name?: string | null;
};

export type PbCalendarUpdate = {
  slug?: string;
  name?: string | null;
};

// Trip collection types
export interface PbTrip extends RecordModel {
  calendar: string; // Relation ID to calendars
  name: string;
  destination: string;
  start_date: string; // ISO date string
  end_date: string; // ISO date string
  color: string;
}

export type PbTripCreate = {
  calendar: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  color?: string;
};

export type PbTripUpdate = {
  name?: string;
  destination?: string;
  start_date?: string;
  end_date?: string;
  color?: string;
};

// Flagged day collection types
export interface PbFlaggedDay extends RecordModel {
  calendar: string; // Relation ID to calendars
  date: string; // ISO date string
  description: string | null;
}

export type PbFlaggedDayCreate = {
  calendar: string;
  date: string;
  description?: string | null;
};

export type PbFlaggedDayUpdate = {
  description?: string | null;
};

// Type aliases for backward compatibility with existing code
export type DbCalendar = PbCalendar;
export type DbTrip = PbTrip;
export type DbFlaggedDay = PbFlaggedDay;
