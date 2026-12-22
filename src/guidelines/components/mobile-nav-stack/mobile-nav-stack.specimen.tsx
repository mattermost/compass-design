import { useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { MobileNavStack } from '@mattermost/compass-proto';
import styles from '@/styles/library-demo/components.module.scss';

const SCREENS: Record<string, string> = {
  list: 'List — pick a row to push',
  detail: 'Detail — pushed from List',
  edit: 'Edit — pushed from Detail',
};

function ScreenPanel({ label }: { label: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        fontSize: 'var(--font-size-200)',
        color: 'var(--center-channel-color)',
        background: 'var(--center-channel-bg)',
      }}
    >
      {label}
    </div>
  );
}

export default function MobileNavStackLibrary() {
  const [screen, setScreen] = useState('list');

  return (
    <>
      <div className={styles['components__button-block']}>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Push / pop (List → Detail → Edit)
          </span>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <Button
              size="small"
              emphasis={screen === 'detail' ? 'primary' : 'secondary'}
              onClick={() => setScreen('detail')}
            >
              Push Detail
            </Button>
            <Button
              size="small"
              emphasis={screen === 'edit' ? 'primary' : 'secondary'}
              onClick={() => setScreen('edit')}
            >
              Push Edit
            </Button>
            <Button
              size="small"
              emphasis="secondary"
              onClick={() => setScreen('list')}
            >
              Pop to List
            </Button>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              maxWidth: 360,
              height: 240,
              border: '1px solid rgba(var(--center-channel-color-rgb), 0.12)',
              borderRadius: 'var(--radius-m)',
              overflow: 'hidden',
            }}
          >
            <MobileNavStack screen={screen} order={['list', 'detail', 'edit']}>
              {(current) => <ScreenPanel label={SCREENS[current] ?? current} />}
            </MobileNavStack>
          </div>
        </div>
      </div>
    </>
  );
}
