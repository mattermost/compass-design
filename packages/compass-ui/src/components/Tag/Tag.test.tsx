import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import { useIconSlotContext } from '@/components/Icon/iconSlot';
import Tag from './Tag';
import styles from './Tag.module.scss';

function IconSlotProbe() {
  const ctx = useIconSlotContext();
  return <span data-slot-size={ctx?.size} />;
}

describe('Tag', () => {
  it('applies the small size modifier by default and provides size 10 via IconSlotContext', () => {
    const { container } = render(
      <Tag label="Attribute" leadingIcon={<IconSlotProbe />} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(styles['tag--size-small'])).toBe(true);
    const probe = container.querySelector('[data-slot-size]');
    expect(probe?.getAttribute('data-slot-size')).toBe('10');
  });

  it('applies the medium size modifier and provides size 12 via IconSlotContext', () => {
    const { container } = render(
      <Tag label="Beta" size="medium" leadingIcon={<IconSlotProbe />} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(styles['tag--size-medium'])).toBe(true);
    const probe = container.querySelector('[data-slot-size]');
    expect(probe?.getAttribute('data-slot-size')).toBe('12');
  });

  it('applies the danger-dim type modifier', () => {
    const { container } = render(<Tag label="Blocked" type="danger-dim" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains(styles['tag--type-danger-dim'])).toBe(true);
  });

  it('forwards object and callback refs to the root span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Tag ref={ref} label="Beta" />);
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);

    const callback = vi.fn();
    render(<Tag ref={callback} label="Beta" />);
    expect(callback).toHaveBeenCalledWith(expect.any(HTMLSpanElement));
  });

  it('passes HTMLAttributes through to the root span and merges className', () => {
    const { container } = render(
      <Tag
        label="Beta"
        data-testid="custom-tag"
        id="tag-1"
        aria-label="Beta status"
        className="extra-class"
      />,
    );
    const root = container.querySelector('[data-testid="custom-tag"]');
    expect(root).toBeInstanceOf(HTMLSpanElement);
    expect(root?.getAttribute('id')).toBe('tag-1');
    expect(root?.getAttribute('aria-label')).toBe('Beta status');
    expect(root?.classList.contains(styles.tag)).toBe(true);
    expect(root?.classList.contains('extra-class')).toBe(true);
  });

  it('sets displayName to Tag', () => {
    expect(Tag.displayName).toBe('Tag');
  });
});
