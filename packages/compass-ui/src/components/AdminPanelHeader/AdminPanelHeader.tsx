import {
  useRef,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronUpIcon from '@mattermost/compass-icons/components/chevron-up';
import CogOutlineIcon from '@mattermost/compass-icons/components/cog-outline';
import MattermostIcon from '@mattermost/compass-icons/components/mattermost';
import Button from '@/components/Button/Button';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import IconButton from '@/components/IconButton/IconButton';
import Tag from '@/components/Tag/Tag';
import Switch from '@/components/Switch/Switch';
import styles from './AdminPanelHeader.module.scss';

/** Click targets inside the header that handle their own activation. */
const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="menuitem"]',
  '[tabindex]',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ');

/** System Console admin panel expand/collapse (`expandedState` in Figma). */
export type AdminPanelExpandedState = 'collapsed' | 'expanded';

export interface AdminPanelHeaderProps {
  /** Passed to the title `h2` for `aria-labelledby` on the parent panel. */
  titleId: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Trailing accessory actions rendered after Switch / Primary button and before expand. */
  headerActions?: ReactNode;
  iconLeft?: boolean;
  /** Icon for the 44×44 circular pill. Pass `<Icon glyph={<SomeIcon />} />` — AdminPanelHeader provides the correct size via context. */
  leadingIcon?: ReactNode;
  showBeta?: boolean;
  /** Default: "Beta". Accepts translated nodes. */
  betaLabel?: ReactNode;
  showEnterpriseLabel?: boolean;
  /** Default: "Enterprise". Accepts translated nodes. */
  enterpriseLabel?: ReactNode;
  showButton?: boolean;
  /** Default: "Button". Accepts translated nodes. */
  buttonLabel?: ReactNode;
  onButtonClick?: () => void;
  showSwitch?: boolean;
  switchLabel?: ReactNode;
  switchChecked?: boolean;
  defaultSwitchChecked?: boolean;
  onSwitchChange?: (
    checked: boolean,
    event: ChangeEvent<HTMLInputElement>,
  ) => void;
  switchDisabled?: boolean;
  expandable?: boolean;
  isExpanded?: boolean;
  /**
   * Called by the expand button, and by pointer clicks on the non-interactive
   * header area (title, subtitle, padding) when `expandable`. Clicks on the
   * header actions (Switch, Button, `headerActions`, expand button) or on other
   * interactive descendants do not call it.
   */
  onToggleExpand?: () => void;
  /** Accessible name for the expand button while collapsed. Default: "Expand section". */
  expandLabel?: string;
  /** Accessible name for the expand button while expanded. Default: "Collapse section". */
  collapseLabel?: string;
  /** Bottom border under the header row (hidden when expandable and collapsed). */
  showDivider?: boolean;
  className?: string;
}

/**
 * Admin Panel Header is the titled rail for a System Console settings section: optional
 * leading icon, title with optional tags, subtitle, and trailing controls. It is composed
 * inside the [`Admin Panel`](/patterns/admin-panel) pattern whenever that panel has a
 * `title` (Admin Panel may omit the header when it has a body only). Document the header on
 * its own when adjusting anatomy or behaviour.
 */
export default function AdminPanelHeader({
  titleId,
  title,
  subtitle,
  headerActions,
  iconLeft = false,
  leadingIcon,
  showBeta = false,
  betaLabel = 'Beta',
  showEnterpriseLabel = false,
  enterpriseLabel = 'Enterprise',
  showButton = false,
  buttonLabel = 'Button',
  onButtonClick,
  showSwitch = false,
  switchLabel = 'Off',
  switchChecked,
  defaultSwitchChecked,
  onSwitchChange,
  switchDisabled,
  expandable = false,
  isExpanded = false,
  onToggleExpand,
  expandLabel = 'Expand section',
  collapseLabel = 'Collapse section',
  showDivider = true,
  className = '',
}: AdminPanelHeaderProps) {
  const hasActions =
    showSwitch || showButton || headerActions != null || expandable;

  const defaultLeading = <Icon size="20" glyph={<CogOutlineIcon />} />;

  const actionsRef = useRef<HTMLDivElement>(null);
  const toggleOnHeaderClick = expandable && onToggleExpand != null;

  const handleHeaderClick = (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    const target = event.target as Element;
    if (typeof target.closest !== 'function') return;
    if (!event.currentTarget.contains(target)) return;
    if (actionsRef.current?.contains(target)) return;
    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (interactive && event.currentTarget.contains(interactive)) return;
    onToggleExpand?.();
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- header click is a pointer shortcut; keyboard users toggle with the expand button
    <header
      onClick={toggleOnHeaderClick ? handleHeaderClick : undefined}
      className={[
        styles['admin-panel-header'],
        showDivider ? styles['admin-panel-header--divided'] : '',
        toggleOnHeaderClick ? styles['admin-panel-header--expandable'] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')
        .trim()}
    >
      <div className={styles['admin-panel-header__main']}>
        <div className={styles['admin-panel-header__start']}>
          {iconLeft ? (
            <div className={styles['admin-panel-header__leading']} aria-hidden>
              <IconSlotContext.Provider value={{ size: '20' }}>
                {leadingIcon ?? defaultLeading}
              </IconSlotContext.Provider>
            </div>
          ) : null}
          <div className={styles['admin-panel-header__title-stack']}>
            <div className={styles['admin-panel-header__title-row']}>
              <h2 id={titleId} className={styles['admin-panel-header__title']}>
                {title}
              </h2>
              {showEnterpriseLabel ? (
                <Tag
                  label={enterpriseLabel}
                  size="x-small"
                  type="default"
                  leadingIcon={<Icon size="10" glyph={<MattermostIcon />} />}
                />
              ) : null}
              {showBeta ? (
                <Tag label={betaLabel} size="x-small" type="default" />
              ) : null}
            </div>
            {subtitle != null ? (
              <p className={styles['admin-panel-header__subtitle']}>
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        {hasActions ? (
          <div
            ref={actionsRef}
            className={styles['admin-panel-header__actions']}
          >
            {showSwitch ? (
              <Switch
                size="medium"
                checked={switchChecked}
                defaultChecked={defaultSwitchChecked}
                disabled={switchDisabled}
                onChange={(e) => {
                  onSwitchChange?.(e.target.checked, e);
                }}
              >
                {switchLabel}
              </Switch>
            ) : null}
            {showButton ? (
              <Button
                type="button"
                size="medium"
                emphasis="primary"
                onClick={onButtonClick}
              >
                {buttonLabel}
              </Button>
            ) : null}
            {headerActions}
            {expandable ? (
              <IconButton
                type="button"
                style="default"
                size="medium"
                aria-label={isExpanded ? collapseLabel : expandLabel}
                aria-expanded={isExpanded}
                onClick={onToggleExpand}
                icon={
                  <Icon
                    size="20"
                    glyph={isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
                  />
                }
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
