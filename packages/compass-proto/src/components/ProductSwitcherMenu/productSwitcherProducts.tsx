import BullseyeArrowIcon from '../../icons/BullseyeArrowIcon';
import ClipboardTextOutlineIcon from '../../icons/ClipboardTextOutlineIcon';
import MessageProcessingOutlineIcon from '../../icons/MessageProcessingOutlineIcon';
import type { ProductSwitcherProductItem } from './ProductSwitcherMenu';

export const DEFAULT_PRODUCT_SWITCHER_PRODUCTS: ProductSwitcherProductItem[] = [
  {
    id: 'channels',
    label: 'Channels',
    icon: <MessageProcessingOutlineIcon />,
  },
  {
    id: 'boards',
    label: 'Boards',
    icon: <BullseyeArrowIcon />,
  },
  {
    id: 'playbooks',
    label: 'Playbooks',
    icon: <ClipboardTextOutlineIcon />,
  },
];
