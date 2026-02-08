"use client";

import { useState, useCallback } from "react";
import type { Trip } from "@/types/calendar";
import { generateId } from "@/lib/calendar-utils";
import { DEFAULT_TRIP_COLOR } from "@/lib/constants";

// Sample trips for demo
const SAMPLE_TRIPS: Trip[] = [
  {
    id: "1",
    name: "Ritiro nomade",
    destination: "Costa Volpino",
    startDate: new Date(2026, 0, 22),
    endDate: new Date(2026, 0, 25),
    color: "#C87941", // Terracotta
  },
  {
    id: "2",
    name: "Casa mare",
    destination: "Cisano sul neva",
    startDate: new Date(2026, 1, 6),
    endDate: new Date(2026, 1, 12),
    color: "#3D7A5A", // Forest
  },
  {
    id: "3",
    name: "Ritiro di scalata",
    destination: "Cisano sul neva",
    startDate: new Date(2026, 2, 12),
    endDate: new Date(2026, 2, 15),
    color: "#2E86AB", // Vintage Teal
  },
  {
    id: "4",
    name: "Viaggio a Parigi",
    destination: "Parigi",
    startDate: new Date(2026, 3, 1),
    endDate: new Date(2026, 3, 18),
    color: "#8B5CF6", // Purple
  },
  {
    id: "5",
    name: "Viaggio a Roma",
    destination: "Roma",
    startDate: new Date(2026, 4, 6),
    endDate: new Date(2026, 4, 18),
    color: "#E67E22", // Orange
  },
];

interface UseTripsResult {
  trips: Trip[];
  addTrip: (trip: Omit<Trip, "id">) => void;
  updateTrip: (id: string, updates: Partial<Omit<Trip, "id">>) => void;
  deleteTrip: (id: string) => void;
  moveTrip: (id: string, newStartDate: Date, newEndDate: Date) => void;
  selectedTripId: string | null;
  selectTrip: (id: string | null) => void;
  selectedTrip: Trip | null;
}

export function useTrips(initialTrips: Trip[] = SAMPLE_TRIPS): UseTripsResult {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

  const addTrip = useCallback((tripData: Omit<Trip, "id">) => {
    const newTrip: Trip = {
      ...tripData,
      id: generateId(),
    };
    setTrips((prev) => [...prev, newTrip]);
  }, []);

  const updateTrip = useCallback(
    (id: string, updates: Partial<Omit<Trip, "id">>) => {
      setTrips((prev) =>
        prev.map((trip) => (trip.id === id ? { ...trip, ...updates } : trip)),
      );
    },
    [],
  );

  const deleteTrip = useCallback((id: string) => {
    setTrips((prev) => prev.filter((trip) => trip.id !== id));
    setSelectedTripId((prev) => (prev === id ? null : prev));
  }, []);

  const moveTrip = useCallback(
    (id: string, newStartDate: Date, newEndDate: Date) => {
      setTrips((prev) =>
        prev.map((trip) =>
          trip.id === id
            ? { ...trip, startDate: newStartDate, endDate: newEndDate }
            : trip,
        ),
      );
    },
    [],
  );

  const selectTrip = useCallback((id: string | null) => {
    setSelectedTripId(id);
  }, []);

  const selectedTrip = trips.find((t) => t.id === selectedTripId) ?? null;

  return {
    trips,
    addTrip,
    updateTrip,
    deleteTrip,
    moveTrip,
    selectedTripId,
    selectTrip,
    selectedTrip,
  };
}

export function createEmptyTrip(): Omit<Trip, "id"> {
  const today = new Date();
  return {
    name: "",
    destination: "",
    startDate: today,
    endDate: today,
    color: DEFAULT_TRIP_COLOR,
  };
}
