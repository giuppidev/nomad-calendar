'use client';

import { useState, FormEvent } from 'react';
import { format } from 'date-fns';
import type { Trip } from '@/types/calendar';
import { Button } from '@/components/ui';
import { TripColorPicker } from './TripColorPicker';
import { DEFAULT_TRIP_COLOR } from '@/lib/constants';

interface TripFormProps {
  trip?: Trip;
  prefilledDates?: { startDate: Date; endDate: Date };
  onSave: (data: Omit<Trip, 'id'>) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

export function TripForm({ trip, prefilledDates, onSave, onCancel, onDelete }: TripFormProps) {
  const [name, setName] = useState(trip?.name ?? '');
  const [destination, setDestination] = useState(trip?.destination ?? '');
  const [startDate, setStartDate] = useState(
    trip
      ? format(trip.startDate, 'yyyy-MM-dd')
      : prefilledDates
        ? format(prefilledDates.startDate, 'yyyy-MM-dd')
        : format(new Date(), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(
    trip
      ? format(trip.endDate, 'yyyy-MM-dd')
      : prefilledDates
        ? format(prefilledDates.endDate, 'yyyy-MM-dd')
        : format(new Date(), 'yyyy-MM-dd')
  );
  const [color, setColor] = useState(trip?.color ?? DEFAULT_TRIP_COLOR);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      alert('End date must be after start date');
      return;
    }

    const data = {
      name: name.trim() || 'Untitled Trip',
      destination: destination.trim() || 'Unknown',
      startDate: start,
      endDate: end,
      color,
    };
    console.log("[TripForm.handleSubmit] calling onSave with:", data);
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="trip-name">
          Trip Name
        </label>
        <input
          id="trip-name"
          type="text"
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Summer in Lisbon"
          autoFocus
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="trip-destination">
          Destination
        </label>
        <input
          id="trip-destination"
          type="text"
          className="form-input"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="e.g., Lisbon, Portugal"
        />
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label" htmlFor="trip-start">
            Start Date
          </label>
          <input
            id="trip-start"
            type="date"
            className="form-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label" htmlFor="trip-end">
            End Date
          </label>
          <input
            id="trip-end"
            type="date"
            className="form-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Color</label>
        <TripColorPicker value={color} onChange={setColor} />
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
        {trip && onDelete && (
          <Button type="button" variant="danger" onClick={onDelete}>
            Delete
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {trip ? 'Save Changes' : 'Add Trip'}
        </Button>
      </div>
    </form>
  );
}
