import { useCallback, useMemo, useRef, useState } from 'react';
import type { BoardsBoard, BoardsField, BoardsFieldType } from '../types';
import { createBoardsField } from './attributes';

/** What `useBoardsAttributes` returns. */
export interface BoardsAttributesState {
  /** The board with the attributes added so far at the end of its fields. */
  board: BoardsBoard;
  /** Adds an attribute of `type`, named after it ("Text", "Text 2"), and returns it. */
  addAttribute: (type: BoardsFieldType) => BoardsField;
  /** Renames an added attribute; a blank name keeps the old one. */
  renameAttribute: (fieldId: string, name: string) => void;
}

/**
 * Attributes added in the prototype, kept in React state (they don't persist).
 * Pass the returned `board` to `BoardsBoardView` and `BoardsCardSidebar`, with
 * `addAttribute` / `renameAttribute` as their `onAddAttribute` /
 * `onRenameAttribute`, so both show the same attributes. `BoardsBoardView` uses
 * it itself when no `onAddAttribute` is passed.
 */
export function useBoardsAttributes(board: BoardsBoard): BoardsAttributesState {
  const [added, setAdded] = useState<BoardsField[]>([]);
  // The latest fields, so two adds in one tick still get unique names.
  const fieldsRef = useRef<BoardsField[]>([]);

  const merged = useMemo(
    () => ({ ...board, fields: [...board.fields, ...added] }),
    [board, added],
  );
  fieldsRef.current = merged.fields;

  const addAttribute = useCallback((type: BoardsFieldType) => {
    const field = createBoardsField(fieldsRef.current, type);
    fieldsRef.current = [...fieldsRef.current, field];
    setAdded((current) => [...current, field]);
    return field;
  }, []);

  const renameAttribute = useCallback((fieldId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setAdded((current) =>
      current.map((field) =>
        field.id === fieldId ? { ...field, name: trimmed } : field,
      ),
    );
  }, []);

  return { board: merged, addAttribute, renameAttribute };
}
