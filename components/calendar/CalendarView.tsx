"use client";

import { useState, useCallback } from "react";
import { YearCalendar } from "./YearCalendar";
import { TripForm } from "@/components/trips";
import { Button, Modal } from "@/components/ui";
import { useCalendarData, useEditMode } from "@/hooks";
import { CURRENT_YEAR } from "@/lib/constants";
import type { Trip, FlaggedDay } from "@/types/calendar";

interface CalendarViewProps {
  // Data
  trips: Trip[];
  flaggedDays: FlaggedDay[];
  selectedTripId: string | null;

  // Callbacks
  onAddTrip: (data: Omit<Trip, "id">) => unknown;
  onUpdateTrip: (id: string, data: Omit<Trip, "id">) => unknown;
  onDeleteTrip: (id: string) => unknown;
  onMoveTrip: (id: string, start: Date, end: Date) => unknown;
  onSelectTrip: (id: string) => void;
  onToggleFlaggedDay?: (date: Date) => unknown;

  // Optional UI customization
  title?: string;
  toolbarActions?: React.ReactNode;

  // State indicators
  isSaving?: boolean;
  error?: string | null;
  onClearError?: () => void;
}

export function CalendarView({
  trips,
  flaggedDays,
  selectedTripId,
  onAddTrip,
  onUpdateTrip,
  onDeleteTrip,
  onMoveTrip,
  onSelectTrip,
  onToggleFlaggedDay,
  title = "Nomad Calendar",
  toolbarActions,
  isSaving = false,
  error,
  onClearError,
}: CalendarViewProps) {
  const [year, setYear] = useState(CURRENT_YEAR);
  const { months, maxWeeks } = useCalendarData(year);
  const { isEditMode, toggleEditMode } = useEditMode(false);
  const [isCompactView, setIsCompactView] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>(undefined);
  const [prefilledDates, setPrefilledDates] = useState<
    { startDate: Date; endDate: Date } | undefined
  >(undefined);

  const handleAddTrip = useCallback(() => {
    setEditingTrip(undefined);
    setPrefilledDates(undefined);
    setIsModalOpen(true);
  }, []);

  const handleDragCreateTrip = useCallback((startDate: Date, endDate: Date) => {
    setPrefilledDates({ startDate, endDate });
    setEditingTrip(undefined);
    setIsModalOpen(true);
  }, []);

  const handleTripSelect = useCallback(
    (id: string) => {
      onSelectTrip(id);
    },
    [onSelectTrip],
  );

  const handleTripEdit = useCallback((trip: Trip) => {
    setEditingTrip(trip);
    setIsModalOpen(true);
  }, []);

  const handleSaveTrip = useCallback(
    async (data: Omit<Trip, "id">) => {
      console.log("[CalendarView.handleSaveTrip] called", { editingTrip, data });
      if (editingTrip) {
        console.log("[CalendarView.handleSaveTrip] updating trip...");
        await onUpdateTrip(editingTrip.id, data);
      } else {
        console.log("[CalendarView.handleSaveTrip] adding new trip...");
        await onAddTrip(data);
      }
      setIsModalOpen(false);
      setEditingTrip(undefined);
      setPrefilledDates(undefined);
    },
    [editingTrip, onAddTrip, onUpdateTrip],
  );

  const handleDeleteTrip = useCallback(async () => {
    if (editingTrip) {
      await onDeleteTrip(editingTrip.id);
      setIsModalOpen(false);
      setEditingTrip(undefined);
    }
  }, [editingTrip, onDeleteTrip]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingTrip(undefined);
    setPrefilledDates(undefined);
  }, []);

  const handlePrevYear = useCallback(() => setYear((y) => y - 1), []);
  const handleNextYear = useCallback(() => setYear((y) => y + 1), []);

  // Determine if compact view should be active (mobile + view mode + user preference)
  const showCompactView = !isEditMode && isCompactView;

  return (
    <div style={{ minHeight: "100vh", padding: "24px" }}>
      {/* Error banner */}
      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            backgroundColor: "#FEE2E2",
            border: "1px solid #EF4444",
            borderRadius: "6px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: "#DC2626" }}>{error}</span>
          {onClearError && (
            <button
              onClick={onClearError}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#DC2626",
                fontWeight: "bold",
              }}
            >
              &times;
            </button>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <h1 className="toolbar-title">
            {title} <span className="toolbar-year">{year}</span>
          </h1>
          <div className="hidden md:flex" style={{ gap: "8px" }}>
            <Button variant="secondary" onClick={handlePrevYear}>
              &larr;
            </Button>
            <Button variant="secondary" onClick={handleNextYear}>
              &rarr;
            </Button>
          </div>
        </div>

        <div className="toolbar-actions">
          {/* Toggle vista compatta/dettagliata - visibile solo su mobile via CSS */}
          {!isEditMode && (
            <button
              className="view-toggle"
              onClick={() => setIsCompactView(!isCompactView)}
              title={isCompactView ? "Mostra dettagli" : "Vista compatta"}
            >
              {isCompactView ? "⊞" : "⊟"}
            </button>
          )}

          <button
            className={`edit-toggle ${isEditMode ? "active" : "inactive"}`}
            onClick={toggleEditMode}
          >
            {isEditMode ? "Exit Edit Mode" : "Edit Mode"}
          </button>
          {isEditMode && (
            <Button
              variant="primary"
              onClick={handleAddTrip}
              disabled={isSaving}
            >
              +
            </Button>
          )}
        </div>
      </div>

      {/* Year Calendar */}
      <YearCalendar
        year={year}
        months={months}
        maxWeeks={maxWeeks}
        trips={trips}
        flaggedDays={flaggedDays}
        isEditMode={isEditMode}
        isCompactView={showCompactView}
        selectedTripId={selectedTripId}
        onTripSelect={handleTripSelect}
        onTripEdit={handleTripEdit}
        onTripMove={(id, start, end) => {
          console.log("[CalendarView] onTripMove wrapper called", { id, start, end });
          console.log("[CalendarView] onMoveTrip is:", typeof onMoveTrip, onMoveTrip);
          try {
            const result = onMoveTrip(id, start, end);
            console.log("[CalendarView] onMoveTrip returned:", result);
            return result;
          } catch (err) {
            console.error("[CalendarView] onMoveTrip error:", err);
            throw err;
          }
        }}
        onFlagToggle={isEditMode ? onToggleFlaggedDay : undefined}
        onDragCreateTrip={isEditMode ? handleDragCreateTrip : undefined}
      />

      {/* Trip Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingTrip ? "Edit Trip" : "Add New Trip"}
      >
        <TripForm
          trip={editingTrip}
          prefilledDates={!editingTrip ? prefilledDates : undefined}
          onSave={handleSaveTrip}
          onCancel={handleCloseModal}
          onDelete={editingTrip ? handleDeleteTrip : undefined}
        />
      </Modal>
    </div>
  );
}
