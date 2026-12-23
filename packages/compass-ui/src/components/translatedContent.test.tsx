import { act, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { POPOVER_TRANSITION_MS } from '@/hooks/usePopoverTransition';
import { click, getByRole, render } from '@/test-utils/render';
import TileButton from './TileButton/TileButton';
import AdminPanel from './AdminPanel/AdminPanel';
import AdminConsoleFooter from './AdminConsoleFooter/AdminConsoleFooter';
import EmptyState from './EmptyState/EmptyState';
import ErrorMessage from './ErrorMessage/ErrorMessage';
import FieldMessage from './FieldMessage/FieldMessage';
import FeatureDiscoveryPanel from './FeatureDiscoveryPanel/FeatureDiscoveryPanel';
import GlobalBanner from './GlobalBanner/GlobalBanner';
import MenuGroupHeading from './MenuGroupHeading/MenuGroupHeading';
import MenuItem from './MenuItem/MenuItem';
import PopoverNotice from './PopoverNotice/PopoverNotice';
import SectionNotice from './SectionNotice/SectionNotice';
import SegmentedControl from './SegmentedControl/SegmentedControl';
import ShortcutTag, { ShortcutTagGroup } from './ShortcutTag/ShortcutTag';
import Tabs from './Tabs/Tabs';
import Tag from './Tag/Tag';
import Toast from './Toast/Toast';
import Tooltip from './Tooltip/Tooltip';
import TourPoint from './TourPoint/TourPoint';
import RightSidebarHeader from './RightSidebarHeader/RightSidebarHeader';
import ProfilePopover from './ProfilePopover/ProfilePopover';
import Modal from './Modal/Modal';

/** Stand-in for react-intl's `<FormattedMessage/>`: an element, not a string. */
function Msg({ children }: { children: ReactNode }) {
  return <span data-testid="msg">{children}</span>;
}

function messages(container: HTMLElement) {
  return Array.from(container.querySelectorAll('[data-testid="msg"]')).map(
    (el) => el.textContent,
  );
}

describe('text props accept translated nodes', () => {
  it('Tag label', () => {
    const { container } = render(<Tag label={<Msg>Beta</Msg>} />);
    expect(messages(container)).toEqual(['Beta']);
  });

  it('ShortcutTag label and ShortcutTagGroup labels', () => {
    const { container } = render(
      <>
        <ShortcutTag label={<Msg>Ctrl</Msg>} />
        <ShortcutTagGroup labels={[<Msg>Shift</Msg>, <Msg>K</Msg>]} />
      </>,
    );
    expect(messages(container)).toEqual(['Ctrl', 'Shift', 'K']);
  });

  it('MenuItem label', () => {
    const { container } = render(<MenuItem label={<Msg>Edit</Msg>} />);
    expect(messages(container)).toEqual(['Edit']);
  });

  it('SegmentedControl option label', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Mode"
        options={[{ key: 'a', label: <Msg>Channels</Msg> }]}
        value="a"
        onChange={() => {}}
      />,
    );
    expect(getByRole('tab').textContent).toBe('Channels');
    expect(messages(container)).toEqual(['Channels']);
  });

  it('Tabs tab label', () => {
    const { container } = render(
      <Tabs
        tabs={[{ key: 'a', label: <Msg>Tools</Msg> }]}
        activeKey="a"
        onChange={() => {}}
      />,
    );
    expect(getByRole('tab').textContent).toBe('Tools');
    expect(messages(container)).toEqual(['Tools']);
  });

  it('SectionNotice title and button labels', () => {
    const onPrimary = vi.fn();
    const { container } = render(
      <SectionNotice
        title={<Msg>Heads up</Msg>}
        primaryButtonLabel={<Msg>Enable</Msg>}
        onPrimaryAction={onPrimary}
        secondaryButtonLabel={<Msg>Later</Msg>}
      />,
    );
    expect(messages(container)).toEqual(['Heads up', 'Enable', 'Later']);
    click(getByRole('button', 'Enable'));
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });

  it('EmptyState title', () => {
    const { container } = render(<EmptyState title={<Msg>No bots</Msg>} />);
    expect(container.querySelector('h2')?.textContent).toBe('No bots');
  });

  it('ErrorMessage message', () => {
    render(<ErrorMessage message={<Msg>Required</Msg>} />);
    expect(getByRole('alert').textContent).toBe('Required');
  });

  it('FieldMessage message', () => {
    render(<FieldMessage message={<Msg>Required</Msg>} tone="error" />);
    expect(getByRole('alert').textContent).toBe('Required');
  });

  it('Tooltip label and hint', () => {
    const { container } = render(
      <Tooltip label={<Msg>Copy</Msg>} hint={<Msg>Copies the link</Msg>} />,
    );
    expect(messages(container)).toEqual(['Copy', 'Copies the link']);
  });

  it('Tooltip renders a numeric zero hint', () => {
    const { container } = render(<Tooltip label="Copy" hint={0} />);
    expect(
      container.querySelector('[class*="tooltip__hint"]')?.textContent,
    ).toBe('0');
  });

  it('Tooltip omits an empty string hint', () => {
    const { container } = render(<Tooltip label="Copy" hint="" />);
    expect(container.textContent).toBe('Copy');
  });

  it('Toast message and action label', () => {
    const onAction = vi.fn();
    const { container } = render(
      <Toast
        message={<Msg>Saved</Msg>}
        actionLabel={<Msg>Undo</Msg>}
        onAction={onAction}
      />,
    );
    expect(messages(container)).toEqual(['Saved', 'Undo']);
    click(getByRole('button', 'Undo'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('PopoverNotice title and action labels', () => {
    const { container } = render(
      <PopoverNotice
        title={<Msg>New</Msg>}
        actions={[{ label: <Msg>Got it</Msg> }]}
      >
        Body
      </PopoverNotice>,
    );
    expect(messages(container)).toEqual(['New', 'Got it']);
  });

  it('MenuGroupHeading label', () => {
    const { container } = render(
      <MenuGroupHeading label={<Msg>Recent</Msg>} />,
    );
    expect(messages(container)).toEqual(['Recent']);
  });

  it('TourPoint title and primary action label', () => {
    const onNext = vi.fn();
    vi.useFakeTimers();
    const { container } = render(
      <TourPoint
        title={<Msg>Meet Agents</Msg>}
        primaryAction={{ label: <Msg>Next</Msg>, onClick: onNext }}
      >
        Body
      </TourPoint>,
    );
    expect(container.querySelector('h2')?.textContent).toBe('Meet Agents');
    expect(messages(container)).toEqual(['Meet Agents', 'Next']);
    click(getByRole('button', 'Next'));
    act(() => {
      vi.advanceTimersByTime(POPOVER_TRANSITION_MS + 1);
    });
    expect(onNext).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('PopoverNotice checkboxLabel', () => {
    const { container } = render(
      <PopoverNotice title="New" showCheckbox checkboxLabel={<Msg>Hide</Msg>}>
        Body
      </PopoverNotice>,
    );
    expect(messages(container)).toEqual(['Hide']);
  });

  it('TileButton label', () => {
    const { container } = render(
      <TileButton icon={null} label={<Msg>Call</Msg>} />,
    );
    expect(getByRole('button').textContent).toBe('Call');
    expect(messages(container)).toEqual(['Call']);
  });

  it('FeatureDiscoveryPanel sku, title and description', () => {
    const { container } = render(
      <FeatureDiscoveryPanel
        skuLabel={<Msg>Enterprise</Msg>}
        title={<Msg>Upgrade</Msg>}
        description={<Msg>Get more</Msg>}
      />,
    );
    expect(messages(container)).toEqual(['Enterprise', 'Upgrade', 'Get more']);
  });

  it('AdminPanel beta, enterprise and button labels', () => {
    const { container } = render(
      <AdminPanel
        title="Panel"
        showBeta
        betaLabel={<Msg>Beta</Msg>}
        showEnterpriseLabel
        enterpriseLabel={<Msg>Enterprise</Msg>}
        showButton
        buttonLabel={<Msg>Add</Msg>}
      />,
    );
    expect(messages(container)).toEqual(['Enterprise', 'Beta', 'Add']);
  });

  it('AdminConsoleFooter save and cancel labels', () => {
    const { container } = render(
      <AdminConsoleFooter
        saveLabel={<Msg>Save</Msg>}
        cancelLabel={<Msg>Cancel</Msg>}
      />,
    );
    expect(messages(container)).toEqual(['Save', 'Cancel']);
  });

  it('GlobalBanner message and action label', () => {
    const { container } = render(
      <GlobalBanner message={<Msg>Update</Msg>} actionLabel={<Msg>Go</Msg>} />,
    );
    expect(messages(container)).toEqual(['Update', 'Go']);
  });

  it('RightSidebarHeader title, tag and action label', () => {
    const { container } = render(
      <RightSidebarHeader
        title={<Msg>Thread</Msg>}
        tag={<Msg>Beta</Msg>}
        actionLabel={<Msg>Follow</Msg>}
      />,
    );
    expect(messages(container)).toEqual(['Thread', 'Beta', 'Follow']);
  });

  it('Modal title stays the dialog name when headerLeading is set', () => {
    const { container } = render(
      <Modal
        title={<Msg>Search</Msg>}
        headerLeading={<button type="button">Channels</button>}
      >
        body
      </Modal>,
    );
    const heading = container.querySelector('h2');
    expect(heading?.textContent).toBe('Search');
    expect(heading?.querySelector('[data-testid="msg"]')).not.toBeNull();
    expect(heading?.querySelector('button')).toBeNull();
    expect(
      container.querySelector('[class*="modal-header__leading"] button')
        ?.textContent,
    ).toBe('Channels');
  });

  it('ProfilePopover name, title and built-in copy', () => {
    const { container } = render(
      <ProfilePopover
        avatarSrc="a.png"
        avatarAlt=""
        name={<Msg>Ana</Msg>}
        username="@ana"
        title={<Msg>Engineer</Msg>}
        staff
        staffLabel={<Msg>Staff</Msg>}
        messageLabel={<Msg>Message</Msg>}
      />,
    );
    expect(messages(container)).toEqual([
      'Ana',
      'Engineer',
      'Staff',
      'Message',
    ]);
  });
});
