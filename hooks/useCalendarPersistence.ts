"use client";

import { useState, useCallback } from "react";
import { isSameDay } from "date-fns";
import type { Trip, FlaggedDay } from "@/types/calendar";
import * as tripsApi from "@/lib/pocketbase/trips";
import * as flaggedDaysApi from "@/lib/pocketbase/flagged-days";

interface UseCalendarPersistenceOptions {
  calendarId: string;
  initialTrips: Trip[];
  initialFlaggedDays: FlaggedDay[];
}

export function useCalendarPersistence({
  calendarId,
  initialTrips,
  initialFlaggedDays,
}: UseCalendarPersistenceOptions) {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [flaggedDays, setFlaggedDays] =
    useState<FlaggedDay[]>(initialFlaggedDays);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trip operations
  const addTrip = useCallback(
    async (tripData: Omit<Trip, "id">) => {
      setIsSaving(true);
      setError(null);
      try {
        const newTrip = await tripsApi.createTrip(calendarId, tripData);
        setTrips((prev) => [...prev, newTrip]);
        return newTrip;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add trip");
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [calendarId]
  );

  const updateTrip = useCallback(
    async (id: string, updates: Partial<Omit<Trip, "id">>) => {
      console.log("[updateTrip] called with:", { id, updates });
      // Optimistic update
      setTrips((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );

      try {
        console.log("[updateTrip] calling tripsApi.updateTrip...");
        await tripsApi.updateTrip(id, updates);
        console.log("[updateTrip] success!");
      } catch (err) {
        console.error("[updateTrip] error:", err);
        // Revert on error
        setTrips((prev) =>
          prev.map((t) =>
            t.id === id ? initialTrips.find((it) => it.id === id) ?? t : t
          )
        );
        setError(err instanceof Error ? err.message : "Failed to update trip");
        throw err;
      }
    },
    [initialTrips]
  );

  const deleteTrip = useCallback(
    async (id: string) => {
      // Optimistic update
      setTrips((prev) => prev.filter((t) => t.id !== id));
      if (selectedTripId === id) {
        setSelectedTripId(null);
      }

      try {
        await tripsApi.deleteTrip(id);
      } catch (err) {
        // Revert on error
        const deletedTrip = initialTrips.find((t) => t.id === id);
        if (deletedTrip) {
          setTrips((prev) => [...prev, deletedTrip]);
        }
        setError(err instanceof Error ? err.message : "Failed to delete trip");
        throw err;
      }
    },
    [selectedTripId, initialTrips]
  );

  const moveTrip = useCallback(
    async (id: string, newStartDate: Date, newEndDate: Date) => {
      console.log("[moveTrip] called with:", { id, newStartDate, newEndDate });
      await updateTrip(id, { startDate: newStartDate, endDate: newEndDate });
    },
    [updateTrip]
  );

  const selectTrip = useCallback((id: string | null) => {
    setSelectedTripId(id);
  }, []);

  const selectedTrip = trips.find((t) => t.id === selectedTripId) || null;

  // Flagged day operations
  const toggleFlaggedDay = useCallback(
    async (date: Date, description?: string) => {
      const existing = flaggedDays.find((fd) => isSameDay(fd.date, date));

      if (existing) {
        // Optimistic delete
        setFlaggedDays((prev) => prev.filter((fd) => fd.id !== existing.id));
        try {
          await flaggedDaysApi.deleteFlaggedDay(existing.id);
        } catch (err) {
          // Revert on error
          setFlaggedDays((prev) => [...prev, existing]);
          setError(
            err instanceof Error ? err.message : "Failed to delete flagged day"
          );
        }
      } else {
        // Create new - we need to wait for the ID
        setIsSaving(true);
        try {
          const newFlaggedDay = await flaggedDaysApi.createFlaggedDay(
            calendarId,
            date,
            description
          );
          setFlaggedDays((prev) => [...prev, newFlaggedDay]);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to create flagged day"
          );
        } finally {
          setIsSaving(false);
        }
      }
    },
    [calendarId, flaggedDays]
  );

  const isFlagged = useCallback(
    (date: Date) => {
      return flaggedDays.some((fd) => isSameDay(fd.date, date));
    },
    [flaggedDays]
  );

  const getFlaggedDay = useCallback(
    (date: Date) => {
      return flaggedDays.find((fd) => isSameDay(fd.date, date));
    },
    [flaggedDays]
  );

  const updateFlaggedDayDescription = useCallback(
    async (id: string, description: string) => {
      // Optimistic update
      setFlaggedDays((prev) =>
        prev.map((fd) => (fd.id === id ? { ...fd, description } : fd))
      );

      try {
        await flaggedDaysApi.updateFlaggedDay(id, description);
      } catch (err) {
        // Revert on error
        const original = initialFlaggedDays.find((fd) => fd.id === id);
        if (original) {
          setFlaggedDays((prev) =>
            prev.map((fd) => (fd.id === id ? original : fd))
          );
        }
        setError(
          err instanceof Error
            ? err.message
            : "Failed to update flagged day description"
        );
      }
    },
    [initialFlaggedDays]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // Trips
    trips,
    addTrip,
    updateTrip,
    deleteTrip,
    moveTrip,
    selectedTripId,
    selectedTrip,
    selectTrip,
    // Flagged days
    flaggedDays,
    toggleFlaggedDay,
    isFlagged,
    getFlaggedDay,
    updateFlaggedDayDescription,
    // Status
    isSaving,
    error,
    clearError,
  };
}
