'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { FlaggedDayPopupState } from '@/types/calendar';

const AUTO_CLOSE_DELAY = 3000;

const initialState: FlaggedDayPopupState = {
  isOpen: false,
  date: null,
  description: null,
  anchorRect: null,
};

export function useFlaggedDayPopup() {
  const [popup, setPopup] = useState<FlaggedDayPopupState>(initialState);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearAutoCloseTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const closePopup = useCallback(() => {
    clearAutoCloseTimeout();
    setPopup(initialState);
  }, [clearAutoCloseTimeout]);

  const openPopup = useCallback(
    (date: Date, description: string | null, anchorElement: HTMLElement) => {
      clearAutoCloseTimeout();

      const rect = anchorElement.getBoundingClientRect();
      setPopup({
        isOpen: true,
        date,
        description,
        anchorRect: rect,
      });

      timeoutRef.current = setTimeout(() => {
        closePopup();
      }, AUTO_CLOSE_DELAY);
    },
    [clearAutoCloseTimeout, closePopup]
  );

  useEffect(() => {
    return () => {
      clearAutoCloseTimeout();
    };
  }, [clearAutoCloseTimeout]);

  return { popup, openPopup, closePopup };
}
