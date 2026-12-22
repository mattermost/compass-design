import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import MobileTimePicker from './MobileTimePicker';

describe('MobileTimePicker', () => {
  it('expands the wheel when a time pill is tapped and reports changes', () => {
    const onChange = vi.fn();
    const { container } = render(
      <MobileTimePicker
        range={{ start: 8 * 60, end: 18 * 60 }}
        onChange={onChange}
      />,
    );

    const startPill = container.querySelector<HTMLButtonElement>(
      'button[aria-label^="Start time"]',
    );
    expect(startPill?.textContent).toContain('8:00 AM');
    expect(startPill?.getAttribute('aria-expanded')).toBe('false');

    click(startPill!);
    expect(startPill?.getAttribute('aria-expanded')).toBe('true');

    const hour9 = [...container.querySelectorAll('button')].find(
      (b) =>
        b.textContent === '9' && b.getAttribute('aria-selected') === 'false',
    );
    click(hour9!);
    expect(onChange).toHaveBeenCalledWith({ start: 9 * 60, end: 18 * 60 });
  });

  it('shows the error message inside an alert', () => {
    const { container } = render(
      <MobileTimePicker
        range={{ start: 18 * 60, end: 8 * 60 }}
        onChange={vi.fn()}
        error="End time must be after start time"
      />,
    );
    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('End time must be after start time');
  });
});
