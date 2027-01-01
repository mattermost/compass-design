import type { BoardsField, BoardsFieldType } from '../types';

/** One row of the attribute type list (the plugin's `ATTRIBUTE_TYPES`). */
export interface BoardsAttributeType {
  type: BoardsFieldType;
  label: string;
}

/** Attribute types in the plugin's order, as the Add attribute menu lists them. */
export const BOARDS_ATTRIBUTE_TYPES: BoardsAttributeType[] = [
  { type: 'text', label: 'Text' },
  { type: 'link', label: 'Link' },
  { type: 'select', label: 'Select' },
  { type: 'multiselect', label: 'Multi-select' },
  { type: 'date', label: 'Date' },
  { type: 'user', label: 'Person' },
  { type: 'multiuser', label: 'People' },
  { type: 'number', label: 'Number' },
  { type: 'checkbox', label: 'Checkbox' },
];

/** A type's label ("Multi-select"); the plugin's `typeLabel`. */
export function boardsTypeLabel(type: BoardsFieldType): string {
  return BOARDS_ATTRIBUTE_TYPES.find((t) => t.type === type)?.label ?? type;
}

/**
 * `base` made unique among the fields' names, ignoring case: "Text", then
 * "Text 2", "Text 3" (the plugin's `uniqueAttributeName`).
 */
export function uniqueBoardsFieldName(
  fields: BoardsField[],
  base: string,
  ignoreId?: string,
): string {
  const taken = new Set(
    fields
      .filter((field) => field.id !== ignoreId)
      .map((field) => field.name.trim().toLowerCase()),
  );
  if (!taken.has(base.toLowerCase())) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`.toLowerCase())) n += 1;
  return `${base} ${n}`;
}

/**
 * A new attribute of `type`, named after the type and unique on the board,
 * as the Add attribute menu creates it. Selects start with no options.
 */
export function createBoardsField(
  fields: BoardsField[],
  type: BoardsFieldType,
): BoardsField {
  const name = uniqueBoardsFieldName(fields, boardsTypeLabel(type));
  const ids = new Set(fields.map((field) => field.id));
  const slug = `added-${type}`;
  let id = slug;
  let n = 2;
  while (ids.has(id)) id = `${slug}-${n++}`;
  return {
    id,
    name,
    type,
    ...(type === 'select' || type === 'multiselect' ? { options: [] } : {}),
  };
}
