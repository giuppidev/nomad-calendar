"use client";

import { useState, useCallback } from "react";
import { CalendarView } from "@/components/calendar";
import { useCalendarPersistence } from "@/hooks/useCalendarPersistence";
import type { Trip, FlaggedDay } from "@/types/calendar";

interface CalendarClientProps {
  calendarId: string;
  calendarSlug: string;
  calendarName: string | null;
  initialTrips: Trip[];
  initialFlaggedDays: FlaggedDay[];
}

export function CalendarClient({
  calendarId,
  calendarSlug,
  calendarName,
  initialTrips,
  initialFlaggedDays,
}: CalendarClientProps) {
  const {
    trips,
    addTrip,
    updateTrip,
    deleteTrip,
    moveTrip,
    selectedTripId,
    selectTrip,
    flaggedDays,
    toggleFlaggedDay,
    isSaving,
    error,
    clearError,
  } = useCalendarPersistence({
    calendarId,
    initialTrips,
    initialFlaggedDays,
  });

  console.log("[CalendarClient] moveTrip type:", typeof moveTrip);

  const [copied, setCopied] = useState(false);

  const handleCopyLink = useCallback(() => {
    const url = `${window.location.origin}/c/${calendarSlug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [calendarSlug]);

  return (
    <>
      <CalendarView
        trips={trips}
        flaggedDays={flaggedDays}
        selectedTripId={selectedTripId}
        onAddTrip={addTrip}
        onUpdateTrip={updateTrip}
        onDeleteTrip={deleteTrip}
        onMoveTrip={moveTrip}
        onSelectTrip={selectTrip}
        onToggleFlaggedDay={toggleFlaggedDay}
        title={calendarName || "Nomad Calendar"}
        isSaving={isSaving}
        error={error}
        onClearError={clearError}
        toolbarActions={
          <button
            onClick={handleCopyLink}
            style={{
              padding: "6px 12px",
              fontSize: "12px",
              backgroundColor: copied ? "#22C55E" : "var(--nomad-cream)",
              color: copied ? "white" : "var(--nomad-text)",
              border: "2px solid var(--nomad-burgundy)",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: 600,
              transition: "all 0.2s",
            }}
          >
            {copied ? "Copied!" : "Share Link"}
          </button>
        }
      />

      {/* Slug indicator */}
      <div
        style={{
          position: "fixed",
          bottom: "24px",
          left: "24px",
          fontSize: "11px",
          color: "var(--nomad-text)",
          opacity: 0.6,
        }}
      >
        /{calendarSlug}
      </div>
    </>
  );
}
