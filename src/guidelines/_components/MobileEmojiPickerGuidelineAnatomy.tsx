import { MobileEmojiPicker } from '@mattermost/compass-proto';
import AnatomyStage from '@/guidelines/_components/AnatomyStage';
import styles from './MobileEmojiPickerGuidelineAnatomy.module.scss';

/**
 * Mobile Emoji Picker — anatomy preview on the shared AnatomyStage surface.
 */
export function MobileEmojiPickerAnatomyStage() {
  return (
    <AnatomyStage
      style={{
        margin: '0 auto var(--spacing-m)',
        padding: 0,
        overflow: 'hidden',
      }}
    >
      <div className={styles['mobile-emoji-picker-anatomy__frame']}>
        <MobileEmojiPicker open />
      </div>
    </AnatomyStage>
  );
}
