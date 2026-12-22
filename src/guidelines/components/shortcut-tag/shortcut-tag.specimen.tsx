import {
  ShortcutTag,
  ShortcutTagGroup,
} from '@mattermost/compass-ui/components/shortcut-tag';
import styles from '@/styles/library-demo/components.module.scss';
import local from './shortcut-tag.specimen.module.scss';

const SIZES = ['small', 'medium', 'large'] as const;
const LOCATIONS = ['default', 'tooltips', 'inverted'] as const;

export default function ShortcutTagLibrary() {
  return (
    <>
      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          Locations and sizes
        </h3>
        <div className={styles['components__button-block']}>
          {LOCATIONS.map((location) => (
            <div
              key={location}
              className={[
                local['shortcut-tag-specimen__surface'],
                location === 'tooltips' &&
                  local['shortcut-tag-specimen__surface--tooltips'],
                location === 'inverted' &&
                  local['shortcut-tag-specimen__surface--inverted'],
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {SIZES.map((size) => (
                <div key={size} className={local['shortcut-tag-specimen__row']}>
                  <span className={local['shortcut-tag-specimen__label']}>
                    {location} / {size}
                  </span>
                  <ShortcutTag label="⌘" location={location} size={size} />
                  <ShortcutTag label="Shift" location={location} size={size} />
                  <ShortcutTag label="K" location={location} size={size} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Group</h3>
        <div className={styles['components__row']}>
          <ShortcutTagGroup labels={['Ctrl', 'K']} />
          <ShortcutTagGroup labels={['⌘', 'Shift', 'L']} size="medium" />
          <span
            className={[
              local['shortcut-tag-specimen__surface'],
              local['shortcut-tag-specimen__surface--inverted'],
            ].join(' ')}
          >
            <ShortcutTagGroup
              labels={['Ctrl', 'Alt', 'Up']}
              size="large"
              location="inverted"
            />
          </span>{' '}
        </div>
      </div>
    </>
  );
}
