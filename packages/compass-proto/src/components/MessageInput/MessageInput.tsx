import {
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  useCallback,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import AlertCircleOutlineIcon from '@mattermost/compass-icons/components/alert-circle-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import CodeTagsIcon from '@mattermost/compass-icons/components/code-tags';
import CreationOutlineIcon from '@mattermost/compass-icons/components/creation-outline';
import EmoticonHappyOutlineIcon from '@mattermost/compass-icons/components/emoticon-happy-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import FireIcon from '@mattermost/compass-icons/components/fire';
import FormatBoldIcon from '@mattermost/compass-icons/components/format-bold';
import FormatHeaderIcon from '@mattermost/compass-icons/components/format-header';
import FormatItalicIcon from '@mattermost/compass-icons/components/format-italic';
import FormatLetterCaseIcon from '@mattermost/compass-icons/components/format-letter-case';
import FormatListBulletedIcon from '@mattermost/compass-icons/components/format-list-bulleted';
import FormatListNumberedIcon from '@mattermost/compass-icons/components/format-list-numbered';
import FormatQuoteOpenIcon from '@mattermost/compass-icons/components/format-quote-open';
import FormatStrikethroughVariantIcon from '@mattermost/compass-icons/components/format-strikethrough-variant';
import LinkVariantIcon from '@mattermost/compass-icons/components/link-variant';
import PaperclipIcon from '@mattermost/compass-icons/components/paperclip';
import CloseIcon from '@mattermost/compass-icons/components/close';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import SquareIcon from '@mattermost/compass-icons/components/square';
import PlusBoxOutlineIcon from '@mattermost/compass-icons/components/plus-box-outline';
import SendIcon from '@mattermost/compass-icons/components/send';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import {
  PopoverMenu,
  PopoverMenuDivider,
  PopoverMenuGroup,
} from '@mattermost/compass-ui/components/popover-menu';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { AttachmentCard } from '@mattermost/compass-ui/components/attachment-card';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { WithTooltip } from '../WithTooltip';
import styles from './MessageInput.module.scss';

export type MessageInputWidth = 'wide' | 'narrow';

/** Rows of the `+` menu, reported to `onMenuAction`. */
export type MessageInputMenuAction =
  | 'attach'
  | 'emoji'
  | 'attributes'
  | 'priority'
  | 'burn-on-read'
  | 'ai-rewrite';

/** Rows of the schedule menu (the Send chevron), reported to `onSchedule`. */
export type MessageInputScheduleOption = 'tomorrow' | 'monday' | 'custom';

type OpenMenu = 'plus' | 'schedule' | 'overflow' | null;

export interface MessageInputProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'placeholder' | 'defaultValue'
> {
  className?: string;
  placeholder?: string;
  showPriorityIndicator?: boolean;
  showAttachments?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onSelectionChange?: () => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  /** `narrow` matches the Figma Message Input “Narrow” / right-sidebar layout. */
  width?: MessageInputWidth;
  /**
   * Agent chat composer. Starts with the formatting bar closed, leaves out the
   * channel-only controls (scheduled send, message priority, burn-on-read, post
   * attributes, preview) and uses a 32 × 32 send button. Mirrors the webapp's
   * `agentMode`.
   */
  agentMode?: boolean;
  /**
   * Agent chat only. While set, the 32 × 32 Stop button replaces Send, and Enter
   * no longer sends (Shift+Enter still adds a new line). The host owns what
   * stopping does and when to clear it.
   */
  onStop?: () => void;
  /**
   * Called when a `+` menu row (or the matching formatting bar button) is chosen.
   * The prototype does not open pickers or dialogs itself.
   */
  onMenuAction?: (action: MessageInputMenuAction) => void;
  /**
   * Called when a row of the schedule menu (the chevron beside Send) is chosen.
   * The prototype does not open a date picker itself.
   */
  onSchedule?: (option: MessageInputScheduleOption) => void;
  /**
   * With `showPriorityIndicator`, shows a small remove button beside the badge
   * while the row is hovered or focused. The host owns the priority; clear it
   * here.
   */
  onRemovePriority?: () => void;
  /**
   * Called with the trimmed text when the user sends: the Send button, or
   * Enter (without Shift, Ctrl, Cmd or Alt) in the text area. Without `onSend`,
   * the Send button does nothing and Enter keeps inserting a new line. Uncontrolled inputs clear after sending;
   * controlled inputs (`value`) leave clearing to the host.
   */
  onSend?: (value: string) => void;
  /**
   * Suggestions shown above the input box (e.g. an autocomplete list or
   * suggestion chips). The host owns their content, open state and keyboard
   * handling; nothing extra renders when this is omitted.
   */
  suggestions?: ReactNode;
  /**
   * Extra attributes for the text area (`aria-*`, `role`, `onKeyDown`, `onSelect`, ...), for
   * example the `inputProps` and `onKeyDown` from `useSuggestionList` so a
   * suggestion list in `suggestions` gets combobox semantics and arrow/Enter keys.
   * `onKeyDown`, `onSelect`, `onKeyUp`, `onClick` and `onInput` run before the
   * component's own handling; the host's `onKeyDown` runs before Enter-to-send, so
   * calling `preventDefault()` there keeps the draft. `className` is merged;
   * `value`, `onChange`, `placeholder` and `rows` are owned by `MessageInput`.
   */
  textareaProps?: Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'defaultValue' | 'onChange' | 'placeholder' | 'rows'
  >;
}

const OVERFLOW_FORMATS = [
  { label: 'Strikethrough', Glyph: FormatStrikethroughVariantIcon },
  { label: 'Heading', Glyph: FormatHeaderIcon },
  { label: 'Code', Glyph: CodeTagsIcon },
  { label: 'Quote', Glyph: FormatQuoteOpenIcon },
  { label: 'Bulleted list', Glyph: FormatListBulletedIcon },
  { label: 'Numbered list', Glyph: FormatListNumberedIcon },
];

/** One line of text at the composer's line height. */
const SINGLE_LINE_MAX_HEIGHT = 30;

/** Narrowest composer width at which the wide formatting bar shows every button. */
const WIDE_BAR_MIN_WIDTH = 560;

interface PlusMenuLayerProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  layerRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  /** Which edge of the trigger the menu lines up with. */
  align?: 'start' | 'end';
  children: ReactNode;
}

/**
 * The `+` menu, portaled to `document.body` and positioned against the `+`
 * button (above it when it fits, else below), aligned to the button's left edge.
 */
function PlusMenuLayer({
  open,
  anchorRef,
  layerRef,
  onClose,
  align = 'start',
  children,
}: PlusMenuLayerProps) {
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' });

  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const anchor = anchorRef.current;
      const layer = layerRef.current;
      if (!anchor || !layer) return;
      const rect = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = layer;
      const margin = 8;
      const gap = 4;
      const needsScroll = layer.scrollHeight > window.innerHeight - margin * 2;
      const fitsAbove = rect.top - gap - height >= margin;
      const top = fitsAbove
        ? rect.top - gap - height
        : Math.min(rect.bottom + gap, window.innerHeight - margin - height);
      const wanted = align === 'end' ? rect.right - width : rect.left;
      const left = Math.min(
        Math.max(margin, wanted),
        Math.max(margin, window.innerWidth - width - margin),
      );
      setStyle({
        top: Math.max(margin, top),
        left,
        // Cap and scroll only when the menu can't fit; `overflow` would
        // otherwise clip the menu's shadow.
        ...(needsScroll
          ? { maxHeight: window.innerHeight - margin * 2, overflowY: 'auto' }
          : {}),
        ['--popover-transform-origin' as string]: `${fitsAbove ? 'bottom' : 'top'} ${align === 'end' ? 'right' : 'left'}`,
      });
    };
    place();
    const ro = new ResizeObserver(place);
    if (layerRef.current) ro.observe(layerRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, anchorRef, layerRef, align]);

  useEffect(() => {
    if (!open) return undefined;
    const frame = requestAnimationFrame(() => {
      layerRef.current?.querySelector<HTMLElement>('button')?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, layerRef]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      // Close and put focus on the trigger; the browser's Tab then moves on
      // from there in the pressed direction.
      onClose();
      anchorRef.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
      return;
    }
    if (e.key === 'Escape') {
      // Escape closes only the menu (and not a surrounding Modal).
      e.preventDefault();
      e.stopPropagation();
      onClose();
      anchorRef.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(
      layerRef.current?.querySelectorAll<HTMLElement>('button') ?? [],
    );
    if (items.length === 0) return;
    e.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === 'ArrowDown'
        ? items[(index + 1) % items.length]
        : items[(index - 1 + items.length) % items.length];
    next.focus();
  };

  return createPortal(
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keyboard handler for the role="menu" surface inside this layer
    <div
      ref={layerRef}
      className={styles['message-input__menu-layer']}
      style={style}
      onKeyDown={onKeyDown}
    >
      <PopoverMenu open={open} role="menu">
        {children}
      </PopoverMenu>
    </div>,
    document.body,
  );
}

export default function MessageInput({
  className = '',
  placeholder = 'Message channel…',
  showPriorityIndicator = false,
  showAttachments = false,
  value,
  onChange,
  onSelectionChange,
  inputRef,
  width = 'wide',
  agentMode = false,
  onStop,
  onMenuAction,
  onSchedule,
  onRemovePriority,
  onSend,
  suggestions,
  textareaProps,
  onKeyDown: hostOnKeyDown,
  ...rest
}: MessageInputProps) {
  const [internalText, setInternalText] = useState('');
  const isControlled = value !== undefined;
  const text = isControlled ? value : internalText;
  const setText = (next: string) => {
    if (isControlled) onChange?.(next);
    else setInternalText(next);
  };
  const [formattingOpen, setFormattingOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const menuOpen = openMenu === 'plus';
  const setMenuOpen = (open: boolean) => setOpenMenu(open ? 'plus' : null);
  const [wrapped, setWrapped] = useState(false);
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const plusRef = useRef<HTMLDivElement>(null);
  const scheduleRef = useRef<HTMLButtonElement>(null);
  const overflowRef = useRef<HTMLSpanElement>(null);
  const menuLayerRef = useRef<HTMLDivElement>(null);

  const setTextareaRef = (node: HTMLTextAreaElement | null) => {
    internalRef.current = node;
    if (inputRef) {
      (inputRef as React.MutableRefObject<HTMLTextAreaElement | null>).current =
        node;
    }
  };

  const closeMenu = useCallback(() => setOpenMenu(null), []);
  useOutsideClose(rootRef, openMenu !== null, closeMenu, menuLayerRef);

  const handleInput = useCallback(() => {
    const el = internalRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  // Leave room beside the + and Send until the text takes more than one line;
  // then the text uses the full width and the buttons sit on the row under it.
  // Sticky until the draft is emptied, so widening the text area can't flip it back.
  useLayoutEffect(() => {
    const el = internalRef.current;
    if (!el) return;
    if (text.length === 0) {
      setWrapped(false);
      return;
    }
    if (el.scrollHeight > SINGLE_LINE_MAX_HEIGHT) setWrapped(true);
  }, [text, width]);

  const [barFits, setBarFits] = useState(true);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setBarFits(w === 0 || w >= WIDE_BAR_MIN_WIDTH);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stopActive = agentMode && Boolean(onStop);
  const hasSendValue = text.trim().length > 0;

  const send = () => {
    if (!onSend || !hasSendValue || stopActive) return;
    onSend(text.trim());
    if (!isControlled) setInternalText('');
  };

  // Runs on the root, after the host's `onKeyDown` (bubbling order), so a host
  // that calls `preventDefault()` on Enter (e.g. to pick a suggestion) keeps
  // the draft.
  const handleRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    hostOnKeyDown?.(e);
    if (
      !onSend ||
      stopActive ||
      e.target !== internalRef.current ||
      e.defaultPrevented ||
      e.key !== 'Enter' ||
      e.shiftKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      // keyCode 229 covers older Safari, which doesn't set isComposing
      e.nativeEvent.isComposing ||
      e.keyCode === 229
    ) {
      return;
    }
    e.preventDefault();
    send();
  };

  const cls = (base: string, ...mods: Array<string | false>) =>
    [styles[base], ...mods.map((m) => (m ? styles[m] : ''))]
      .filter(Boolean)
      .join(' ');

  // Priority, burn-on-read and attributes are for channel posts: not in agent
  // chat, and not in replies (the narrow, right-sidebar layout).
  const channelControls = !agentMode && width === 'wide';
  const showPreview = channelControls && formattingOpen;
  const isNarrow = width === 'narrow';
  const expanded = formattingOpen || wrapped || showAttachments;

  // Re-measure when the text or the available width changes (opening or closing
  // the formatting bar changes the insets).
  useEffect(() => {
    handleInput();
  }, [text, expanded, formattingOpen, handleInput]);

  const pick = (option: MessageInputScheduleOption) => {
    setOpenMenu(null);
    onSchedule?.(option);
    restoreFocus();
  };

  const act = (action: MessageInputMenuAction) => {
    setMenuOpen(false);
    onMenuAction?.(action);
    restoreFocus();
  };

  // The selected row unmounts with the menu; put focus back in the composer
  // unless the host callback already moved it somewhere else (e.g. a picker).
  const restoreFocus = () => {
    const active = document.activeElement;
    if (
      !active ||
      active === document.body ||
      menuLayerRef.current?.contains(active)
    ) {
      internalRef.current?.focus();
    }
  };

  const tabIndex = formattingOpen ? 0 : -1;
  const barButton = (label: string, glyph: ReactNode, onClick?: () => void) => (
    <WithTooltip label={label}>
      <IconButton
        icon={<Icon glyph={glyph} />}
        size="small"
        tabIndex={tabIndex}
        aria-label={label}
        onClick={onClick}
      />
    </WithTooltip>
  );

  // Emoji, priority, burn-on-read and AI rewrite sit in the formatting bar while
  // it is open, and in the + menu while it is closed.
  // Only the wide bar has those buttons, and only when it is wide enough to
  // show them all; otherwise the rows stay in the menu.
  const toolsInBar = formattingOpen && !isNarrow && barFits;
  const menu = (
    <PlusMenuLayer
      open={openMenu !== null}
      anchorRef={
        openMenu === 'schedule'
          ? scheduleRef
          : openMenu === 'overflow'
            ? overflowRef
            : plusRef
      }
      layerRef={menuLayerRef}
      onClose={closeMenu}
      align={openMenu === 'schedule' ? 'end' : 'start'}
    >
      {openMenu === 'schedule' && (
        <PopoverMenuGroup>
          <MenuItem
            role="menuitem"
            label="Tomorrow at 9:00 AM"
            onClick={() => pick('tomorrow')}
          />
          <MenuItem
            role="menuitem"
            label="Monday at 9:00 AM"
            onClick={() => pick('monday')}
          />
          <PopoverMenuDivider />
          <MenuItem
            role="menuitem"
            label="Custom time"
            leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
            onClick={() => pick('custom')}
          />
        </PopoverMenuGroup>
      )}
      {openMenu === 'overflow' && (
        <PopoverMenuGroup>
          {OVERFLOW_FORMATS.map(({ label, Glyph }) => (
            <MenuItem
              role="menuitem"
              key={label}
              label={label}
              leadingVisual={<Icon glyph={<Glyph />} />}
              onClick={() => {
                setOpenMenu(null);
                restoreFocus();
              }}
            />
          ))}
        </PopoverMenuGroup>
      )}
      {openMenu === 'plus' && (
        <>
          <PopoverMenuGroup>
            <MenuItem
              role="menuitem"
              label="Attach files"
              leadingVisual={<Icon glyph={<PaperclipIcon />} />}
              onClick={() => act('attach')}
            />
            {!toolsInBar && (
              <MenuItem
                role="menuitem"
                label="Emoji"
                leadingVisual={<Icon glyph={<EmoticonHappyOutlineIcon />} />}
                onClick={() => act('emoji')}
              />
            )}
            {channelControls && (
              <MenuItem
                role="menuitem"
                label="Add attributes"
                leadingVisual={<Icon glyph={<PlusBoxOutlineIcon />} />}
                onClick={() => act('attributes')}
              />
            )}
            {channelControls && !toolsInBar && (
              <>
                <MenuItem
                  role="menuitem"
                  label="Message priority"
                  leadingVisual={<Icon glyph={<AlertCircleOutlineIcon />} />}
                  onClick={() => act('priority')}
                />
                <MenuItem
                  role="menuitem"
                  label="Burn-on-read"
                  leadingVisual={<Icon glyph={<FireIcon />} />}
                  onClick={() => act('burn-on-read')}
                />
              </>
            )}
            {!agentMode && !toolsInBar && (
              <MenuItem
                role="menuitem"
                label="AI rewrite"
                leadingVisual={<Icon glyph={<CreationOutlineIcon />} />}
                onClick={() => act('ai-rewrite')}
              />
            )}
          </PopoverMenuGroup>
          <PopoverMenuDivider />
          <PopoverMenuGroup>
            <MenuItem
              role="menuitem"
              label={formattingOpen ? 'Hide formatting' : 'Show formatting'}
              leadingVisual={<Icon glyph={<FormatLetterCaseIcon />} />}
              onClick={() => {
                setMenuOpen(false);
                setFormattingOpen((prev) => !prev);
                restoreFocus();
              }}
            />
          </PopoverMenuGroup>
        </>
      )}
    </PlusMenuLayer>
  );

  const sendSlot = stopActive ? (
    <button
      type="button"
      className={styles['message-input__stop']}
      aria-label="Stop generating"
      onClick={() => {
        onStop?.();
        internalRef.current?.focus();
      }}
    >
      <Icon glyph={<SquareIcon />} size="16" />
    </button>
  ) : (
    <div
      className={cls(
        'message-input__send',
        !hasSendValue && 'message-input__send--disabled',
        agentMode && 'message-input__send--agent',
      )}
    >
      <button
        type="button"
        className={styles['message-input__send-main']}
        aria-label="Send message"
        disabled={!hasSendValue}
        onClick={send}
      >
        <Icon glyph={<SendIcon />} size="16" />
      </button>
      {!agentMode && (
        <button
          ref={scheduleRef}
          type="button"
          className={cls(
            'message-input__send-dropdown',
            openMenu === 'schedule' && 'message-input__send-dropdown--open',
          )}
          aria-label="Send options"
          aria-haspopup="menu"
          aria-expanded={openMenu === 'schedule'}
          disabled={!hasSendValue}
          onClick={() =>
            setOpenMenu(openMenu === 'schedule' ? null : 'schedule')
          }
        >
          <Icon glyph={<ChevronDownIcon />} size="16" />
        </button>
      )}
    </div>
  );

  const rootClass = [
    styles['message-input'],
    isNarrow ? styles['message-input--width-narrow'] : '',
    agentMode ? styles['message-input--agent'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Enter-to-send for the text area inside; runs after the host's onKeyDown
    <div
      {...rest}
      ref={rootRef}
      onKeyDown={handleRootKeyDown}
      className={rootClass}
    >
      {suggestions != null &&
        typeof suggestions !== 'boolean' &&
        suggestions !== '' && (
          <div className={styles['message-input__suggestions']}>
            {suggestions}
          </div>
        )}
      <div
        className={cls(
          'message-input__container',
          expanded && 'message-input__container--expanded',
        )}
      >
        {/* Preview button — fades in when formatting is open (channel composers) */}
        {channelControls && (
          <button
            type="button"
            className={cls(
              'message-input__preview-btn',
              showPreview ? 'message-input__preview-btn--visible' : '',
            )}
            aria-label="Preview"
            tabIndex={showPreview ? 0 : -1}
          >
            <Icon glyph={<EyeOutlineIcon />} size="16" />
          </button>
        )}

        {showPriorityIndicator && (
          <div className={styles['message-input__priority-row']}>
            <Tag
              label="IMPORTANT"
              type="info"
              size="x-small"
              casing="all-caps"
              leadingIcon={
                <Icon glyph={<AlertCircleOutlineIcon />} size="10" />
              }
            />
            {onRemovePriority && (
              <IconButton
                className={styles['message-input__priority-remove']}
                icon={<Icon glyph={<CloseIcon />} />}
                size="x-small"
                aria-label="Remove priority"
                onClick={() => {
                  onRemovePriority();
                  internalRef.current?.focus();
                }}
              />
            )}
          </div>
        )}

        {/* Main text area */}
        <div
          className={cls(
            'message-input__body',
            showPriorityIndicator && 'message-input__body--with-priority',
            expanded && 'message-input__body--expanded',
            showPreview && 'message-input__body--preview',
          )}
        >
          <textarea
            {...textareaProps}
            ref={setTextareaRef}
            className={[
              styles['message-input__textarea'],
              textareaProps?.className,
            ]
              .filter(Boolean)
              .join(' ')}
            placeholder={placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onInput={(e) => {
              textareaProps?.onInput?.(e);
              handleInput();
            }}
            onSelect={(e) => {
              textareaProps?.onSelect?.(e);
              onSelectionChange?.();
            }}
            onKeyUp={(e) => {
              textareaProps?.onKeyUp?.(e);
              onSelectionChange?.();
            }}
            onClick={(e) => {
              textareaProps?.onClick?.(e);
              onSelectionChange?.();
            }}
            rows={1}
          />
        </div>

        {/* Attachment cards */}
        {showAttachments && (
          <div className={styles['message-input__attachments']}>
            <div className={styles['message-input__attachments-list']}>
              <AttachmentCard
                fileName="Design_Brief.pdf"
                fileMeta="PDF 240KB"
                fileType="pdf"
                state="default"
                onRemove={() => {}}
              />
              <AttachmentCard
                fileName="Wireframes_v3.png"
                fileMeta="PNG 1.2MB"
                fileType="image-icon"
                state="default"
                onRemove={() => {}}
              />
            </div>
          </div>
        )}

        {/* Formatting bar — the + overlays its left end and Send its right end. */}
        <div
          className={cls(
            'message-input__formatting-bar',
            formattingOpen ? 'message-input__formatting-bar--open' : '',
          )}
          aria-hidden={!formattingOpen}
        >
          <div className={styles['message-input__toolbar-controls']}>
            <div className={styles['message-input__toolbar-group']}>
              {barButton('Bold', <FormatBoldIcon />)}
              {barButton('Italic', <FormatItalicIcon />)}
              {!isNarrow &&
                barButton('Strikethrough', <FormatStrikethroughVariantIcon />)}
              {!isNarrow && barButton('Heading', <FormatHeaderIcon />)}
            </div>

            {!isNarrow && (
              <>
                <span
                  className={styles['message-input__toolbar-divider']}
                  aria-hidden
                />
                <div className={styles['message-input__toolbar-group']}>
                  {barButton('Add link', <LinkVariantIcon />)}
                  {barButton('Code', <CodeTagsIcon />)}
                </div>
                <span
                  className={styles['message-input__toolbar-divider']}
                  aria-hidden
                />
                <div className={styles['message-input__toolbar-group']}>
                  {barButton('Quote', <FormatQuoteOpenIcon />)}
                  {barButton('Bulleted list', <FormatListBulletedIcon />)}
                  {barButton('Numbered list', <FormatListNumberedIcon />)}
                </div>
                <span
                  className={styles['message-input__toolbar-divider']}
                  aria-hidden
                />
                <div className={styles['message-input__toolbar-group']}>
                  {barButton('Emoji', <EmoticonHappyOutlineIcon />, () =>
                    onMenuAction?.('emoji'),
                  )}
                  {channelControls &&
                    barButton(
                      'Message priority',
                      <AlertCircleOutlineIcon />,
                      () => onMenuAction?.('priority'),
                    )}
                  {channelControls &&
                    barButton('Burn-on-read', <FireIcon />, () =>
                      onMenuAction?.('burn-on-read'),
                    )}
                  {!agentMode &&
                    barButton('AI rewrite', <CreationOutlineIcon />, () =>
                      onMenuAction?.('ai-rewrite'),
                    )}
                </div>
              </>
            )}
            {isNarrow && (
              <>
                {barButton('Add link', <LinkVariantIcon />)}
                <span ref={overflowRef}>
                  <WithTooltip label="More formatting options">
                    <IconButton
                      icon={<Icon glyph={<DotsHorizontalIcon />} />}
                      size="small"
                      tabIndex={tabIndex}
                      active={openMenu === 'overflow'}
                      aria-label="More formatting options"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'overflow'}
                      onClick={() =>
                        setOpenMenu(openMenu === 'overflow' ? null : 'overflow')
                      }
                    />
                  </WithTooltip>
                </span>
              </>
            )}
          </div>
        </div>

        {/* + menu, bottom left */}
        <div ref={plusRef} className={styles['message-input__plus']}>
          <WithTooltip label="Message options">
            <IconButton
              icon={<Icon glyph={<PlusIcon />} />}
              size="small"
              active={menuOpen}
              aria-label="Message options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setOpenMenu(menuOpen ? null : 'plus')}
            />
          </WithTooltip>
        </div>
        {menu}

        {/* Send (or Stop), bottom right */}
        <div className={styles['message-input__send-slot']}>{sendSlot}</div>
      </div>
    </div>
  );
}
