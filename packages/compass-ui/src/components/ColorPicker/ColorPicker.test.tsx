import { describe, expect, it, vi } from 'vitest';
import {
  blur,
  click,
  focus,
  getByRole,
  keyDown,
  queryAllByRole,
  render,
  type,
} from '@/test-utils/render';
import ColorPicker, { COLOR_PICKER_DEFAULT_COLORS } from './ColorPicker';
import {
  contrastingTone,
  hexToHsv,
  hsvToHex,
  normalizeHex,
} from './colorUtils';

const colors = [
  { value: '#1C58D9', label: 'Blue' },
  { value: '#D24B4E', label: 'Red', disabled: true },
  { value: '#FFFF00', label: 'Yellow' },
];

function input(container: HTMLElement) {
  return container.querySelector('input[type="text"], input:not([type])')!;
}

function open() {
  click(getByRole('button', 'Choose color'));
}

describe('ColorPicker', () => {
  it('renders a hex field and a swatch button that opens a dialog', () => {
    const { container } = render(
      <ColorPicker label="Color" defaultValue="#1c58d9" />,
    );
    expect((input(container) as HTMLInputElement).value).toBe('#1C58D9');
    const trigger = getByRole('button', 'Choose color');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(queryAllByRole('dialog')).toHaveLength(0);
    open();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getByRole('dialog', 'Color picker')).toBeTruthy();
  });

  it('ships a nine-color default palette shown as presets', () => {
    render(<ColorPicker aria-label="C" />);
    open();
    const dialog = getByRole('dialog', 'Color picker');
    expect(dialog.querySelectorAll('button')).toHaveLength(
      COLOR_PICKER_DEFAULT_COLORS.length,
    );
    expect(COLOR_PICKER_DEFAULT_COLORS).toHaveLength(9);
  });

  it('picks a preset and calls onChange with its value', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorPicker colors={colors} onChange={onChange} />,
    );
    open();
    click(getByRole('button', 'Yellow'));
    expect(onChange).toHaveBeenCalledWith('#FFFF00');
    expect((input(container) as HTMLInputElement).value).toBe('#FFFF00');
  });

  it('disables a single preset', () => {
    render(<ColorPicker colors={colors} />);
    open();
    expect((getByRole('button', 'Red') as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('marks the preset that matches the value (case-insensitive)', () => {
    render(<ColorPicker colors={colors} value="#1c58d9" />);
    open();
    expect(getByRole('button', 'Blue').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(getByRole('button', 'Yellow').getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('adjusts brightness and saturation with arrow keys on the area', () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#FF0000" onChange={onChange} />);
    open();
    const area = getByRole('slider', 'Saturation and brightness');
    keyDown(area, 'ArrowDown');
    expect(onChange).toHaveBeenLastCalledWith('#FC0000');
    keyDown(area, 'ArrowLeft');
    expect(onChange).toHaveBeenLastCalledWith('#FC0303');
  });

  it('changes hue with the slider', () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#FF0000" onChange={onChange} />);
    open();
    type(
      document.querySelector('input[type="range"]') as HTMLInputElement,
      '120',
    );
    expect(onChange).toHaveBeenLastCalledWith('#00FF00');
  });

  it('closes on Escape and returns focus to the swatch', () => {
    render(<ColorPicker />);
    open();
    keyDown(document.body, 'Escape');
    expect(
      getByRole('button', 'Choose color').getAttribute('aria-expanded'),
    ).toBe('false');
    expect(document.activeElement).toBe(getByRole('button', 'Choose color'));
  });

  it('commits a typed 6-digit hex and normalizes shorthand on blur', () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker onChange={onChange} />);
    const field = input(container) as HTMLInputElement;
    type(field, '#1c58d9');
    expect(onChange).toHaveBeenLastCalledWith('#1C58D9');
    type(field, 'abc');
    expect(onChange).toHaveBeenCalledTimes(1);
    focus(field);
    blur(field);
    expect(onChange).toHaveBeenLastCalledWith('#AABBCC');
  });

  it('shows an error for invalid hex and keeps the text', () => {
    const { container } = render(<ColorPicker label="Color" />);
    const field = input(container) as HTMLInputElement;
    type(field, '#12');
    focus(field);
    blur(field);
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(container.textContent).toContain('Enter a valid hex color');
    expect(field.value).toBe('#12');
  });

  it('disables the field and swatch', () => {
    const { container } = render(<ColorPicker disabled />);
    expect((input(container) as HTMLInputElement).disabled).toBe(true);
    expect(
      (getByRole('button', 'Choose color') as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('forwards the ref and root attributes to the root div', () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<ColorPicker ref={ref} data-testid="cp" />);
    expect(ref.current?.getAttribute('data-testid')).toBe('cp');
  });
});

describe('ColorPicker controlled value', () => {
  it('replaces in-progress hex text when the parent value changes', () => {
    const { container, rerender } = render(<ColorPicker value="#1C58D9" />);
    const field = input(container) as HTMLInputElement;
    type(field, '#12');
    expect(field.value).toBe('#12');
    rerender(<ColorPicker value="#D24B4E" />);
    expect(field.value).toBe('#D24B4E');
  });
});

describe('ColorPicker review fixes', () => {
  it('does not let Escape reach a parent keydown handler while open', () => {
    const parent = vi.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={parent}>
        <ColorPicker />
      </div>,
    );
    open();
    keyDown(getByRole('slider', 'Saturation and brightness'), 'Escape');
    expect(parent).not.toHaveBeenCalled();
    expect(
      getByRole('button', 'Choose color').getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('does not open an empty popover', () => {
    render(<ColorPicker modes={['swatches']} colors={[]} />);
    open();
    expect(queryAllByRole('dialog')).toHaveLength(0);
  });

  it('closes the popover when disabled turns on', () => {
    const { rerender } = render(<ColorPicker />);
    open();
    rerender(<ColorPicker disabled />);
    expect(
      (getByRole('button', 'Choose color') as HTMLButtonElement).getAttribute(
        'aria-expanded',
      ),
    ).toBe('false');
  });

  it('normalizes the swatch-picker onChange value', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorPicker
        variant="swatch-picker"
        aria-label="C"
        colors={[{ value: '#abc', label: 'Teal' }]}
        onChange={onChange}
      />,
    );
    click(container.querySelector('input[type="radio"]')!);
    expect(onChange).toHaveBeenCalledWith('#AABBCC');
  });
});

describe('ColorPicker modes', () => {
  const ranges = () => document.querySelectorAll('input[type="range"]');
  const hasArea = () => queryAllByRole('slider', 'Saturation and brightness');

  it('offers area, hue and presets by default', () => {
    render(<ColorPicker />);
    open();
    expect(hasArea()).toHaveLength(1);
    expect(ranges()).toHaveLength(1);
    expect(getByRole('group', 'Preset colors')).toBeTruthy();
  });

  it('swatches only: no area or sliders', () => {
    render(<ColorPicker modes={['swatches']} />);
    open();
    expect(hasArea()).toHaveLength(0);
    expect(ranges()).toHaveLength(0);
    expect(getByRole('group', 'Preset colors')).toBeTruthy();
  });

  it('sliders only: hue, saturation and brightness', () => {
    const onChange = vi.fn();
    render(
      <ColorPicker
        modes={['sliders']}
        defaultValue="#FF0000"
        onChange={onChange}
      />,
    );
    open();
    expect(hasArea()).toHaveLength(0);
    expect(ranges()).toHaveLength(3);
    type(ranges()[2] as HTMLInputElement, '50');
    expect(onChange).toHaveBeenLastCalledWith('#800000');
  });

  it('area plus sliders shows only the hue slider', () => {
    render(<ColorPicker modes={['area', 'sliders']} />);
    open();
    expect(hasArea()).toHaveLength(1);
    expect(ranges()).toHaveLength(1);
  });

  it('applies the swatch size to presets', () => {
    render(<ColorPicker swatchSize="large" />);
    open();
    expect(getByRole('dialog', 'Color picker').className).toContain(
      'swatch-large',
    );
  });
});

describe('ColorPicker swatch-picker variant', () => {
  const colors = [
    { value: '#1C58D9', label: 'Blue' },
    { value: '#D24B4E', label: 'Red', disabled: true },
    { value: '#FFFF00', label: 'Yellow' },
  ];
  const radios = (c: HTMLElement) =>
    Array.from(c.querySelectorAll<HTMLInputElement>('input[type="radio"]'));

  it('renders a named radiogroup with no field or popover trigger', () => {
    const { container } = render(
      <ColorPicker
        variant="swatch-picker"
        aria-label="Label color"
        colors={colors}
      />,
    );
    expect(getByRole('radiogroup', 'Label color')).toBeTruthy();
    expect(radios(container).map((r) => r.getAttribute('aria-label'))).toEqual([
      'Blue',
      'Red',
      'Yellow',
    ]);
    expect(
      container.querySelector('input[type="text"], input:not([type])'),
    ).toBeNull();
    expect(queryAllByRole('button', 'Choose color')).toHaveLength(0);
  });

  it('selects, reports onChange and disables a single swatch', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorPicker
        variant="swatch-picker"
        aria-label="C"
        colors={colors}
        onChange={onChange}
      />,
    );
    click(radios(container)[2]!);
    expect(onChange).toHaveBeenCalledWith('#FFFF00');
    expect(radios(container)[2]!.checked).toBe(true);
    expect(radios(container)[1]!.disabled).toBe(true);
  });

  it('is controlled by value, case-insensitively', () => {
    const { container } = render(
      <ColorPicker
        variant="swatch-picker"
        aria-label="C"
        colors={colors}
        value="#1c58d9"
      />,
    );
    expect(radios(container)[0]!.checked).toBe(true);
  });
});

describe('colorUtils', () => {
  it('normalizes hex', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex(' #aabbcc ')).toBe('#AABBCC');
    expect(normalizeHex('#abcd')).toBeNull();
    expect(normalizeHex('nope')).toBeNull();
  });

  it('picks the legible mark tone by WCAG contrast', () => {
    expect(contrastingTone('#FFFFFF')).toBe('dark');
    expect(contrastingTone('#FFFF00')).toBe('dark');
    expect(contrastingTone('#000000')).toBe('light');
    expect(contrastingTone('#1C58D9')).toBe('light');
  });

  it('round-trips hex through HSV', () => {
    for (const hex of ['#FF0000', '#1C58D9', '#2F9E5B', '#FFFFFF', '#000000']) {
      expect(hsvToHex(hexToHsv(hex)!)).toBe(hex);
    }
    expect(hexToHsv('nope')).toBeNull();
  });
});
