import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { POPOVER_TRANSITION_MS } from '@/hooks/usePopoverTransition';
import { click, render } from '@/test-utils/render';
import type { BuiltInButtonProps } from '@/utils/props';
import AdminPanel from './AdminPanel/AdminPanel';
import AdminPanelFooter from './AdminPanelFooter/AdminPanelFooter';
import ColorPicker from './ColorPicker/ColorPicker';
import Button from './Button/Button';
import DateRangePicker from './DateRangePicker/DateRangePicker';
import Combobox from './Combobox/Combobox';
import EmptyState from './EmptyState/EmptyState';
import ErrorMessage from './ErrorMessage/ErrorMessage';
import FieldMessage from './FieldMessage/FieldMessage';
import GlobalBanner from './GlobalBanner/GlobalBanner';
import IconButton from './IconButton/IconButton';
import MentionBadge from './MentionBadge/MentionBadge';
import MessageActions from './MessageActions/MessageActions';
import Modal from './Modal/Modal';
import ModalOverlay from './Modal/ModalOverlay';
import ModalHeader from './ModalHeader/ModalHeader';
import PopoverNotice from './PopoverNotice/PopoverNotice';
import ProgressBar from './ProgressBar/ProgressBar';
import PasswordInput from './PasswordInput/PasswordInput';
import RightSidebarHeader from './RightSidebarHeader/RightSidebarHeader';
import SearchInput from './SearchInput/SearchInput';
import SectionNotice from './SectionNotice/SectionNotice';
import SegmentedControl from './SegmentedControl/SegmentedControl';
import ShortcutTag, { ShortcutTagGroup } from './ShortcutTag/ShortcutTag';
import SplitButton from './SplitButton/SplitButton';
import SplitButtonTrigger from './SplitButton/SplitButtonTrigger';
import SplitIconButton from './SplitButton/SplitIconButton';
import Tabs from './Tabs/Tabs';
import ChannelSidebarItem from './ChannelSidebarItem/ChannelSidebarItem';
import Tag from './Tag/Tag';
import TextInput from './TextInput/TextInput';
import TileButton from './TileButton/TileButton';
import Toast from './Toast/Toast';
import TourPoint from './TourPoint/TourPoint';
import TypingIndicator from './TypingIndicator/TypingIndicator';

/**
 * Published composites must put host attributes (`data-*`, `id`, `aria-*`) on
 * their root element. Add new composites here.
 */
const ROOT_CASES: Record<string, (attrs: RootAttrs) => ReactElement> = {
  TileButton: (a) => <TileButton icon={null} label="Call" {...a} />,
  SectionNotice: (a) => <SectionNotice title="Heads up" {...a} />,
  TourPoint: (a) => (
    <TourPoint title="Tip" {...a}>
      Body
    </TourPoint>
  ),
  EmptyState: (a) => <EmptyState title="Nothing here" {...a} />,
  MentionBadge: (a) => <MentionBadge count={3} {...a} />,
  Tag: (a) => <Tag label="Beta" {...a} />,
  ShortcutTag: (a) => <ShortcutTag label="K" {...a} />,
  ShortcutTagGroup: (a) => <ShortcutTagGroup labels={['⌘', 'K']} {...a} />,
  RightSidebarHeader: (a) => <RightSidebarHeader title="Thread" {...a} />,
  Modal: (a) => (
    <Modal title="Settings" {...a}>
      Body
    </Modal>
  ),
  ModalOverlay: (a) => <ModalOverlay open {...a} />,
  ErrorMessage: (a) => <ErrorMessage message="Required" {...a} />,
  FieldMessage: (a) => <FieldMessage message="Required" {...a} />,
  ProgressBar: (a) => <ProgressBar value={40} {...a} />,
  Tabs: (a) => (
    <Tabs
      tabs={[{ key: 'a', label: 'A' }]}
      activeKey="a"
      onChange={() => {}}
      {...a}
    />
  ),
  SegmentedControl: (a) => (
    <SegmentedControl
      aria-label="Mode"
      options={[{ key: 'a', label: 'A' }]}
      value="a"
      onChange={() => {}}
      {...a}
    />
  ),
  ColorPicker: (a) => <ColorPicker aria-label="Color" {...a} />,
  AdminPanel: (a) => <AdminPanel title="Panel" {...a} />,
  AdminPanelFooter: (a) => (
    <AdminPanelFooter leftActions={<span>Action</span>} {...a} />
  ),
  Toast: (a) => <Toast message="Saved" {...a} />,
  TypingIndicator: (a) => <TypingIndicator label="Alice is typing" {...a} />,
  PopoverNotice: (a) => (
    <PopoverNotice title="New" {...a}>
      Body
    </PopoverNotice>
  ),
  SplitButton: (a) => (
    <SplitButton aria-label="Send actions" {...a}>
      <Button>Send</Button>
      <SplitButtonTrigger />
    </SplitButton>
  ),
  SplitIconButton: (a) => (
    <SplitIconButton aria-label="Call actions" {...a}>
      <IconButton icon={null} aria-label="Start call" />
      <SplitButtonTrigger />
    </SplitIconButton>
  ),
};

type RootAttrs = {
  'data-testid': string;
  id: string;
  'aria-describedby': string;
  className: string;
};

describe('composite root attribute pass-through', () => {
  for (const [name, renderCase] of Object.entries(ROOT_CASES)) {
    it(`${name} puts data-*, id and aria-* on its root`, () => {
      const { container } = render(
        renderCase({
          'data-testid': `${name}-root`,
          id: `${name}-id`,
          'aria-describedby': 'hint',
          className: 'host-class',
        }),
      );
      // Portaled composites (ModalOverlay) render outside the container.
      const root =
        container.firstElementChild ??
        container.ownerDocument.querySelector(`[data-testid="${name}-root"]`)!;
      expect(root.getAttribute('data-testid')).toBe(`${name}-root`);
      expect(root.id).toBe(`${name}-id`);
      expect(root.getAttribute('aria-describedby')).toBe('hint');
      expect(root.classList).toContain('host-class');
      expect(root.classList.length).toBeGreaterThan(1);
    });
  }

  it('keeps the component role when the host passes a conflicting one', () => {
    const { container } = render(
      <ErrorMessage message="Required" role="note" />,
    );
    expect(container.firstElementChild!.getAttribute('role')).toBe('alert');
  });
});

/**
 * Field composites put host attributes on their focusable input (the ref
 * target) and keep `className` on the root. Add new field composites here.
 */
const FIELD_INPUT_CASES: Record<string, (attrs: RootAttrs) => ReactElement> = {
  Combobox: (a) => (
    <Combobox
      aria-label="Model"
      options={[{ value: 'a', label: 'A' }]}
      {...a}
    />
  ),
  'Combobox multiple': (a) => (
    <Combobox
      aria-label="Models"
      multiple
      value={['a']}
      options={[{ value: 'a', label: 'A' }]}
      {...a}
    />
  ),
};

describe('field input attribute pass-through', () => {
  for (const [name, renderCase] of Object.entries(FIELD_INPUT_CASES)) {
    it(`${name} puts data-*, id and aria-* on its input`, () => {
      const { container } = render(
        renderCase({
          'data-testid': 'field',
          id: 'field-id',
          'aria-describedby': 'hint',
          className: 'host-class',
        }),
      );
      const input = container.querySelector('[data-testid="field"]')!;
      expect(input.tagName).toBe('INPUT');
      expect(input.id).toBe('field-id');
      expect(input.getAttribute('aria-describedby')).toBe('hint');
      expect(input.classList).not.toContain('host-class');
      expect(container.firstElementChild!.classList).toContain('host-class');
    });
  }
});

/** Every built-in button accepts `*ButtonProps`. Add new ones here. */
const BUTTON_CASES: Record<
  string,
  {
    label: string;
    render: (props: BuiltInButtonProps, onActivate: () => void) => ReactElement;
  }
> = {
  'TourPoint closeButtonProps': {
    label: 'Close',
    render: (p, on) => (
      <TourPoint title="Tip" onClose={on} closeButtonProps={p}>
        Body
      </TourPoint>
    ),
  },
  'TourPoint openButtonProps': {
    label: 'Open tip',
    render: (p, on) => (
      <TourPoint
        title="Tip"
        defaultOpen={false}
        openButtonProps={{ ...p, onClick: on }}
      >
        Body
      </TourPoint>
    ),
  },
  'ColorPicker triggerButtonProps': {
    label: 'Choose color',
    render: (p, on) => (
      <ColorPicker
        aria-label="Color"
        triggerButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'PopoverNotice closeButtonProps': {
    label: 'Close',
    render: (p, on) => (
      <PopoverNotice title="New" onClose={on} closeButtonProps={p}>
        Body
      </PopoverNotice>
    ),
  },
  'ModalHeader closeButtonProps': {
    label: 'Close',
    render: (p, on) => (
      <ModalHeader title="Settings" onClose={on} closeButtonProps={p} />
    ),
  },
  'ModalHeader backButtonProps': {
    label: 'Go back',
    render: (p, on) => (
      <ModalHeader
        title="Settings"
        showBackButton
        onBack={on}
        backButtonProps={p}
      />
    ),
  },
  'MessageActions jumpButtonProps': {
    label: 'Jump to message',
    render: (p, on) => (
      <MessageActions
        type="search-results"
        jumpButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'MessageActions moreButtonProps (search-results)': {
    label: 'More actions',
    render: (p, on) => (
      <MessageActions
        type="search-results"
        moreButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'MessageActions saveButtonProps (search-results)': {
    label: 'Save message',
    render: (p, on) => (
      <MessageActions
        type="search-results"
        saveButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'MessageActions replyButtonProps (search-results)': {
    label: 'Reply in thread',
    render: (p, on) => (
      <MessageActions
        type="search-results"
        replyButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'MessageActions moreButtonProps (center-channel)': {
    label: 'More actions',
    render: (p, on) => (
      <MessageActions
        type="center-channel"
        moreButtonProps={{ ...p, onClick: on }}
      />
    ),
  },
  'MessageActions moreButtonProps (rhs)': {
    label: 'More actions',
    render: (p, on) => (
      <MessageActions type="rhs" moreButtonProps={{ ...p, onClick: on }} />
    ),
  },
  'RightSidebarHeader secondaryTitleButtonProps': {
    label: 'UX Design',
    render: (p, on) => (
      <RightSidebarHeader
        title="Thread"
        secondaryTitle="UX Design"
        onSecondaryTitleClick={on}
        secondaryTitleButtonProps={p}
      />
    ),
  },
  'Modal closeButtonProps': {
    label: 'Close',
    render: (p, on) => (
      <Modal title="Settings" onClose={on} closeButtonProps={p}>
        Body
      </Modal>
    ),
  },
  'Modal backButtonProps': {
    label: 'Go back',
    render: (p, on) => (
      <Modal title="Settings" showBackButton onBack={on} backButtonProps={p}>
        Body
      </Modal>
    ),
  },
  'SectionNotice dismissButtonProps': {
    label: 'Dismiss',
    render: (p, on) => (
      <SectionNotice title="Heads up" onDismiss={on} dismissButtonProps={p} />
    ),
  },
  'Toast dismissButtonProps': {
    label: 'Dismiss',
    render: (p, on) => (
      <Toast message="Saved" onDismiss={on} dismissButtonProps={p} />
    ),
  },
  'GlobalBanner dismissButtonProps': {
    label: 'Dismiss',
    render: (p, on) => (
      <GlobalBanner message="Update" onDismiss={on} dismissButtonProps={p} />
    ),
  },
  'SearchInput clearButtonProps': {
    label: 'Clear search',
    render: (p, on) => (
      <SearchInput defaultValue="abc" onClear={on} clearButtonProps={p} />
    ),
  },
  'PasswordInput revealButtonProps': {
    label: 'Show password',
    render: (p, on) => (
      <PasswordInput
        defaultValue="abc"
        onRevealedChange={on}
        revealButtonProps={p}
      />
    ),
  },
  'TextInput clearButtonProps': {
    label: 'Clear',
    render: (p, on) => (
      <TextInput
        defaultValue="abc"
        clearable
        onClear={on}
        clearButtonProps={p}
      />
    ),
  },
  'Combobox clearButtonProps': {
    label: 'Clear',
    render: (p, on) => (
      <Combobox
        aria-label="Model"
        clearable
        options={[{ value: 'a', label: 'A' }]}
        value="a"
        onChange={on}
        clearButtonProps={p}
      />
    ),
  },
  'DateRangePicker clearButtonProps': {
    label: 'Clear',
    render: (p, on) => (
      <DateRangePicker
        clearable
        value="2031-03-15"
        onChange={on}
        clearButtonProps={p}
      />
    ),
  },
  'ChannelSidebarItem toggleButtonProps': {
    label: 'Toggle',
    render: (p, on) => (
      <ChannelSidebarItem
        name="Agent"
        expanded
        onExpandedChange={on}
        toggleButtonProps={p}
      />
    ),
  },
  'TabItem buttonProps': {
    label: 'B',
    render: (p) => (
      <Tabs
        tabs={[
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B', buttonProps: p },
        ]}
        activeKey="a"
        onChange={() => {}}
      />
    ),
  },
  'SegmentedControl option buttonProps': {
    label: 'B',
    render: (p, on) => (
      <SegmentedControl
        aria-label="Mode"
        options={[
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B', buttonProps: { ...p, onClick: on } },
        ]}
        value="a"
        onChange={() => {}}
      />
    ),
  },
};

describe('built-in button attribute pass-through', () => {
  for (const [name, { label, render: renderCase }] of Object.entries(
    BUTTON_CASES,
  )) {
    it(`${name} reaches the button and keeps its name and handler`, () => {
      const onActivate = vi.fn();
      const { container } = render(
        renderCase(
          {
            'data-testid': 'built-in',
            className: 'host-button',
            'aria-describedby': 'hint',
          },
          onActivate,
        ),
      );
      const button = container.ownerDocument.querySelector(
        '[data-testid="built-in"]',
      ) as HTMLButtonElement;
      expect(button?.tagName).toBe('BUTTON');
      expect(button.classList).toContain('host-button');
      expect(button.classList.length).toBeGreaterThan(1);
      expect(button.getAttribute('aria-describedby')).toBe('hint');
      expect(button.getAttribute('aria-label') ?? button.textContent).toBe(
        label,
      );
      if (!name.startsWith('TabItem')) {
        if (name.startsWith('TourPoint')) {
          vi.useFakeTimers();
        }
        click(button);
        if (name.startsWith('TourPoint')) {
          act(() => {
            vi.advanceTimersByTime(POPOVER_TRANSITION_MS + 1);
          });
          vi.useRealTimers();
        }
        expect(onActivate).toHaveBeenCalledTimes(1);
      }
    });
  }
});
