import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import SettingsSidebar from './SettingsSidebar';

describe('SettingsSidebar', () => {
  it('renders groups, marks the active item, and reports selection', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <SettingsSidebar
        activeId="availability"
        onSelect={onSelect}
        groups={[
          {
            items: [
              { id: 'notifications', label: 'Notifications' },
              { id: 'availability', label: 'Availability', newBadge: true },
            ],
          },
          {
            heading: 'PLUGIN PREFERENCES',
            items: [{ id: 'calls', label: 'Calls' }],
          },
        ]}
      />,
    );

    expect(container.textContent).toContain('PLUGIN PREFERENCES');
    const active = container.querySelector('[aria-current="page"]');
    expect(active?.textContent).toContain('Availability');
    expect(active?.textContent).toContain('New');

    const calls = [...container.querySelectorAll('button')].find((b) =>
      b.textContent.includes('Calls'),
    );
    click(calls!);
    expect(onSelect).toHaveBeenCalledWith('calls');
  });
});
