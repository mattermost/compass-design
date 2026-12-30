import type { ConfluxPage, ConfluxSpace } from '../types';

/** The demo space: the Product Handbook channel, turned into a space. */
export const CONFLUX_SPACE: ConfluxSpace = {
  id: 'product-handbook',
  name: 'Product Handbook',
  purpose: 'How we plan, build and ship.',
  memberCount: 1,
};

const UPDATED = {
  updatedDate: 'Dec 30, 2026',
  updatedLabel: 'Updated just now',
} as const;

/**
 * The Product Handbook's pages, in sidebar order (each child follows its
 * parent). Matches the live test space.
 */
export const CONFLUX_PAGES: ConfluxPage[] = [
  {
    id: 'welcome',
    title: 'Welcome to the Product Handbook',
    icon: '📘',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content:
          'This handbook is where the product team writes down how we plan, build and ship. Start here, then follow the sections in the sidebar.',
      },
      {
        type: 'callout',
        tone: 'info',
        content: [
          { text: 'New to the team?', bold: true },
          ' Read Onboarding first, then pick up a starter issue with your buddy.',
        ],
      },
      { type: 'heading', level: 2, text: 'What lives here' },
      {
        type: 'bullet-list',
        items: [
          'How we plan a release and decide what goes in it',
          'Engineering practices: reviews, releases and on-call',
          'Design principles and the Compass guidelines',
          'Notes from our weekly meetings',
        ],
      },
      { type: 'heading', level: 2, text: 'How to contribute' },
      {
        type: 'paragraph',
        content:
          'Anyone on the team can edit a page. For bigger changes, send the page for review so the owner can approve it.',
      },
    ],
  },
  {
    id: 'onboarding',
    title: 'Onboarding',
    icon: '👋',
    ...UPDATED,
    blocks: [
      { type: 'paragraph', content: 'Your first two weeks, step by step.' },
      { type: 'heading', level: 2, text: 'Week one' },
      {
        type: 'task-list',
        items: [
          { text: 'Set up your laptop and accounts', checked: true },
          { text: 'Meet your onboarding buddy', checked: true },
          { text: 'Read the Release process page' },
          { text: 'Ship a starter issue' },
        ],
      },
      { type: 'heading', level: 2, text: 'Week two' },
      {
        type: 'bullet-list',
        items: [
          'Join the on-call shadow rotation',
          'Present a short demo at the weekly sync',
        ],
      },
    ],
  },
  {
    id: 'engineering',
    title: 'Engineering',
    icon: '🛠️',
    ...UPDATED,
    blocks: [
      { type: 'paragraph', content: 'How we write, review and ship code.' },
      { type: 'heading', level: 2, text: 'Principles' },
      {
        type: 'ordered-list',
        items: [
          'Small pull requests, reviewed within one working day',
          'Every change ships behind a test',
          'Whoever merges it watches it go out',
        ],
      },
    ],
  },
  {
    id: 'release',
    parentId: 'engineering',
    title: 'Release process',
    icon: '🚀',
    status: 'in-review',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content:
          'We ship a release every month. The release captain owns the checklist below.',
      },
      { type: 'heading', level: 2, text: 'Timeline' },
      {
        type: 'bullet-list',
        items: [
          'Feature freeze: two weeks before release day',
          'Release candidate: one week before',
          'Release day: second Tuesday of the month',
        ],
      },
      { type: 'heading', level: 2, text: 'Checklist' },
      {
        type: 'task-list',
        items: [
          { text: 'Cut the release branch', checked: true },
          { text: 'Run the full end-to-end suite', checked: true },
          { text: 'Write the changelog' },
          { text: 'Tag and publish the build' },
        ],
      },
      { type: 'heading', level: 2, text: 'Cutting the branch' },
      {
        type: 'code',
        language: 'bash',
        code: 'git checkout -b release-11.4 origin/master\ngit push origin release-11.4',
      },
    ],
  },
  {
    id: 'on-call',
    parentId: 'engineering',
    title: 'On-call runbook',
    icon: '📟',
    status: 'draft',
    ...UPDATED,
    blocks: [
      {
        type: 'callout',
        tone: 'warning',
        content:
          'Page the incident commander before you roll anything back in production.',
      },
      { type: 'heading', level: 2, text: 'When you get paged' },
      {
        type: 'ordered-list',
        items: [
          'Acknowledge the page within five minutes',
          'Open an incident channel and post the alert',
          'Check the dashboards linked in the alert',
        ],
      },
      {
        type: 'paragraph',
        content: [
          'Escalate to the team lead if the issue is not mitigated within 30 minutes. Use ',
          { text: '/incident start', code: true },
          ' to open the channel.',
        ],
      },
    ],
  },
  {
    id: 'code-review',
    parentId: 'engineering',
    title: 'Code review guidelines',
    icon: '🔍',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content:
          'Reviews are about the code, never the person. Ask questions, suggest alternatives, and approve once it is good enough to ship.',
      },
    ],
  },
  {
    id: 'design',
    title: 'Design',
    icon: '🎨',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content: 'How design works with product and engineering.',
      },
    ],
  },
  {
    id: 'compass',
    parentId: 'design',
    title: 'Compass guidelines',
    icon: '🧭',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content:
          'Compass is our design system. Use its components and tokens before inventing new UI.',
      },
      { type: 'heading', level: 2, text: 'Rules of thumb' },
      {
        type: 'bullet-list',
        items: [
          'One primary button per view',
          'Use spacing tokens, never raw pixel values',
          'Text stays at 72% opacity or more',
        ],
      },
    ],
  },
  {
    id: 'meetings',
    title: 'Meeting notes',
    icon: '📝',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content: 'Notes from our weekly product sync, newest first.',
      },
    ],
  },
  {
    id: 'sync-dec-29',
    parentId: 'meetings',
    title: 'Weekly sync: Dec 29',
    ...UPDATED,
    blocks: [
      { type: 'heading', level: 2, text: 'Attendees' },
      {
        type: 'paragraph',
        content: 'Product, design and engineering leads.',
      },
      { type: 'heading', level: 2, text: 'Decisions' },
      {
        type: 'bullet-list',
        items: [
          'Docs ships to beta in the January release',
          'Search improvements move to the next cycle',
        ],
      },
      { type: 'heading', level: 2, text: 'Action items' },
      {
        type: 'task-list',
        items: [
          { text: 'Draft the beta announcement' },
          { text: 'Book the usability sessions', checked: true },
        ],
      },
    ],
  },
  {
    id: 'sync-dec-22',
    parentId: 'meetings',
    title: 'Weekly sync: Dec 22',
    ...UPDATED,
    blocks: [
      {
        type: 'paragraph',
        content: 'Short sync before the holidays. No decisions recorded.',
      },
    ],
  },
];

/**
 * Page ids in the space home's "Recently updated" order (most recent
 * first), as the live test space lists them.
 */
export const CONFLUX_RECENT_PAGE_IDS: string[] = [
  'release',
  'sync-dec-22',
  'sync-dec-29',
  'meetings',
  'compass',
  'design',
  'code-review',
  'on-call',
  'engineering',
  'onboarding',
  'welcome',
];

/** `CONFLUX_PAGES` in "Recently updated" order. */
export const CONFLUX_RECENT_PAGES: ConfluxPage[] = CONFLUX_RECENT_PAGE_IDS.map(
  (id) => CONFLUX_PAGES.find((page) => page.id === id),
).filter((page): page is ConfluxPage => page !== undefined);
