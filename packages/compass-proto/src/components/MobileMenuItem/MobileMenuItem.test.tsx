import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import MobileMenuItem from './MobileMenuItem';

describe('MobileMenuItem switch variant', () => {
  it('renders switch semantics and toggles on row click', () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <MobileMenuItem
        label="Working day"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    const row = container.querySelector('[role="switch"]');
    expect(row).not.toBeNull();
    expect(row?.getAttribute('aria-checked')).toBe('false');

    click(row!);
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('reflects checked state and does not toggle when disabled', () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <MobileMenuItem
        label="Working day"
        checked
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );

    const row = container.querySelector('[role="switch"]');
    expect(row?.getAttribute('aria-checked')).toBe('true');

    click(row!);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('has no switch semantics without checked', () => {
    const { container } = render(<MobileMenuItem label="Profile" />);
    expect(container.querySelector('[role="switch"]')).toBeNull();
  });
});
