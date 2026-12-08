import type { ReactNode } from 'react';
import BookmarkOutlineIcon from '@mattermost/compass-icons/components/bookmark-outline';
import EmailOutlineIcon from '@mattermost/compass-icons/components/email-outline';
import PinOutlineIcon from '@mattermost/compass-icons/components/pin-outline';
import LinkVariantIcon from '@mattermost/compass-icons/components/link-variant';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import ArrowUpIcon from '@mattermost/compass-icons/components/arrow-up';
import ChevronUpIcon from '@mattermost/compass-icons/components/chevron-up';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ArrowDownIcon from '@mattermost/compass-icons/components/arrow-down';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import styles from './ElevationSamples.module.scss';
import { ELEVATION_STEPS } from './elevationSteps';

interface ElevationScaleProps {
  /** When true, show CSS custom property names (Specimen tab). */
  showTokens?: boolean;
  /** When false, hide role chips (Specimen tab). */
  showUses?: boolean;
}

export function ElevationScale({
  showTokens = false,
  showUses = true,
}: ElevationScaleProps) {
  return (
    <div className={styles['scale']}>
      {ELEVATION_STEPS.map(({ level, token, summary, uses }) => (
        <div key={level} className={styles['scale__row']}>
          <div className={styles['scale__stage']}>
            <div
              className={styles['scale__tile']}
              style={token ? { boxShadow: `var(${token})` } : undefined}
            >
              <span className={styles['scale__tile-level']}>{level}</span>
            </div>
          </div>
          <div className={styles['scale__meta']}>
            <div className={styles['scale__heading']}>
              <span className={styles['scale__name']}>Elevation {level}</span>
              {showTokens && token && (
                <code className={styles['scale__token']}>{token}</code>
              )}
            </div>
            <div className={styles['scale__summary']}>{summary}</div>
            {showUses && uses.length > 0 && (
              <div className={styles['scale__uses']}>
                {uses.map((use) => (
                  <Chip key={use} size="small">
                    {use}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

interface PopoverProps {
  level: 4 | 5;
  title: string;
  className?: string;
  children: ReactNode;
}

function PopoverCard({ level, title, className, children }: PopoverProps) {
  const wrapCls = [styles['popover-stack'], className]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={wrapCls}>
      <div className={styles['popover-stack__label']}>Elevation {level}</div>
      <div
        className={styles.popover}
        style={{ boxShadow: `var(--elevation-${level})` }}
      >
        <div className={styles['popover__title']}>{title}</div>
        <div className={styles['popover__items']}>{children}</div>
      </div>
    </div>
  );
}

export function ElevationPopoverExample() {
  return (
    <div className={styles['stage']}>
      <PopoverCard
        level={4}
        title="Parent menu"
        className={styles['stage__parent']}
      >
        <MenuItem
          label="Mark as unread"
          leadingVisual={<Icon size="16" glyph={<EmailOutlineIcon />} />}
        />
        <MenuItem
          label="Save message"
          leadingVisual={<Icon size="16" glyph={<BookmarkOutlineIcon />} />}
        />
        <MenuItem
          label="Pin to channel"
          leadingVisual={<Icon size="16" glyph={<PinOutlineIcon />} />}
        />
        <MenuItem
          label="Copy link"
          leadingVisual={<Icon size="16" glyph={<LinkVariantIcon />} />}
        />
        <MenuItem
          label="More actions"
          leadingVisual={<Icon size="16" glyph={<DotsHorizontalIcon />} />}
          trailingElement
          trailingVisual={<Icon glyph={<ChevronRightIcon />} size="16" />}
          active
          aria-expanded="true"
        />
      </PopoverCard>

      <PopoverCard
        level={5}
        title="Child menu"
        className={styles['stage__child']}
      >
        <MenuItem
          label="Move to top"
          leadingVisual={<Icon size="16" glyph={<ArrowUpIcon />} />}
        />
        <MenuItem
          label="Move up"
          leadingVisual={<Icon size="16" glyph={<ChevronUpIcon />} />}
        />
        <MenuItem
          label="Move down"
          leadingVisual={<Icon size="16" glyph={<ChevronDownIcon />} />}
        />
        <MenuItem
          label="Move to bottom"
          leadingVisual={<Icon size="16" glyph={<ArrowDownIcon />} />}
        />
      </PopoverCard>
    </div>
  );
}
