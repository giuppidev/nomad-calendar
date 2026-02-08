'use client';

interface EditModeToggleProps {
  isEditMode: boolean;
  onToggle: () => void;
}

export function EditModeToggle({ isEditMode, onToggle }: EditModeToggleProps) {
  return (
    <button
      className={`edit-toggle ${isEditMode ? 'active' : 'inactive'}`}
      onClick={onToggle}
    >
      {isEditMode ? 'Done' : 'Edit'}
    </button>
  );
}
