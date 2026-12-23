import { useState } from 'react';
import { ColorPicker } from '@mattermost/compass-ui/components/color-picker';
import { Divider } from '@mattermost/compass-ui/components/divider';
import styles from '@/styles/library-demo/components.module.scss';

export default function ColorPickerLibrary() {
  const [custom, setCustom] = useState('#7F57D6');
  return (
    <>
      <p
        className={styles['components__subheading']}
        style={{ marginBottom: 'var(--spacing-m)' }}
      >
        A hex field with a swatch that opens a picker: color area, hue slider
        and preset swatches. Sizes match Text Input. Pass your own{' '}
        <code>colors</code> to translate names or change the presets.
      </p>
      <div className={styles['components__settings-demo']}>
        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>
            Default palette
          </h3>
          <ColorPicker label="Label color" defaultValue="#1C58D9" />
        </section>

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>
            Swatch picker (no field)
          </h3>
          <div className={styles['components__settings-stack']}>
            {(['small', 'medium', 'large'] as const).map((swatchSize) => (
              <ColorPicker
                key={swatchSize}
                variant="swatch-picker"
                aria-label={`${swatchSize} swatch picker`}
                swatchSize={swatchSize}
                defaultValue="#1C58D9"
              />
            ))}
          </div>
        </section>

        <Divider />

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>Modes</h3>
          <div className={styles['components__settings-stack']}>
            <ColorPicker
              label="Area and swatches (default)"
              defaultValue="#1C58D9"
            />
            <ColorPicker
              label="Swatches only"
              modes={['swatches']}
              defaultValue="#2F9E5B"
            />
            <ColorPicker
              label="Sliders only"
              modes={['sliders']}
              defaultValue="#D24B4E"
            />
            <ColorPicker
              label="Area only"
              modes={['area']}
              defaultValue="#7F57D6"
            />
            <ColorPicker
              label="All modes"
              modes={['area', 'sliders', 'swatches']}
              defaultValue="#C99A0B"
            />
          </div>
        </section>

        <Divider />

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>
            Swatch sizes
          </h3>
          <div className={styles['components__settings-stack']}>
            {(['small', 'medium', 'large'] as const).map((swatchSize) => (
              <ColorPicker
                key={swatchSize}
                label={`${swatchSize} swatches`}
                modes={['swatches']}
                swatchSize={swatchSize}
                defaultValue="#1C58D9"
              />
            ))}
          </div>
        </section>

        <Divider />

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>Sizes</h3>
          <div className={styles['components__settings-stack']}>
            <ColorPicker label="Small" size="small" defaultValue="#2F9E5B" />
            <ColorPicker label="Medium" size="medium" defaultValue="#2F9E5B" />
            <ColorPicker label="Large" size="large" defaultValue="#2F9E5B" />
          </div>
        </section>

        <Divider />

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>
            Controlled ({custom})
          </h3>
          <ColorPicker
            label="Theme color"
            value={custom}
            onChange={setCustom}
          />
        </section>

        <Divider />

        <section className={styles['components__settings-group']}>
          <h3 className={styles['components__settings-group-label']}>
            Disabled
          </h3>
          <div className={styles['components__settings-stack']}>
            <ColorPicker label="Disabled" disabled defaultValue="#D24B4E" />
            <ColorPicker
              label="One preset disabled"
              defaultValue="#1C58D9"
              colors={[
                { value: '#1C58D9', label: 'Blue' },
                { value: '#D24B4E', label: 'Red', disabled: true },
                { value: '#2F9E5B', label: 'Green' },
              ]}
            />
          </div>
        </section>
      </div>
    </>
  );
}
