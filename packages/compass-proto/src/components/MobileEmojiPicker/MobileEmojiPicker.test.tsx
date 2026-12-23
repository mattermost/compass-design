import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import { MobileEmojiPicker } from './index';

describe('MobileEmojiPicker', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<MobileEmojiPicker open={false} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders search input, categories, and emits onEmojiSelect', () => {
    const onEmojiSelect = vi.fn();
    const { container } = render(
      <MobileEmojiPicker open onEmojiSelect={onEmojiSelect} />,
    );

    const search = container.querySelector<HTMLInputElement>(
      'input[placeholder="Search"]',
    );
    expect(search).not.toBeNull();
    expect(
      container.querySelector('[role="dialog"][aria-label="Emoji picker"]'),
    ).not.toBeNull();
    expect(
      container.querySelector(
        '[role="tablist"][aria-label="Emoji categories"]',
      ),
    ).not.toBeNull();

    const thumbsUp = container.querySelector<HTMLButtonElement>(
      'button[aria-label=":+1:"]',
    );
    expect(thumbsUp).not.toBeNull();
    click(thumbsUp!);
    expect(onEmojiSelect).toHaveBeenCalledWith('👍');
  });

  it('filters emojis when defaultQuery is set and shows empty state for no matches', () => {
    const { container } = render(
      <MobileEmojiPicker open defaultQuery="smile" />,
    );
    expect(container.textContent).toContain('Search Results');
    expect(
      container.querySelector('button[aria-label*="smile"]'),
    ).not.toBeNull();

    const { container: emptyContainer } = render(
      <MobileEmojiPicker open defaultQuery="zzzznotanemoji" />,
    );
    expect(emptyContainer.textContent).toContain('No emojis found');

    const { container: medalContainer } = render(
      <MobileEmojiPicker open defaultQuery="medal" />,
    );
    expect(
      medalContainer.querySelector('button[aria-label=":first_place_medal:"]'),
    ).not.toBeNull();
    expect(
      medalContainer.querySelector('button[aria-label=":sports_medal:"]'),
    ).not.toBeNull();
  });

  it('applies selected skin tone to modifier-eligible emojis', () => {
    const onEmojiSelect = vi.fn();
    const { container } = render(
      <MobileEmojiPicker open onEmojiSelect={onEmojiSelect} />,
    );

    const skinToneBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Select skin tone"]',
    );
    click(skinToneBtn!);

    const tone3 = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Skin tone 3"]',
    );
    click(tone3!);

    const thumbsUp = container.querySelector<HTMLButtonElement>(
      'button[aria-label=":+1:"]',
    );
    click(thumbsUp!);
    expect(onEmojiSelect).toHaveBeenCalledWith('👍🏽');

    const handshake = container.querySelector<HTMLButtonElement>(
      'button[aria-label=":handshake:"]',
    );
    click(handshake!);
    expect(onEmojiSelect).toHaveBeenCalledWith('🤝🏽');
  });

  it('renders 11 uniquely labelled category tabs, each with its own 16px icon', () => {
    const { container } = render(<MobileEmojiPicker open />);
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    expect(tabs).toHaveLength(11);
    expect(
      new Set(tabs.map((tab) => tab.getAttribute('aria-label'))).size,
    ).toBe(11);

    const icons = tabs.map(
      (tab) =>
        tab.querySelector('[class*="icon--size-16"] svg')?.innerHTML ?? '',
    );
    expect(icons).not.toContain('');
    expect(new Set(icons).size).toBe(11);
  });

  it('makes only the visible header row interactive and moves focus with it', () => {
    const { container } = render(<MobileEmojiPicker open />);
    const isInert = (selector: string) => {
      let el: HTMLElement | null = container.querySelector(selector);
      while (el) {
        if (el.inert) return true;
        el = el.parentElement;
      }
      return false;
    };
    const search = 'input[placeholder="Search"]';
    const close = 'button[aria-label="Close skin tone picker"]';

    expect([isInert(search), isInert(close)]).toEqual([false, true]);
    click(
      container.querySelector<HTMLButtonElement>(
        'button[aria-label="Select skin tone"]',
      )!,
    );
    expect([isInert(search), isInert(close)]).toEqual([true, false]);
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Default skin tone',
    );
    click(container.querySelector<HTMLButtonElement>(close)!);
    expect([isInert(search), isInert(close)]).toEqual([false, true]);
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Select skin tone',
    );
  });

  it('inerts the hidden tone row when opened after mounting closed', () => {
    const { container, rerender } = render(<MobileEmojiPicker open={false} />);
    rerender(<MobileEmojiPicker open />);

    const isInert = (selector: string) => {
      let el: HTMLElement | null = container.querySelector(selector);
      while (el) {
        if (el.inert) return true;
        el = el.parentElement;
      }
      return false;
    };
    expect(isInert('input[placeholder="Search"]')).toBe(false);
    expect(isInert('button[aria-label="Close skin tone picker"]')).toBe(true);
  });

  it('renders an icon in the skin tone picker close button', () => {
    const { container } = render(<MobileEmojiPicker open />);
    click(
      container.querySelector<HTMLButtonElement>(
        'button[aria-label="Select skin tone"]',
      )!,
    );
    expect(
      container.querySelector(
        'button[aria-label="Close skin tone picker"] svg',
      ),
    ).not.toBeNull();
  });
});
