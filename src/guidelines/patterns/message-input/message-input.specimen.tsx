import { useState } from 'react';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import SlashForwardBoxOutlineIcon from '@mattermost/compass-icons/components/slash-forward-box-outline';
import {
  MessageInput,
  MessageInputWithSuggestions,
  type MessageInputWithSuggestionsProps,
} from '@mattermost/compass-proto';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Emoji } from '@mattermost/compass-ui/components/emoji';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import avatarAiko from '@/assets/avatars/Aiko Tan.png';
import avatarArjun from '@/assets/avatars/Arjun Patel.png';
import avatarEmma from '@/assets/avatars/Emma Novak.png';
import avatarEthan from '@/assets/avatars/Ethan Brooks.png';
import styles from '@/styles/library-demo/patterns.module.scss';

const MEMBERS = [
  ['aiko', 'Aiko Tan', avatarAiko],
  ['arjun', 'Arjun Patel', avatarArjun],
  ['emma', 'Emma Novak', avatarEmma],
  ['ethan', 'Ethan Brooks', avatarEthan],
];
const CHANNELS = [
  ['design', 'Design'],
  ['developers', 'Developers'],
  ['town-square', 'Town Square'],
];
const EMOJI = [
  ['rocket', '🚀'],
  ['rose', '🌹'],
  ['raised_hands', '🙌'],
  ['tada', '🎉'],
];
const COMMANDS = [
  ['away', 'Set your status to away'],
  ['archive', 'Archive the current channel'],
  ['announce', 'Post an announcement'],
];

const match = (q: string, value: string) => value.startsWith(q.toLowerCase());

/** Rows per trigger. A real host would query the server; `@` fakes a pending search. */
const SOURCES: MessageInputWithSuggestionsProps['sources'] = {
  '@': (q) => [
    {
      key: 'members',
      heading: 'Channel members',
      options: MEMBERS.filter(([u]) => match(q, u)).map(([u, name, src]) => ({
        value: u,
        label: u,
        secondaryLabel: name,
        leadingVisual: <UserAvatar size="24" src={src} name={name} alt="" />,
      })),
    },
  ],
  '~': (q) => [
    {
      key: 'channels',
      options: CHANNELS.filter(([c]) => match(q, c)).map(([c, name]) => ({
        value: c,
        label: name,
        secondaryLabel: `~${c}`,
        leadingVisual: <Icon glyph={<GlobeIcon />} />,
      })),
    },
  ],
  ':': (q) => [
    {
      key: 'emoji',
      options: EMOJI.filter(([e]) => match(q, e)).map(([e, glyph]) => ({
        value: e,
        label: `:${e}:`,
        leadingVisual: <Emoji emoji={glyph} size="20" />,
      })),
    },
  ],
  '/': (q) => [
    {
      key: 'commands',
      options: COMMANDS.filter(([c]) => match(q, c)).map(([c, hint]) => ({
        value: c,
        label: `/${c}`,
        secondaryLabel: hint,
        leadingVisual: <Icon glyph={<SlashForwardBoxOutlineIcon />} />,
      })),
    },
  ],
};

/**
 * Live autocomplete: `@` people, `~` channels, `:` emoji (two characters), `/`
 * commands (at the start). Arrow keys move, Enter or Tab insert, Escape closes.
 */
function AutocompleteDemo() {
  return (
    <MessageInputWithSuggestions
      placeholder="Type @al, ~de, :ro or /a…"
      sources={SOURCES}
      onSend={() => {}}
    />
  );
}

/** Priority badge that can be removed, as in the composer. */
function RemovablePriorityDemo({ showAttachments = false }) {
  const [show, setShow] = useState(true);
  return (
    <MessageInput
      placeholder="Message #ux-design…"
      showPriorityIndicator={show}
      showAttachments={showAttachments}
      onRemovePriority={() => setShow(false)}
    />
  );
}

export default function MessageInputLibrary() {
  return (
    <div className={styles['patterns__message-input-demo']}>
      <p className={styles['patterns__variant-label']}>Default</p>
      <MessageInput placeholder="Message #ux-design…" />
      <p className={styles['patterns__variant-label']}>
        Narrow (right sidebar)
      </p>
      <div className={styles['patterns__message-input-narrow']}>
        <MessageInput placeholder="Message #ux-design…" width="narrow" />
      </div>
      <p className={styles['patterns__variant-label']}>Agent</p>
      <MessageInput placeholder="Message the agent…" agentMode />
      <p className={styles['patterns__variant-label']}>
        Agent, responding (Stop)
      </p>
      <MessageInput
        placeholder="Message the agent…"
        agentMode
        onStop={() => {}}
      />
      <p className={styles['patterns__variant-label']}>
        With priority indicator
      </p>
      <RemovablePriorityDemo />
      <p className={styles['patterns__variant-label']}>With attachments</p>
      <MessageInput placeholder="Message #ux-design…" showAttachments />
      <p className={styles['patterns__variant-label']}>
        With priority + attachments
      </p>
      <RemovablePriorityDemo showAttachments />
      <p className={styles['patterns__variant-label']}>
        With autocomplete (type @al, ~de, :ro or /a)
      </p>
      <AutocompleteDemo />
    </div>
  );
}
