import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import RuleTableEditor from './RuleTableEditor';
import type {
  RuleTableEditorProps,
  RuleTableJoin,
  RuleTableRule,
} from './RuleTableEditor';
import type { SelectorMenuGroup } from '../SelectorMenu';

const ATTRIBUTES: SelectorMenuGroup[] = [
  {
    id: 'user',
    heading: 'User attributes',
    options: [
      { value: 'program', label: 'Program' },
      { value: 'location', label: 'Location' },
      {
        value: 'citizenship',
        label: 'Citizenship',
        disabledReason: 'Not synced yet',
      },
    ],
  },
];

const TEXT_OPERATORS: SelectorMenuGroup[] = [
  {
    id: 'ops',
    options: [
      { value: 'is', label: 'is' },
      { value: 'is-any-of', label: 'is any of' },
    ],
  },
];

// Location offers only "is not" first, so a change to it resets the operator.
const LOCATION_OPERATORS: SelectorMenuGroup[] = [
  {
    id: 'ops',
    options: [
      { value: 'is-not', label: 'is not' },
      { value: 'is', label: 'is' },
    ],
  },
];

const VALUES: Record<string, SelectorMenuGroup[]> = {
  program: [
    {
      id: 'values',
      options: [
        { value: 'alpha', label: 'Alpha' },
        { value: 'bravo', label: 'Bravo' },
        { value: 'charlie', label: 'Charlie' },
      ],
    },
  ],
  location: [
    {
      id: 'values',
      options: [
        { value: 'on-site', label: 'On site' },
        { value: 'remote', label: 'Remote' },
      ],
    },
  ],
};

const RULES: RuleTableRule[] = [
  {
    id: 'a',
    attribute: 'program',
    operator: 'is-any-of',
    values: ['alpha', 'bravo'],
  },
  { id: 'b', attribute: 'location', operator: 'is', values: ['on-site'] },
];

function Harness({
  initial = RULES,
  onRules,
  onJoin,
  ...rest
}: Partial<RuleTableEditorProps> & {
  initial?: RuleTableRule[];
  onRules?: (rules: RuleTableRule[]) => void;
  onJoin?: (join: RuleTableJoin) => void;
}) {
  const [rules, setRules] = useState(initial);
  const [join, setJoin] = useState<RuleTableJoin>('all');
  return (
    <RuleTableEditor
      aria-label="Rules"
      rules={rules}
      onRulesChange={(next) => {
        onRules?.(next);
        setRules(next);
      }}
      join={join}
      onJoinChange={(next) => {
        onJoin?.(next);
        setJoin(next);
      }}
      attributes={ATTRIBUTES}
      getOperators={(attribute) =>
        attribute === 'location' ? LOCATION_OPERATORS : TEXT_OPERATORS
      }
      getValues={(rule) => VALUES[rule.attribute] ?? []}
      isMultiple={(operator) => operator === 'is-any-of'}
      {...rest}
    />
  );
}

const rows = () => [...document.querySelectorAll('tbody tr')];
/** The SelectorMenu trigger in a row's cell: 0 attribute, 1 operator, 2 values. */
const cell = (row: number, col: number) =>
  rows()
    [row].querySelectorAll('td')
    [col].querySelector<HTMLButtonElement>('button')!;
const addTrigger = () =>
  document.querySelector<HTMLButtonElement>('tfoot button')!;
const option = (name: string) =>
  [
    ...document.querySelectorAll<HTMLElement>('[data-selector-menu-option]'),
  ].find((el) => el.textContent?.startsWith(name))!;

describe('RuleTableEditor', () => {
  it('shows a row per rule under named columns', () => {
    render(<Harness />);
    const headers = [...document.querySelectorAll('th')].map(
      (th) => th.textContent,
    );
    expect(headers).toEqual(['Attribute', 'Operator', 'Values', 'Actions']);
    expect(rows()).toHaveLength(2);
    expect(cell(0, 0).textContent).toBe('Program');
    expect(cell(0, 1).textContent).toBe('is any of');
    // Several values show as chips; one value as text.
    expect(cell(0, 2).textContent).toBe('AlphaBravo');
    expect(cell(1, 2).textContent).toBe('On site');
  });

  it('names each cell trigger with its column and value', () => {
    render(<Harness />);
    const ids = cell(0, 1).getAttribute('aria-labelledby')!.split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      'Operator',
      'is any of',
    ]);
  });

  it('changes the join with the Match control', () => {
    const onJoin = vi.fn();
    render(<Harness onJoin={onJoin} />);
    const group = document.querySelector('[role="radiogroup"]')!;
    const labelId = group.getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelId)?.textContent).toBe('Match');
    const any = [...group.querySelectorAll('[role="radio"]')].find(
      (el) => el.textContent === 'Any rule',
    )!;
    click(any);
    expect(onJoin).toHaveBeenCalledWith('any');
  });

  it('shows the empty message when there are no rules', () => {
    render(<Harness initial={[]} />);
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toBe('No rules yet. Add a rule to start.');
  });

  it('adds a rule from the attribute menu and focuses its values', () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(addTrigger());
    click(option('Location'));
    const added = onRules.mock.calls.at(-1)![0].at(-1) as RuleTableRule;
    expect(added).toMatchObject({
      attribute: 'location',
      operator: 'is-not',
      values: [],
    });
    expect(added.id).not.toBe('');
    expect(rows()).toHaveLength(3);
    expect(cell(2, 2).textContent).toBe('Add values');
    expect(document.activeElement).toBe(cell(2, 2));
  });

  it("doesn't add an unavailable attribute", () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(addTrigger());
    click(option('Citizenship'));
    expect(onRules).not.toHaveBeenCalled();
    expect(rows()).toHaveLength(2);
  });

  it('clears the values when the attribute changes', () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(cell(1, 0));
    click(option('Program'));
    expect(onRules.mock.calls.at(-1)![0][1]).toMatchObject({
      attribute: 'program',
      // "is" is offered for Program too, so it stays.
      operator: 'is',
      values: [],
    });
  });

  it('takes the first operator when the new attribute lacks the current one', () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(cell(0, 0));
    click(option('Location'));
    expect(onRules.mock.calls.at(-1)![0][0]).toMatchObject({
      attribute: 'location',
      operator: 'is-not',
    });
  });

  it('keeps the first value when the operator changes to a single-value one', () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(cell(0, 1));
    click(option('is'));
    expect(onRules.mock.calls.at(-1)![0][0]).toMatchObject({
      operator: 'is',
      values: ['alpha'],
    });
  });

  it('toggles values for a multiple-value operator and replaces for a single one', () => {
    const onRules = vi.fn();
    render(<Harness onRules={onRules} />);
    click(cell(0, 2));
    click(option('Charlie'));
    expect(onRules.mock.calls.at(-1)![0][0].values).toEqual([
      'alpha',
      'bravo',
      'charlie',
    ]);
    click(option('Alpha'));
    expect(onRules.mock.calls.at(-1)![0][0].values).toEqual([
      'bravo',
      'charlie',
    ]);
    // Multiple selection keeps the menu open.
    expect(document.querySelector('[role="menu"]')).not.toBeNull();

    click(cell(1, 2));
    click(option('Remote'));
    expect(onRules.mock.calls.at(-1)![0][1].values).toEqual(['remote']);
  });

  it('removes a rule and moves focus to the next one, then to the add control', () => {
    render(<Harness />);
    const remove = (row: number) =>
      rows()[row].querySelector<HTMLButtonElement>('td:last-child button')!;
    expect(remove(0).getAttribute('aria-label')).toBe('Remove rule on Program');

    click(remove(0));
    expect(rows()).toHaveLength(1);
    expect(document.activeElement).toBe(cell(0, 0));
    expect(cell(0, 0).textContent).toBe('Location');

    click(remove(0));
    expect(rows()[0].textContent).toBe('No rules yet. Add a rule to start.');
    expect(document.activeElement).toBe(addTrigger());
  });

  it('renders values with renderValue, falling back to the default', () => {
    render(
      <Harness
        renderValue={(value) =>
          value === 'bravo' ? <em data-testid="ref">Ref</em> : undefined
        }
      />,
    );
    expect(cell(0, 2).querySelector('[data-testid="ref"]')).not.toBeNull();
    expect(cell(0, 2).textContent).toBe('AlphaRef');
  });

  it('uses the labels it is given', () => {
    render(
      <Harness
        initial={[]}
        labels={{
          addRule: 'Nouvelle règle',
          empty: 'Aucune règle',
          attributeColumn: 'Attribut',
        }}
      />,
    );
    expect(addTrigger().textContent).toBe('Nouvelle règle');
    expect(rows()[0].textContent).toBe('Aucune règle');
    expect(document.querySelector('th')?.textContent).toBe('Attribut');
  });

  it('forwards its ref and HTML attributes to the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <RuleTableEditor
        ref={ref}
        aria-label="Rules"
        data-testid="editor"
        className="extra"
        rules={RULES}
        onRulesChange={() => {}}
        join="all"
        onJoinChange={() => {}}
        attributes={ATTRIBUTES}
        getOperators={() => TEXT_OPERATORS}
        getValues={(rule) => VALUES[rule.attribute] ?? []}
        isMultiple={() => false}
      />,
    );
    expect(ref.current?.dataset.testid).toBe('editor');
    expect(ref.current?.getAttribute('aria-label')).toBe('Rules');
    expect(ref.current?.className).toContain('extra');
  });
});
