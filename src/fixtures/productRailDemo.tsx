import CreationOutlineIcon from '@mattermost/compass-icons/components/creation-outline';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import ProductBoardsIcon from '@mattermost/compass-icons/components/product-boards';
import ProductChannelsIcon from '@mattermost/compass-icons/components/product-channels';
import ProductPlaybooksIcon from '@mattermost/compass-icons/components/product-playbooks';
import LightningBoltOutlineIcon from '@mattermost/compass-icons/components/lightning-bolt-outline';
import {
  type GlobalHeaderProduct,
  type ProductRailItemData,
  type ProductRailTeam,
} from '@mattermost/compass-proto';
import avatarStaffTeam from '@/assets/avatars/Staff Team.png';

/** Demo ids are the Global Header's products, so the specimen can pass them straight to `ProductShell`. */
export type ProductRailDemoId = GlobalHeaderProduct;

/** Product Rail items shared by the docs anatomy stage, specimen, and Product layout. 20px glyphs, as the webapp's rail (Docs is `file-text-outline`). */
export const productRailDemoItems: (ProductRailItemData & {
  id: ProductRailDemoId;
})[] = [
  {
    id: 'channels',
    label: 'Channels',
    icon: <ProductChannelsIcon size={20} />,
    unreadBadge: true,
  },
  {
    id: 'boards',
    label: 'Boards',
    icon: <ProductBoardsIcon size={20} />,
  },
  {
    id: 'playbooks',
    label: 'Playbooks',
    icon: <ProductPlaybooksIcon size={20} />,
    mentionBadge: 3,
  },
  {
    id: 'agents',
    label: 'Agents',
    icon: <CreationOutlineIcon size={20} />,
  },
  {
    id: 'docs',
    label: 'Docs',
    icon: <FileTextOutlineIcon size={20} />,
  },
  {
    id: 'automation',
    label: 'Automation',
    icon: <LightningBoltOutlineIcon size={20} />,
  },
];

/**
 * Teams for the Product Rail team button and menu. The current team has an image; the others keep
 * their initials fallback.
 */
export const productRailDemoTeams: ProductRailTeam[] = [
  { id: 'contributors', name: 'Contributors', src: avatarStaffTeam },
  { id: 'design', name: 'Design', initials: 'De', unread: true },
  { id: 'acme', name: 'Acme', initials: 'Ac', mentions: 3 },
];
