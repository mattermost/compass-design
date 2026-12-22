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
  '⛳': 'golf',
  '⛷️': 'skier',
  '⛸️': 'ice_skate',
  '❣️': 'heavy_heart_exclamation',
  '🇦🇷': 'argentina',
  '🇦🇺': 'australia',
  '🇧🇷': 'brazil',
  '🇨🇦': 'canada',
  '🇨🇳': 'china',
  '🇩🇪': 'germany',
  '🇫🇷': 'france',
  '🇬🇧': 'united_kingdom',
  '🇮🇳': 'india',
  '🇯🇵': 'japan',
  '🇰🇷': 'south_korea',
  '🇲🇽': 'mexico',
  '🇳🇬': 'nigeria',
  '🇸🇦': 'saudi_arabia',
  '🇺🇸': 'united_states',
  '🇿🇦': 'south_africa',
  '🌶️': 'hot_pepper',
  '🌽': 'corn',
  '🍞': 'bread',
  '🍳': 'fried_egg',
  '🎖️': 'military_medal',
  '🎗️': 'reminder_ribbon',
  '🎣': 'fishing_pole_and_fish',
  '🎽': 'running_shirt_with_sash',
  '🏅': 'sports_medal',
  '🏇': 'horse_racing',
  '🏉': 'rugby_football',
  '🏍️': 'racing_motorcycle',
  '🏎️': 'racing_car',
  '🏏': 'cricket_bat_and_ball',
  '🏑': 'field_hockey',
  '🏒': 'ice_hockey',
  '🏳️‍⚧️': 'transgender_flag',
  '🏳️‍🌈': 'rainbow_flag',
  '🏴‍☠️': 'pirate_flag',
  '🏸': 'badminton',
  '👂': 'ear',
  '👃': 'nose',
  '💓': 'beating_heart',
  '💗': 'growing_heart',
  '💝': 'heart_with_ribbon',
  '💞': 'revolving_hearts',
  '💟': 'heart_decoration',
  '🖖': 'vulcan_salute',
  '🚇': 'metro',
  '🚌': 'bus',
  '🚎': 'trolleybus',
  '🚑': 'ambulance',
  '🚒': 'fire_engine',
  '🚓': 'police_car',
  '🚔': 'oncoming_police_car',
  '🚕': 'taxi',
  '🚙': 'recreational_vehicle',
  '🚚': 'delivery_truck',
  '🚛': 'articulated_lorry',
  '🚜': 'tractor',
  '🚲': 'bicycle',
  '🛵': 'motor_scooter',
  '🛷': 'sled',
  '🛹': 'skateboard',
  '🛺': 'auto_rickshaw',
  '🛻': 'pickup_truck',
  '🛼': 'roller_skate',
  '🤌': 'pinched_fingers',
  '🤍': 'white_heart',
  '🤎': 'brown_heart',
  '🤏': 'pinching_hand',
  '🤚': 'raised_back_of_hand',
  '🤛': 'left_facing_fist',
  '🤜': 'right_facing_fist',
  '🤲': 'palms_up_together',
  '🤳': 'selfie',
  '🤺': 'fencing',
  '🤿': 'diving_mask',
  '🥅': 'goal_net',
  '🥇': 'first_place_medal',
  '🥈': 'second_place_medal',
  '🥉': 'third_place_medal',
  '🥊': 'boxing_glove',
  '🥋': 'martial_arts_uniform',
  '🥍': 'lacrosse',
  '🥎': 'softball',
  '🥏': 'flying_disc',
  '🥐': 'croissant',
  '🥕': 'carrot',
  '🥚': 'egg',
  '🥞': 'pancakes',
  '🦵': 'leg',
  '🦶': 'foot',
  '🦻': 'ear_with_hearing_aid',
  '🦼': 'motorized_wheelchair',
  '🦽': 'manual_wheelchair',
  '🧀': 'cheese_wedge',
  '🧄': 'garlic',
  '🧅': 'onion',
  '🧆': 'falafel',
  '🧇': 'waffle',
  '🫰': 'hand_with_index_finger_and_thumb_crossed',
  '🫵': 'index_pointing_at_the_viewer',
  '🫶': 'heart_hands',
};
