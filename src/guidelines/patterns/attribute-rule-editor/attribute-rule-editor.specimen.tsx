import { useId, useState, type ReactNode } from 'react';
import CodeBracketsIcon from '@mattermost/compass-icons/components/code-brackets';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { SegmentedControl } from '@mattermost/compass-ui/components/segmented-control';
import {
  SelectorMenu,
  type SelectorMenuGroup,
  type SelectorMenuSelectionMode,
} from '@mattermost/compass-proto';
import demo from '@/styles/library-demo/patterns.module.scss';
import styles from './attribute-rule-editor.specimen.module.scss';

// Sample data for the docs only. A real editor gets its attributes, operators
// and values from the host.

const ATTRIBUTES: SelectorMenuGroup[] = [
  {
    id: 'user',
    heading: 'User attributes',
    options: [
      { value: 'program', label: 'Program' },
      { value: 'clearance', label: 'Clearance' },
      { value: 'location', label: 'Location' },
      {
        value: 'citizenship',
        label: 'Citizenship',
        disabledReason: 'Not synced from your directory yet',
      },
    ],
  },
];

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

const MULTI_OPERATORS = ['is-any-of', 'is-none-of'];

const HEAD_CELL = styles['rule-table__head-cell'];
const HEAD_CELL_ATTRIBUTE = `${HEAD_CELL} ${styles['rule-table__head-cell--attribute']}`;
const HEAD_CELL_OPERATOR = `${HEAD_CELL} ${styles['rule-table__head-cell--operator']}`;
const HEAD_CELL_VALUE = HEAD_CELL;

/** Values that point at another attribute rather than a literal value. */
const ATTRIBUTE_REFERENCES: Record<string, string> = {
  'channel-classification': 'Channel: Classification',
};

const VALUES: Record<string, SelectorMenuGroup[]> = {
  program: [
    {
      id: 'values',
      heading: 'Values',
      options: [
        { value: 'Alpha', label: 'Alpha' },
        { value: 'Bravo', label: 'Bravo' },
        { value: 'Charlie', label: 'Charlie' },
        { value: 'Delta', label: 'Delta' },
      ],
    },
  ],
  clearance: [
    {
      id: 'values',
      heading: 'Values',
      options: [
        { value: 'Unclassified', label: 'Unclassified' },
        { value: 'Confidential', label: 'Confidential' },
        { value: 'Secret', label: 'Secret' },
      ],
    },
    {
      id: 'attributes',
      heading: 'Match an attribute',
      options: [
        {
          value: 'channel-classification',
          label: 'Channel: Classification',
          description: 'The channel’s own classification',
        },
      ],
    },
  ],
  location: [
    {
      id: 'values',
      heading: 'Values',
      options: [
        { value: 'On site', label: 'On site' },
        { value: 'Remote', label: 'Remote' },
      ],
    },
  ],
};

interface Rule {
  id: string;
  attribute: string;
  operator: string;
  values: string[];
}

const INITIAL_RULES: Rule[] = [
  {
    id: 'r1',
    attribute: 'program',
    operator: 'is-any-of',
    values: ['Alpha', 'Bravo'],
  },
  {
    id: 'r2',
    attribute: 'clearance',
    operator: 'is',
    values: ['channel-classification'],
  },
  { id: 'r3', attribute: 'location', operator: 'is', values: ['On site'] },
];

function labelOf(groups: SelectorMenuGroup[], value: string): ReactNode {
  for (const group of groups) {
    const found = group.options.find((o) => o.value === value);
    if (found) return found.label;
  }
  return value;
}

function Placeholder({ children }: { children: ReactNode }) {
  return <span className={styles['rule-table__placeholder']}>{children}</span>;
}

/** The values cell: attribute references as accent chips, several values as chips. */
function ValueDisplay({ values }: { values: string[] }) {
  if (values.length === 0) return <Placeholder>Add values</Placeholder>;
  const many = values.length > 1;
  return (
    <>
      {values.map((v) =>
        ATTRIBUTE_REFERENCES[v] != null ? (
          <Chip key={v} tone="accent" leadingIcon={<CodeBracketsIcon />}>
            {ATTRIBUTE_REFERENCES[v]}
          </Chip>
        ) : many ? (
          <Chip key={v}>{v}</Chip>
        ) : (
          <span key={v}>{v}</span>
        ),
      )}
    </>
  );
}

/**
 * A static attribute rule table: a Match All / Any control over one row per
 * rule, with the attribute, operator and value columns built from
 * `SelectorMenu`. The table is plain markup until Compass has a DataTable.
 */
export function RuleTableExample() {
  const id = useId();
  const [match, setMatch] = useState('all');
  const [rules, setRules] = useState(INITIAL_RULES);
  const columns = {
    attribute: `${id}-attribute`,
    operator: `${id}-operator`,
    value: `${id}-value`,
  };

  const update = (ruleId: string, change: Partial<Rule>) =>
    setRules((current) =>
      current.map((r) => (r.id === ruleId ? { ...r, ...change } : r)),
    );

  return (
    <div className={styles['rule-table']}>
      <div className={styles['rule-table__match']}>
        <span id={`${id}-match`} className={styles['rule-table__match-label']}>
          Match
        </span>
        <SegmentedControl
          role="radiogroup"
          aria-labelledby={`${id}-match`}
          options={[
            { key: 'all', label: 'All rules' },
            { key: 'any', label: 'Any rule' },
          ]}
          value={match}
          onChange={setMatch}
        />
      </div>
      <table className={styles['rule-table__table']}>
        <thead>
          <tr>
            <th
              id={columns.attribute}
              scope="col"
              className={HEAD_CELL_ATTRIBUTE}
            >
              Attribute
            </th>
            <th
              id={columns.operator}
              scope="col"
              className={HEAD_CELL_OPERATOR}
            >
              Operator
            </th>
            <th id={columns.value} scope="col" className={HEAD_CELL_VALUE}>
              Values
            </th>
          </tr>
        </thead>
        <tbody>
          {rules.map((rule) => {
            const multiple = MULTI_OPERATORS.includes(rule.operator);
            const mode: SelectorMenuSelectionMode = multiple
              ? 'multiple'
              : 'single';
            const cell = (column: keyof typeof columns) =>
              `${rule.id}-${column}-${id}`;
            return (
              <tr key={rule.id}>
                <td className={styles['rule-table__cell']}>
                  <SelectorMenu
                    id={cell('attribute')}
                    aria-labelledby={`${columns.attribute} ${cell('attribute')}`}
                    menuLabel="Attribute"
                    searchable
                    searchLabel="Search attributes"
                    searchPlaceholder="Search attributes"
                    groups={ATTRIBUTES}
                    value={[rule.attribute]}
                    onSelect={(attribute) =>
                      update(rule.id, { attribute, values: [] })
                    }
                  >
                    {labelOf(ATTRIBUTES, rule.attribute)}
                  </SelectorMenu>
                </td>
                <td className={styles['rule-table__cell']}>
                  <SelectorMenu
                    id={cell('operator')}
                    aria-labelledby={`${columns.operator} ${cell('operator')}`}
                    menuLabel="Operator"
                    chevron
                    groups={OPERATORS}
                    value={[rule.operator]}
                    onSelect={(operator) =>
                      update(rule.id, {
                        operator,
                        values: MULTI_OPERATORS.includes(operator)
                          ? rule.values
                          : rule.values.slice(0, 1),
                      })
                    }
                  >
                    {labelOf(OPERATORS, rule.operator)}
                  </SelectorMenu>
                </td>
                <td className={styles['rule-table__cell']}>
                  <SelectorMenu
                    id={cell('value')}
                    aria-labelledby={`${columns.value} ${cell('value')}`}
                    menuLabel="Values"
                    selectionMode={mode}
                    searchable
                    searchLabel="Search values"
                    searchPlaceholder="Search values"
                    groups={VALUES[rule.attribute] ?? []}
                    value={rule.values}
                    onSelect={(value) =>
                      update(rule.id, {
                        values: multiple
                          ? rule.values.includes(value)
                            ? rule.values.filter((v) => v !== value)
                            : [...rule.values, value]
                          : [value],
                      })
                    }
                  >
                    <ValueDisplay values={rule.values} />
                  </SelectorMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AttributeRuleEditorSpecimen() {
  return (
    <>
      <p className={demo['patterns__variant-label']}>
        Rule table in an admin console panel
      </p>
      <AdminPanel
        title="Rules"
        subtitle="People who match these rules get access."
      >
        <RuleTableExample />
      </AdminPanel>
    </>
  );
}
