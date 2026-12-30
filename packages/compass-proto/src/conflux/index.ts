/**
 * Conflux kit — building blocks for prototypes of Conflux, the Mattermost
 * documentation plugin ("Docs"): a channel becomes a space, and its pages are
 * a tree under the channel in the sidebar. See `src/conflux/README.md`.
 */

// Model
export * from './types';
export * from './utils/pageTree';
export * from './utils/toolbarFold';

// Sidebar (with ChannelsSidebar's row `actions`, `children` and group `footer`)
export * from './components/ConfluxPageTree';
export * from './components/ConfluxSpaceToggle';

// Page
export * from './components/ConfluxPageView';
export * from './components/ConfluxPageBar';
export * from './components/ConfluxBreadcrumbs';
export * from './components/ConfluxStatusTag';
export * from './components/ConfluxDocument';
export * from './components/ConfluxShareModal';

// Space home
export * from './components/ConfluxSpaceHome';
export * from './components/ConfluxSpaceHero';
export * from './components/ConfluxSpaceTopBar';

// Demo data
export * from './fixtures/handbook';
export * from './fixtures/people';
