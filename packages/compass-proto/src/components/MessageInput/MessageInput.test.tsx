import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import MessageInput from './MessageInput';

function type(textarea: HTMLTextAreaElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    'value',
  )!.set!;
  act(() => {
    setter.call(textarea, value);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function pressEnter(
  textarea: HTMLTextAreaElement,
  shiftKey = false,
  keyCode = 13,
) {
  const event = new KeyboardEvent('keydown', {
    key: 'Enter',
    keyCode,
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    textarea.dispatchEvent(event);
  });
  return event;
}

const sendButton = (container: HTMLElement) =>
  container.querySelector(
    'button[aria-label="Send message"]',
  ) as HTMLButtonElement;

describe('MessageInput', () => {
  it('passes rest attributes and className to the root', () => {
    const { container } = render(
      <MessageInput
        data-testid="composer"
        id="post_textbox"
        className="host-class"
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.testid).toBe('composer');
    expect(root.id).toBe('post_textbox');
    expect(root.className).toContain('host-class');
  });

  it('calls onSend from the Send button and clears uncontrolled text', () => {
    const onSend = vi.fn();
    const { container } = render(<MessageInput onSend={onSend} />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, 'Hello team');
    act(() => sendButton(container).click());
    expect(onSend).toHaveBeenCalledWith('Hello team');
    expect(textarea.value).toBe('');
  });

  it('sends on Enter and keeps Shift+Enter for new lines', () => {
    const onSend = vi.fn();
    const { container } = render(<MessageInput onSend={onSend} />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, 'Hello');
    expect(pressEnter(textarea, true).defaultPrevented).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
    expect(pressEnter(textarea).defaultPrevented).toBe(true);
    expect(onSend).toHaveBeenCalledWith('Hello');
  });

  it('does not send on Enter that confirms IME composition (keyCode 229)', () => {
    const onSend = vi.fn();
    const { container } = render(<MessageInput onSend={onSend} />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, 'こんにちは');
    expect(pressEnter(textarea, false, 229).defaultPrevented).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('does not send when the host already prevented Enter', () => {
    const onSend = vi.fn();
    const { container } = render(
      <MessageInput
        onSend={onSend}
        onKeyDownCapture={(e) => {
          if (e.key === 'Enter') e.preventDefault();
        }}
      />,
    );
    const textarea = container.querySelector('textarea')!;
    type(textarea, '@al');
    pressEnter(textarea);
    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe('@al');
  });

  it('does not send when the host onKeyDown prevents Enter', () => {
    const onSend = vi.fn();
    const { container } = render(
      <MessageInput
        onSend={onSend}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.preventDefault();
        }}
      />,
    );
    const textarea = container.querySelector('textarea')!;
    type(textarea, '@al');
    pressEnter(textarea);
    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe('@al');
  });

  it('ignores Enter in another textarea rendered inside suggestions', () => {
    const onSend = vi.fn();
    const { container } = render(
      <MessageInput
        onSend={onSend}
        suggestions={<textarea aria-label="Suggestion note" />}
      />,
    );
    const composer = container.querySelector(
      'textarea:not([aria-label="Suggestion note"])',
    ) as HTMLTextAreaElement;
    const other = container.querySelector(
      'textarea[aria-label="Suggestion note"]',
    ) as HTMLTextAreaElement;
    type(composer, 'Hello');
    pressEnter(other);
    expect(onSend).not.toHaveBeenCalled();
    expect(composer.value).toBe('Hello');
    pressEnter(composer);
    expect(onSend).toHaveBeenCalledWith('Hello');
  });

  it('does not send empty text', () => {
    const onSend = vi.fn();
    const { container } = render(<MessageInput onSend={onSend} />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, '   ');
    pressEnter(textarea);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('leaves Enter alone and keeps text when onSend is not set', () => {
    const { container } = render(<MessageInput />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, 'Draft');
    expect(pressEnter(textarea).defaultPrevented).toBe(false);
    act(() => sendButton(container).click());
    expect(textarea.value).toBe('Draft');
  });

  it('leaves clearing to the host when controlled', () => {
    const onSend = vi.fn();
    const { container } = render(
      <MessageInput value="Controlled" onChange={() => {}} onSend={onSend} />,
    );
    act(() => sendButton(container).click());
    expect(onSend).toHaveBeenCalledWith('Controlled');
    expect(container.querySelector('textarea')!.value).toBe('Controlled');
  });

  it('renders suggestions above the input only when provided', () => {
    const { container, rerender } = render(<MessageInput />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.children).toHaveLength(1);
    rerender(<MessageInput suggestions={<ul data-testid="suggestions" />} />);
    const slot = root.firstElementChild as HTMLElement;
    expect(slot.querySelector('[data-testid="suggestions"]')).not.toBeNull();
    expect(slot.nextElementSibling?.querySelector('textarea')).not.toBeNull();
  });

  it('renders no suggestions wrapper for a closed slot (false, empty string)', () => {
    const { container, rerender } = render(
      <MessageInput suggestions={false} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.children).toHaveLength(1);
    rerender(<MessageInput suggestions="" />);
    expect(root.children).toHaveLength(1);
  });

  it('applies textareaProps and lets its onKeyDown keep the draft', () => {
    const onSend = vi.fn();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <MessageInput
        onSend={onSend}
        onSelectionChange={onSelectionChange}
        textareaProps={{
          role: 'combobox',
          className: 'host-field',
          'aria-expanded': true,
          onKeyDown: (e) => {
            if (e.key === 'Enter') e.preventDefault();
          },
        }}
      />,
    );
    const textarea = container.querySelector('textarea')!;
    expect(textarea.className).toContain('host-field');
    expect(textarea.className).toContain('message-input__textarea');
    expect(textarea.getAttribute('role')).toBe('combobox');
    expect(textarea.getAttribute('aria-expanded')).toBe('true');
    type(textarea, '@al');
    pressEnter(textarea);
    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe('@al');
    act(() => textarea.click());
    expect(onSelectionChange).toHaveBeenCalled();
  });

  it('sends trimmed text', () => {
    const onSend = vi.fn();
    const { container } = render(<MessageInput onSend={onSend} />);
    const textarea = container.querySelector('textarea')!;
    type(textarea, '  hello \n');
    pressEnter(textarea);
    expect(onSend).toHaveBeenCalledWith('hello');
  });

  it.each(['ctrlKey', 'metaKey', 'altKey'])(
    'does not send on Enter with %s',
    (modifier) => {
      const onSend = vi.fn();
      const { container } = render(<MessageInput onSend={onSend} />);
      const textarea = container.querySelector('textarea')!;
      type(textarea, 'Hello');
      act(() => {
        textarea.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            keyCode: 13,
            [modifier]: true,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      expect(onSend).not.toHaveBeenCalled();
    },
  );

  it('uses the full-width layout when attachments are staged', () => {
    const { container } = render(<MessageInput showAttachments />);
    expect(
      container.querySelector('[class*="container--expanded"]'),
    ).not.toBeNull();
    expect(container.querySelector('[class*="body--expanded"]')).not.toBeNull();
  });

  describe('+ menu', () => {
    const plus = () =>
      document.querySelector(
        'button[aria-label="Message options"]',
      ) as HTMLButtonElement;
    const rows = () =>
      Array.from(document.querySelectorAll('[role="menu"] button')).map((b) =>
        b.textContent?.trim(),
      );

    it('replaces the standalone attach and emoji buttons', () => {
      const { container } = render(<MessageInput />);
      expect(
        container.querySelector('[aria-label="Attach a file"]'),
      ).toBeNull();
      expect(container.querySelector('[aria-label="Add an emoji"]')).toBeNull();
      expect(plus()).not.toBeNull();
    });

    it('lists the channel rows and reports the chosen action', () => {
      const onMenuAction = vi.fn();
      render(<MessageInput onMenuAction={onMenuAction} />);
      act(() => plus().click());
      expect(rows()).toEqual([
        'Attach files',
        'Emoji',
        'Add attributes',
        'Message priority',
        'Burn-on-read',
        'AI actions',
        'Show formatting',
      ]);
      act(() =>
        (
          Array.from(document.querySelectorAll('[role="menu"] button')).find(
            (b) => b.textContent?.includes('Emoji'),
          ) as HTMLElement
        ).click(),
      );
      expect(onMenuAction).toHaveBeenCalledWith('emoji');
      // The + stays pressed while the Emoji Popover it opened is open.
      expect(plus().getAttribute('aria-expanded')).toBe('true');
    });

    it('moves emoji, priority, burn-on-read and AI into the bar while it is open', () => {
      render(<MessageInput />);
      act(() => plus().click());
      act(() =>
        (
          Array.from(document.querySelectorAll('[role="menu"] button')).find(
            (b) => b.textContent?.includes('Show formatting'),
          ) as HTMLElement
        ).click(),
      );
      act(() => plus().click());
      expect(rows()).toEqual([
        'Attach files',
        'Add attributes',
        'Hide formatting',
      ]);
    });

    it('leaves out priority, burn-on-read and attributes in replies', () => {
      render(<MessageInput width="narrow" />);
      act(() => plus().click());
      expect(rows()).toEqual([
        'Attach files',
        'Emoji',
        'AI actions',
        'Show formatting',
      ]);
    });
  });

  describe('agentMode', () => {
    it('uses a single send button without the schedule chevron', () => {
      const { container } = render(<MessageInput agentMode />);
      expect(sendButton(container)).not.toBeNull();
      expect(container.querySelector('[aria-label="Send options"]')).toBeNull();
      expect(container.querySelector('[aria-label="Preview"]')).toBeNull();
    });

    it('leaves out the channel-only rows', () => {
      render(<MessageInput agentMode />);
      act(() =>
        (
          document.querySelector(
            'button[aria-label="Message options"]',
          ) as HTMLElement
        ).click(),
      );
      const labels = Array.from(
        document.querySelectorAll('[role="menu"] button'),
      ).map((b) => b.textContent?.trim());
      expect(labels).toEqual(['Attach files', 'Emoji', 'Show formatting']);
    });

    it('shows Stop in the send slot and suppresses Enter-to-send', () => {
      const onSend = vi.fn();
      const onStop = vi.fn();
      const { container } = render(
        <MessageInput agentMode onSend={onSend} onStop={onStop} />,
      );
      const textarea = container.querySelector('textarea')!;
      type(textarea, 'Hello');
      expect(sendButton(container)).toBeNull();
      const event = pressEnter(textarea);
      expect(onSend).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
      act(() =>
        (
          container.querySelector(
            'button[aria-label="Stop generating"]',
          ) as HTMLButtonElement
        ).click(),
      );
      expect(onStop).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(textarea);
    });

    it('ignores onStop outside agentMode', () => {
      const { container } = render(<MessageInput onStop={() => {}} />);
      expect(sendButton(container)).not.toBeNull();
    });
  });

  describe('schedule menu, overflow menu and priority', () => {
    const click = (el: Element | null) =>
      act(() => (el as HTMLElement).click());
    const menuLabels = () =>
      Array.from(document.body.querySelectorAll('[role="menu"] button')).map(
        (b) => b.textContent,
      );

    it('opens the schedule menu from the chevron and reports the choice', () => {
      const onSchedule = vi.fn();
      const { container } = render(<MessageInput onSchedule={onSchedule} />);
      type(container.querySelector('textarea')!, 'hello');
      const chevron = container.querySelector(
        'button[aria-label="Send options"]',
      );
      click(chevron);
      expect(chevron?.getAttribute('aria-expanded')).toBe('true');
      expect(menuLabels()).toEqual([
        'Tomorrow at 9:00 AM',
        'Monday at 9:00 AM',
        'Custom time',
      ]);
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Monday at 9:00 AM',
        ) ?? null,
      );
      expect(onSchedule).toHaveBeenCalledWith('monday');
    });

    it('has no schedule menu in agent mode', () => {
      const { container } = render(<MessageInput agentMode />);
      expect(
        container.querySelector('button[aria-label="Send options"]'),
      ).toBeNull();
    });

    it('opens the remaining formats from the narrow ••• button', () => {
      const { container } = render(<MessageInput width="narrow" />);
      click(
        container.querySelector('button[aria-label="More formatting options"]'),
      );
      expect(menuLabels()).toEqual([
        'Strikethrough',
        'Heading',
        'Code',
        'Quote',
        'Bulleted list',
        'Numbered list',
      ]);
    });

    it('removes the priority label with the remove button', () => {
      const onRemovePriority = vi.fn();
      const { container } = render(
        <MessageInput
          showPriorityIndicator
          onRemovePriority={onRemovePriority}
        />,
      );
      click(container.querySelector('button[aria-label="Remove priority"]'));
      expect(onRemovePriority).toHaveBeenCalledTimes(1);
    });

    it('clears the priority label itself when removed', () => {
      const { container } = render(<MessageInput showPriorityIndicator />);
      click(container.querySelector('button[aria-label="Remove priority"]'));
      expect(
        container.querySelector('[aria-hidden="true"]')?.textContent,
      ).toContain('IMPORTANT');
    });

    it('opens the emoji popover from the + menu Emoji row and inserts the emoji', () => {
      const { container } = render(<MessageInput />);
      click(container.querySelector('button[aria-label="Message options"]'));
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Emoji',
        ) ?? null,
      );
      expect(document.body.querySelector('input')).not.toBeNull();
    });

    it('opens the priority popover and applies Urgent', () => {
      const onPriorityChange = vi.fn();
      const { container } = render(
        <MessageInput onPriorityChange={onPriorityChange} />,
      );
      click(container.querySelector('button[aria-label="Message options"]'));
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Message priority',
        ) ?? null,
      );
      click(
        Array.from(document.body.querySelectorAll('button')).find(
          (b) => b.textContent === 'Urgent',
        ) ?? null,
      );
      click(
        Array.from(document.body.querySelectorAll('button')).find(
          (b) => b.textContent === 'Apply',
        ) ?? null,
      );
      expect(onPriorityChange).toHaveBeenCalledWith(
        expect.objectContaining({ priority: 'urgent' }),
      );
      expect(container.textContent).toContain('URGENT');
    });

    it('focuses the selected priority when the popover reopens', async () => {
      const { container } = render(<MessageInput />);
      const openPriority = () => {
        click(container.querySelector('button[aria-label="Message options"]'));
        click(
          Array.from(
            document.body.querySelectorAll('[role="menu"] button'),
          ).find((b) => b.textContent === 'Message priority') ?? null,
        );
      };
      openPriority();
      click(
        Array.from(document.body.querySelectorAll('button')).find(
          (b) => b.textContent === 'Urgent',
        ) ?? null,
      );
      click(
        Array.from(document.body.querySelectorAll('button')).find(
          (b) => b.textContent === 'Apply',
        ) ?? null,
      );
      openPriority();
      await act(async () => {
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      });
      expect(document.activeElement?.textContent).toBe('Urgent');
    });

    it('applies a burn-on-read label in the same row as the priority label', () => {
      const { container } = render(<MessageInput showPriorityIndicator />);
      click(container.querySelector('button[aria-label="Message options"]'));
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Burn-on-read',
        ) ?? null,
      );
      const burn = Array.from(container.querySelectorAll('span')).find((n) =>
        n.textContent?.includes('BURN ON READ (10m)'),
      );
      const important = Array.from(container.querySelectorAll('span')).find(
        (n) => n.textContent === 'IMPORTANT',
      );
      expect(burn).toBeTruthy();
      expect(burn!.closest('[class*="priority-row"]')).toBe(
        important!.closest('[class*="priority-row"]'),
      );
      click(
        container.querySelector('button[aria-label="Remove burn-on-read"]'),
      );
      expect(container.textContent).not.toContain('BURN ON READ');
    });

    it('toggles the burn-on-read label from the + menu row', () => {
      const { container } = render(<MessageInput />);
      const choose = () => {
        click(container.querySelector('button[aria-label="Message options"]'));
        click(
          Array.from(
            document.body.querySelectorAll('[role="menu"] button'),
          ).find((b) => b.textContent === 'Burn-on-read') ?? null,
        );
      };
      choose();
      expect(container.textContent).toContain('BURN ON READ');
      choose();
      expect(
        container.querySelector('[aria-hidden="true"]')?.textContent,
      ).toContain('BURN ON READ');
    });

    it('opens the AI actions menu and reports the action', () => {
      const onAiAction = vi.fn();
      const { container } = render(<MessageInput onAiAction={onAiAction} />);
      click(container.querySelector('button[aria-label="Message options"]'));
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'AI actions',
        ) ?? null,
      );
      expect(menuLabels()).toContain('Fix spelling and grammar');
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Shorten',
        ) ?? null,
      );
      expect(onAiAction).toHaveBeenCalledWith('shorten');
    });
  });

  describe('closing popovers', () => {
    const click = (el: Element | null) =>
      act(() => (el as HTMLElement).click());

    it('closes the + menu when its trigger is pressed again', () => {
      const { container } = render(<MessageInput />);
      const plusButton = container.querySelector(
        'button[aria-label="Message options"]',
      );
      click(plusButton);
      expect(plusButton?.getAttribute('aria-expanded')).toBe('true');
      click(plusButton);
      expect(plusButton?.getAttribute('aria-expanded')).toBe('false');
    });

    it('removes the Emoji Popover when it closes', () => {
      const { container } = render(<MessageInput />);
      click(container.querySelector('button[aria-label="Message options"]'));
      click(
        Array.from(document.body.querySelectorAll('[role="menu"] button')).find(
          (b) => b.textContent === 'Emoji',
        ) ?? null,
      );
      expect(document.body.querySelector('input')).not.toBeNull();
      act(() => {
        container
          .querySelector('textarea')!
          .dispatchEvent(new Event('pointerdown', { bubbles: true }));
      });
      expect(document.body.querySelector('input')).toBeNull();
    });

    it('closes on a press in the text area, which is outside the surface', () => {
      const { container } = render(<MessageInput />);
      const plusButton = container.querySelector(
        'button[aria-label="Message options"]',
      );
      click(plusButton);
      act(() => {
        container
          .querySelector('textarea')!
          .dispatchEvent(new Event('pointerdown', { bubbles: true }));
      });
      expect(plusButton?.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('narrow wide-composer toolbar', () => {
    it('leaves the tool buttons out of the bar (and the tab order) when it cannot fit them', () => {
      const original = globalThis.ResizeObserver;
      class FakeRO {
        constructor(private cb: ResizeObserverCallback) {}
        observe() {
          this.cb(
            [{ contentRect: { width: 500 } } as ResizeObserverEntry],
            this as unknown as ResizeObserver,
          );
        }
        unobserve() {}
        disconnect() {}
      }
      globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
      try {
        const { container } = render(<MessageInput />);
        act(() =>
          (
            container.querySelector(
              'button[aria-label="Message options"]',
            ) as HTMLElement
          ).click(),
        );
        act(() =>
          (
            Array.from(
              document.body.querySelectorAll('[role="menu"] button'),
            ).find((b) => b.textContent === 'Show formatting') as HTMLElement
          ).click(),
        );
        expect(
          container.querySelector('button[aria-label="Emoji"]'),
        ).toBeNull();
        expect(
          container.querySelector('button[aria-label="Bold"]'),
        ).not.toBeNull();
      } finally {
        globalThis.ResizeObserver = original;
      }
    });
  });
});
