import { useState, type ReactNode } from 'react';
import ArrowLeftIcon from '@mattermost/compass-icons/components/arrow-left';
import CloseIcon from '@mattermost/compass-icons/components/close';
import CloseCircleIcon from '@mattermost/compass-icons/components/close-circle';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { useOxide } from '../../OxideProvider';
import { cx } from '../../utils/cx';
import { ConnectionDot } from '../ConnectionDot';
import styles from './SearchHeader.module.scss';

export interface SearchHeaderProps {
  value: string;
  onChange: (value: string) => void;
  /** Enter in the field. */
  onSubmit?: (value: string) => void;
  /** Search is gated (slow link / offline): the field is disabled. */
  disabled?: boolean;
  onConnectionClick?: () => void;
  /** Extra content inside the denim, under the field. */
  children?: ReactNode;
}

/**
 * Search tab header: "Search" title over a 40 tall field, "Search messages &
 * files". Android (SearchDenimHeader.kt): while focused or filled the
 * magnifier becomes a back arrow that clears and blurs. iOS (SearchScreen.swift):
 * a capsule field that keeps its magnifier, a clear button, and a Cancel text
 * button beside it while focused or filled.
 */
export default function SearchHeader({
  value,
  onChange,
  onSubmit,
  disabled = false,
  onConnectionClick,
  children,
}: SearchHeaderProps) {
  const { platform } = useOxide();
  const ios = platform === 'ios';
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  const cancel = (field: HTMLElement | null) => {
    onChange('');
    field?.querySelector('input')?.blur();
    setFocused(false);
  };

  return (
    <header
      className={cx(
        styles['search-header'],
        styles[`search-header--${platform}`],
      )}
    >
      <h1 className={styles['search-header__title']}>
        Search
        <ConnectionDot onClick={onConnectionClick} />
      </h1>
      <div className={styles['search-header__row']}>
        <div
          className={cx(
            styles['search-header__field'],
            focused && styles['search-header__field--focused'],
            disabled && styles['search-header__field--disabled'],
          )}
        >
          {active && !ios ? (
            <button
              type="button"
              className={styles['search-header__icon-button']}
              aria-label="Cancel"
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => cancel(event.currentTarget.parentElement)}
            >
              <Icon glyph={<ArrowLeftIcon />} size="24" />
            </button>
          ) : (
            <span className={styles['search-header__icon']}>
              <Icon glyph={<MagnifyIcon />} size={ios ? '20' : '24'} />
            </span>
          )}
          <input
            className={styles['search-header__input']}
            type="search"
            value={value}
            disabled={disabled}
            placeholder="Search messages & files"
            aria-label="Search messages & files"
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                onSubmit?.(value);
              }
            }}
          />
          {value ? (
            <button
              type="button"
              className={styles['search-header__icon-button']}
              aria-label="Clear"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onChange('')}
            >
              <Icon
                glyph={ios ? <CloseCircleIcon /> : <CloseIcon />}
                size={ios ? '20' : '24'}
              />
            </button>
          ) : null}
        </div>
        {ios && active ? (
          <button
            type="button"
            className={styles['search-header__cancel']}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) =>
              cancel(event.currentTarget.parentElement as HTMLElement | null)
            }
          >
            Cancel
          </button>
        ) : null}
      </div>
      {children}
    </header>
  );
}
