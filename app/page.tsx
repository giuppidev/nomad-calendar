"use client";

import { useState, useCallback, useMemo } from "react";
import { Button } from "@/components/ui";
import { CreateCalendarModal } from "@/components/calendar/CreateCalendarModal";
import { YearCalendar } from "@/components/calendar/YearCalendar";
import { useCalendarData } from "@/hooks";
import { CURRENT_YEAR } from "@/lib/constants";
import type { Trip } from "@/types/calendar";

// Viaggi di esempio per la demo
const DEMO_TRIPS: Trip[] = [
  {
    id: "demo-1",
    name: "Weekend a Roma",
    destination: "Roma",
    startDate: new Date(CURRENT_YEAR, 1, 14),
    endDate: new Date(CURRENT_YEAR, 1, 16),
    color: "#E57373",
  },
  {
    id: "demo-2",
    name: "Vacanze Pasqua",
    destination: "Barcellona",
    startDate: new Date(CURRENT_YEAR, 3, 18),
    endDate: new Date(CURRENT_YEAR, 3, 25),
    color: "#64B5F6",
  },
  {
    id: "demo-3",
    name: "Estate al mare",
    destination: "Sardegna",
    startDate: new Date(CURRENT_YEAR, 7, 1),
    endDate: new Date(CURRENT_YEAR, 7, 15),
    color: "#81C784",
  },
  {
    id: "demo-4",
    name: "Ponte Immacolata",
    destination: "Vienna",
    startDate: new Date(CURRENT_YEAR, 11, 6),
    endDate: new Date(CURRENT_YEAR, 11, 9),
    color: "#FFB74D",
  },
];

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [year, setYear] = useState(CURRENT_YEAR);
  const { months, maxWeeks } = useCalendarData(year);

  const handlePrevYear = useCallback(() => setYear((y) => y - 1), []);
  const handleNextYear = useCallback(() => setYear((y) => y + 1), []);

  // No-op handlers for demo (read-only)
  const noop = useCallback(() => {}, []);

  return (
    <div style={{ minHeight: "100vh", padding: "24px" }}>
      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <h1 className="toolbar-title">
            Nomad Calendar <span className="toolbar-year">{year}</span>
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
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            + Nuovo Calendario
          </Button>
        </div>
      </div>

      {/* Demo Calendar (read-only) */}
      <YearCalendar
        year={year}
        months={months}
        maxWeeks={maxWeeks}
        trips={DEMO_TRIPS}
        flaggedDays={[]}
        isEditMode={false}
        isCompactView={false}
        selectedTripId={null}
        onTripSelect={noop}
        onTripEdit={noop}
        onTripMove={noop}
      />

      <CreateCalendarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
