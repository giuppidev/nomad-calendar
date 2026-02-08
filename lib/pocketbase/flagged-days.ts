import { pb } from "./client";
import type { FlaggedDay } from "@/types/calendar";
import type { PbFlaggedDay, PbFlaggedDayCreate } from "./types";
import { ClientResponseError } from "pocketbase";
import { format, parseISO } from "date-fns";

// Convert PocketBase flagged day to app FlaggedDay type
function pbFlaggedDayToFlaggedDay(pbDay: PbFlaggedDay): FlaggedDay {
  return {
    id: pbDay.id,
    date: parseISO(pbDay.date),
    description: pbDay.description ?? undefined,
  };
}

export async function getFlaggedDaysByCalendarId(
  calendarId: string
): Promise<FlaggedDay[]> {
  const records = await pb.collection("flagged_days").getFullList<PbFlaggedDay>({
    filter: `calendar = "${calendarId}"`,
    sort: "date",
  });

  return records.map(pbFlaggedDayToFlaggedDay);
}

export async function createFlaggedDay(
  calendarId: string,
  date: Date,
  description?: string
): Promise<FlaggedDay> {
  const pbDay: PbFlaggedDayCreate = {
    calendar: calendarId,
    date: format(date, "yyyy-MM-dd"),
    description: description || null,
  };

  const record = await pb
    .collection("flagged_days")
    .create<PbFlaggedDay>(pbDay);
  return pbFlaggedDayToFlaggedDay(record);
}

export async function updateFlaggedDay(
  id: string,
  description: string
): Promise<FlaggedDay> {
  const record = await pb
    .collection("flagged_days")
    .update<PbFlaggedDay>(id, { description });
  return pbFlaggedDayToFlaggedDay(record);
}

export async function deleteFlaggedDay(id: string): Promise<void> {
  await pb.collection("flagged_days").delete(id);
}

export async function toggleFlaggedDay(
  calendarId: string,
  date: Date,
  description?: string
): Promise<{ flaggedDay: FlaggedDay | null; wasCreated: boolean }> {
  const dateString = format(date, "yyyy-MM-dd");

  try {
    // Check if already exists
    const existing = await pb
      .collection("flagged_days")
      .getFirstListItem<PbFlaggedDay>(
        `calendar = "${calendarId}" && date = "${dateString}"`
      );

    // Delete existing
    await deleteFlaggedDay(existing.id);
    return { flaggedDay: null, wasCreated: false };
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) {
      // Create new
      const flaggedDay = await createFlaggedDay(calendarId, date, description);
      return { flaggedDay, wasCreated: true };
    }
    throw error;
  }
}
