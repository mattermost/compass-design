import { useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
import { Radio } from '@mattermost/compass-ui/components/radio';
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

const PRIORITIES: Array<{ id: MessagePriority; label: string }> = [
  { id: 'standard', label: 'Standard' },
  { id: 'important', label: 'Important' },
  { id: 'urgent', label: 'Urgent' },
];

interface MessagePriorityPopoverProps {
  value: MessagePriorityValue;
  onApply: (value: MessagePriorityValue) => void;
  onCancel: () => void;
}

/**
 * Message priority surface (Standard / Important / Urgent, acknowledgement and
 * persistent notifications, Cancel / Apply), as in the webapp composer. The host
 * (`MessageInput`) portals and positions it.
 */
export default function MessagePriorityPopover({
  value,
  onApply,
  onCancel,
}: MessagePriorityPopoverProps) {
  const [draft, setDraft] = useState(value);
  const elevated = draft.priority !== 'standard';

  return (
    <div
      className={styles['message-input__priority-popover']}
      role="dialog"
      aria-label="Message priority"
    >
      <p className={styles['message-input__priority-popover-title']}>
        Message priority
      </p>
      <div role="radiogroup" aria-label="Message priority">
        {PRIORITIES.map(({ id, label }) => (
          <Radio
            key={id}
            name="message-priority"
            checked={draft.priority === id}
            onChange={() =>
              setDraft((prev) => ({
                ...prev,
                priority: id,
                requestedAck: id === 'standard' ? false : prev.requestedAck,
                persistentNotifications:
                  id === 'urgent' ? prev.persistentNotifications : false,
              }))
            }
          >
            {label}
          </Radio>
        ))}
      </div>
      {elevated && (
        <>
          <Divider />
          <Switch
            checked={draft.requestedAck}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, requestedAck: e.target.checked }))
            }
            secondaryLabel="An acknowledgement button will appear with your message"
          >
            Request acknowledgement
          </Switch>
          {draft.priority === 'urgent' && (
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
          )}
        </>
      )}
      <div className={styles['message-input__priority-popover-actions']}>
        <Button emphasis="tertiary" size="small" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="small" onClick={() => onApply(draft)}>
          Apply
        </Button>
      </div>
    </div>
  );
}
