import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import CloseIcon from '@mattermost/compass-icons/components/close';
import type { EmojiCategory } from '@mattermost/compass-ui/components/emoji-popover';
import { EmojiButton } from '@mattermost/compass-ui/components/emoji-button';
import { EmptyState } from '@mattermost/compass-ui/components/empty-state';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MenuGroupHeading } from '@mattermost/compass-ui/components/menu-group-heading';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import SearchIllustration from '@mattermost/compass-ui/illustrations/search';
import { MobileBottomSheet } from '../MobileBottomSheet';
import { MOBILE_EMOJI_CATEGORIES, MOBILE_SHORTCODES } from './fixtures';
import styles from './MobileEmojiPicker.module.scss';

export interface MobileEmojiPickerProps {
  /** Controls sheet visibility. */
  open: boolean;
  /** Called on backdrop click or Escape. */
  onClose?: () => void;
  /** Emoji categories to display. Defaults to the 11 categories in the mobile design. */
  categories?: EmojiCategory[];
  /** Map of base emoji → shortcode name used for search filtering. */
  shortcodes?: Record<string, string>;
  /** Pre-seeds the search field. Useful for static specimen demos. */
  defaultQuery?: string;
  /** Called with the selected emoji character (with active skin tone applied). */
  onEmojiSelect?: (emoji: string) => void;
  /** Called on every query change. */
  onSearch?: (query: string) => void;
  /** Search field placeholder. @default 'Search' */
  searchPlaceholder?: string;
  /** Accessible name for the search clear button. @default 'Clear search' */
  searchClearLabel?: string;
  /** Heading above search results. @default 'Search Results' */
  searchResultsLabel?: ReactNode;
  /** Empty search title. @default 'No emojis found' */
  emptyTitle?: ReactNode;
  /** Empty search description. @default 'Try a different search term.' */
  emptyDescription?: ReactNode;
  /** Accessible name for the skin tone button. @default 'Select skin tone' */
  skinToneButtonLabel?: string;
  /** Skin tone picker heading. @default 'Default Skin Tone' */
  skinToneLabel?: ReactNode;
  /** Accessible name per skin tone (0 = default). */
  formatSkinToneLabel?: (index: number) => string;
  /** Accessible name for closing the skin tone picker. @default 'Close skin tone picker' */
  closeSkinTonePickerLabel?: string;
  /** Accessible name for the picker dialog. @default 'Emoji picker' */
  dialogLabel?: string;
  /** Merged onto the MobileBottomSheet overlay root. */
  className?: string;
}

const defaultFormatSkinToneLabel = (index: number) =>
  index === 0 ? 'Default skin tone' : `Skin tone ${index}`;

const SKIN_TONES = ['🖐️', '🖐🏻', '🖐🏼', '🖐🏽', '🖐🏾', '🖐🏿'];
const SKIN_TONE_MODIFIERS = [
  '',
  '\u{1F3FB}',
  '\u{1F3FC}',
  '\u{1F3FD}',
  '\u{1F3FE}',
  '\u{1F3FF}',
];

const MODIFIER_BASES = new Set([
  '👋',
  '🤚',
  '✋',
  '🖐️',
  '🖖',
  '👌',
  '🤌',
  '🤏',
  '✌️',
  '🤞',
  '🫰',
  '🤟',
  '🤘',
  '🤙',
  '👈',
  '👉',
  '👆',
  '👇',
  '☝️',
  '🫵',
  '🤝',
  '👍',
  '👎',
  '✊',
  '👊',
  '🤛',
  '🤜',
  '👏',
  '🙌',
  '🫶',
  '👐',
  '🤲',
  '🙏',
  '💅',
  '🤳',
  '💪',
  '🦵',
  '🦶',
  '👂',
  '🦻',
  '👃',
]);

function applyModifier(emoji: string, modifier: string): string {
  if (!modifier || !MODIFIER_BASES.has(emoji)) return emoji;
  // Strip VS16 before the modifier so composed sequences render correctly
  return emoji.replace('️', '') + modifier;
}

/**
 * Mobile emoji picker presented inside a bottom sheet (MM-22847).
 *
 * Composes `MobileBottomSheet` with a sticky search + skin-tone header,
 * a 7-column scrollable emoji grid, and a bottom category navigation bar.
 *
 * @see https://www.figma.com/design/chu9P5rBtYutfobO0ly1wE/MM-22847-Mobile-Emoji-Picker?node-id=1316-115795
 */
export default function MobileEmojiPicker({
  open,
  onClose,
  categories = MOBILE_EMOJI_CATEGORIES,
  shortcodes = MOBILE_SHORTCODES,
  defaultQuery = '',
  onEmojiSelect,
  onSearch,
  searchPlaceholder = 'Search',
  searchClearLabel = 'Clear search',
  searchResultsLabel = 'Search Results',
  emptyTitle = 'No emojis found',
  emptyDescription = 'Try a different search term.',
  skinToneButtonLabel = 'Select skin tone',
  skinToneLabel = 'Default Skin Tone',
  formatSkinToneLabel = defaultFormatSkinToneLabel,
  closeSkinTonePickerLabel = 'Close skin tone picker',
  dialogLabel = 'Emoji picker',
  className = '',
}: MobileEmojiPickerProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [activeCategoryId, setActiveCategoryId] = useState(
    categories[0]?.id ?? '',
  );
  const [skinToneIndex, setSkinToneIndex] = useState(0);
  const [showSkinTonePicker, setShowSkinTonePicker] = useState(false);

  const generatedId = useId();
  const skinTonePickerId = `${generatedId}-skin-tone-picker`;
  const skinToneModifier = SKIN_TONE_MODIFIERS[skinToneIndex];
  const scrollRef = useRef<HTMLDivElement>(null);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleQueryChange = (next: string) => {
    setQuery(next);
    onSearch?.(next);
  };

  const allEmojis = [...new Set(categories.flatMap((c) => c.emojis))];
  const searchResults = query
    ? allEmojis.filter((emoji) => {
        const name = shortcodes[emoji] ?? '';
        return name.includes(query.toLowerCase()) || emoji === query;
      })
    : [];

  const computedState = query
    ? searchResults.length > 0
      ? 'search-results'
      : 'empty'
    : 'default';

  function scrollToCategory(id: string) {
    setActiveCategoryId(id);
    const group = groupRefs.current[id];
    const scroller = scrollRef.current;
    if (!group || !scroller) return;
    const top =
      group.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    scroller.scrollTo({ top, behavior: 'smooth' });
  }

  const emptyIllustration = {
    'aria-label': '' as const,
    width: '80px',
    height: '60px',
    children: <SearchIllustration />,
  };

  const renderEmoji = (emoji: string) => {
    const displayed = applyModifier(emoji, skinToneModifier);
    const shortcode = shortcodes[emoji];
    return (
      <EmojiButton
        key={emoji}
        emoji={displayed}
        size="large"
        className={styles['mobile-emoji-picker__emoji-btn']}
        aria-label={shortcode ? `:${shortcode}:` : displayed}
        onClick={() => onEmojiSelect?.(displayed)}
      />
    );
  };

  const renderBody = () => {
    if (computedState === 'empty') {
      return (
        <div className={styles['mobile-emoji-picker__empty']}>
          <EmptyState
            illustration={emptyIllustration}
            title={emptyTitle}
            description={emptyDescription}
          />
        </div>
      );
    }

    if (computedState === 'search-results') {
      return (
        <div className={styles['mobile-emoji-picker__list']}>
          <div className={styles['mobile-emoji-picker__group']}>
            <MenuGroupHeading
              label={searchResultsLabel}
              className={styles['mobile-emoji-picker__heading']}
            />
            <div className={styles['mobile-emoji-picker__grid']}>
              {searchResults.map(renderEmoji)}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={styles['mobile-emoji-picker__list']}>
        {categories.map((cat) => (
          <div
            key={cat.id}
            ref={(el) => {
              groupRefs.current[cat.id] = el;
            }}
            className={styles['mobile-emoji-picker__group']}
          >
            <MenuGroupHeading
              label={cat.label}
              className={styles['mobile-emoji-picker__heading']}
            />
            <div className={styles['mobile-emoji-picker__grid']}>
              {cat.emojis.map(renderEmoji)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <MobileBottomSheet
      open={open}
      onClose={onClose}
      ariaLabel={dialogLabel}
      className={className}
    >
      <div className={styles['mobile-emoji-picker']}>
        <div className={styles['mobile-emoji-picker__header']}>
          {showSkinTonePicker ? (
            <div
              id={skinTonePickerId}
              className={styles['mobile-emoji-picker__skin-tone-row']}
              role="group"
              aria-label={
                typeof skinToneLabel === 'string' ? skinToneLabel : 'Skin tone'
              }
            >
              <span className={styles['mobile-emoji-picker__skin-tone-label']}>
                {skinToneLabel}
              </span>
              <div className={styles['mobile-emoji-picker__skin-tone-options']}>
                {SKIN_TONES.map((tone, index) => (
                  <EmojiButton
                    key={tone}
                    emoji={tone}
                    size="medium"
                    padding="compact"
                    toggled={skinToneIndex === index}
                    aria-label={formatSkinToneLabel(index)}
                    onClick={() => {
                      setSkinToneIndex(index);
                      setShowSkinTonePicker(false);
                    }}
                  />
                ))}
              </div>
              <IconButton
                icon={<Icon glyph={<CloseIcon />} />}
                size="small"
                aria-label={closeSkinTonePickerLabel}
                onClick={() => setShowSkinTonePicker(false)}
              />
            </div>
          ) : (
            <div className={styles['mobile-emoji-picker__search-row']}>
              <SearchInput
                placeholder={searchPlaceholder}
                size="large"
                className={styles['mobile-emoji-picker__search-input']}
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onClear={() => handleQueryChange('')}
                clearLabel={searchClearLabel}
              />
              {!query && (
                <EmojiButton
                  emoji={SKIN_TONES[skinToneIndex]}
                  size="large"
                  className={styles['mobile-emoji-picker__emoji-btn']}
                  aria-label={skinToneButtonLabel}
                  aria-expanded={showSkinTonePicker}
                  aria-controls={skinTonePickerId}
                  onClick={() => setShowSkinTonePicker(true)}
                />
              )}
            </div>
          )}
        </div>

        <div ref={scrollRef} className={styles['mobile-emoji-picker__scroll']}>
          {renderBody()}
        </div>

        {!query && categories.length > 0 && (
          <div
            className={styles['mobile-emoji-picker__categories']}
            role="tablist"
            aria-label="Emoji categories"
          >
            {categories.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={cat.label}
                  className={[
                    styles['mobile-emoji-picker__category-btn'],
                    isActive
                      ? styles['mobile-emoji-picker__category-btn--active']
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => scrollToCategory(cat.id)}
                >
                  <Icon glyph={<cat.icon />} size="20" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </MobileBottomSheet>
  );
}
