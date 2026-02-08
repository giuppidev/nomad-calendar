'use client';

import { NOMAD_COLORS } from '@/lib/constants';

interface TripColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function TripColorPicker({ value, onChange }: TripColorPickerProps) {
  return (
    <div className="color-picker">
      {NOMAD_COLORS.map((color) => (
        <button
          key={color.value}
          type="button"
          className={`color-option ${value === color.value ? 'selected' : ''}`}
          style={{ backgroundColor: color.value }}
          onClick={() => onChange(color.value)}
          title={color.name}
          aria-label={color.name}
        />
      ))}
    </div>
  );
}
