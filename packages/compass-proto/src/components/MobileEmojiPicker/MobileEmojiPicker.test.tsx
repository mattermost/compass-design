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
});
