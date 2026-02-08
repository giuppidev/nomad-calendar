"use client";

import { useState, useCallback } from "react";
import { isSameDay } from "date-fns";
import type { FlaggedDay } from "@/types/calendar";
import { generateId } from "@/lib/calendar-utils";

const SAMPLE_FLAGGED_DAYS: FlaggedDay[] = [];

interface UseFlaggedDaysResult {
  flaggedDays: FlaggedDay[];
  toggleFlaggedDay: (date: Date, description?: string) => void;
  updateFlaggedDayDescription: (id: string, description: string) => void;
  isFlagged: (date: Date) => boolean;
  getFlaggedDay: (date: Date) => FlaggedDay | undefined;
}

export function useFlaggedDays(
  initialFlaggedDays: FlaggedDay[] = SAMPLE_FLAGGED_DAYS,
): UseFlaggedDaysResult {
  const [flaggedDays, setFlaggedDays] =
    useState<FlaggedDay[]>(initialFlaggedDays);

  const getFlaggedDay = useCallback(
    (date: Date): FlaggedDay | undefined => {
      return flaggedDays.find((fd) => isSameDay(fd.date, date));
    },
    [flaggedDays],
  );

  const isFlagged = useCallback(
    (date: Date): boolean => {
      return flaggedDays.some((fd) => isSameDay(fd.date, date));
    },
    [flaggedDays],
  );

  const toggleFlaggedDay = useCallback((date: Date, description?: string) => {
    setFlaggedDays((prev) => {
      const existing = prev.find((fd) => isSameDay(fd.date, date));

      if (existing) {
        return prev.filter((fd) => fd.id !== existing.id);
      }

      return [
        ...prev,
        {
          id: generateId(),
          date,
          description,
        },
      ];
    });
  }, []);

  const updateFlaggedDayDescription = useCallback(
    (id: string, description: string) => {
      setFlaggedDays((prev) =>
        prev.map((fd) => (fd.id === id ? { ...fd, description } : fd)),
      );
    },
    [],
  );

  return {
    flaggedDays,
    toggleFlaggedDay,
    updateFlaggedDayDescription,
    isFlagged,
    getFlaggedDay,
  };
}
