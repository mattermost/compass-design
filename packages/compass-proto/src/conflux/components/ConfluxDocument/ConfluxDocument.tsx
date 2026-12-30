import { Fragment, useMemo, type ReactNode } from 'react';
import CheckIcon from '@mattermost/compass-icons/components/check';
import {
  SectionNotice,
  type SectionNoticeProps,
} from '@mattermost/compass-ui/components/section-notice';
import type {
  ConfluxBlock,
  ConfluxCalloutTone,
  ConfluxRichText,
} from '../../types';
import { cx } from '../../utils/cx';
import { confluxHeadingIds } from '../../utils/pageTree';
import styles from './ConfluxDocument.module.scss';

const CALLOUT_TYPE: Record<
  ConfluxCalloutTone,
  NonNullable<SectionNoticeProps['type']>
> = {
  info: 'info',
  note: 'hint',
  success: 'success',
  warning: 'warning',
};

/** Inline content with its marks (bold, italic, code, link). */
function RichText({ content }: { content: ConfluxRichText }) {
  if (typeof content === 'string') return <>{content}</>;
  return (
    <>
      {content.map((piece, i) => {
        if (typeof piece === 'string')
          return <Fragment key={i}>{piece}</Fragment>;
        let node: ReactNode = piece.text;
        if (piece.code) {
          node = (
            <code className={styles['conflux-document__code']}>{node}</code>
          );
        }
        if (piece.italic) node = <em>{node}</em>;
        if (piece.bold) node = <strong>{node}</strong>;
        if (piece.href) {
          node = (
            <a className={styles['conflux-document__link']} href={piece.href}>
              {node}
            </a>
          );
        }
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </>
  );
}

function Block({
  block,
  headingId,
}: {
  block: ConfluxBlock;
  /** The heading's anchor id; set for heading blocks only. */
  headingId?: string;
}) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className={styles['conflux-document__paragraph']}>
          <RichText content={block.content} />
        </p>
      );
    case 'heading': {
      const Tag = block.level === 2 ? 'h2' : 'h3';
      return (
        <Tag
          id={headingId}
          className={cx(
            styles['conflux-document__heading'],
            styles[`conflux-document__heading--level-${block.level}`],
          )}
        >
          {block.text}
        </Tag>
      );
    }
    case 'bullet-list':
    case 'ordered-list': {
      const List = block.type === 'bullet-list' ? 'ul' : 'ol';
      return (
        <List
          className={cx(
            styles['conflux-document__list'],
            block.type === 'ordered-list' &&
              styles['conflux-document__list--ordered'],
          )}
        >
          {block.items.map((item, i) => (
            <li key={i} className={styles['conflux-document__list-item']}>
              <RichText content={item} />
            </li>
          ))}
        </List>
      );
    }
    case 'task-list':
      return (
        <ul className={styles['conflux-document__tasks']}>
          {block.items.map((item, i) => (
            <li
              key={i}
              className={cx(
                styles['conflux-document__task'],
                item.checked && styles['conflux-document__task--checked'],
              )}
            >
              <span
                className={styles['conflux-document__checkbox']}
                aria-hidden
              >
                {item.checked && <CheckIcon size={12} />}
              </span>
              <span className={styles['conflux-document__visually-hidden']}>
                {item.checked ? 'Done: ' : 'To do: '}
              </span>
              <span className={styles['conflux-document__task-text']}>
                <RichText content={item.text} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'callout':
      return (
        <SectionNotice
          type={CALLOUT_TYPE[block.tone]}
          className={styles['conflux-document__callout']}
          title={
            <span className={styles['conflux-document__callout-text']}>
              <RichText content={block.content} />
            </span>
          }
        />
      );
    case 'code':
      return (
        <pre
          className={styles['conflux-document__code-block']}
          data-language={block.language}
        >
          <code>{block.code}</code>
        </pre>
      );
    case 'divider':
      return <hr className={styles['conflux-document__divider']} />;
  }
}

export interface ConfluxDocumentProps {
  /** The page body. */
  blocks: readonly ConfluxBlock[];
  /**
   * Prefix of each heading's `id` (then its slug from `confluxHeadingIds`,
   * unique on the page), so a page outline can scroll to it. Default:
   * `conflux-heading-`.
   */
  headingIdPrefix?: string;
  className?: string;
}

/**
 * A page body, rendered statically in the document column (the plugin's
 * editor content, read-only): paragraphs, section headings, bulleted,
 * numbered and task lists, callouts (Compass `SectionNotice`), code blocks
 * and dividers, with bold, italic, code and link marks.
 */
export default function ConfluxDocument({
  blocks,
  headingIdPrefix = 'conflux-heading-',
  className,
}: ConfluxDocumentProps) {
  const headingIds = useMemo(() => confluxHeadingIds(blocks), [blocks]);
  return (
    <div className={cx(styles['conflux-document'], className)}>
      {blocks.map((block, i) => (
        <Block
          key={i}
          block={block}
          headingId={
            headingIds[i] === undefined
              ? undefined
              : `${headingIdPrefix}${headingIds[i]}`
          }
        />
      ))}
    </div>
  );
}
