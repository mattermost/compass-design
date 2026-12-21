import { TypingIndicator } from '@mattermost/compass-ui/components/typing-indicator';
import styles from '@/styles/library-demo/components.module.scss';

export default function TypingIndicatorLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>With label</span>
        <TypingIndicator label="Alice is typing" />
        <TypingIndicator label="Alice and Bob are typing" />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Dots only</span>
        <TypingIndicator />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Medium</span>
        <TypingIndicator label="Alice is typing" size="medium" />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Small</span>
        <TypingIndicator label="Alice is typing" size="small" />
      </div>
      <div
        className={styles['components__button-row']}
        style={{
          background: 'var(--sidebar-header-bg)',
          padding: 'var(--spacing-s) var(--spacing-m)',
          borderRadius: 'var(--radius-s)',
        }}
      >
        <span
          className={styles['components__instance-label']}
          style={{ color: 'var(--sidebar-text)' }}
        >
          Inverted
        </span>
        <TypingIndicator
          label="Agent is working"
          size="small"
          appearance="inverted"
        />
        <TypingIndicator size="small" appearance="inverted" />
      </div>
    </div>
  );
}
