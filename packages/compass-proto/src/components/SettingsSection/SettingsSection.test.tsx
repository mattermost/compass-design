import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import SettingsSection from './SettingsSection';

describe('SettingsSection', () => {
  it('shows summary + Edit while collapsed and expands on Edit', () => {
    const onEdit = vi.fn();
    const { container } = render(
      <SettingsSection
        title="Working hours"
        description="Weekdays, 8:00 AM - 6:00 PM"
        editable
        onEdit={onEdit}
      />,
    );

    expect(container.textContent).toContain('Weekdays, 8:00 AM - 6:00 PM');
    const edit = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Edit Working hours"]',
    );
    expect(edit).not.toBeNull();
    click(edit!);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('renders editor content and Save/Cancel when expanded', () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    const { container } = render(
      <SettingsSection
        title="Working hours"
        expanded
        editable
        onEdit={vi.fn()}
        onSave={onSave}
        onCancel={onCancel}
      >
        <p>Editor fields</p>
      </SettingsSection>,
    );

    expect(container.textContent).toContain('Editor fields');
    const save = [...container.querySelectorAll('button')].find(
      (b) => b.textContent === 'Save',
    );
    const cancel = [...container.querySelectorAll('button')].find(
      (b) => b.textContent === 'Cancel',
    );
    click(save!);
    click(cancel!);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
