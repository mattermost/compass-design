import { useState } from 'react';
import AlertCircleOutlineIcon from '@mattermost/compass-icons/components/alert-circle-outline';
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import BellRingOutlineIcon from '@mattermost/compass-icons/components/bell-ring-outline';
import CheckIcon from '@mattermost/compass-icons/components/check';
import CheckCircleOutlineIcon from '@mattermost/compass-icons/components/check-circle-outline';
import MessageTextOutlineIcon from '@mattermost/compass-icons/components/message-text-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { Switch } from '@mattermost/compass-ui/components/switch';
import styles from './MessageInput.module.scss';

export type MessagePriority = 'standard' | 'important' | 'urgent';

/** What the message priority popover applies. */
export interface MessagePriorityValue {
  priority: MessagePriority;
  /** An acknowledgement button appears with the message. */
  requestedAck: boolean;
  /** Urgent only: recipients are re-notified until they acknowledge or reply. */
  persistentNotifications: boolean;
}

export const STANDARD_PRIORITY: MessagePriorityValue = {
  priority: 'standard',
  requestedAck: false,
  persistentNotifications: false,
};

const PRIORITIES: Array<{
  id: MessagePriority;
  label: string;
  Glyph: typeof AlertOutlineIcon;
  tone: string;
}> = [
  {
    id: 'standard',
    label: 'Standard',
    Glyph: MessageTextOutlineIcon,
    tone: 'standard',
  },
  {
    id: 'important',
    label: 'Important',
    Glyph: AlertCircleOutlineIcon,
    tone: 'important',
  },
  { id: 'urgent', label: 'Urgent', Glyph: AlertOutlineIcon, tone: 'urgent' },
];

interface MessagePriorityPopoverProps {
  value: MessagePriorityValue;
  onApply: (value: MessagePriorityValue) => void;
  onCancel: () => void;
}

/**
 * Message priority surface, as in the webapp composer: a title, Standard /
 * Important / Urgent rows with a check on the current one, acknowledgement and
 * (Urgent only) persistent-notification toggles, and Cancel / Apply. The host
 * (`MessageInput`) portals and positions it.
 */
export default function MessagePriorityPopover({
  value,
  onApply,
  onCancel,
}: MessagePriorityPopoverProps) {
  const [draft, setDraft] = useState(value);
  const tone = (name: string) =>
    styles[`message-input__priority-popover-icon--${name}`];

  return (
    <div
      className={styles['message-input__priority-popover']}
      role="dialog"
      aria-label="Message priority"
    >
      <p className={styles['message-input__priority-popover-title']}>
        Message priority
      </p>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the radios inside are the tab stops; this handles the group's arrow keys */}
      <div
        className={styles['message-input__priority-popover-list']}
        role="radiogroup"
        aria-label="Message priority"
        onKeyDown={(e) => {
          if (
            !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)
          )
            return;
          e.preventDefault();
          const group = e.currentTarget as HTMLElement;
          const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
          const index = PRIORITIES.findIndex((p) => p.id === draft.priority);
          const next =
            PRIORITIES[(index + step + PRIORITIES.length) % PRIORITIES.length];
          setDraft((prev) => ({
            ...prev,
            priority: next.id,
            persistentNotifications:
              next.id === 'urgent' ? prev.persistentNotifications : false,
          }));
          requestAnimationFrame(() =>
            group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus(),
          );
        }}
      >
        {PRIORITIES.map(({ id, label, Glyph, tone: toneName }) => (
          <MenuItem
            key={id}
            role="radio"
            aria-checked={draft.priority === id}
            tabIndex={draft.priority === id ? 0 : -1}
            label={label}
            leadingVisual={
              <span className={tone(toneName)}>
                <Icon glyph={<Glyph />} />
              </span>
            }
            trailingElement={draft.priority === id}
            trailingVisual={
              <span className={tone('selected')}>
                <Icon glyph={<CheckIcon />} />
              </span>
            }
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                priority: id,
                persistentNotifications:
                  id === 'urgent' ? prev.persistentNotifications : false,
              }))
            }
          />
        ))}
      </div>
      <div className={styles['message-input__priority-popover-toggles']}>
        <div className={styles['message-input__priority-popover-toggle']}>
          <span className={tone('standard')}>
            <Icon glyph={<CheckCircleOutlineIcon />} size="16" />
          </span>
          <Switch
            checked={draft.requestedAck}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, requestedAck: e.target.checked }))
            }
            secondaryLabel="An acknowledgement button will appear with your message"
          >
            Request acknowledgement
          </Switch>
        </div>
        {draft.priority === 'urgent' && (
          <div className={styles['message-input__priority-popover-toggle']}>
            <span className={tone('standard')}>
              <Icon glyph={<BellRingOutlineIcon />} size="16" />
            </span>
            <Switch
              checked={draft.persistentNotifications}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  persistentNotifications: e.target.checked,
                }))
              }
              secondaryLabel="Recipients will be notified every 5 minutes until they acknowledge or reply"
            >
              Send persistent notifications
            </Switch>
          </div>
        )}
      </div>
      <div className={styles['message-input__priority-popover-actions']}>
        <Button emphasis="tertiary" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onApply(draft)}>Apply</Button>
      </div>
    </div>
  );
}
