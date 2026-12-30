import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import ArrowExpandIcon from '@mattermost/compass-icons/components/arrow-expand';
import CheckboxMarkedCircleOutlineIcon from '@mattermost/compass-icons/components/checkbox-marked-circle-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import FlagOutlineIcon from '@mattermost/compass-icons/components/flag-outline';
import EmoticonHappyOutlineIcon from '@mattermost/compass-icons/components/emoticon-happy-outline';
import FormatBoldIcon from '@mattermost/compass-icons/components/format-bold';
import FormatItalicIcon from '@mattermost/compass-icons/components/format-italic';
import FormatListBulletedIcon from '@mattermost/compass-icons/components/format-list-bulleted';
import FormatListNumberedIcon from '@mattermost/compass-icons/components/format-list-numbered';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import LinkVariantIcon from '@mattermost/compass-icons/components/link-variant';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import MessageTextOutlineIcon from '@mattermost/compass-icons/components/message-text-outline';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type { ConfluxPageStatus } from '../../types';
import { cx } from '../../utils/cx';
import { confluxFoldToolbar } from '../../utils/toolbarFold';
import { ConfluxStatusTag } from '../ConfluxStatusTag';
import styles from './ConfluxPageBar.module.scss';

/** Material "format underlined" (the plugin's `format_underline_icon.tsx`). */
function FormatUnderlineGlyph({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z" />
    </svg>
  );
}

/** Material "format align left" (the plugin's `align_button.tsx`). */
function FormatAlignGlyph({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z" />
    </svg>
  );
}

/**
 * A letter drawn as a toolbar glyph ("T" text style, "A" colour). `Icon`
 * passes a `size`; the letter fills the icon box instead.
 */
function LetterGlyph({ letter }: { letter: string; size?: number }) {
  return (
    <span className={styles['conflux-page-bar__letter']} aria-hidden>
      {letter}
    </span>
  );
}

function ToolbarButton({ label, glyph }: { label: string; glyph: ReactNode }) {
  return (
    <WithTooltip label={label} placement="bottom">
      <IconButton
        size="small"
        icon={<Icon glyph={glyph} />}
        aria-label={label}
      />
    </WithTooltip>
  );
}

function ToolbarSeparator() {
  return (
    <span
      className={styles['conflux-page-bar__separator']}
      role="separator"
      aria-orientation="vertical"
    />
  );
}

function ActionButton({
  label,
  glyph,
  count,
  onClick,
}: {
  label: string;
  glyph: ReactElement;
  count?: number;
  onClick?: () => void;
}) {
  return (
    <WithTooltip label={label} placement="bottom">
      <IconButton
        size="small"
        padding="compact"
        icon={<Icon glyph={glyph} />}
        aria-label={label}
        count={count}
        onClick={onClick}
      />
    </WithTooltip>
  );
}

/**
 * The toolbar slot's content width, from a ResizeObserver (the plugin's
 * `barWidth` in `editor.tsx`). Infinite until measured, so nothing folds.
 */
function useSlotWidth(slot: HTMLElement | null): number {
  const [width, setWidth] = useState(Number.POSITIVE_INFINITY);
  useEffect(() => {
    if (!slot || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, [slot]);
  return width;
}

export interface ConfluxPageBarProps {
  /** When the page was last saved, e.g. "Updated just now". */
  updatedLabel?: string;
  /** The page's review status; `''` shows "Set status" (see `canSetStatus`). */
  status?: ConfluxPageStatus;
  /** The status chip or "Set status" was pressed (opens the status menu). */
  onStatusClick?: () => void;
  /** Marks the status trigger expanded while its menu is open. */
  statusMenuOpen?: boolean;
  /**
   * Whether the user may set the status (the plugin's `canEdit || canApprove`
   * in `page_status.tsx`). A page without a status then shows the "Set
   * status" button; without it, nothing. Default: true.
   */
  canSetStatus?: boolean;
  /**
   * Whether the user may edit the page (the plugin's `editable`). When false
   * the editor is read-only and renders no formatting toolbar; the toolbar's
   * slot stays and still fills the bar. Default: true.
   */
  canEdit?: boolean;
  /** Quick find (`magnify`): search the space's pages. */
  onQuickFind?: () => void;
  /** New page (`plus`): add a child page. */
  onNewPage?: () => void;
  /** Comments (`message-text-outline`): open the comments panel. */
  onComments?: () => void;
  /** How many comments the page has; shown on the Comments button when above 0. */
  commentCount?: number;
  /** Share (`globe`): open the share dialog. */
  onShare?: () => void;
  /** More actions (`dots-horizontal`): open the page menu. */
  onMoreActions?: () => void;
  /** Wide width (`arrow-expand`): toggle the full-width layout. */
  onWideWidth?: () => void;
  className?: string;
}

/**
 * The open page's single header bar (the plugin's page bar in
 * `page_view.tsx`): the editor's formatting toolbar on the left, then the
 * updated label, the status chip and the page actions on the right. The
 * toolbar is static; it folds its buttons as the bar narrows exactly as the
 * plugin does (`confluxFoldToolbar`), dropping them instead of moving them
 * into the Insert menu. Color, Emoji and Insert never fold.
 */
export default function ConfluxPageBar({
  updatedLabel,
  status = '',
  onStatusClick,
  statusMenuOpen,
  canSetStatus = true,
  canEdit = true,
  onQuickFind,
  onNewPage,
  onComments,
  commentCount,
  onShare,
  onMoreActions,
  onWideWidth,
  className,
}: ConfluxPageBarProps) {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const folded = confluxFoldToolbar(useSlotWidth(slot));
  const shown = (item: Parameters<typeof folded.has>[0]) => !folded.has(item);
  return (
    <div className={cx(styles['conflux-page-bar'], className)}>
      {/* The plugin's `.conflux-pagebar__tools`: the slot the fold measures. */}
      <div ref={setSlot} className={styles['conflux-page-bar__tools']}>
        {canEdit && (
          <div
            className={styles['conflux-page-bar__toolbar']}
            role="toolbar"
            aria-label="Formatting"
          >
            <ToolbarButton
              label="Text style"
              glyph={<LetterGlyph letter="T" />}
            />
            <ToolbarSeparator />
            <ToolbarButton label="Bold" glyph={<FormatBoldIcon />} />
            {shown('underline') && (
              <ToolbarButton
                label="Underline"
                glyph={<FormatUnderlineGlyph />}
              />
            )}
            {shown('italic') && (
              <ToolbarButton label="Italic" glyph={<FormatItalicIcon />} />
            )}
            <ToolbarButton
              label="More formatting"
              glyph={<ChevronDownIcon />}
            />
            <ToolbarSeparator />
            {shown('bullet') && (
              <ToolbarButton
                label="Bullet list"
                glyph={<FormatListBulletedIcon />}
              />
            )}
            {shown('numbered') && (
              <ToolbarButton
                label="Numbered list"
                glyph={<FormatListNumberedIcon />}
              />
            )}
            {shown('align') && (
              <ToolbarButton
                label="Text alignment"
                glyph={<FormatAlignGlyph />}
              />
            )}
            <ToolbarButton label="Color" glyph={<LetterGlyph letter="A" />} />
            <ToolbarSeparator />
            {shown('checklist') && (
              <ToolbarButton
                label="Checklist"
                glyph={<CheckboxMarkedCircleOutlineIcon />}
              />
            )}
            <ToolbarButton label="Emoji" glyph={<EmoticonHappyOutlineIcon />} />
            <ToolbarButton label="Insert" glyph={<PlusIcon />} />
            {shown('link') && (
              <>
                <ToolbarSeparator />
                <ToolbarButton label="Link" glyph={<LinkVariantIcon />} />
              </>
            )}
          </div>
        )}
      </div>
      <div className={styles['conflux-page-bar__end']}>
        {updatedLabel && (
          <span className={styles['conflux-page-bar__updated']}>
            {updatedLabel}
          </span>
        )}
        {status ? (
          <ConfluxStatusTag
            status={status}
            onClick={onStatusClick}
            trigger
            open={statusMenuOpen}
            className={styles['conflux-page-bar__status']}
          />
        ) : (
          canSetStatus && (
            // The plugin's `page_status.tsx` trigger for a page with no status.
            <Button
              type="button"
              emphasis="dim"
              size="small"
              compact
              leadingIcon={<Icon glyph={<FlagOutlineIcon />} />}
              trailingIcon={<Icon glyph={<ChevronDownIcon />} />}
              aria-haspopup="dialog"
              aria-expanded={statusMenuOpen ?? false}
              onClick={onStatusClick}
            >
              Set status
            </Button>
          )
        )}
        <div className={styles['conflux-page-bar__actions']}>
          <ActionButton
            label="Quick find"
            glyph={<MagnifyIcon />}
            onClick={onQuickFind}
          />
          <ActionButton
            label="New page"
            glyph={<PlusIcon />}
            onClick={onNewPage}
          />
          <ActionButton
            label="Comments"
            glyph={<MessageTextOutlineIcon />}
            count={commentCount ? commentCount : undefined}
            onClick={onComments}
          />
          <ActionButton label="Share" glyph={<GlobeIcon />} onClick={onShare} />
          <ActionButton
            label="More actions"
            glyph={<DotsHorizontalIcon />}
            onClick={onMoreActions}
          />
          <ActionButton
            label="Wide width"
            glyph={<ArrowExpandIcon />}
            onClick={onWideWidth}
          />
        </div>
      </div>
    </div>
  );
}
