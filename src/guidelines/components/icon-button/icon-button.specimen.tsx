/* eslint-disable jsx-a11y/anchor-has-content -- asChild replaces empty anchor children with icon anatomy */
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import {
  type IconButtonPadding,
  type IconButtonSize,
  type IconButtonStyle,
  IconButton,
} from '@mattermost/compass-ui/components/icon-button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import styles from '@/styles/library-demo/components.module.scss';

const SIZES: IconButtonSize[] = ['x-small', 'small', 'medium', 'large'];

const MATRIX_ROWS: {
  label: string;
  padding: IconButtonPadding;
  rounded: boolean;
}[] = [
  { label: 'Default', padding: 'default', rounded: false },
  { label: 'Compact', padding: 'compact', rounded: false },
  { label: 'Rounded', padding: 'default', rounded: true },
];

function IconButtonPermutationGrid({
  surfaceStyle,
  destructive,
  disabled,
}: {
  surfaceStyle: IconButtonStyle;
  destructive: boolean;
  disabled: boolean;
}) {
  const cellClass = [
    styles['components__button-variant-matrix__cell'],
    styles['components__button-variant-matrix__cell--icon'],
  ].join(' ');

  return (
    <div className={styles['components__button-variant-matrix']}>
      <div className={styles['components__button-variant-matrix__head']}>
        <span
          className={styles['components__button-variant-matrix__corner']}
          aria-hidden
        />
        {SIZES.map((size) => (
          <span
            key={size}
            className={
              styles['components__button-variant-matrix__size-heading']
            }
          >
            {size}
          </span>
        ))}
      </div>
      {MATRIX_ROWS.map((row) => (
        <div
          key={row.label}
          className={styles['components__button-variant-matrix__row']}
        >
          <span
            className={
              styles['components__button-variant-matrix__emphasis-label']
            }
          >
            {row.label}
          </span>
          {SIZES.map((size) => (
            <div key={size} className={cellClass}>
              <IconButton
                aria-label={`${row.label}, ${size}`}
                style={surfaceStyle}
                destructive={destructive}
                disabled={disabled}
                size={size}
                padding={row.padding}
                rounded={row.rounded}
                icon={<Icon glyph={<GlobeIcon />} />}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function IconButtonLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <p className={styles['components__paragraph']}>
        Prop matrix for visual testing: each row is padding or shape mode
        (Default, Compact, Rounded), columns are sizes (12 icon buttons per
        section). Toggled, count, and unread badge are shown separately below.
      </p>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Default</h3>
        <IconButtonPermutationGrid
          surfaceStyle="default"
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Destructive</h3>
        <IconButtonPermutationGrid
          surfaceStyle="default"
          destructive
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Disabled</h3>
        <IconButtonPermutationGrid
          surfaceStyle="default"
          destructive={false}
          disabled
        />
      </div>

      <div className={styles['components__button-surface--inverted']}>
        <div className={styles['components__section']}>
          <h3 className={styles['components__section-title']}>Inverted</h3>
          <IconButtonPermutationGrid
            surfaceStyle="inverted"
            destructive={false}
            disabled={false}
          />
        </div>

        <div className={styles['components__section']}>
          <h3 className={styles['components__section-title']}>
            Inverted Destructive
          </h3>
          <IconButtonPermutationGrid
            surfaceStyle="inverted"
            destructive
            disabled={false}
          />
        </div>

        <div className={styles['components__section']}>
          <h3 className={styles['components__section-title']}>
            Inverted Disabled
          </h3>
          <IconButtonPermutationGrid
            surfaceStyle="inverted"
            destructive={false}
            disabled
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Loading</h3>
        <div className={styles['components__button-row']}>
          {SIZES.map((size) => (
            <IconButton
              key={size}
              aria-label={`Loading, ${size}`}
              size={size}
              loading
              icon={<Icon glyph={<GlobeIcon />} />}
            />
          ))}
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Count</h3>
        <div className={styles['components__button-row']}>
          <IconButton
            aria-label="12 notifications, X-Small"
            count={12}
            icon={<Icon glyph={<GlobeIcon />} />}
            size="x-small"
          />
          <IconButton
            aria-label="48 notifications, Small"
            count={48}
            icon={<Icon glyph={<GlobeIcon />} />}
            size="small"
          />
          <IconButton
            aria-label="425 notifications, Medium"
            count={425}
            icon={<Icon glyph={<GlobeIcon />} />}
          />
          <IconButton
            aria-label="9 notifications, Large"
            count={9}
            icon={<Icon glyph={<GlobeIcon />} />}
            size="large"
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Unread badge</h3>
        <div className={styles['components__button-row']}>
          <IconButton
            aria-label="Unread, X-Small"
            icon={<Icon glyph={<GlobeIcon />} />}
            size="x-small"
            unreadBadge
          />
          <IconButton
            aria-label="Unread, Small"
            icon={<Icon glyph={<GlobeIcon />} />}
            size="small"
            unreadBadge
          />
          <IconButton
            aria-label="Unread, Medium"
            icon={<Icon glyph={<GlobeIcon />} />}
            unreadBadge
          />
          <IconButton
            aria-label="Unread, Large"
            icon={<Icon glyph={<GlobeIcon />} />}
            size="large"
            unreadBadge
          />
          <IconButton
            aria-label="Unread, toggled"
            icon={<Icon glyph={<GlobeIcon />} />}
            toggled
            unreadBadge
          />
          <IconButton
            aria-label="Unread with count"
            count={3}
            icon={<Icon glyph={<GlobeIcon />} />}
            unreadBadge
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          Inverted — count & badge
        </h3>
        <div
          className={[
            styles['components__button-row'],
            styles['components__button-row--inverted-bg'],
          ].join(' ')}
        >
          <IconButton
            aria-label="Inverted with count"
            count={7}
            icon={<Icon glyph={<GlobeIcon />} />}
            style="inverted"
          />
          <IconButton
            aria-label="Inverted with unread badge"
            icon={<Icon glyph={<GlobeIcon />} />}
            style="inverted"
            unreadBadge
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Menu</h3>
        <div className={styles['components__button-row']}>
          {SIZES.map((size) => (
            <IconButton
              key={size}
              aria-label={`Menu, ${size}`}
              aria-expanded={false}
              size={size}
              menu
              icon={<Icon glyph={<GlobeIcon />} />}
            />
          ))}
          <IconButton
            aria-label="Menu open, Medium"
            aria-expanded
            menu
            active
            icon={<Icon glyph={<GlobeIcon />} />}
          />
          <IconButton
            aria-label="Menu compact, Medium"
            aria-expanded={false}
            menu
            padding="compact"
            icon={<Icon glyph={<GlobeIcon />} />}
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>As links</h3>
        <div className={styles['components__button-row']}>
          <IconButton
            asChild
            aria-label="Open settings"
            icon={<Icon glyph={<GlobeIcon />} />}
          >
            <a href="#settings" />
          </IconButton>
          <IconButton
            asChild
            aria-label="Unavailable"
            icon={<Icon glyph={<GlobeIcon />} />}
            disabled
          >
            <a href="#disabled" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
