import { pb } from "./client";
import type { Trip } from "@/types/calendar";
import type { PbTrip, PbTripCreate, PbTripUpdate } from "./types";
import { format, parseISO } from "date-fns";

// Convert PocketBase trip to app Trip type
function pbTripToTrip(pbTrip: PbTrip): Trip {
  return {
    id: pbTrip.id,
    name: pbTrip.name,
    destination: pbTrip.destination,
    startDate: parseISO(pbTrip.start_date),
    endDate: parseISO(pbTrip.end_date),
    color: pbTrip.color,
  };
}

// Convert app Trip to PocketBase format
function tripToPbTrip(
  trip: Omit<Trip, "id">,
  calendarId: string
): PbTripCreate {
  return {
    calendar: calendarId,
    name: trip.name,
    destination: trip.destination,
    start_date: format(trip.startDate, "yyyy-MM-dd"),
    end_date: format(trip.endDate, "yyyy-MM-dd"),
    color: trip.color,
  };
}

export async function getTripsByCalendarId(
  calendarId: string
): Promise<Trip[]> {
  const records = await pb.collection("trips").getFullList<PbTrip>({
    filter: `calendar = "${calendarId}"`,
    sort: "start_date",
  });

  return records.map(pbTripToTrip);
}

export async function createTrip(
  calendarId: string,
  trip: Omit<Trip, "id">
): Promise<Trip> {
  const pbTrip = tripToPbTrip(trip, calendarId);
  const record = await pb.collection("trips").create<PbTrip>(pbTrip);
  return pbTripToTrip(record);
}

export async function updateTrip(
  id: string,
  updates: Partial<Omit<Trip, "id">>
): Promise<Trip> {
  console.log("[tripsApi.updateTrip] called with:", { id, updates });

  const pbUpdates: PbTripUpdate = {};

  if (updates.name !== undefined) pbUpdates.name = updates.name;
  if (updates.destination !== undefined)
    pbUpdates.destination = updates.destination;
  if (updates.color !== undefined) pbUpdates.color = updates.color;
  if (updates.startDate !== undefined)
    pbUpdates.start_date = format(updates.startDate, "yyyy-MM-dd");
  if (updates.endDate !== undefined)
    pbUpdates.end_date = format(updates.endDate, "yyyy-MM-dd");

  console.log("[tripsApi.updateTrip] pbUpdates:", pbUpdates);

  const record = await pb.collection("trips").update<PbTrip>(id, pbUpdates);
  return pbTripToTrip(record);
}

export async function deleteTrip(id: string): Promise<void> {
  await pb.collection("trips").delete(id);
}
