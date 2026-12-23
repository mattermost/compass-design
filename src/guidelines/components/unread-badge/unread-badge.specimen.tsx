import { UnreadBadge } from '@mattermost/compass-ui/components/unread-badge';
import styles from '@/styles/library-demo/components.module.scss';

export default function UnreadBadgeLibrary() {
  return (
    <>
      <div className={styles['components__button-block']}>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>
            Sidebar sizes
          </span>
          <UnreadBadge size="6" location="sidebar" />
          <UnreadBadge size="8" location="sidebar" />
        </div>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Content sizes
          </span>
          <UnreadBadge size="6" location="content" />
          <UnreadBadge size="8" location="content" />
        </div>
      </div>
    </>
  );
}
