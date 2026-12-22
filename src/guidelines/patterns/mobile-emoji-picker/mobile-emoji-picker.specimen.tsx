import { useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { DeviceFrame, MobileEmojiPicker } from '@mattermost/compass-proto';

export default function MobileEmojiPickerSpecimen() {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button emphasis="primary" onClick={() => setOpen(true)}>
          Open Emoji Picker
        </Button>
        {selected && (
          <span style={{ fontSize: '14px' }}>Last selected: {selected}</span>
        )}
      </div>

      <DeviceFrame insetContent={false} statusBarStyle="dark">
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundColor: 'var(--center-channel-bg)',
          }}
        >
          <MobileEmojiPicker
            open={open}
            onClose={() => setOpen(false)}
            onEmojiSelect={(emoji) => {
              setSelected(emoji);
              setOpen(false);
            }}
          />
        </div>
      </DeviceFrame>
    </div>
  );
}
