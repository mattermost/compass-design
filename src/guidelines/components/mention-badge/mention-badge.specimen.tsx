import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MentionBadge } from '@mattermost/compass-ui/components/mention-badge';
import styles from '@/styles/library-demo/components.module.scss';

export default function MentionBadgeLibrary() {
  return (
    <>
      <div className={styles['components__button-block']}>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>Sidebar</span>
          <MentionBadge count={1} location="sidebar" size="small" />
          <MentionBadge count={22} location="sidebar" size="small" />
          <MentionBadge count={100} location="sidebar" size="small" />
        </div>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>
            Sidebar Medium
          </span>
          <MentionBadge count={1} location="sidebar" size="medium" />
          <MentionBadge count={22} location="sidebar" size="medium" />
          <MentionBadge count={100} location="sidebar" size="medium" />
        </div>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>
            Sidebar Large
          </span>
          <MentionBadge count={1} location="sidebar" size="large" />
          <MentionBadge count={22} location="sidebar" size="large" />
          <MentionBadge count={100} location="sidebar" size="large" />
        </div>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Menu Item
          </span>
          <MentionBadge count={1} location="menu-item" size="small" />
          <MentionBadge count={22} location="menu-item" size="medium" />
          <MentionBadge count={100} location="menu-item" size="large" />
        </div>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>Content</span>
          <MentionBadge count={1} location="content" size="small" />
          <MentionBadge count={22} location="content" size="medium" />
          <MentionBadge count={100} location="content" size="large" />
        </div>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>
            Sidebar Plain
          </span>
          <MentionBadge count={1} location="sidebar-plain" size="small" />
          <MentionBadge count={22} location="sidebar-plain" size="medium" />
          <MentionBadge count={100} location="sidebar-plain" size="large" />
        </div>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>Urgent</span>
          <MentionBadge count={1} location="sidebar" size="small" urgent />
          <MentionBadge count={22} location="sidebar" size="medium" urgent />
          <MentionBadge count={100} location="sidebar" size="large" urgent />
        </div>
        <div
          className={`${styles['components__button-row']} ${styles['components__button-row--inverted-bg']}`}
        >
          <span className={styles['components__instance-label']}>
            Leading Icon
          </span>
          <MentionBadge
            count={1}
            size="small"
            leadingIcon={<Icon glyph={<PencilOutlineIcon />} />}
          />
          <MentionBadge
            count={22}
            size="medium"
            leadingIcon={<Icon glyph={<PencilOutlineIcon />} />}
          />
          <MentionBadge
            count={100}
            size="large"
            leadingIcon={<Icon glyph={<PencilOutlineIcon />} />}
          />
        </div>
      </div>
    </>
  );
}
