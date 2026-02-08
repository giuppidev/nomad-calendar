import { notFound } from "next/navigation";
import { getCalendarBySlug } from "@/lib/pocketbase/calendars";
import { getTripsByCalendarId } from "@/lib/pocketbase/trips";
import { getFlaggedDaysByCalendarId } from "@/lib/pocketbase/flagged-days";
import { CalendarClient } from "./CalendarClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const calendar = await getCalendarBySlug(slug);

  if (!calendar) {
    return { title: "Calendar not found" };
  }

  return {
    title: calendar.name ? `${calendar.name} - Nomad Calendar` : "Nomad Calendar",
  };
}

export default async function CalendarPage({ params }: PageProps) {
  const { slug } = await params;

  const calendar = await getCalendarBySlug(slug);
  if (!calendar) {
    notFound();
  }

  const [trips, flaggedDays] = await Promise.all([
    getTripsByCalendarId(calendar.id),
    getFlaggedDaysByCalendarId(calendar.id),
  ]);

  return (
    <CalendarClient
      calendarId={calendar.id}
      calendarSlug={calendar.slug}
      calendarName={calendar.name}
      initialTrips={trips}
      initialFlaggedDays={flaggedDays}
    />
  );
}
