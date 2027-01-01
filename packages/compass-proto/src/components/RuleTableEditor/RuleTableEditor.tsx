import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import TrashCanOutlineIcon from '@mattermost/compass-icons/components/trash-can-outline';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { SegmentedControl } from '@mattermost/compass-ui/components/segmented-control';
import {
  SelectorMenu,
  type SelectorMenuGroup,
  type SelectorMenuOption,
} from '../SelectorMenu';
import styles from './RuleTableEditor.module.scss';

/** One row: an attribute, an operator and the values it compares with. */
export interface RuleTableRule {
  /** Stable id. Rules the editor adds get an id from the editor; keep it. */
  id: string;
  /** Value of an option in `attributes`. */
  attribute: string;
  /** Value of an option from `getOperators(attribute)`. */
  operator: string;
  /** Values of options from `getValues(rule)`, literal values or references. */
  values: string[];
}

/** `all`: a person must match every rule. `any`: one rule is enough. */
export type RuleTableJoin = 'all' | 'any';

export interface RuleTableEditorLabels {
  /** Label of the join control. Default: "Match". */
  match?: ReactNode;
  /** Default: "All rules". */
  allRules?: ReactNode;
  /** Default: "Any rule". */
  anyRule?: ReactNode;
  /** Column headers. Defaults: "Attribute", "Operator", "Values". */
  attributeColumn?: ReactNode;
  operatorColumn?: ReactNode;
  valuesColumn?: ReactNode;
  /** Header of the remove column; read by screen readers only. Default: "Actions". */
  actionsColumn?: ReactNode;
  /** Accessible names of the menus. Defaults: "Attribute", "Operator", "Values". */
  attributeMenu?: string;
  operatorMenu?: string;
  valuesMenu?: string;
  /** Search field label and placeholder. Defaults: "Search attributes", "Search values". */
  searchAttributes?: string;
  searchValues?: string;
  /** Message when a search matches nothing. Default: `No results for "{query}"`. */
  noResults?: (query: string) => ReactNode;
  /** The control that adds a rule. Default: "Add rule". */
  addRule?: ReactNode;
  /** Shown when there are no rules. Default: "No rules yet. Add a rule to start." */
  empty?: ReactNode;
  /** Values cell with nothing picked. Default: "Add values". */
  valuesPlaceholder?: ReactNode;
  /** Accessible name of a row's remove button. Default: "Remove rule on {attribute}". */
  removeRule?: (attribute: string) => string;
}

export interface RuleTableEditorProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  rules: RuleTableRule[];
  /** Called with the whole new list after every add, edit and remove. */
  onRulesChange: (rules: RuleTableRule[]) => void;
  join: RuleTableJoin;
  onJoinChange: (join: RuleTableJoin) => void;
  /** Attributes a rule can use; `disabledReason` keeps one listed but unavailable. */
  attributes: SelectorMenuGroup[];
  /**
   * Operators for an attribute, in the order shown. A new rule, or a rule
   * whose attribute changes to one without its operator, takes the first
   * available operator.
   */
  getOperators: (attribute: string) => SelectorMenuGroup[];
  /** Values a rule can pick, such as literal values and attribute references. */
  getValues: (rule: RuleTableRule) => SelectorMenuGroup[];
  /** Whether an operator takes several values ("is any of") or one ("is"). */
  isMultiple: (operator: string) => boolean;
  /**
   * Renders one value in the values cell, for example an accent `Chip` for an
   * attribute reference. Return `undefined` for the default: the option's
   * label, in a `Chip` when the rule has several values.
   */
  renderValue?: (value: string, rule: RuleTableRule) => ReactNode | undefined;
  labels?: RuleTableEditorLabels;
}

const DEFAULT_LABELS = {
  match: 'Match',
  allRules: 'All rules',
  anyRule: 'Any rule',
  attributeColumn: 'Attribute',
  operatorColumn: 'Operator',
  valuesColumn: 'Values',
  actionsColumn: 'Actions',
  attributeMenu: 'Attribute',
  operatorMenu: 'Operator',
  valuesMenu: 'Values',
  searchAttributes: 'Search attributes',
  searchValues: 'Search values',
  noResults: (query: string) => `No results for "${query}"`,
  addRule: 'Add rule',
  empty: 'No rules yet. Add a rule to start.',
  valuesPlaceholder: 'Add values',
  removeRule: (attribute: string) => `Remove rule on ${attribute}`,
} satisfies Required<RuleTableEditorLabels>;

function findOption(
  groups: SelectorMenuGroup[],
  value: string,
): SelectorMenuOption | undefined {
  for (const group of groups) {
    const found = group.options.find((o) => o.value === value);
    if (found) return found;
  }
  return undefined;
}

function firstAvailable(groups: SelectorMenuGroup[]): string | undefined {
  for (const group of groups) {
    const found = group.options.find((o) => o.disabledReason == null);
    if (found) return found.value;
  }
  return undefined;
}

/** Plain text for an option, for accessible names built from it. */
function optionText(option: SelectorMenuOption | undefined, value: string) {
  if (option?.searchText != null) return option.searchText;
  return typeof option?.label === 'string' ? option.label : value;
}

/**
 * An editable attribute rule table: a Match All / Any control over one row
 * per rule, with attribute, operator and value cells built from
 * `SelectorMenu`, a remove button per row, and an add control under the rows.
 * The host owns the rules and supplies the options; the editor knows nothing
 * about how rules are stored or evaluated.
 *
 * After an add, focus moves to the new rule's values. After a remove, it
 * moves to the next rule, else the one before, else the add control.
 */
const RuleTableEditor = forwardRef<HTMLDivElement, RuleTableEditorProps>(
  function RuleTableEditor(
    {
      rules,
      onRulesChange,
      join,
      onJoinChange,
      attributes,
      getOperators,
      getValues,
      isMultiple,
      renderValue,
      labels: labelsProp,
      className,
      ...rest
    },
    ref,
  ) {
    const labels = { ...DEFAULT_LABELS, ...labelsProp };
    const id = useId();
    const column = {
      attribute: `${id}-attribute`,
      operator: `${id}-operator`,
      values: `${id}-values`,
    };
    // Encoded, so a host id with a space can't split an aria-labelledby list.
    const cellId = (ruleId: string, part: string) =>
      `${id}-${encodeURIComponent(ruleId)}-${part}`;

    // New rules get ids the host can't have used: this editor's useId plus a count.
    const created = useRef(0);
    const newId = () => {
      created.current += 1;
      return `${id}-rule-${created.current}`;
    };

    // Focus moves after the rules change, once the menu has handed focus back
    // to its trigger.
    const triggers = useRef(new Map<string, HTMLButtonElement>());
    const pendingFocus = useRef<string | null>(null);
    const registerTrigger = useCallback(
      (key: string) => (node: HTMLButtonElement | null) => {
        if (node) triggers.current.set(key, node);
        else triggers.current.delete(key);
      },
      [],
    );
    useEffect(() => {
      const key = pendingFocus.current;
      if (key == null) return;
      pendingFocus.current = null;
      triggers.current.get(key)?.focus();
    }, [rules]);

    const update = (ruleId: string, change: Partial<RuleTableRule>) =>
      onRulesChange(
        rules.map((r) => (r.id === ruleId ? { ...r, ...change } : r)),
      );

    const add = (attribute: string) => {
      const rule: RuleTableRule = {
        id: newId(),
        attribute,
        operator: firstAvailable(getOperators(attribute)) ?? '',
        values: [],
      };
      pendingFocus.current = `${rule.id}:values`;
      onRulesChange([...rules, rule]);
    };

    const remove = (ruleId: string) => {
      const at = rules.findIndex((r) => r.id === ruleId);
      const next = rules[at + 1] ?? rules[at - 1];
      pendingFocus.current = next ? `${next.id}:attribute` : 'add';
      onRulesChange(rules.filter((r) => r.id !== ruleId));
    };

    const changeAttribute = (rule: RuleTableRule, attribute: string) => {
      if (attribute === rule.attribute) return;
      const operators = getOperators(attribute);
      const operator = findOption(operators, rule.operator)
        ? rule.operator
        : (firstAvailable(operators) ?? '');
      update(rule.id, { attribute, operator, values: [] });
    };

    const changeOperator = (rule: RuleTableRule, operator: string) =>
      update(rule.id, {
        operator,
        values: isMultiple(operator) ? rule.values : rule.values.slice(0, 1),
      });

    const pickValue = (rule: RuleTableRule, value: string) => {
      if (!isMultiple(rule.operator)) {
        update(rule.id, { values: [value] });
        return;
      }
      update(rule.id, {
        values: rule.values.includes(value)
          ? rule.values.filter((v) => v !== value)
          : [...rule.values, value],
      });
    };

    const valuesDisplay = (
      rule: RuleTableRule,
      groups: SelectorMenuGroup[],
    ) => {
      if (rule.values.length === 0) {
        return (
          <span className={styles['rule-table-editor__placeholder']}>
            {labels.valuesPlaceholder}
          </span>
        );
      }
      const several = rule.values.length > 1;
      return rule.values.map((value) => {
        const custom = renderValue?.(value, rule);
        if (custom !== undefined) return <span key={value}>{custom}</span>;
        const label = findOption(groups, value)?.label ?? value;
        return several ? (
          <Chip key={value}>{label}</Chip>
        ) : (
          <span key={value}>{label}</span>
        );
      });
    };

    const searchProps = (searchLabel: string) => ({
      searchable: true,
      searchLabel,
      searchPlaceholder: searchLabel,
      formatNoResultsLabel: labels.noResults,
    });

    return (
      <div
        {...rest}
        ref={ref}
        className={[styles['rule-table-editor'], className]
          .filter(Boolean)
          .join(' ')}
      >
        <div className={styles['rule-table-editor__match']}>
          <span
            id={`${id}-match`}
            className={styles['rule-table-editor__match-label']}
          >
            {labels.match}
          </span>
          <SegmentedControl
            role="radiogroup"
            aria-labelledby={`${id}-match`}
            options={[
              { key: 'all', label: labels.allRules },
              { key: 'any', label: labels.anyRule },
            ]}
            value={join}
            onChange={(key) => onJoinChange(key as RuleTableJoin)}
          />
        </div>
        <table className={styles['rule-table-editor__table']}>
          <colgroup>
            <col className={styles['rule-table-editor__col--attribute']} />
            <col className={styles['rule-table-editor__col--operator']} />
            <col />
            <col className={styles['rule-table-editor__col--actions']} />
          </colgroup>
          <thead>
            <tr>
              <th
                id={column.attribute}
                scope="col"
                className={styles['rule-table-editor__head-cell']}
              >
                {labels.attributeColumn}
              </th>
              <th
                id={column.operator}
                scope="col"
                className={styles['rule-table-editor__head-cell']}
              >
                {labels.operatorColumn}
              </th>
              <th
                id={column.values}
                scope="col"
                className={styles['rule-table-editor__head-cell']}
              >
                {labels.valuesColumn}
              </th>
              <th
                scope="col"
                className={styles['rule-table-editor__head-cell']}
              >
                <span className={styles['rule-table-editor__visually-hidden']}>
                  {labels.actionsColumn}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rules.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles['rule-table-editor__empty']}>
                  {labels.empty}
                </td>
              </tr>
            ) : null}
            {rules.map((rule) => {
              const attributeOption = findOption(attributes, rule.attribute);
              const operators = getOperators(rule.attribute);
              const values = getValues(rule);
              return (
                <tr key={rule.id}>
                  <td className={styles['rule-table-editor__cell']}>
                    <SelectorMenu
                      ref={registerTrigger(`${rule.id}:attribute`)}
                      id={cellId(rule.id, 'attribute')}
                      aria-labelledby={`${column.attribute} ${cellId(rule.id, 'attribute')}`}
                      menuLabel={labels.attributeMenu}
                      {...searchProps(labels.searchAttributes)}
                      groups={attributes}
                      value={[rule.attribute]}
                      onSelect={(attribute) => changeAttribute(rule, attribute)}
                    >
                      {attributeOption?.label ?? rule.attribute}
                    </SelectorMenu>
                  </td>
                  <td className={styles['rule-table-editor__cell']}>
                    <SelectorMenu
                      id={cellId(rule.id, 'operator')}
                      aria-labelledby={`${column.operator} ${cellId(rule.id, 'operator')}`}
                      menuLabel={labels.operatorMenu}
                      chevron
                      groups={operators}
                      value={[rule.operator]}
                      onSelect={(operator) => changeOperator(rule, operator)}
                    >
                      {findOption(operators, rule.operator)?.label ??
                        rule.operator}
                    </SelectorMenu>
                  </td>
                  <td className={styles['rule-table-editor__cell']}>
                    <SelectorMenu
                      ref={registerTrigger(`${rule.id}:values`)}
                      id={cellId(rule.id, 'values')}
                      aria-labelledby={`${column.values} ${cellId(rule.id, 'values')}`}
                      menuLabel={labels.valuesMenu}
                      selectionMode={
                        isMultiple(rule.operator) ? 'multiple' : 'single'
                      }
                      {...searchProps(labels.searchValues)}
                      groups={values}
                      value={rule.values}
                      onSelect={(value) => pickValue(rule, value)}
                    >
                      {valuesDisplay(rule, values)}
                    </SelectorMenu>
                  </td>
                  <td
                    className={[
                      styles['rule-table-editor__cell'],
                      styles['rule-table-editor__cell--actions'],
                    ].join(' ')}
                  >
                    <IconButton
                      size="small"
                      icon={<Icon glyph={<TrashCanOutlineIcon />} />}
                      aria-label={labels.removeRule(
                        optionText(attributeOption, rule.attribute),
                      )}
                      onClick={() => remove(rule.id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className={styles['rule-table-editor__cell']}>
                <SelectorMenu
                  ref={registerTrigger('add')}
                  menuLabel={labels.attributeMenu}
                  {...searchProps(labels.searchAttributes)}
                  groups={attributes}
                  value={[]}
                  onSelect={add}
                >
                  <span className={styles['rule-table-editor__add']}>
                    <span
                      className={styles['rule-table-editor__add-icon']}
                      aria-hidden
                    >
                      <Icon glyph={<PlusIcon />} size="16" />
                    </span>
                    {labels.addRule}
                  </span>
                </SelectorMenu>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  },
);

RuleTableEditor.displayName = 'RuleTableEditor';

export default RuleTableEditor;
