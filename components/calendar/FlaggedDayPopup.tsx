'use client';

import { useEffect, useRef, memo } from 'react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import type { FlaggedDayPopupState } from '@/types/calendar';

interface FlaggedDayPopupProps {
  popup: FlaggedDayPopupState;
  onClose: () => void;
}

function calculatePopupPosition(anchorRect: DOMRect): React.CSSProperties {
  const padding = 8;
  const popupWidth = 180;

  let left = anchorRect.left + anchorRect.width / 2 - popupWidth / 2;

  if (left < padding) left = padding;
  if (left + popupWidth > window.innerWidth - padding) {
    left = window.innerWidth - popupWidth - padding;
  }

  const top = anchorRect.top - padding;

  return {
    position: 'fixed',
    left: `${left}px`,
    top: `${top}px`,
    transform: 'translateY(-100%)',
    width: `${popupWidth}px`,
    zIndex: 1000,
  };
}

export const FlaggedDayPopup = memo(function FlaggedDayPopup({ popup, onClose }: FlaggedDayPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popup.isOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [popup.isOpen, onClose]);

  if (!popup.isOpen || !popup.anchorRect || !popup.date) {
    return null;
  }

  const style = calculatePopupPosition(popup.anchorRect);

  return (
    <div ref={popupRef} className="flagged-day-popup" style={style} role="tooltip" aria-live="polite">
      <div className="flagged-day-popup-date">{format(popup.date, 'EEEE d MMMM', { locale: it })}</div>
      {popup.description && <div className="flagged-day-popup-description">{popup.description}</div>}
    </div>
  );
});
