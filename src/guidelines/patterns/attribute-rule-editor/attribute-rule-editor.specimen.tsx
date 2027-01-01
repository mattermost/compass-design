import { useState } from 'react';
import CodeBracketsIcon from '@mattermost/compass-icons/components/code-brackets';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Chip } from '@mattermost/compass-ui/components/chip';
import {
  RuleTableEditor,
  type RuleTableJoin,
  type RuleTableRule,
  type SelectorMenuGroup,
} from '@mattermost/compass-proto';
import demo from '@/styles/library-demo/patterns.module.scss';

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

const INITIAL_RULES: RuleTableRule[] = [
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

const MULTI_OPERATORS = ['is-any-of', 'is-none-of'];

/**
 * An editable attribute rule table built with `RuleTableEditor`. Attribute
 * references show as accent chips; everything else uses the default display.
 */
export function RuleTableExample() {
  const [rules, setRules] = useState(INITIAL_RULES);
  const [join, setJoin] = useState<RuleTableJoin>('all');
  return (
    <RuleTableEditor
      aria-label="Rules"
      rules={rules}
      onRulesChange={setRules}
      join={join}
      onJoinChange={setJoin}
      attributes={ATTRIBUTES}
      getOperators={() => OPERATORS}
      getValues={(rule) => VALUES[rule.attribute] ?? []}
      isMultiple={(operator) => MULTI_OPERATORS.includes(operator)}
      renderValue={(value) =>
        ATTRIBUTE_REFERENCES[value] != null ? (
          <Chip tone="accent" leadingIcon={<CodeBracketsIcon />}>
            {ATTRIBUTE_REFERENCES[value]}
          </Chip>
        ) : undefined
      }
    />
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
