import { createContext } from 'react';

/** True inside a ChipGroup, where chips are managed by its roving tabindex. */
export const ChipGroupContext = createContext(false);

export function chipsIn(toolbar: ParentNode): HTMLElement[] {
  return [...toolbar.querySelectorAll<HTMLElement>('[data-chip]')];
}

/** True for a disabled chip (native `disabled` or `aria-disabled`). */
export function isChipDisabled(el: HTMLElement): boolean {
  return (
    (el instanceof HTMLButtonElement && el.disabled) ||
    el.getAttribute('aria-disabled') === 'true'
  );
}

/** Roving tabindex + focus for a chip inside a ChipGroup. */
export function activateChip(el: HTMLElement) {
  const toolbar = el.closest('[role="toolbar"]');
  if (toolbar) {
    chipsIn(toolbar).forEach((chip) => {
      chip.tabIndex = chip === el ? 0 : -1;
    });
  }
  el.focus({ focusVisible: true } as FocusOptions);
}
