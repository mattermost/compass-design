import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils/render';
import TypingIndicator from './TypingIndicator';

describe('TypingIndicator', () => {
  it('shows the visible label and hides the dots from assistive tech', () => {
    const { container } = render(<TypingIndicator label="Alice is typing" />);
    const root = container.firstElementChild!;
    expect(root.getAttribute('role')).toBe('status');
    expect(root.textContent).toBe('Alice is typing');
    expect(root.querySelector('[aria-hidden="true"]')!.children).toHaveLength(
      3,
    );
  });

  it('announces typingLabel when there is no label', () => {
    const { container } = render(<TypingIndicator />);
    expect(container.firstElementChild!.textContent).toBe('Typing');
  });

  it('accepts ReactNode for label', () => {
    const { container } = render(
      <TypingIndicator label={<strong>Alice</strong>} />,
    );
    expect(container.querySelector('strong')!.textContent).toBe('Alice');
  });

  it('applies the small size modifier only when requested', () => {
    const { container, rerender } = render(<TypingIndicator />);
    expect(container.firstElementChild!.className).not.toContain('--small');
    rerender(<TypingIndicator size="small" />);
    expect(container.firstElementChild!.className).toContain('--small');
  });

  it('applies the inverted appearance modifier only when requested', () => {
    const { container, rerender } = render(<TypingIndicator />);
    expect(container.firstElementChild!.className).not.toContain('--inverted');
    rerender(<TypingIndicator appearance="inverted" />);
    expect(container.firstElementChild!.className).toContain('--inverted');
  });

  it('drops the live region and hint when aria-hidden marks it decorative', () => {
    const { container } = render(<TypingIndicator aria-hidden />);
    const root = container.firstElementChild!;
    expect(root.getAttribute('role')).toBeNull();
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.textContent).toBe('');
  });

  it('merges className and keeps the host role override out of the way', () => {
    const { container } = render(<TypingIndicator className="host" />);
    expect(container.firstElementChild!.classList).toContain('host');
  });
});
