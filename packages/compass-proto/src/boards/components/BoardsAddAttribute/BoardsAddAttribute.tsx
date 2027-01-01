import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import {
  Button,
  type ButtonEmphasis,
} from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { useOverlayRoot } from '../../../components/OverlayRoot';
import type { BoardsField, BoardsFieldType } from '../../types';
import { BOARDS_ATTRIBUTE_TYPES } from '../../utils/attributes';
import { cx } from '../../utils/cx';
import { BoardsFieldTypeIcon } from '../BoardsTypeIcon';
import styles from './BoardsAddAttribute.module.scss';

/** Space between the popover and its trigger, and between the popover and the frame's edge. */
const GAP = 4;
const EDGE = 8;

export interface BoardsAddAttributeProps {
  /**
   * A type was picked: create the attribute (named after the type, made
   * unique) and return it. The menu then asks for its name.
   */
  onAddAttribute: (type: BoardsFieldType) => BoardsField;
  /** The name step was kept with a new name (Enter, a press outside, the trigger). */
  onRenameAttribute?: (fieldId: string, name: string) => void;
  /** The trigger's Compass emphasis; default `quaternary`. */
  emphasis?: ButtonEmphasis;
  disabled?: boolean;
  /** On the trigger. */
  className?: string;
  /** Node to portal the popover into; default the shell frame (`useOverlayRoot`), else the body. */
  container?: HTMLElement | null;
}

/**
 * "+ Add attribute" (the plugin's `AddAttributeMenu`). The button opens a
 * popover listing the types under a "Type" heading and a search. Picking one
 * creates the attribute straight away, named after its type, and the popover
 * turns into its name, selected so typing replaces it. Enter or a press outside
 * keeps the typed name; Escape keeps the default one and closes only the
 * popover. It opens above the button when there's no room below.
 */
export function BoardsAddAttribute({
  onAddAttribute,
  onRenameAttribute,
  emphasis = 'quaternary',
  disabled = false,
  className,
  container,
}: BoardsAddAttributeProps) {
  const root = useOverlayRoot();
  const stage = container !== undefined ? container : root;
  const listId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'type' | 'name'>('type');
  const [field, setField] = useState<BoardsField>();
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  // The keyboard moved last: the highlighted row shows a focus ring, not the hover fill.
  const [keyboard, setKeyboard] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });

  const needle = query.trim().toLowerCase();
  const matches = BOARDS_ATTRIBUTE_TYPES.filter((t) =>
    t.label.toLowerCase().includes(needle),
  );

  const show = (byKeyboard: boolean) => {
    setStep('type');
    setField(undefined);
    setDraft('');
    setQuery('');
    setActive(byKeyboard ? 0 : -1);
    setKeyboard(byKeyboard);
    setStyle({ opacity: 0 });
    setOpen(true);
  };

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  /** Keeps the typed name (a blank one keeps the default) and closes. */
  const submitName = (refocus: boolean) => {
    const name = draft.trim();
    if (field && name && name !== field.name) {
      onRenameAttribute?.(field.id, name);
    }
    close(refocus);
  };

  const pick = (type: BoardsFieldType) => {
    const created = onAddAttribute(type);
    setField(created);
    setDraft(created.name);
    setStep('name');
  };

  useOutsideClose(
    triggerRef,
    open,
    () => (step === 'name' ? submitName(false) : close(false)),
    layerRef,
  );

  // Placed against the trigger in the frame; above it when there's more room there,
  // decided once per opening so it doesn't jump across the trigger between steps.
  useLayoutEffect(() => {
    if (!open || stage === null) return undefined;
    let above: boolean | undefined;
    const place = () => {
      const trigger = triggerRef.current;
      const layer = layerRef.current;
      if (!trigger || !layer) return;
      const rect = trigger.getBoundingClientRect();
      const frame = stage?.getBoundingClientRect();
      const originX = frame?.left ?? 0;
      const originY = frame?.top ?? 0;
      const boundsW = frame?.width ?? window.innerWidth;
      const boundsH = frame?.height ?? window.innerHeight;
      const height = layer.offsetHeight;
      const top = rect.top - originY;
      const bottom = rect.bottom - originY;
      if (above === undefined) {
        const below = boundsH - bottom;
        above = height + GAP + EDGE > below && top > below;
      }
      const left = Math.max(
        EDGE,
        Math.min(rect.left - originX, boundsW - layer.offsetWidth - EDGE),
      );
      const position = frame ? 'absolute' : 'fixed';
      setStyle(
        above
          ? {
              position,
              left,
              bottom: Math.max(EDGE, boundsH - top + GAP),
            }
          : {
              position,
              left,
              top: Math.max(
                EDGE,
                Math.min(bottom + GAP, boundsH - height - EDGE),
              ),
            },
      );
    };
    place();
    const ro =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(place);
    if (layerRef.current) ro?.observe(layerRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, stage]);

  // The search takes focus as the popover opens; the name is selected so typing replaces it.
  useEffect(() => {
    if (!open) return;
    if (step === 'type') {
      searchRef.current?.focus();
    } else {
      nameRef.current?.focus();
      nameRef.current?.select();
    }
  }, [open, step]);

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Keys that confirm or cancel an IME candidate belong to the composition.
    if (e.nativeEvent.isComposing) return;
    setKeyboard(true);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!matches.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) =>
        i < 0
          ? step > 0
            ? 0
            : matches.length - 1
          : (i + step + matches.length) % matches.length,
      );
    } else if (e.key === 'Home' || e.key === 'End') {
      if (!matches.length) return;
      e.preventDefault();
      setActive(e.key === 'Home' ? 0 : matches.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const match = matches[active] ?? matches[0];
      if (match) pick(match.type);
    }
  };

  const onLayerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') {
      // Close only the popover, not the dialog or sidebar around it.
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'Tab' && step === 'name') {
      // Tabbing out keeps the name, like a press outside.
      e.preventDefault();
      submitName(true);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      close(true);
    }
  };

  const activeId =
    active >= 0 && matches[active]
      ? `${listId}-${matches[active].type}`
      : undefined;

  // The list scrolls past about eight rows: keep the highlighted one in view.
  useEffect(() => {
    if (activeId) {
      document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [activeId]);

  const popover =
    open && stage !== null
      ? createPortal(
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape and Tab for the dialog inside this layer
          <div
            ref={layerRef}
            className={cx(
              styles['boards-add-attribute__layer'],
              keyboard && styles['boards-add-attribute__layer--keyboard'],
            )}
            style={style}
            onKeyDown={onLayerKeyDown}
            onMouseMove={() => setKeyboard(false)}
          >
            <div
              className={styles['boards-add-attribute__popover']}
              role="dialog"
              aria-label="Add attribute"
            >
              {step === 'type' ? (
                <>
                  <div className={styles['boards-add-attribute__heading']}>
                    Type
                  </div>
                  <div className={styles['boards-add-attribute__search']}>
                    <SearchInput
                      ref={searchRef}
                      size="small"
                      placeholder="Search for a type"
                      aria-label="Search for a type"
                      role="combobox"
                      aria-expanded
                      aria-controls={listId}
                      aria-activedescendant={activeId}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setActive(e.target.value.trim() ? 0 : -1);
                      }}
                      onClear={() => {
                        setQuery('');
                        setActive(-1);
                      }}
                      onKeyDown={onSearchKeyDown}
                    />
                  </div>
                  <div
                    id={listId}
                    className={styles['boards-add-attribute__list']}
                    role="listbox"
                    aria-label="Types"
                  >
                    {matches.map((t, i) => (
                      <MenuItem
                        key={t.type}
                        id={`${listId}-${t.type}`}
                        role="option"
                        aria-selected={i === active}
                        tabIndex={-1}
                        className={cx(
                          styles['boards-add-attribute__option'],
                          i === active &&
                            styles['boards-add-attribute__option--active'],
                        )}
                        active={i === active && !keyboard}
                        label={t.label}
                        leadingVisual={<BoardsFieldTypeIcon type={t.type} />}
                        // Keep focus in the search.
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => pick(t.type)}
                      />
                    ))}
                    {matches.length === 0 && (
                      <div
                        className={styles['boards-add-attribute__status']}
                        role="status"
                      >
                        No matching types
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className={styles['boards-add-attribute__name-row']}>
                  <span
                    className={styles['boards-add-attribute__type']}
                    aria-hidden
                  >
                    {field && <BoardsFieldTypeIcon type={field.type} />}
                  </span>
                  <input
                    ref={nameRef}
                    className={styles['boards-add-attribute__name']}
                    type="text"
                    aria-label="Attribute name"
                    value={draft}
                    maxLength={64}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        submitName(true);
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>,
          stage ?? document.body,
        )
      : null;

  return (
    <>
      <Button
        ref={triggerRef}
        emphasis={emphasis}
        size="small"
        compact
        className={className}
        leadingIcon={<Icon glyph={<PlusIcon />} />}
        aria-haspopup="dialog"
        aria-expanded={open}
        // While open the trigger stays enabled, so it can still close the popover.
        disabled={disabled && !open}
        onClick={(e) => {
          if (open) {
            if (step === 'name') submitName(false);
            else close(false);
          } else {
            // detail is 0 for a click synthesised from Enter or Space.
            show(e.detail === 0);
          }
        }}
      >
        Add attribute
      </Button>
      {popover}
    </>
  );
}
