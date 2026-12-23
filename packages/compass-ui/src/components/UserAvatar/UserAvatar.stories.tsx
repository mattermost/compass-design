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
  teal: { name: 'Aiko Tan', lightHex: '#2d9297', darkHex: '#21f4f9' },
  lagoon: { name: 'Arjun Patel', lightHex: '#28a8f1', darkHex: '#70c9f7' },
  jade: { name: 'David Liang', lightHex: '#617d64', darkHex: '#76ba81' },
  cornflower: { name: 'Sofia Bauer', lightHex: '#00618b', darkHex: '#5e99d4' },
  violet: { name: 'Ethan Brooks', lightHex: '#8e37dc', darkHex: '#ab4de2' },
  fuchsia: { name: 'Isabella Cruz', lightHex: '#bd0cae', darkHex: '#ba40ab' },
  berry: { name: 'Leonard Riley', lightHex: '#a5096a', darkHex: '#fd4ac0' },
  pink: { name: 'Leila Haddad', lightHex: '#f13075', darkHex: '#f5a0bf' },
  caramel: { name: 'Lukas Meyer', lightHex: '#b77b1e', darkHex: '#bd8933' },
  ochre: { name: 'Emma Novak', lightHex: '#5f5b28', darkHex: '#6f774e' },
  bark: { name: 'Marco Rinaldi', lightHex: '#492a0f', darkHex: '#fccbbd' },
  neutral: { name: 'Darius Cole', lightHex: '#9aa1ad', darkHex: '#888993' },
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
    alt: 'Leonard Riley',
    name: 'Leonard Riley',
  },
  parameters: {
    controls: { include: ['name', 'fallbackColor'] },
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
  render: ({ name, fallbackColor }) => (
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
                alt={name ?? 'Leonard Riley'}
                name={name}
                fallbackColor={fallbackColor}
                size={size}
              />
              <span>{size}</span>
            </div>
          ))}
        </div>
      </div>
      <Row label="Colors (12 palette tokens)">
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
              alt={name ?? 'Leonard Riley'}
              name={name}
              fallbackColor={color}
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
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
  render: (_args, context) => {
    const theme = (context.globals.theme as string | undefined) ?? 'denim';
    const isDark = theme === 'onyx' || theme === 'indigo';

    return (
      <section
        style={{
          color: 'var(--center-channel-color)',
          display: 'grid',
          gap: 20,
        }}
      >
        <div style={{ display: 'grid', gap: 4 }}>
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
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{color}</span>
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
                  {IMAGE_SIZES.map((size) => (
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
            Side-by-side with US Classification Marking banners (OKLab ΔE ≥ 10)
          </span>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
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
  },
};

export const AllVariants: Story = {
  parameters: {
    controls: { include: ['src', 'customSrc'] },
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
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
            alt="Leonard Riley"
            name="Leonard Riley"
            size={size}
          />
        ))}
      </Row>
      <Row label="Fallback with status">
        {STATUS_SIZES.map((size) => (
          <UserAvatar
            key={size}
            alt="Leonard Riley"
            name="Leonard Riley"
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
