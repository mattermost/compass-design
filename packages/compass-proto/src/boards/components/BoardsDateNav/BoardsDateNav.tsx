import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import { cx } from '../../utils/cx';
import styles from './BoardsDateNav.module.scss';

export interface BoardsDateNavProps {
  /** The unit a step moves by, for the buttons' names: "Previous month". */
  unit: string;
  /** -1 for back, 1 for forward. */
  onStep?: (direction: -1 | 1) => void;
  /** "Today" was pressed. */
  onToday?: () => void;
}

/**
 * Previous, Today and Next (the plugin's `.boards-calendar__nav` and
 * `.boards-timeline__nav`).
 */
export function BoardsDateNav({ unit, onStep, onToday }: BoardsDateNavProps) {
  return (
    <div
      className={styles['boards-date-nav']}
      role="group"
      aria-label="Change the range shown"
    >
      <WithTooltip label={`Previous ${unit}`}>
        <IconButton
          size="small"
          padding="compact"
          icon={<Icon glyph={<ChevronLeftIcon />} />}
          onClick={() => onStep?.(-1)}
        />
      </WithTooltip>
      <Button
        emphasis="dim"
        size="small"
        compact
        className={styles['boards-date-nav__today']}
        onClick={onToday}
      >
        Today
      </Button>
      <WithTooltip label={`Next ${unit}`}>
        <IconButton
          size="small"
          padding="compact"
          icon={<Icon glyph={<ChevronRightIcon />} />}
          onClick={() => onStep?.(1)}
        />
      </WithTooltip>
    </div>
  );
}

export interface BoardsScaleSwitchProps<T extends string> {
  /** Names the group, e.g. "Calendar scale". */
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
}

/**
 * The calendar's Month / Week and the timeline's Week / Month / Quarter
 * (the plugin's `.boards-calendar__scale`): pressed buttons in an outlined
 * group.
 */
export function BoardsScaleSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: BoardsScaleSwitchProps<T>) {
  return (
    <div
      className={styles['boards-date-nav__scale']}
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cx(styles['boards-date-nav__scale-button'])}
          aria-pressed={option.value === value}
          disabled={disabled}
          onClick={() => onChange?.(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
