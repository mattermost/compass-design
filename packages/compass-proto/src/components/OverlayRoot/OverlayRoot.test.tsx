import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { ChannelShell, DeviceFrame, useOverlayRoot } from '../../index';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;
function render(ui: React.ReactElement) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(ui));
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  document.body.innerHTML = '';
});

function Probe({ seen }: { seen: { value?: HTMLElement | null } }) {
  seen.value = useOverlayRoot();
  return null;
}

describe('useOverlayRoot', () => {
  it('is undefined outside a shell', () => {
    const seen: { value?: HTMLElement | null } = { value: null };
    render(<Probe seen={seen} />);
    expect(seen.value).toBeUndefined();
  });

  it('is the ChannelShell frame inside it', () => {
    const seen: { value?: HTMLElement | null } = {};
    render(
      <ChannelShell overlay={<Probe seen={seen} />}>
        <span />
      </ChannelShell>,
    );
    const frame = host!.firstElementChild as HTMLElement;
    expect(seen.value).toBe(frame);
  });

  it('is the DeviceFrame screen inside it', () => {
    const seen: { value?: HTMLElement | null } = {};
    render(
      <DeviceFrame>
        <Probe seen={seen} />
      </DeviceFrame>,
    );
    expect(seen.value).toBeInstanceOf(HTMLElement);
    expect(host!.contains(seen.value as HTMLElement)).toBe(true);
  });
});
