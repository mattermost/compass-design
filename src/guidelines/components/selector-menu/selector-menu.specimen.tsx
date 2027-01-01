import { useState, type ReactNode } from 'react';
import { Chip } from '@mattermost/compass-ui/components/chip';
import {
  SelectorMenu,
  type SelectorMenuGroup,
  type SelectorMenuProps,
} from '@mattermost/compass-proto';
import demo from '@/styles/library-demo/components.module.scss';
import styles from './selector-menu.specimen.module.scss';

// Sample options for the docs only; hosts pass their own.

const OPERATORS: SelectorMenuGroup[] = [
  {
    id: 'operators',
    options: [
      { value: 'is', label: 'is' },
      { value: 'is-not', label: 'is not' },
      { value: 'is-any-of', label: 'is any of' },
      { value: 'is-none-of', label: 'is none of' },
    ],
  },
];

const PROGRAMS: SelectorMenuGroup[] = [
  {
    id: 'programs',
    options: ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map((p) => ({
      value: p,
      label: p,
    })),
  },
];

const ATTRIBUTES: SelectorMenuGroup[] = [
  {
    id: 'user',
    heading: 'User attributes',
    options: [
      { value: 'program', label: 'Program' },
      {
        value: 'clearance',
        label: 'Clearance',
        description: 'Synced from your directory',
      },
      { value: 'location', label: 'Location' },
      {
        value: 'citizenship',
        label: 'Citizenship',
        disabledReason: 'Not synced from your directory yet',
      },
    ],
  },
  {
    id: 'channel',
    heading: 'Channel attributes',
    options: [{ value: 'classification', label: 'Classification' }],
  },
];

function labelOf(groups: SelectorMenuGroup[], value: string | undefined) {
  for (const group of groups) {
    const found = group.options.find((o) => o.value === value);
    if (found) return found.label;
  }
  return undefined;
}

/** A table cell frame, so the trigger shows how it fills a cell. */
function Cell({ children }: { children: ReactNode }) {
  return (
    <div className={styles['selector-menu-specimen__cell']}>{children}</div>
  );
}

function Placeholder({ children }: { children: ReactNode }) {
  return (
    <span className={styles['selector-menu-specimen__placeholder']}>
      {children}
    </span>
  );
}

type SingleProps = Partial<Omit<SelectorMenuProps, 'value' | 'onSelect'>> & {
  initial?: string;
};

function SingleSelector({ groups = OPERATORS, initial, ...rest }: SingleProps) {
  const [value, setValue] = useState(initial);
  return (
    <Cell>
      <SelectorMenu
        aria-label="Operator"
        chevron
        {...rest}
        groups={groups}
        value={value ? [value] : []}
        onSelect={setValue}
      >
        {labelOf(groups, value) ?? <Placeholder>Select</Placeholder>}
      </SelectorMenu>
    </Cell>
  );
}

export function SingleExample() {
  return <SingleSelector initial="is" />;
}

export function MultipleExample() {
  const [values, setValues] = useState(['Alpha', 'Bravo']);
  return (
    <Cell>
      <SelectorMenu
        aria-label="Values"
        selectionMode="multiple"
        searchable
        searchLabel="Search values"
        searchPlaceholder="Search values"
        groups={PROGRAMS}
        value={values}
        onSelect={(v) =>
          setValues((current) =>
            current.includes(v)
              ? current.filter((x) => x !== v)
              : [...current, v],
          )
        }
      >
        {values.length > 0 ? (
          values.map((v) => <Chip key={v}>{v}</Chip>)
        ) : (
          <Placeholder>Add values</Placeholder>
        )}
      </SelectorMenu>
    </Cell>
  );
}

export function SearchableExample() {
  return (
    <SingleSelector
      aria-label="Attribute"
      chevron={false}
      searchable
      searchLabel="Search attributes"
      searchPlaceholder="Search attributes"
      groups={ATTRIBUTES}
      initial="program"
    />
  );
}

export default function SelectorMenuSpecimen() {
  const rows: [string, ReactNode][] = [
    ['Single, with chevron', <SingleExample key="single" />],
    ['Multiple, with chips', <MultipleExample key="multiple" />],
    ['Searchable, grouped', <SearchableExample key="searchable" />],
    ['Empty', <SingleSelector key="empty" aria-label="Operator (empty)" />],
    [
      'Disabled',
      <SingleSelector
        key="disabled"
        aria-label="Operator (disabled)"
        initial="is"
        disabled
      />,
    ],
  ];
  return (
    <div className={demo['components__button-block']}>
      {rows.map(([label, example]) => (
        <div key={label} className={demo['components__button-row']}>
          <span className={demo['components__instance-label']}>{label}</span>
          {example}
        </div>
      ))}
    </div>
  );
}
