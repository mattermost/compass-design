import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Tag } from '@mattermost/compass-ui/components/tag';
import styles from './SettingsSection.module.scss';

export interface SettingsSectionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  title: ReactNode;
  /** Plain-text title for the Edit button's aria-label. Defaults to `title` when it is a string. */
  titleText?: string;
  /** Show a NEW tag after the title (e.g. until the section is first opened). */
  newBadge?: boolean;
  /** Summary line shown under the title while collapsed. */
  description?: ReactNode;
  expanded?: boolean;
  /** Row click expands (pointer shortcut; the Edit button is the keyboard path). */
  editable?: boolean;
  onEdit?: () => void;
  /** When provided, a Save/Cancel actions row renders under the editor. */
  onSave?: () => void;
  onCancel?: () => void;
  saveDisabled?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
  editLabel?: string;
  /** Editor content shown in the expanded panel. */
  children?: ReactNode;
}

/**
 * Collapsible settings section: a summary row (title + description, Edit on
 * hover) that expands in place into a panel with editor content and optional
 * Save/Cancel actions. Summary and panel share one grid cell so the swap
 * animates without moving the title.
 */
export default function SettingsSection({
  title,
  titleText,
  newBadge = false,
  description,
  expanded = false,
  editable = false,
  onEdit,
  onSave,
  onCancel,
  saveDisabled = false,
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  editLabel = 'Edit',
  children,
  onClick,
  ...rest
}: SettingsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);

  // Bring the editor into view when it opens, and keep keyboard focus: the
  // summary or the panel turns inert while it holds focus (Edit/Save/Cancel),
  // which would otherwise drop focus out of the section.
  const prevExpanded = useRef(expanded);
  useEffect(() => {
    if (expanded) sectionRef.current?.scrollIntoView({ block: 'nearest' });
    if (prevExpanded.current === expanded) return;
    prevExpanded.current = expanded;
    if (expanded) {
      const target =
        panelRef.current?.querySelector<HTMLElement>('[role="switch"]') ??
        panelRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select, textarea, a[href]',
        );
      target?.focus();
    } else {
      editRef.current?.focus();
    }
  }, [expanded]);

  const titleNode = (
    <>
      {title}
      {newBadge && (
        <Tag label="New" type="success" casing="all-caps" size="x-small" />
      )}
    </>
  );
  const editAriaLabel =
    `Edit ${titleText ?? (typeof title === 'string' ? title : '')}`.trim();
  const showPanel = expanded || children != null || onSave !== undefined;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (editable && !expanded) onEdit?.();
  };

  return (
    // Row click is a pointer shortcut; the Edit button is the keyboard path.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      ref={sectionRef}
      {...rest}
      onClick={handleClick}
      className={[
        styles['settings-section'],
        editable && styles['settings-section--editable'],
        expanded && styles['settings-section--expanded'],
        rest.className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles['settings-section__stack']}>
        <div className={styles['settings-section__summary']} inert={expanded}>
          <h3 className={styles['settings-section__title']}>{titleNode}</h3>
          <Button
            ref={editRef}
            emphasis="quaternary"
            size="small"
            className={styles['settings-section__edit']}
            leadingIcon={<Icon glyph={<PencilOutlineIcon />} size="16" />}
            aria-label={editAriaLabel}
            aria-expanded={expanded}
            onClick={(e) => {
              e.stopPropagation();
              if (!expanded) onEdit?.();
            }}
          >
            {editLabel}
          </Button>
          {description != null && (
            <p className={styles['settings-section__description']}>
              {description}
            </p>
          )}
        </div>
        {showPanel && (
          <div
            ref={panelRef}
            className={styles['settings-section__collapse']}
            inert={!expanded}
          >
            <div className={styles['settings-section__collapse-inner']}>
              <div className={styles['settings-section__panel']}>
                <h3
                  className={[
                    styles['settings-section__title'],
                    styles['settings-section__title--hidden'],
                  ].join(' ')}
                >
                  {titleNode}
                </h3>
                <div className={styles['settings-section__body']}>
                  <div className={styles['settings-section__editor']}>
                    {children}
                  </div>
                  {onSave && (
                    <div className={styles['settings-section__actions']}>
                      <Button
                        emphasis="primary"
                        onClick={onSave}
                        disabled={saveDisabled}
                      >
                        {saveLabel}
                      </Button>
                      {onCancel && (
                        <Button emphasis="tertiary" onClick={onCancel}>
                          {cancelLabel}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
