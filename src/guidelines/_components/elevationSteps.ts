export interface ElevationStep {
  level: number;
  token?: string;
  summary: string;
  uses: string[];
}

export const ELEVATION_STEPS: ElevationStep[] = [
  {
    level: 0,
    summary: 'The default surface; no shadow applied.',
    uses: [],
  },
  {
    level: 1,
    token: '--elevation-1',
    summary: 'Subtle lift off the base',
    uses: ['Message Hover Actions', 'Message Attachments', 'Cards'],
  },
  {
    level: 2,
    token: '--elevation-2',
    summary: 'Hovered state of Level 1 surfaces',
    uses: ['Message Attachments Hover', 'Cards Hover'],
  },
  {
    level: 3,
    token: '--elevation-3',
    summary: 'Transient surface above content',
    uses: ['Tooltip'],
  },
  {
    level: 4,
    token: '--elevation-4',
    summary: 'Floating menus and popovers',
    uses: [
      'Popover Parent Menu',
      'Channel Member Popover',
      'Profile Popover',
      'Status Popover',
      'Emoji Popover',
      'Autocomplete Popover Menus',
    ],
  },
  {
    level: 5,
    token: '--elevation-5',
    summary: 'Stacked above a Level 4 surface',
    uses: ['Popover Child Menu'],
  },
  {
    level: 6,
    token: '--elevation-6',
    summary: 'Page-blocking surfaces',
    uses: ['Modals'],
  },
];
