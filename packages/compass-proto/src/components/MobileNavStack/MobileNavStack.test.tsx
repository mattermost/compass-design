import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils/render';
import MobileNavStack from './MobileNavStack';

const renderScreen = (screen: string) => (
  <MobileNavStack screen={screen} order={['list', 'detail']}>
    {(current) => <p>{current} screen</p>}
  </MobileNavStack>
);

describe('MobileNavStack', () => {
  it('renders only the initial screen', () => {
    const { container } = render(renderScreen('list'));
    expect(container.textContent).toContain('list screen');
    expect(container.textContent).not.toContain('detail screen');
  });

  it('keeps the outgoing screen mounted during a transition', () => {
    const { container, rerender } = render(renderScreen('list'));
    rerender(renderScreen('detail'));
    // Both screens are present while the slide runs; the outgoing one is hidden.
    expect(container.textContent).toContain('list screen');
    expect(container.textContent).toContain('detail screen');
    expect(
      container.querySelector('[aria-hidden="true"]')?.textContent,
    ).toContain('list screen');
  });
});
