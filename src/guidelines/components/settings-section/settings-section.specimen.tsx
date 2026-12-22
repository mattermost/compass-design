import { useState } from 'react';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { SettingsSection } from '@mattermost/compass-proto';
import styles from '@/styles/library-demo/components.module.scss';

export default function SettingsSectionLibrary() {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState('Leonard Riley');
  const [draft, setDraft] = useState(name);

  return (
    <>
      <div className={styles['components__button-block']}>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Editable section
          </span>
          <div style={{ width: '100%', maxWidth: 640 }}>
            <SettingsSection
              title="Display name"
              description={name}
              expanded={expanded}
              editable
              onEdit={() => {
                setDraft(name);
                setExpanded(true);
              }}
              onSave={() => {
                setName(draft);
                setExpanded(false);
              }}
              onCancel={() => setExpanded(false)}
            >
              <TextInput
                label="Display name"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </SettingsSection>
            <SettingsSection
              title="Share last active time"
              description="On"
              onEdit={() => undefined}
            />
          </div>
        </div>
      </div>
    </>
  );
}
