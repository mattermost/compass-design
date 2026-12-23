import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import SendIcon from '@mattermost/compass-icons/components/send';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import Button from '@/components/Button/Button';
import type { ButtonSize } from '@/components/Button/Button';
import { BUTTON_ICON_SIZES } from '@/components/Button/buttonSizes';
import Icon from '@/components/Icon/Icon';
import IconButton from '@/components/IconButton/IconButton';
import type { IconButtonSize } from '@/components/IconButton/IconButton';
import { click, keyDown, render } from '@/test-utils/render';
import SplitButton from './SplitButton';
import SplitButtonTrigger from './SplitButtonTrigger';
import SplitIconButton from './SplitIconButton';

describe('SplitButton', () => {
  it('renders a role="group" container with passed attributes', () => {
    const { container } = render(
      <SplitButton aria-label="Send actions" data-testid="send-split">
        <Button>Send</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const group = container.firstElementChild as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Send actions');
    expect(group.getAttribute('data-testid')).toBe('send-split');
    expect(group.className).toMatch(/split-button--emphasis-primary/);
    expect(group.className).toMatch(/split-button--size-medium/);
  });

  it('keeps role="group" when host passes a conflicting role', () => {
    const { container } = render(
      <SplitButton role="toolbar">
        <Button>Send</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    expect(container.firstElementChild?.getAttribute('role')).toBe('group');
  });

  it('propagates variant props to child Button via context', () => {
    const { container } = render(
      <SplitButton
        emphasis="secondary"
        size="small"
        appearance="inverted"
        compact
        destructive
      >
        <Button>Delete</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const [primary] = container.querySelectorAll('button');
    expect(primary.className).toMatch(/button--emphasis-secondary/);
    expect(primary.className).toMatch(/button--size-small/);
    expect(primary.className).toMatch(/button--appearance-inverted/);
    expect(primary.className).toMatch(/button--compact/);
    expect(primary.className).toMatch(/button--destructive/);
  });

  it('propagates variant props to child Button with asChild', () => {
    const { container } = render(
      <SplitButton emphasis="tertiary" size="large" disabled>
        <Button asChild>
          <a href="/send">Send</a>
        </Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const anchor = container.querySelector('a')!;
    expect(anchor.className).toMatch(/button--emphasis-tertiary/);
    expect(anchor.className).toMatch(/button--size-large/);
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
  });

  it('lets explicit child Button props override context', () => {
    const { container } = render(
      <SplitButton emphasis="primary" size="medium">
        <Button emphasis="tertiary" size="small">
          Send
        </Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const [primary] = container.querySelectorAll('button');
    expect(primary.className).toMatch(/button--emphasis-tertiary/);
    expect(primary.className).toMatch(/button--size-small/);
  });

  it('disables both segments when group disabled is true', () => {
    const { container } = render(
      <SplitButton disabled>
        <Button>Send</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const buttons = container.querySelectorAll('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(true);
  });

  it('keeps the trigger enabled by default when the primary Button is loading', () => {
    const { container } = render(
      <SplitButton>
        <Button loading>Sending</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(primary.getAttribute('aria-busy')).toBe('true');
    expect(trigger.disabled).toBe(false);
    expect(primary.querySelector('[class*="spinner"]')).not.toBeNull();
  });

  it('disables the trigger when disableTriggerWhileLoading is true and primary is loading', () => {
    const { container } = render(
      <SplitButton disableTriggerWhileLoading>
        <Button loading>Sending</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(trigger.disabled).toBe(true);
  });

  it('propagates loading from SplitButton to the primary Button without disabling the trigger by default', () => {
    const { container } = render(
      <SplitButton loading>
        <Button>Sending</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(primary.getAttribute('aria-busy')).toBe('true');
    expect(trigger.disabled).toBe(false);
    expect(primary.querySelector('[class*="spinner"]')).not.toBeNull();
  });

  it('keeps the trigger enabled by default when SplitIconButton primary IconButton is loading', () => {
    const { container } = render(
      <SplitIconButton aria-label="Send actions">
        <IconButton
          loading
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger aria-label="Send options" />
      </SplitIconButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(trigger.disabled).toBe(false);
  });

  it('disables the trigger in SplitIconButton when disableTriggerWhileLoading is true', () => {
    const { container } = render(
      <SplitIconButton aria-label="Send actions" disableTriggerWhileLoading>
        <IconButton
          loading
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger aria-label="Send options" />
      </SplitIconButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(trigger.disabled).toBe(true);
  });

  it.each<ButtonSize>(['x-small', 'small', 'medium', 'large'])(
    'sizes the trigger chevron to match Button size "%s"',
    (size) => {
      const { container } = render(
        <SplitButton size={size}>
          <Button leadingIcon={<Icon glyph={<SendIcon />} />}>Send</Button>
          <SplitButtonTrigger />
        </SplitButton>,
      );
      const trigger = container.querySelectorAll('button')[1];
      const iconEl = trigger.querySelector('[class*="icon--size-"]');
      expect(iconEl?.className).toMatch(
        new RegExp(`icon--size-${BUTTON_ICON_SIZES[size]}`),
      );
    },
  );
});

describe('SplitButtonTrigger', () => {
  it('renders an icon-only button with menu ARIA attributes and default label', () => {
    const { container } = render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    expect(trigger.type).toBe('button');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-label')).toBe('More options');
    expect(trigger.hasAttribute('data-active')).toBe(false);
    expect(trigger.querySelector('[class*="button__label"]')).toBeNull();
  });

  it('maps open to aria-expanded and active visual state', () => {
    const { container } = render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger open aria-label="More send options" />
      </SplitButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-label')).toBe('More send options');
    expect(trigger.getAttribute('data-active')).toBe('true');
    expect(trigger.className).toMatch(/split-button__trigger--active/);
  });

  it('triggers onClick on ArrowDown when closed and ignores ArrowDown when open', () => {
    const onClick = vi.fn();
    const { container, rerender } = render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger open={false} onClick={onClick} />
      </SplitButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    keyDown(trigger, 'ArrowDown');
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger open onClick={onClick} />
      </SplitButton>,
    );
    keyDown(trigger, 'ArrowDown');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not trigger click on ArrowDown when host onKeyDown prevents default', () => {
    const onClick = vi.fn();
    const { container } = render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger
          onClick={onClick}
          onKeyDown={(e) => e.preventDefault()}
        />
      </SplitButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    keyDown(trigger, 'ArrowDown');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('blocks onClick and ArrowDown when aria-disabled="true"', () => {
    const onClick = vi.fn();
    const { container } = render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger aria-disabled="true" onClick={onClick} />
      </SplitButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    trigger.click();
    keyDown(trigger, 'ArrowDown');
    expect(onClick).not.toHaveBeenCalled();

    const { container: iconContainer } = render(
      <SplitIconButton>
        <IconButton icon={<Icon glyph={<PlusIcon />} />} aria-label="Add" />
        <SplitButtonTrigger aria-disabled="true" onClick={onClick} />
      </SplitIconButton>,
    );
    const iconTrigger = iconContainer.querySelectorAll('button')[1];
    iconTrigger.click();
    keyDown(iconTrigger, 'ArrowDown');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('supports a custom icon prop', () => {
    const { container } = render(
      <SplitButton>
        <Button>Add</Button>
        <SplitButtonTrigger
          icon={<Icon glyph={<PlusIcon data-testid="custom-icon" />} />}
        />
      </SplitButton>,
    );
    expect(
      container.querySelector('[data-testid="custom-icon"]'),
    ).not.toBeNull();
  });

  it('forwards ref to the focusable button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <SplitButton>
        <Button>Send</Button>
        <SplitButtonTrigger ref={ref} />
      </SplitButton>,
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    ref.current?.focus();
    expect(document.activeElement).toBe(ref.current);
  });
});

describe('SplitIconButton', () => {
  it('renders a role="group" container and propagates IconButton variants', () => {
    const { container } = render(
      <SplitIconButton
        aria-label="Call actions"
        size="small"
        appearance="inverted"
        padding="compact"
        destructive
      >
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
        />
        <SplitButtonTrigger aria-label="Call options" />
      </SplitIconButton>,
    );
    const group = container.firstElementChild as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Call actions');
    expect(group.className).toMatch(/split-icon-button--appearance-inverted/);
    expect(group.className).toMatch(/split-icon-button--destructive/);

    const [primary, trigger] = container.querySelectorAll('button');
    for (const btn of [primary, trigger]) {
      expect(btn.className).toMatch(/icon-button--size-small/);
      expect(btn.className).toMatch(/icon-button--style-inverted/);
      expect(btn.className).toMatch(/icon-button--padding-compact/);
      expect(btn.className).toMatch(/icon-button--destructive/);
    }
  });

  it('maps open on SplitButtonTrigger to IconButton active state', () => {
    const onTriggerClick = vi.fn();
    const { container } = render(
      <SplitIconButton>
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
        />
        <SplitButtonTrigger
          open
          aria-label="Call options"
          onClick={onTriggerClick}
        />
      </SplitIconButton>,
    );
    const trigger = container.querySelectorAll('button')[1];
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('data-active')).toBe('true');
    expect(trigger.className).toMatch(/icon-button--active/);

    click(trigger);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
  });

  it('disables both segments when group disabled is true', () => {
    const { container } = render(
      <SplitIconButton disabled>
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
        />
        <SplitButtonTrigger />
      </SplitIconButton>,
    );
    const [primary, trigger] = container.querySelectorAll('button');
    expect(primary.disabled).toBe(true);
    expect(trigger.disabled).toBe(true);
  });

  it('omits emphasis classes when emphasis prop is not provided', () => {
    const { container } = render(
      <SplitIconButton aria-label="Call actions">
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
        />
        <SplitButtonTrigger />
      </SplitIconButton>,
    );
    const group = container.firstElementChild as HTMLElement;
    expect(group.className).not.toMatch(/split-icon-button--has-emphasis/);
    expect(group.className).not.toMatch(/split-icon-button--emphasis-/);
  });

  it.each(['primary', 'secondary', 'tertiary'] as const)(
    'applies emphasis="%s" surface classes alongside destructive and inverted',
    (emphasis) => {
      const { container } = render(
        <SplitIconButton
          aria-label="Send actions"
          emphasis={emphasis}
          appearance="inverted"
          destructive
        >
          <IconButton
            aria-label="Send message"
            icon={<Icon glyph={<SendIcon />} />}
          />
          <SplitButtonTrigger aria-label="Send options" />
        </SplitIconButton>,
      );
      const group = container.firstElementChild as HTMLElement;
      expect(group.className).toMatch(/split-icon-button--has-emphasis/);
      expect(group.className).toMatch(
        new RegExp(`split-icon-button--emphasis-${emphasis}`),
      );
      expect(group.className).toMatch(/split-icon-button--appearance-inverted/);
      expect(group.className).toMatch(/split-icon-button--destructive/);
    },
  );

  it.each<[IconButtonSize, string]>([
    ['x-small', '12'],
    ['small', '16'],
    ['medium', '16'],
    ['large', '16'],
  ])(
    'sizes the trigger chevron for IconButton size "%s"',
    (size, chevronSize) => {
      const { container } = render(
        <SplitIconButton size={size}>
          <IconButton
            aria-label="Start call"
            icon={<Icon glyph={<PhoneIcon />} />}
          />
          <SplitButtonTrigger />
        </SplitIconButton>,
      );
      const trigger = container.querySelectorAll('button')[1];
      const iconEl = trigger.querySelector('[class*="icon--size-"]');
      expect(iconEl?.className).toMatch(
        new RegExp(`icon--size-${chevronSize}`),
      );
    },
  );

  it('shows loading spinner only on the primary IconButton and keeps the trigger enabled by default', () => {
    const { container } = render(
      <SplitIconButton aria-label="Call actions" loading>
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
        />
        <SplitButtonTrigger aria-label="More call options" />
      </SplitIconButton>,
    );
    const [primary, trigger] = Array.from(container.querySelectorAll('button'));
    expect(primary.disabled).toBe(false);
    expect(primary.getAttribute('aria-disabled')).toBe('true');
    expect(primary.getAttribute('aria-busy')).toBe('true');
    expect(trigger.disabled).toBe(false);
    expect(trigger.hasAttribute('aria-disabled')).toBe(false);
    expect(primary.querySelector('[class*="spinner"]')).not.toBeNull();
    expect(trigger.querySelector('[class*="spinner"]')).toBeNull();
    expect(trigger.querySelector('[class*="icon--size-"]')).not.toBeNull();
  });

  it('lets an explicit loading={false} on the child override group loading', () => {
    const { container: btnContainer } = render(
      <SplitButton loading>
        <Button loading={false}>Send</Button>
        <SplitButtonTrigger />
      </SplitButton>,
    );
    const primaryBtn = btnContainer.querySelectorAll('button')[0];
    expect(primaryBtn.disabled).toBe(false);
    expect(primaryBtn.hasAttribute('aria-disabled')).toBe(false);

    const { container: iconContainer } = render(
      <SplitIconButton loading>
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
          loading={false}
        />
        <SplitButtonTrigger />
      </SplitIconButton>,
    );
    const primaryIconBtn = iconContainer.querySelectorAll('button')[0];
    expect(primaryIconBtn.disabled).toBe(false);
    expect(primaryIconBtn.hasAttribute('aria-disabled')).toBe(false);
  });

  it('forwards refs on SplitButton and SplitIconButton group containers', () => {
    const buttonGroupRef = createRef<HTMLDivElement>();
    const iconGroupRef = createRef<HTMLDivElement>();
    render(
      <>
        <SplitButton ref={buttonGroupRef}>
          <Button>Send</Button>
          <SplitButtonTrigger />
        </SplitButton>
        <SplitIconButton ref={iconGroupRef}>
          <IconButton
            aria-label="Start call"
            icon={<Icon glyph={<PhoneIcon />} />}
          />
          <SplitButtonTrigger />
        </SplitIconButton>
      </>,
    );
    expect(buttonGroupRef.current?.getAttribute('role')).toBe('group');
    expect(iconGroupRef.current?.getAttribute('role')).toBe('group');
  });

  it('suppresses trailingIcon on a Button inside SplitButton', () => {
    const { container } = render(
      <SplitButton aria-label="Start call actions">
        <Button
          leadingIcon={<span data-testid="leading-icon" />}
          trailingIcon={<span data-testid="trailing-icon" />}
        >
          Start call
        </Button>
        <SplitButtonTrigger aria-label="More call options" />
      </SplitButton>,
    );
    expect(
      container.querySelector('[data-testid="leading-icon"]'),
    ).toBeTruthy();
    expect(container.querySelector('[data-testid="trailing-icon"]')).toBeNull();
  });
});
