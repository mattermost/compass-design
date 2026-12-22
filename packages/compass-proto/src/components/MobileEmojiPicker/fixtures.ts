import AirplaneVariantIcon from '@mattermost/compass-icons/components/airplane-variant';
import BasketballIcon from '@mattermost/compass-icons/components/basketball';
import EmoticonCustomOutlineIcon from '@mattermost/compass-icons/components/emoticon-custom-outline';
import type { EmojiCategory } from '@mattermost/compass-ui/components/emoji-popover';
import { EMOJI_CATEGORIES, SHORTCODES } from '../EmojiPopover/fixtures';

const AWARDS = ['🏆', '🥇', '🥈', '🥉', '🎖️', '🏅'];

const OBJECTS = [
  '⌚',
  '📱',
  '💻',
  '🖨️',
  '📷',
  '🎥',
  '📞',
  '📺',
  '⏰',
  '🔋',
  '💡',
  '🔦',
  '🔧',
  '🔨',
  '🔑',
  '🔒',
  '📦',
  '📚',
  '📎',
  '📌',
  '✂️',
];

/**
 * The shared desktop categories, arranged to match the 11 icons in the mobile
 * design. The desktop fixtures file sports under the lightbulb and hearts under
 * "Objects"; here those become Activities (basketball) and Symbols (heart).
 */
export const MOBILE_EMOJI_CATEGORIES: EmojiCategory[] =
  EMOJI_CATEGORIES.flatMap((category): EmojiCategory[] => {
    switch (category.id) {
      case 'food': {
        const sports =
          EMOJI_CATEGORIES.find(({ id }) => id === 'activities')?.emojis ?? [];
        return [
          category,
          {
            id: 'activities',
            icon: BasketballIcon,
            label: 'Activities',
            emojis: [...sports, '🎯', '🎮', '🎲', ...AWARDS],
          },
        ];
      }
      case 'travel':
        return [{ ...category, icon: AirplaneVariantIcon }];
      case 'activities':
        return [
          { ...category, id: 'objects', label: 'Objects', emojis: OBJECTS },
        ];
      case 'objects':
        return [
          {
            ...category,
            id: 'symbols',
            label: 'Symbols',
            emojis: category.emojis.filter((emoji) => !AWARDS.includes(emoji)),
          },
        ];
      case 'custom':
        return [{ ...category, icon: EmoticonCustomOutlineIcon }];
      default:
        return [category];
    }
  });

export const MOBILE_SHORTCODES: Record<string, string> = {
  ...SHORTCODES,
  '🎱': '8ball',
  '🎯': 'dart',
  '🎮': 'video_game',
  '🎲': 'game_die',
  '⌚': 'watch',
  '📱': 'iphone',
  '💻': 'computer',
  '🖨️': 'printer',
  '📷': 'camera',
  '🎥': 'movie_camera',
  '📞': 'telephone_receiver',
  '📺': 'tv',
  '⏰': 'alarm_clock',
  '🔋': 'battery',
  '💡': 'bulb',
  '🔦': 'flashlight',
  '🔧': 'wrench',
  '🔨': 'hammer',
  '🔑': 'key',
  '🔒': 'lock',
  '📦': 'package',
  '📚': 'books',
  '📎': 'paperclip',
  '📌': 'pushpin',
  '✂️': 'scissors',
};
