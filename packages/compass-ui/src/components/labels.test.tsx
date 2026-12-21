import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import {
  blur,
  click,
  focus,
  getByRole,
  keyDown,
  queryAllByRole,
  render,
} from '@/test-utils/render';
import AdminPanel from './AdminPanel/AdminPanel';
import AttachmentCard from './AttachmentCard/AttachmentCard';
import ChannelSidebarItem from './ChannelSidebarItem/ChannelSidebarItem';
import Combobox from './Combobox/Combobox';
import DateRangePicker from './DateRangePicker/DateRangePicker';
import EmojiPopover from './EmojiPopover/EmojiPopover';
import GlobalBanner from './GlobalBanner/GlobalBanner';
import ImagePreview from './ImagePreview/ImagePreview';
import LinkPreview from './LinkPreview/LinkPreview';
import MentionBadge from './MentionBadge/MentionBadge';
import MenuItem from './MenuItem/MenuItem';
import MessageActions from './MessageActions/MessageActions';
import MoreUnreadsBanner from './MoreUnreadsBanner/MoreUnreadsBanner';
import MessageSeparator from './MessageSeparator/MessageSeparator';
import Modal from './Modal/Modal';
import NewMessageBanner from './NewMessageBanner/NewMessageBanner';
import PaginationDots from './PaginationDots/PaginationDots';
import PermalinkPreview from './PermalinkPreview/PermalinkPreview';
import PinnedSavedIndicators from './PinnedSavedIndicators/PinnedSavedIndicators';
import PopoverNotice from './PopoverNotice/PopoverNotice';
import ProfilePopover from './ProfilePopover/ProfilePopover';
import ReactionsRow from './ReactionsRow/ReactionsRow';
import RightSidebarHeader from './RightSidebarHeader/RightSidebarHeader';
import PasswordInput from './PasswordInput/PasswordInput';
import SearchInput from './SearchInput/SearchInput';
import SearchTipBanner from './SearchTipBanner/SearchTipBanner';
import SectionNotice from './SectionNotice/SectionNotice';
import Select from './Select/Select';
import Spinner from './Spinner/Spinner';
import TypingIndicator from './TypingIndicator/TypingIndicator';
import Tabs from './Tabs/Tabs';
import TextInput from './TextInput/TextInput';
import ThreadFooter from './ThreadFooter/ThreadFooter';
import ThreadListItem from './ThreadListItem/ThreadListItem';
import Toast from './Toast/Toast';
import TourPoint from './TourPoint/TourPoint';
import UserAvatarGroup from './UserAvatarGroup/UserAvatarGroup';

const noop = () => {};

/**
 * Each case renders with the default English, then with an override, and
 * expects the accessible name (or text) to follow.
 */
const BUTTON_NAME_CASES: Array<{
  name: string;
  english: string;
  render: (label?: string) => ReactElement;
}> = [
  {
    name: 'Modal closeLabel',
    english: 'Close',
    render: (l) => (
      <Modal title="M" onClose={noop} closeLabel={l}>
        Body
      </Modal>
    ),
  },
  {
    name: 'Modal backLabel',
    english: 'Go back',
    render: (l) => (
      <Modal title="M" showBackButton backLabel={l}>
        Body
      </Modal>
    ),
  },
  {
    name: 'TourPoint closeLabel',
    english: 'Close',
    render: (l) => (
      <TourPoint title="T" onClose={noop} closeLabel={l}>
        Body
      </TourPoint>
    ),
  },
  {
    name: 'TourPoint openLabel',
    english: 'Open tip',
    render: (l) => (
      <TourPoint title="T" defaultOpen={false} openLabel={l}>
        Body
      </TourPoint>
    ),
  },

  {
    name: 'PopoverNotice closeLabel',
    english: 'Close',
    render: (l) => (
      <PopoverNotice title="P" onClose={noop} closeLabel={l}>
        Body
      </PopoverNotice>
    ),
  },
  {
    name: 'SearchInput clearLabel',
    english: 'Clear search',
    render: (l) => <SearchInput defaultValue="abc" clearLabel={l} />,
  },
  {
    name: 'PasswordInput showPasswordLabel',
    english: 'Show password',
    render: (l) => <PasswordInput defaultValue="abc" showPasswordLabel={l} />,
  },
  {
    name: 'PasswordInput hidePasswordLabel',
    english: 'Hide password',
    render: (l) => (
      <PasswordInput defaultValue="abc" defaultRevealed hidePasswordLabel={l} />
    ),
  },
  {
    name: 'TextInput clearLabel',
    english: 'Clear',
    render: (l) => <TextInput defaultValue="abc" clearable clearLabel={l} />,
  },
  {
    name: 'SectionNotice dismissLabel',
    english: 'Dismiss',
    render: (l) => (
      <SectionNotice title="S" onDismiss={noop} dismissLabel={l} />
    ),
  },
  {
    name: 'Toast dismissLabel',
    english: 'Dismiss',
    render: (l) => <Toast message="T" onDismiss={noop} dismissLabel={l} />,
  },
  {
    name: 'GlobalBanner dismissLabel',
    english: 'Dismiss',
    render: (l) => (
      <GlobalBanner message="G" onDismiss={noop} dismissLabel={l} />
    ),
  },
  {
    name: 'SearchTipBanner dismissLabel',
    english: 'Dismiss tip',
    render: (l) => <SearchTipBanner onDismiss={noop} dismissLabel={l} />,
  },
  {
    name: 'NewMessageBanner dismissLabel',
    english: 'Dismiss',
    render: (l) => (
      <NewMessageBanner type="new-replies" onDismiss={noop} dismissLabel={l} />
    ),
  },
  {
    name: 'RightSidebarHeader closeLabel',
    english: 'Close',
    render: (l) => (
      <RightSidebarHeader title="R" onClose={noop} closeLabel={l} />
    ),
  },
  {
    name: 'RightSidebarHeader popoutLabel',
    english: 'Open in new window',
    render: (l) => (
      <RightSidebarHeader title="R" onPopout={noop} popoutLabel={l} />
    ),
  },
  {
    name: 'RightSidebarHeader backLabel',
    english: 'Back',
    render: (l) => <RightSidebarHeader title="R" onBack={noop} backLabel={l} />,
  },
  {
    name: 'RightSidebarHeader expandLabel',
    english: 'Expand',
    render: (l) => (
      <RightSidebarHeader title="R" onExpand={noop} expandLabel={l} />
    ),
  },
  {
    name: 'AdminPanel expandLabel',
    english: 'Expand section',
    render: (l) => <AdminPanel title="A" expandable expandLabel={l} />,
  },
  {
    name: 'LinkPreview dismissLabel',
    english: 'Remove link preview',
    render: (l) => <LinkPreview onDismiss={noop} dismissLabel={l} />,
  },
  {
    name: 'PermalinkPreview dismissLabel',
    english: 'Remove permalink preview',
    render: (l) => (
      <PermalinkPreview avatarSrc="a.png" onDismiss={noop} dismissLabel={l} />
    ),
  },
  {
    name: 'ImagePreview copyLinkLabel',
    english: 'Copy link',
    render: (l) => (
      <ImagePreview src="a.png" onCopyLink={noop} copyLinkLabel={l} />
    ),
  },
  {
    name: 'AttachmentCard downloadLabel',
    english: 'Download',
    render: (l) => <AttachmentCard fileName="f.txt" downloadLabel={l} />,
  },
  {
    name: 'ThreadListItem menuLabel',
    english: 'Thread actions',
    render: (l) => <ThreadListItem onMenuClick={noop} menuLabel={l} />,
  },
  {
    name: 'ChannelSidebarItem menuLabel',
    english: 'Channel options',
    render: (l) => <ChannelSidebarItem name="town" menuLabel={l} />,
  },
  {
    name: 'ReactionsRow addReactionLabel',
    english: 'Add reaction',
    render: (l) => <ReactionsRow showAddReaction addReactionLabel={l} />,
  },
  {
    name: 'MessageActions replyLabel',
    english: 'Reply in thread',
    render: (l) => <MessageActions type="search-results" replyLabel={l} />,
  },
  {
    name: 'ProfilePopover mentionLabel',
    english: 'Mention user',
    render: (l) => (
      <ProfilePopover
        avatarSrc="a.png"
        avatarAlt=""
        name="N"
        username="@u"
        mentionLabel={l}
      />
    ),
  },
  {
    name: 'MessageSeparator summarizeAriaLabel',
    english: 'Summarize new messages with AI',
    render: (l) => (
      <MessageSeparator
        type="new-messages"
        showAiSummary
        summarizeAriaLabel={l}
      />
    ),
  },
];

describe('built-in accessible names are overridable', () => {
  for (const { name, english, render: renderCase } of BUTTON_NAME_CASES) {
    it(`${name} defaults to "${english}" and accepts an override`, () => {
      const { rerender } = render(renderCase());
      expect(queryAllByRole('button', english).length).toBeGreaterThan(0);
      rerender(renderCase('Übersetzt'));
      expect(queryAllByRole('button', english)).toHaveLength(0);
      expect(queryAllByRole('button', 'Übersetzt').length).toBeGreaterThan(0);
    });
  }
});

describe('other overridable messages', () => {
  it('TypingIndicator typingLabel replaces the "Typing" fallback', () => {
    const { rerender } = render(<TypingIndicator />);
    expect(getByRole('status').textContent).toBe('Typing');
    rerender(<TypingIndicator typingLabel="Schreibt" />);
    expect(getByRole('status').textContent).toBe('Schreibt');
  });

  it('Spinner keeps aria-label as its override', () => {
    const { rerender } = render(<Spinner />);
    expect(getByRole('status').getAttribute('aria-label')).toBe('Loading');
    rerender(<Spinner aria-label="Wird geladen" />);
    expect(getByRole('status').getAttribute('aria-label')).toBe('Wird geladen');
  });

  it('Select listboxLabel replaces the "Options" fallback', () => {
    render(
      <Select
        label={<span>Model</span>}
        listboxLabel="Modelle"
        options={[{ value: 'a', label: 'A' }]}
      />,
    );
    click(getByRole('combobox'));
    expect(getByRole('listbox').getAttribute('aria-label')).toBe('Modelle');
  });

  it('Combobox listboxLabel replaces the "Options" fallback', () => {
    render(
      <Combobox
        label={<span>Model</span>}
        listboxLabel="Modelle"
        options={[{ value: 'a', label: 'A' }]}
      />,
    );
    focus(getByRole('combobox'));
    keyDown(getByRole('combobox'), 'ArrowDown');
    expect(getByRole('listbox').getAttribute('aria-label')).toBe('Modelle');
  });

  it('Combobox selectionsLabel names the chip group', () => {
    const props = {
      multiple: true,
      label: 'Channels',
      options: [{ value: 'a', label: 'A' }],
      value: ['a'],
    };
    const { rerender } = render(<Combobox {...props} />);
    expect(getByRole('toolbar').getAttribute('aria-label')).toBe(
      'Channels selections',
    );
    rerender(<Combobox {...props} selectionsLabel="Ausgewählte Kanäle" />);
    expect(getByRole('toolbar').getAttribute('aria-label')).toBe(
      'Ausgewählte Kanäle',
    );
  });

  it('Tabs unreadLabel replaces the hidden unread text', () => {
    render(
      <Tabs
        tabs={[
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B', unreadBadge: true },
        ]}
        activeKey="a"
        onChange={noop}
        unreadLabel="Ungelesen"
      />,
    );
    expect(getByRole('tab', /^B/).textContent).toBe('BUngelesen');
  });

  it('PaginationDots label and formatPageLabel', () => {
    render(
      <PaginationDots
        pages={2}
        activePage={1}
        label="Seiten"
        formatPageLabel={(page) => `Seite ${page}`}
      />,
    );
    expect(getByRole('tablist').getAttribute('aria-label')).toBe('Seiten');
    expect(getByRole('tab', 'Seite 2')).toBeTruthy();
  });

  it('TourPoint progress forwards dot labels', () => {
    render(
      <TourPoint
        title="T"
        progress={{
          pages: 2,
          activePage: 1,
          label: 'Schritte',
          formatPageLabel: (page) => `Schritt ${page}`,
        }}
      >
        Body
      </TourPoint>,
    );
    expect(getByRole('tablist').getAttribute('aria-label')).toBe('Schritte');
    expect(getByRole('tab', 'Schritt 1')).toBeTruthy();
  });

  it('MentionBadge formatLabel', () => {
    const { container } = render(
      <MentionBadge count={2} formatLabel={(n) => `${n} Erwähnungen`} />,
    );
    expect(container.firstElementChild!.getAttribute('aria-label')).toBe(
      '2 Erwähnungen',
    );
  });

  it('UserAvatarGroup formatGroupLabel', () => {
    render(
      <UserAvatarGroup
        avatars={[{ key: 'a', name: 'A' }]}
        formatGroupLabel={(n) => `${n} Teilnehmer`}
      />,
    );
    expect(getByRole('group').getAttribute('aria-label')).toBe('1 Teilnehmer');
  });

  it('ThreadFooter reply and follow labels', () => {
    render(
      <ThreadFooter
        replyCount={2}
        formatReplyCount={(n) => `${n} Antworten`}
        formatReplyLabel={(n) => `${n} Antworten anzeigen`}
        followLabel="Folgen"
        followAriaLabel="Thread folgen"
      />,
    );
    expect(getByRole('button', '2 Antworten anzeigen').textContent).toBe(
      '2 Antworten',
    );
    expect(getByRole('button', 'Thread folgen').textContent).toBe('Folgen');
  });

  it('NewMessageBanner jump labels compose for strings', () => {
    const { rerender } = render(<NewMessageBanner countLabel="21 new" />);
    expect(getByRole('button', 'Jump to unreads, 21 new')).toBeTruthy();
    rerender(
      <NewMessageBanner
        countLabel={<span>21 neu</span>}
        jumpLabel={<span>Zu Ungelesenen</span>}
        jumpAriaLabel="Zu Ungelesenen, 21 neu"
      />,
    );
    expect(getByRole('button', 'Zu Ungelesenen, 21 neu').textContent).toBe(
      'Zu Ungelesenen',
    );
  });

  it('DateRangePicker shows placeholder only while empty', () => {
    const { rerender } = render(<DateRangePicker />);
    expect(getByRole('combobox', 'mm/dd/yyyy')).toBeTruthy();
    rerender(<DateRangePicker placeholder="Pick a date" />);
    expect(getByRole('combobox', 'Pick a date')).toBeTruthy();
    rerender(<DateRangePicker placeholder="Pick a date" value="2026-01-05" />);
    expect(getByRole('combobox', '01/05/2026')).toBeTruthy();
  });

  it('DateRangePicker trigger exposes label, required and description', () => {
    const { container } = render(
      <DateRangePicker
        label="Dates"
        required
        aria-describedby="help"
        value="2026-01-05"
      />,
    );
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('aria-required')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toBe('help');
    const labelledBy = trigger.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    expect(container.querySelector(`[id="${labelledBy}"]`)?.textContent).toBe(
      'Dates',
    );
  });

  it('DateRangePicker without a label is named by its value text', () => {
    const { container } = render(<DateRangePicker placeholder="Pick a date" />);
    const trigger = getByRole('combobox');
    const labelledBy = trigger.getAttribute('aria-labelledby');
    expect(container.querySelector(`[id="${labelledBy}"]`)?.textContent).toBe(
      'Pick a date',
    );
    expect(trigger.getAttribute('aria-required')).toBeNull();
  });

  it('DateRangePicker aria-label overrides the derived name', () => {
    render(<DateRangePicker label="Dates" aria-label="Report range" />);
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('aria-label')).toBe('Report range');
    expect(trigger.getAttribute('aria-labelledby')).toBeNull();
  });

  it('DateRangePicker floats its label while the trigger is focused', () => {
    const { container } = render(<DateRangePicker label="Dates" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toMatch(/label-floated/);
    focus(getByRole('combobox'));
    expect(root.className).toMatch(/label-floated/);
  });

  it('DateRangePicker calls onFocus and onBlur and falls back to dialogLabel when nothing names it', () => {
    const events: string[] = [];
    render(
      <DateRangePicker
        placeholder=""
        onFocus={() => events.push('focus')}
        onBlur={() => events.push('blur')}
      />,
    );
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('aria-labelledby')).toBeNull();
    expect(trigger.getAttribute('aria-label')).toBe('Date picker');
    focus(trigger);
    blur(trigger);
    expect(events).toEqual(['focus', 'blur']);
  });

  it('DateRangePicker treats label={false} as no label', () => {
    const { container } = render(<DateRangePicker label={false} />);
    const trigger = getByRole('combobox');
    const labelledBy = trigger.getAttribute('aria-labelledby');
    expect(container.querySelector(`[id="${labelledBy}"]`)?.textContent).toBe(
      'mm/dd/yyyy',
    );
    expect((container.firstElementChild as HTMLElement).className).not.toMatch(
      /has-label/,
    );
  });

  it('DateRangePicker labels', () => {
    render(
      <DateRangePicker
        placeholder="tt.mm.jjjj"
        previousMonthLabel="Vorheriger Monat"
        todayLabel="Heute"
      />,
    );
    const trigger = getByRole('combobox', 'tt.mm.jjjj');
    click(trigger);
    expect(getByRole('button', 'Vorheriger Monat')).toBeTruthy();
    expect(getByRole('button', 'Heute')).toBeTruthy();
  });

  it('EmojiPopover search and skin tone labels', () => {
    render(
      <EmojiPopover
        categories={[]}
        searchPlaceholder="Emojis suchen"
        skinToneButtonLabel="Hautton wählen"
        previewHintLabel="Emoji wählen"
      />,
    );
    expect(document.querySelector('input')!.getAttribute('placeholder')).toBe(
      'Emojis suchen',
    );
    expect(getByRole('button', 'Hautton wählen')).toBeTruthy();
    expect(document.body.textContent).toContain('Emoji wählen');
  });

  it('AttachmentCard formatUploadingLabel', () => {
    render(
      <AttachmentCard
        fileName="f.txt"
        state="uploading"
        progress={40}
        formatUploadingLabel={(p) => `Wird hochgeladen (${p} %)`}
      />,
    );
    expect(document.body.textContent).toContain('Wird hochgeladen (40 %)');
  });

  it('MenuItem tagLabel', () => {
    render(<MenuItem label="Agents" tag tagLabel="NEU" />);
    expect(getByRole('button').textContent).toBe('AgentsNEU');
  });

  it('MoreUnreadsBanner label', () => {
    render(<MoreUnreadsBanner label="Weitere ungelesene" />);
    expect(getByRole('button').textContent).toBe('Weitere ungelesene');
  });

  it('PinnedSavedIndicators labels', () => {
    const { container } = render(
      <PinnedSavedIndicators
        aria-label="Angeheftet und gespeichert"
        pinnedLabel="Angeheftet"
        savedLabel="Gespeichert"
      />,
    );
    const root = container.firstElementChild!;
    expect(root.getAttribute('aria-label')).toBe('Angeheftet und gespeichert');
    expect(root.textContent).toBe('Angeheftet•Gespeichert');
  });

  it('PinnedSavedIndicators shows only the flagged parts', () => {
    const { container, rerender } = render(
      <PinnedSavedIndicators saved={false} pinnedLabel="Angeheftet" />,
    );
    let root = container.firstElementChild!;
    expect(root.textContent).toBe('Angeheftet');
    expect(root.getAttribute('aria-label')).toBe('Angeheftet');
    expect(root.querySelectorAll('svg').length).toBe(1);

    rerender(<PinnedSavedIndicators pinned={false} />);
    root = container.firstElementChild!;
    expect(root.textContent).toBe('Saved');
    expect(root.getAttribute('aria-label')).toBe('Saved');

    rerender(<PinnedSavedIndicators pinned={false} saved={false} />);
    expect(container.firstElementChild).toBeNull();

    rerender(<PinnedSavedIndicators data-testid="psi" />);
    expect(container.firstElementChild!.getAttribute('data-testid')).toBe(
      'psi',
    );
    expect(container.firstElementChild!.getAttribute('aria-label')).toBe(
      'Pinned and Saved',
    );
  });

  it('AttachmentCard formatOpenLabel', () => {
    render(
      <AttachmentCard
        fileName="f.txt"
        onOpen={noop}
        formatOpenLabel={(name) => `${name} öffnen`}
      />,
    );
    expect(getByRole('button', 'f.txt öffnen')).toBeTruthy();
  });
});
