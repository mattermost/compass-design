import {
  forwardRef,
  Fragment,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuGroupHeading } from '@mattermost/compass-ui/components/menu-group-heading';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import {
  PopoverMenuDivider,
  PopoverMenuGroup,
} from '@mattermost/compass-ui/components/popover-menu';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { PortalMenu } from '../PortalMenu';
import styles from './SelectorMenu.module.scss';

export interface SelectorMenuOption {
  /**
   * Stable id for the option: the React key and the `onSelect` argument, so
   * it is a string rather than translated text.
   */
  value: string;
  /** Option label. Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  label: ReactNode;
  /**
   * Text the search matches. Defaults to `label` when `label` is a string;
   * set it when `label` is a node, or the option can't be found by search.
   */
  searchText?: string;
  /** Secondary line under the label for an available option. */
  description?: ReactNode;
  /**
   * Makes the option unavailable and says why. The row stays visible and
   * focusable (`aria-disabled`), shows this reason under the label in place
   * of `description`, and can't be picked.
   */
  disabledReason?: ReactNode;
}

export interface SelectorMenuGroup {
  /** Stable id for the group (React key). */
  id: string;
  /** Optional group heading, shown in capitals and used as the group's name. */
  heading?: ReactNode;
  options: SelectorMenuOption[];
}

/** `single` picks one value and closes; `multiple` toggles values and stays open. */
export type SelectorMenuSelectionMode = 'single' | 'multiple';

export interface SelectorMenuProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'value' | 'defaultValue' | 'onChange' | 'onSelect'
> {
  /**
   * What the trigger shows: the current value as text or `Chip`s, or a
   * placeholder. Give the trigger an `aria-label` too when this alone doesn't
   * say what the control sets (for example "Operator").
   */
  children: ReactNode;
  /** Options, in groups. A single group without a heading reads as a plain list. */
  groups: SelectorMenuGroup[];
  /** Values of the selected options; each shows a check. */
  value: string[];
  /**
   * Called with the option's value when an available option is picked. The
   * host updates `value`: in `multiple` mode, picking a selected value
   * means "remove it".
   */
  onSelect: (value: string, option: SelectorMenuOption) => void;
  /** Default: `single`. */
  selectionMode?: SelectorMenuSelectionMode;
  /** Shows a search field above the options that filters them by `searchText`. */
  searchable?: boolean;
  /** Shows a trailing chevron on the trigger. Default: false. */
  chevron?: boolean;
  /**
   * Accessible name of the menu. Default: the trigger's `aria-label`. Set it
   * when the trigger is named with `aria-labelledby` (as in a table cell), or
   * the menu has no name.
   */
  menuLabel?: string;
  /** Accessible name of the search field. Default: "Search". */
  searchLabel?: string;
  /** Placeholder of the search field. Default: "Search". */
  searchPlaceholder?: string;
  /** Message when a search matches nothing. Default: `No results for "{query}"`. */
  formatNoResultsLabel?: (query: string) => ReactNode;
}

const OPTION = '[data-selector-menu-option]';
// Rows scroll past this height; the search stays put above them.
const MENU_MAX_HEIGHT = 320;

function optionText(option: SelectorMenuOption): string {
  if (option.searchText != null) return option.searchText;
  return typeof option.label === 'string' ? option.label : '';
}

function filterGroups(
  groups: SelectorMenuGroup[],
  query: string,
): SelectorMenuGroup[] {
  const q = query.trim().toLocaleLowerCase();
  if (q === '') return groups;
  return groups
    .map((group) => ({
      ...group,
      options: group.options.filter((option) =>
        optionText(option).toLocaleLowerCase().includes(q),
      ),
    }))
    .filter((group) => group.options.length > 0);
}

/**
 * A borderless trigger that fills a table cell and opens a portaled menu of
 * options, as in an attribute rule editor's attribute, operator and value
 * columns. Single or multiple selection, optional search, group headings, and
 * unavailable options that stay in the list and say why.
 *
 * The trigger keeps its open look while the menu is open. Arrow keys, Home
 * and End move through the options; Escape clears the search first, then
 * closes and returns focus to the trigger. The host owns the value.
 */
const SelectorMenu = forwardRef<HTMLButtonElement, SelectorMenuProps>(
  function SelectorMenu(
    {
      children,
      groups,
      value,
      onSelect,
      selectionMode = 'single',
      searchable = false,
      chevron = false,
      menuLabel,
      searchLabel = 'Search',
      searchPlaceholder = 'Search',
      formatNoResultsLabel = (query) => `No results for "${query}"`,
      className,
      disabled,
      onClick,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const rowsRef = useRef<HTMLDivElement>(null);
    const headingId = useId();
    const multiple = selectionMode === 'multiple';

    const setTriggerRef = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const close = useCallback(() => {
      setOpen(false);
      setQuery('');
    }, []);

    const shown = useMemo(
      () => (searchable ? filterGroups(groups, query) : groups),
      [groups, query, searchable],
    );

    const handleTriggerClick = (e: MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      if (open) close();
      else setOpen(true);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
      const options = Array.from(
        rowsRef.current?.querySelectorAll<HTMLElement>(OPTION) ?? [],
      );
      const inSearch = e.target === searchRef.current;
      const index = options.indexOf(document.activeElement as HTMLElement);
      const focus = (el: HTMLElement | undefined) => {
        e.preventDefault();
        e.stopPropagation();
        el?.focus();
      };

      if (e.key === 'Escape' && inSearch && query !== '') {
        // Clear the search before the menu closes.
        e.preventDefault();
        e.stopPropagation();
        setQuery('');
        return;
      }
      if (options.length === 0) {
        // Nothing to move to; keep PortalMenu from moving focus to the clear button.
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') focus(undefined);
        return;
      }
      if (e.key === 'ArrowDown') {
        focus(inSearch ? options[0] : options[(index + 1) % options.length]);
      } else if (e.key === 'ArrowUp') {
        if (inSearch) focus(options[options.length - 1]);
        else if (index <= 0 && searchable)
          focus(searchRef.current ?? undefined);
        else focus(options[(index - 1 + options.length) % options.length]);
      } else if (!inSearch && e.key === 'Home') {
        focus(options[0]);
      } else if (!inSearch && e.key === 'End') {
        focus(options[options.length - 1]);
      }
    };

    const pick = (option: SelectorMenuOption) => {
      if (option.disabledReason != null) return;
      onSelect(option.value, option);
      if (!multiple) close();
    };

    const name = menuLabel ?? rest['aria-label'] ?? '';
    const noResults = searchable && query.trim() !== '' && shown.length === 0;

    const header = searchable ? (
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Down Arrow from the search field moves into the menu rows
      <div
        className={styles['selector-menu__search']}
        onKeyDown={handleKeyDown}
      >
        <SearchInput
          ref={searchRef}
          size="small"
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
        />
        {noResults ? (
          <p className={styles['selector-menu__empty']} role="status">
            {formatNoResultsLabel(query.trim())}
          </p>
        ) : null}
      </div>
    ) : undefined;

    return (
      <>
        <button
          {...rest}
          ref={setTriggerRef}
          type={type}
          disabled={disabled}
          className={[styles['selector-menu'], className]
            .filter(Boolean)
            .join(' ')}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={handleTriggerClick}
        >
          <span className={styles['selector-menu__value']}>{children}</span>
          {chevron ? (
            <span className={styles['selector-menu__chevron']} aria-hidden>
              <Icon glyph={<ChevronDownIcon />} size="16" />
            </span>
          ) : null}
        </button>
        <PortalMenu
          open={open}
          anchorRef={triggerRef}
          label={name}
          onClose={close}
          header={header}
          maxHeight={MENU_MAX_HEIGHT}
        >
          {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- arrow keys for the menu rows inside this wrapper */}
          <div ref={rowsRef} onKeyDown={handleKeyDown}>
            {shown.map((group, gi) => (
              <Fragment key={group.id}>
                {gi > 0 ? <PopoverMenuDivider /> : null}
                <PopoverMenuGroup
                  aria-labelledby={
                    group.heading != null
                      ? `${headingId}-${group.id}`
                      : undefined
                  }
                >
                  {group.heading != null ? (
                    <MenuGroupHeading
                      id={`${headingId}-${group.id}`}
                      label={group.heading}
                    />
                  ) : null}
                  {group.options.map((option) => {
                    const unavailable = option.disabledReason != null;
                    const checked = value.includes(option.value);
                    return (
                      <MenuItem
                        key={option.value}
                        data-selector-menu-option=""
                        role={multiple ? 'menuitemcheckbox' : 'menuitemradio'}
                        aria-checked={checked}
                        aria-disabled={unavailable || undefined}
                        tabIndex={-1}
                        label={option.label}
                        secondaryLabel={
                          unavailable
                            ? option.disabledReason
                            : option.description
                        }
                        leadingElement={false}
                        trailingElement={checked}
                        onClick={() => pick(option)}
                      />
                    );
                  })}
                </PopoverMenuGroup>
              </Fragment>
            ))}
          </div>
        </PortalMenu>
      </>
    );
  },
);

SelectorMenu.displayName = 'SelectorMenu';

export default SelectorMenu;
