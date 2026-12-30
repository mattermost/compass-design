# Oxide kit

Building blocks for prototypes of **Mattermost Oxide**, the Android and iOS
client built for contested and degraded networks (DDIL). Every component reads
the platform (Android or iOS), the network posture and the theme's appearance
from one provider, so a prototype built from the kit flips between both shells
and every network state.

The kit is part of `@mattermost/compass-proto` (prototyping only, never
published). It mirrors the Oxide source rather than Compass patterns, and is
built on Compass tokens, icons and components wherever they fit. Docs: the
**Oxide Home** layout.

The **Oxide sample** prototype in the proto playground
(`src/pages/prototypes/oxide/`) uses every part of the kit. Read it, or copy
it, to start. The playground wraps it in `OxidePrototype`, its own host that
adds the phone stage and the Platform, Scene and Network switchers.

## Start a prototype

```tsx
import {
  OXIDE_POSTS,
  OxidePhone,
  OxideProvider,
  OxideScreen,
  ConversationHeader,
  PostList,
  ComposeBar,
  channelPosts,
  useOxideOutbox,
} from '@mattermost/compass-proto';

export default function MyOxideIdea() {
  return (
    <OxideProvider platform="ios">
      <OxidePhone>
        <Channel />
      </OxidePhone>
    </OxideProvider>
  );
}

// Hooks that read the network (useOxide, useOxideOutbox) must run inside
// OxideProvider, so screens live in a child component.
function Channel() {
  const outbox = useOxideOutbox(OXIDE_POSTS);
  return (
    <OxideScreen
      header={
        <ConversationHeader title="Incident Response" onBack={() => {}} />
      }
      footer={
        <ComposeBar
          placeholder="Write to Incident Response"
          onSend={(t) => outbox.send('incident-response', t)}
        />
      }
    >
      <PostList
        posts={channelPosts(outbox.posts, 'incident-response')}
        allPosts={outbox.posts}
      />
    </OxideScreen>
  );
}
```

Import everything from the package root, `@mattermost/compass-proto`. Before
the first render, give the fixtures their images with `registerOxideMedia`
(see Fixtures).

## The model

| Concept       | Where it comes from                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform      | `OxideProvider` `platform`. Read it with `useOxide().platform`.                                                                                               |
| Network       | `OxideProvider` `posture`: good, congested, offline. `useOxide().posture`.                                                                                    |
| Network mode  | `NetworkModeSheet`: Auto, Full, Conservative, Minimal. Manual modes pin the feature gates.                                                                    |
| Feature gates | `useOxide().gates`: `autoLoadImages`, `searchEnabled`, `linkPreviews`, `emitTyping`. Off unless the link is good.                                             |
| Theme         | The host's Compass theme variables (Oxide draws the server theme, which maps 1:1), plus `OxideProvider` `appearance` and `sidebarAppearance` (light or dark). |
| Outbox        | `useOxideOutbox`: my posts go Queued → Sending → Sent one at a time, wait while offline, and fail on `#fail`.                                                 |

Components already respond to these: `GatedImage` waits for a tap on a slow
link, `ComposeBar` hides typing, `ConnectionBanner` and `ConnectionDot` show the
posture, and `PostRow` draws the delivery state.

## Components

All components have typed props with JSDoc; hover them in the editor.

**Setup**

- `OxideProvider`: platform, posture, appearance and the `--oxide-*` colours. Wrap every Oxide prototype in it.
- `OxidePhone`, `AndroidFrame`: the device frames (`OxidePhone` picks one for the platform).

**Onboarding** (brand surface)

- `OnboardingSurface`, `OnboardingScreen`: the denim brand background and a step layout with forward and back motion.
- `OnboardingField`, `OnboardingButton`, `OnboardingRow`: on-dark fields, buttons and list rows.
- `MattermostLockup`, `BrandLoader`, `WelcomeStory`: logo, connecting loader and the welcome carousel.

**App shell**

- `OxideTabScaffold` + `OxideTabBar`: the five Home tabs. Android docks a Material bar; iOS floats a glass capsule with Search last. Wrap a channel or thread in `OxideTabScaffold pushed`: iOS keeps the bar under it (hidden while the composer has focus), Android shows it full screen.
- `OxideScreen`: one screen: header, optional subheader, scrolling body, optional footer. `surface="page"` is the grouped-list grey behind cards (You).
- `OxideTopBar`: tab title bar for Search, Activity, Saved and You. Android starts the title at 16; iOS centres it (`iosTitle` when iOS names the tab differently, e.g. Profile).
- `OxideIconButton`: header and toolbar icon button (bare on Android, glass well on iOS).
- `OxideOverflowMenu`: the `…` button with its menu.
- `ConnectionDot`: the posture dot in headers; tap opens network status.
- `OxideMentionBadge`: the mention count pill (22 compact, 24 regular, urgent red).
- `OxideEmptyState`: icon circle, title and subtitle for empty lists.

**Home**

- `ChannelListHeader`, `FindChannelsRow`, `ShortcutTiles`, `SidebarCategory`, `ChannelRow`: the channel list.

**Tabs**

- `SearchHeader`: the denim search header and field.
- `OxideFilterChips`: the filter chip row (Activity, search scopes).
- `FeedRow`: a row in Activity, Saved and search results.
- `YouIdentity`, `YouSection`, `YouRow`, `YouFooter`: the You tab. Android draws a flat list with chevrons and a version footer; iOS draws inset-grouped cards and no footer.

**Channel and thread**

- `ConversationHeader`: channel and thread header with back, title and actions.
- `ThreadFollowChip`: Follow / Following.
- `PostList`: a timeline from fixture posts, with date and new-message separators, grouping and thread footers.
- `PostRow`: one post, with delivery state, priority, reactions, image and thread footer.
- `GatedImage`: an image that follows the `autoLoadImages` gate.
- `ComposeBar`: the composer (docked on Android, floating on iOS).

**Calls**

- `useOxideCall`: the simulated call. Join or start, timer, rotating speaker, mute, raise hand, reactions, speaker; Offline shows Reconnecting…. Call it once and pass it down.
- `JoinCallBanner`: the green "Join call" strip under the channel header while a call I'm not in is running.
- `CurrentCallBar`: the call I'm in, docked under the channel header: who is talking, Mute, Leave; tap opens the call screen.
- `CallScreen`: the full call screen (participant grid, controls, React row, People sheet). It portals into the phone.
- `CallParticipant`: one person on the call screen, with speaking halos, mute badge, reaction or raised hand.

**Overlays** (they portal into the phone; render them anywhere inside `OxidePhone`)

- `OxideSheet` + `OxideSheetAction`: a bottom sheet and its rows (a glyph or a person's `avatar` leads).
- `OxideAlertDialog`: confirm dialog (Material dialog on Android, alert on iOS).
- `ServersDrawer`, `TeamSwitcherSheet`: servers and teams.

**Network**

- `NetworkModeSheet`, `NetworkStatusSheet`: mode picker and link status (also the About sheet).
- `ConnectionBanner`: Offline, queued, slow network and "Sent — all caught up".
- `useOxideOutbox`: the simulated outbox. Call it once and pass it down so every screen sees the same posts.

**Utilities**

- `useOxide()`: platform, posture, gates and mode.
- `mentionText(body)`: draws `@username` as a mention in `FeedRow` and `PostRow`.

## Fixtures

`fixtures/oxideFixtures.ts` holds one consistent world: servers, teams, people,
channels, categories and posts (with a thread, an image, reactions, a failed
send and a saved post). Helpers: `oxideUser`, `oxideChannel`, `channelPosts`,
`threadReplies`, `threadParticipants`. Use them, or pass your own data: no
component reads the fixtures directly except `PostList`, which looks up authors
and replies.

compass-proto does not bundle images. Call `registerOxideMedia({ avatars,
sampleImage })` once, before the first render: `avatars` is a path → URL map
(as `import.meta.glob` returns it) whose file base names are the users'
display names.

## Styling

- Use Compass tokens (`--spacing-*`, `--font-size-*`, `--radius-*`, `--duration-*`) and the theme variables (`--sidebar-bg`, `--center-channel-bg`, `--button-bg`, …).
- `OxideProvider` adds `--oxide-*` aliases for Oxide colour roles: `--oxide-primary`, `--oxide-error`, `--oxide-chip-bg`, `--oxide-surface-elevated`, `--oxide-divider`, `--oxide-on-surface-muted`, the `--oxide-on-dark-*` brand set and the iOS glass fills. Prefer these over new colour math.
- Platform differences go in the component: read `useOxide().platform` and add a `--android` / `--ios` modifier. Scenes should not branch on platform.
- The Compass styling rules apply: one BEM block per module, opacity floors, `Scrollbar` for scroll regions.

## Source

Built from the Oxide Android (Compose) and iOS (SwiftUI) shells in
`mattermost/mattermost-mobile-oxide`. The Oxide sample prototype's `docs/`
folder in the proto playground lists the sources and a UI spec extracted from
them.
