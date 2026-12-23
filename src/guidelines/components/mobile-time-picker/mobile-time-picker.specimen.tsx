import { useState } from 'react';
import {
  MobileTimePicker,
  type MobileTimeRange,
} from '@mattermost/compass-proto';
import styles from '@/styles/library-demo/components.module.scss';

export default function MobileTimePickerLibrary() {
  const [range, setRange] = useState<MobileTimeRange>({
    start: 8 * 60,
    end: 18 * 60,
  });
  const [range24, setRange24] = useState<MobileTimeRange>({
    start: 9 * 60,
    end: 17 * 60,
  });

  return (
    <>
      <div className={styles['components__button-block']}>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Start / end (12-hour)
          </span>
          <div style={{ width: '100%', maxWidth: 360, padding: 16 }}>
            <MobileTimePicker range={range} onChange={setRange} />
          </div>
        </div>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Start / end (24-hour)
          </span>
          <div style={{ width: '100%', maxWidth: 360, padding: 16 }}>
            <MobileTimePicker range={range24} onChange={setRange24} clock24 />
          </div>
        </div>
      </div>
    </>
  );
}
