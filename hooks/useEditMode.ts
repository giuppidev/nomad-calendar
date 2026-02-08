'use client';

import { useState, useCallback } from 'react';

interface UseEditModeResult {
  isEditMode: boolean;
  toggleEditMode: () => void;
  enableEditMode: () => void;
  disableEditMode: () => void;
}

export function useEditMode(initialState = false): UseEditModeResult {
  const [isEditMode, setIsEditMode] = useState(initialState);

  const toggleEditMode = useCallback(() => {
    setIsEditMode((prev) => !prev);
  }, []);

  const enableEditMode = useCallback(() => {
    setIsEditMode(true);
  }, []);

  const disableEditMode = useCallback(() => {
    setIsEditMode(false);
  }, []);

  return {
    isEditMode,
    toggleEditMode,
    enableEditMode,
    disableEditMode,
  };
}
