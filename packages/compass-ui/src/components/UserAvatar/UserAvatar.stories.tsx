import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import avatarAikoTan from '@/assets/avatars/Aiko Tan.png';
import avatarArjunPatel from '@/assets/avatars/Arjun Patel.png';
import avatarDariusCole from '@/assets/avatars/Darius Cole.png';
import avatarDavidLiang from '@/assets/avatars/David Liang.png';
import avatarEmmaNovak from '@/assets/avatars/Emma Novak.png';
import avatarEthanBrooks from '@/assets/avatars/Ethan Brooks.png';
import avatarIsabellaCruz from '@/assets/avatars/Isabella Cruz.png';
import avatarLeilaHaddad from '@/assets/avatars/Leila Haddad.png';
import avatarLeonardRiley from '@/assets/avatars/Leonard Riley.png';
import avatarLukasMeyer from '@/assets/avatars/Lukas Meyer.png';
import avatarMarcoRinaldi from '@/assets/avatars/Marco Rinaldi.png';
import avatarMatty from '@/assets/avatars/Matty.png';
import avatarSofiaBauer from '@/assets/avatars/Sofia Bauer.png';
import UserAvatar from './UserAvatar';
import type {
  UserAvatarSemanticFallbackColor,
  UserAvatarSize,
} from './UserAvatar';

/** Sentinel the `src` control maps "Custom URL" to; resolved by `resolveSrc`. */
const CUSTOM_URL = '__custom-url__';

/** Resolves the `src` control, using the `customSrc` text when "Custom URL" is picked. */
function resolveSrc(args: {
  src?: string;
  customSrc?: string;
}): string | undefined {
  return args.src === CUSTOM_URL ? args.customSrc || undefined : args.src;
}

/** Image choices for the `src` control; the key is shown in Controls. */
const AVATARS: Record<string, string> = {
  'Aiko Tan': avatarAikoTan,
  'Arjun Patel': avatarArjunPatel,
  'Darius Cole': avatarDariusCole,
  'David Liang': avatarDavidLiang,
  'Emma Novak': avatarEmmaNovak,
  'Ethan Brooks': avatarEthanBrooks,
  'Isabella Cruz': avatarIsabellaCruz,
  'Leila Haddad': avatarLeilaHaddad,
  'Leonard Riley': avatarLeonardRiley,
  'Lukas Meyer': avatarLukasMeyer,
  'Marco Rinaldi': avatarMarcoRinaldi,
  Matty: avatarMatty,
  'Sofia Bauer': avatarSofiaBauer,
  'Custom URL': CUSTOM_URL,
};

/** Every Figma User Avatar size. */
const IMAGE_SIZES: UserAvatarSize[] = [
  '12',
  '16',
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '48',
  '50',
  '56',
  '64',
  '72',
  '80',
  '96',
  '120',
  '128',
];
/** Sizes that can show a badge (the guideline says not to below 20px). */
const STATUS_SIZES: UserAvatarSize[] = [
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '48',
  '50',
  '56',
  '64',
  '72',
  '80',
  '96',
  '120',
  '128',
];
const PALETTE_SIZES: UserAvatarSize[] = ['32', '36', '40', '48', '50', '56'];
const STATUSES = ['online', 'away', 'do-not-disturb', 'offline'] as const;
const FALLBACK_COLORS: UserAvatarSemanticFallbackColor[] = [
  'pink',
  'berry',
  'bark',
  'caramel',
  'ochre',
  'jade',
  'teal',
  'lagoon',
  'cornflower',
  'violet',
  'fuchsia',
  'neutral',
];

const FALLBACK_SAMPLES: Record<
  UserAvatarSemanticFallbackColor,
  { name: string; lightHex: string; darkHex: string }
> = {
  teal: { name: 'Aiko Tan', lightHex: '#108282', darkHex: '#36e7e7' },
  lagoon: { name: 'Arjun Patel', lightHex: '#0e6b92', darkHex: '#96b6c9' },
  jade: { name: 'David Liang', lightHex: '#587364', darkHex: '#46a478' },
  cornflower: { name: 'Sofia Bauer', lightHex: '#1e5ba8', darkHex: '#5a98eb' },
  violet: { name: 'Ethan Brooks', lightHex: '#7b3ec4', darkHex: '#a26af1' },
  fuchsia: { name: 'Isabella Cruz', lightHex: '#9426a8', darkHex: '#bb56ce' },
  berry: { name: 'Leonard Riley', lightHex: '#9b176b', darkHex: '#d7559f' },
  pink: { name: 'Leila Haddad', lightHex: '#c4237a', darkHex: '#ff87bb' },
  caramel: { name: 'Lukas Meyer', lightHex: '#9c6d2b', darkHex: '#bf801f' },
  ochre: { name: 'Emma Novak', lightHex: '#5f5c20', darkHex: '#838154' },
  bark: { name: 'Marco Rinaldi', lightHex: '#5d2c0c', darkHex: '#e6bda8' },
  neutral: { name: 'Darius Cole', lightHex: '#606678', darkHex: '#7a8198' },
};

const CLASSIFICATION_MARKINGS = [
  { label: 'UNCLASSIFIED', bg: '#007A33', fg: '#ffffff' },
  { label: 'CUI', bg: '#502B85', fg: '#ffffff' },
  { label: 'CONFIDENTIAL', bg: '#0033A0', fg: '#ffffff' },
  { label: 'SECRET', bg: '#C8102E', fg: '#ffffff' },
  { label: 'TOP SECRET', bg: '#FF8C00', fg: '#1b1d22' },
  { label: 'TS//SCI', bg: '#FCE83A', fg: '#1b1d22' },
] as const;

const labelStyle = {
  width: '100%',
  fontSize: 12,
  color: 'var(--center-channel-color)',
  marginBottom: 8,
} as const;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <span style={labelStyle}>{label}</span>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
        }}
      >
        {children}
      </div>
    </div>
  );
}

const meta = {
  title: 'Components/Images and Icons/User Avatar',
  component: UserAvatar,
  tags: ['autodocs'],
  argTypes: {
    src: {
      control: 'select',
      options: Object.keys(AVATARS),
      mapping: AVATARS,
      description: 'Avatar image. Pick "Custom URL" to use `customSrc`.',
    },
    customSrc: {
      control: 'text',
      description: 'Image URL or path used when `src` is "Custom URL".',
    },
    size: { control: 'select', options: IMAGE_SIZES },
    status: {
      control: 'select',
      options: [undefined, ...STATUSES],
      description:
        'Status badge. Omit for none. `true` (legacy) also means online.',
    },
    fallbackColor: { control: 'select', options: FALLBACK_COLORS },
  },
  args: { src: 'Sofia Bauer' },
  render: (args) => {
    const { customSrc, ...props } = args as typeof args & {
      customSrc?: string;
    };
    return (
      <UserAvatar {...props} src={resolveSrc({ src: props.src, customSrc })} />
    );
  },
} satisfies Meta<typeof UserAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    alt: 'Marco Rinaldi',
    size: '48',
  },
};

export const WithStatus: Story = {
  parameters: { controls: { include: ['src', 'customSrc'] } },
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {STATUSES.map((status) => (
        <div
          key={status}
          style={{ display: 'flex', gap: 16, alignItems: 'end' }}
        >
          {STATUS_SIZES.map((size) => (
            <div
              key={size}
              style={{
                display: 'grid',
                gap: 8,
                justifyItems: 'center',
                color: 'var(--center-channel-color)',
                fontSize: 12,
              }}
            >
              <UserAvatar
                alt="Sofia Bauer"
                src={resolveSrc(args)}
                size={size}
                status={status}
              />
              <span>{size}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const ImageSizes: Story = {
  parameters: { controls: { include: ['src', 'customSrc'] } },
  render: (args) => (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'end' }}
    >
      {IMAGE_SIZES.map((size) => (
        <div
          key={size}
          style={{
            display: 'grid',
            gap: 8,
            justifyItems: 'center',
            color: 'var(--center-channel-color)',
            fontSize: 12,
          }}
        >
          <UserAvatar alt="Leonard Riley" src={resolveSrc(args)} size={size} />
          <span>{size}</span>
        </div>
      ))}
    </div>
  ),
};

export const Fallback: Story = {
  args: {
    src: undefined,
    alt: 'Danielle Okoro',
    name: 'Danielle Okoro',
  },
  parameters: {
    controls: { include: ['name', 'fallbackColor', 'fallbackOutline'] },
  },
  render: ({ name, fallbackColor, fallbackOutline }) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <span style={labelStyle}>Sizes</span>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'end',
          }}
        >
          {IMAGE_SIZES.map((size) => (
            <div
              key={size}
              style={{
                display: 'grid',
                gap: 8,
                justifyItems: 'center',
                color: 'var(--center-channel-color)',
                fontSize: 12,
              }}
            >
              <UserAvatar
                alt={name ?? 'Danielle Okoro'}
                name={name}
                fallbackColor={fallbackColor}
                fallbackOutline={fallbackOutline}
                size={size}
              />
              <span>{size}</span>
            </div>
          ))}
        </div>
      </div>
      <Row label="Colors (12 semantic tokens)">
        {FALLBACK_COLORS.map((color) => (
          <div
            key={color}
            style={{
              display: 'grid',
              gap: 8,
              justifyItems: 'center',
              color: 'var(--center-channel-color)',
              fontSize: 12,
            }}
          >
            <UserAvatar
              alt={name ?? 'Danielle Okoro'}
              name={name}
              fallbackColor={color}
              fallbackOutline={fallbackOutline}
              size="40"
            />
            <span>{color}</span>
          </div>
        ))}
      </Row>
    </div>
  ),
};

export const FallbackPalette: Story = {
  name: 'Fallback Palette',
  parameters: {
    controls: { disable: true },
  },
  render: () => {
    const renderThemePanel = (theme: 'denim' | 'onyx', heading: string) => {
      const isDark = theme === 'onyx';
      return (
        <section
          data-theme={theme}
          style={{
            backgroundColor: 'var(--center-channel-bg)',
            color: 'var(--center-channel-color)',
            border: '1px solid rgba(var(--center-channel-color-rgb), 0.16)',
            borderRadius: 12,
            padding: 20,
            display: 'grid',
            gap: 20,
          }}
        >
          <div style={{ display: 'grid', gap: 4 }}>
            <strong style={{ fontSize: 15 }}>{heading}</strong>
            <span
              style={{
                fontSize: 12,
                color: 'var(--center-channel-color-muted)',
              }}
            >
              Initials token: <code>--avatar-fallback-color</code> (
              {isDark ? '#090a0b' : '#ffffff'})
            </span>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {FALLBACK_COLORS.map((color) => {
              const sample = FALLBACK_SAMPLES[color];
              const hex = isDark ? sample.darkHex : sample.lightHex;
              return (
                <div
                  key={color}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px minmax(0, 1fr)',
                    gap: 12,
                    alignItems: 'start',
                  }}
                >
                  <div style={{ display: 'grid', gap: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      {color}
                    </span>
                    <code
                      style={{
                        fontSize: 11,
                        color: 'var(--center-channel-color-muted)',
                      }}
                    >
                      {hex}
                    </code>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                      alignItems: 'flex-end',
                    }}
                  >
                    {PALETTE_SIZES.map((size) => (
                      <div
                        key={size}
                        style={{
                          display: 'grid',
                          justifyItems: 'center',
                          gap: 4,
                          fontSize: 10,
                          color: 'var(--center-channel-color-muted)',
                        }}
                      >
                        <UserAvatar
                          alt={sample.name}
                          name={sample.name}
                          fallbackColor={color}
                          size={size}
                        />
                        <span>{size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>
              Side-by-side with US Classification Marking banners (OKLab ΔE ≥
              10)
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              {CLASSIFICATION_MARKINGS.map((marking) => (
                <div
                  key={marking.label}
                  style={{
                    backgroundColor: marking.bg,
                    color: marking.fg,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textAlign: 'center',
                    padding: '6px 10px',
                    borderRadius: 4,
                  }}
                >
                  {marking.label}
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'center',
                paddingTop: 4,
              }}
            >
              {FALLBACK_COLORS.map((color) => {
                const sample = FALLBACK_SAMPLES[color];
                return (
                  <UserAvatar
                    key={color}
                    alt={sample.name}
                    name={sample.name}
                    fallbackColor={color}
                    size="40"
                  />
                );
              })}
            </div>
          </div>
        </section>
      );
    };

    return (
      <div style={{ display: 'grid', gap: 24 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
            gap: 24,
          }}
        >
          {renderThemePanel('denim', 'Light Theme (Denim — #ffffff)')}
          {renderThemePanel('onyx', 'Dark Theme (Onyx — #191b1f)')}
        </div>

        <section
          style={{
            display: 'grid',
            gap: 8,
            color: 'var(--center-channel-color)',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            Conditional 1px neutral outline on low-contrast mid-tone surface
            (&lt; 3:1 fill contrast)
          </span>
          <div
            data-theme="denim"
            style={{
              backgroundColor: '#777b88',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
            }}
          >
            {FALLBACK_COLORS.map((color) => {
              const sample = FALLBACK_SAMPLES[color];
              return (
                <UserAvatar
                  key={color}
                  alt={sample.name}
                  name={sample.name}
                  fallbackColor={color}
                  size="40"
                />
              );
            })}
          </div>
        </section>
      </div>
    );
  },
};

export const AllVariants: Story = {
  parameters: {
    controls: { include: ['src', 'customSrc'] },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <Row label="Image">
        {IMAGE_SIZES.map((size) => (
          <UserAvatar
            key={size}
            alt="Leonard Riley"
            src={resolveSrc(args)}
            size={size}
          />
        ))}
      </Row>
      <Row label="Image with status">
        {STATUS_SIZES.map((size) => (
          <UserAvatar
            key={size}
            alt="Sofia Bauer"
            src={resolveSrc(args)}
            size={size}
            status="online"
          />
        ))}
      </Row>
      <Row label="Fallback">
        {IMAGE_SIZES.map((size) => (
          <UserAvatar
            key={size}
            alt="Danielle Okoro"
            name="Danielle Okoro"
            size={size}
          />
        ))}
      </Row>
      <Row label="Fallback with status">
        {STATUS_SIZES.map((size) => (
          <UserAvatar
            key={size}
            alt="Danielle Okoro"
            name="Danielle Okoro"
            size={size}
            status="online"
          />
        ))}
      </Row>
      <Row label="Fallback colors">
        {FALLBACK_COLORS.map((fallbackColor) => (
          <UserAvatar
            key={fallbackColor}
            alt="Sample User"
            name="Sample User"
            fallbackColor={fallbackColor}
            size="40"
          />
        ))}
      </Row>
    </div>
  ),
};
