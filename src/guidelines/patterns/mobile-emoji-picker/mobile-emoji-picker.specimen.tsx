import { useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { DeviceFrame, MobileEmojiPicker } from '@mattermost/compass-proto';
import styles from './mobile-emoji-picker.specimen.module.scss';

export default function MobileEmojiPickerSpecimen() {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className={styles['mep-specimen']}>
      <DeviceFrame insetContent={false} statusBarStyle="dark">
        <div className={styles['mep-specimen__device']}>
          <div className={styles['mep-specimen__device-body']}>
            <Button emphasis="primary" onClick={() => setOpen(true)}>
              Open Emoji Picker
            </Button>
            {selected && (
              <p className={styles['mep-specimen__device-copy']}>
                Last selected: {selected}
              </p>
            )}
          </div>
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
