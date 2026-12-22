import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils/render';
import ShortcutTag, { ShortcutTagGroup } from './ShortcutTag';

describe('ShortcutTag', () => {
  it('renders a <kbd> element with default size and location classes', () => {
    const { container } = render(<ShortcutTag label="K" />);
    const kbd = container.querySelector('kbd');
    expect(kbd).not.toBeNull();
    expect(kbd?.textContent).toBe('K');
    expect(kbd?.className).toContain('shortcut-tag__key--size-small');
    expect(kbd?.className).toContain('shortcut-tag__key--location-default');
  });

  it('renders ReactNode labels such as translated elements', () => {
    const { container } = render(
      <ShortcutTag label={<span data-testid="intl-key">Ctrl</span>} />,
    );
    const kbd = container.querySelector('kbd');
    expect(kbd?.querySelector('[data-testid="intl-key"]')?.textContent).toBe(
      'Ctrl',
    );
  });

  it('applies size and location modifiers including inverted', () => {
    const { container } = render(
      <ShortcutTag label="Shift" size="medium" location="inverted" />,
    );
    const kbd = container.querySelector('kbd');
    expect(kbd?.className).toContain('shortcut-tag__key--size-medium');
    expect(kbd?.className).toContain('shortcut-tag__key--location-inverted');
  });

  it('forwards ref to the <kbd> element', () => {
    const ref = createRef<HTMLElement>();
    render(<ShortcutTag ref={ref} label="⌘" />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('KBD');
  });

  it('passes through HTML attributes and merges className', () => {
    const { container } = render(
      <ShortcutTag
        label="K"
        id="shortcut-k"
        data-testid="shortcut-tag"
        aria-label="Key K"
        className="custom-key"
      />,
    );
    const kbd = container.querySelector('kbd');
    expect(kbd?.id).toBe('shortcut-k');
    expect(kbd?.getAttribute('data-testid')).toBe('shortcut-tag');
    expect(kbd?.getAttribute('aria-label')).toBe('Key K');
    expect(kbd?.className).toContain('custom-key');
    expect(kbd?.className).toContain('shortcut-tag__key');
  });
});

describe('ShortcutTagGroup', () => {
  it('renders all labels including ReactNodes and forwards size and location', () => {
    const { container } = render(
      <ShortcutTagGroup
        labels={[<span key="ctrl">Ctrl</span>, 'Shift', 'K']}
        size="medium"
        location="inverted"
      />,
    );
    const kbds = Array.from(container.querySelectorAll('kbd'));
    expect(kbds.map((el) => el.textContent)).toEqual(['Ctrl', 'Shift', 'K']);
    for (const kbd of kbds) {
      expect(kbd.className).toContain('shortcut-tag__key--size-medium');
      expect(kbd.className).toContain('shortcut-tag__key--location-inverted');
    }
  });

  it('forwards ref and passes through HTML attributes to the root <span>', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <ShortcutTagGroup
        ref={ref}
        labels={['⌘', 'K']}
        id="shortcut-group"
        data-testid="shortcut-group-test"
        className="custom-group"
      />,
    );
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe('shortcut-group');
    expect(ref.current?.getAttribute('data-testid')).toBe(
      'shortcut-group-test',
    );
    expect(ref.current?.className).toContain('custom-group');
    expect(ref.current?.className).toContain('shortcut-tag-group');
  });
});
