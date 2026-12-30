import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils/render';
import {
  OXIDE_ME,
  OXIDE_POSTS,
  OXIDE_USERS,
  registerOxideMedia,
} from './fixtures/oxideFixtures';
import { OxideProvider, useOxide } from './OxideProvider';

function Platform() {
  return <span>{useOxide().platform}</span>;
}

describe('OxideProvider', () => {
  it('passes the platform down and marks the theme appearance', () => {
    const { container } = render(
      <OxideProvider platform="ios" appearance="dark" sidebarAppearance="light">
        <Platform />
      </OxideProvider>,
    );
    const root = container.querySelector('[data-oxide-platform]');
    expect(root?.getAttribute('data-oxide-platform')).toBe('ios');
    expect(root?.getAttribute('data-oxide-canvas')).toBe('dark');
    expect(root?.getAttribute('data-oxide-sidebar')).toBe('light');
    expect(container.textContent).toBe('ios');
  });

  it('defaults to Android on a light canvas with a dark sidebar', () => {
    const { container } = render(
      <OxideProvider>
        <Platform />
      </OxideProvider>,
    );
    const root = container.querySelector('[data-oxide-platform]');
    expect(root?.getAttribute('data-oxide-canvas')).toBe('light');
    expect(root?.getAttribute('data-oxide-sidebar')).toBe('dark');
    expect(container.textContent).toBe('android');
  });
});

describe('registerOxideMedia', () => {
  it('matches avatar files to users by display name and fills the image post', () => {
    registerOxideMedia({
      avatars: {
        '/src/assets/avatars/Leonard Riley.png': 'leonard.png',
        'Aiko Tan.PNG': 'aiko.png',
        '/x/Nobody.png': 'nobody.png',
      },
      sampleImage: 'mast.jpg',
    });
    expect(OXIDE_ME.avatar).toBe('leonard.png');
    expect(OXIDE_USERS.aiko.avatar).toBe('aiko.png');
    expect(OXIDE_USERS.marco.avatar).toBeUndefined();
    const imagePost = OXIDE_POSTS.find((p) => p.image);
    expect(imagePost?.image?.src).toBe('mast.jpg');
  });
});
