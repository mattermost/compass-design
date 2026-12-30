import type { ReactNode } from 'react';
import AlertCircleOutlineIcon from '@mattermost/compass-icons/components/alert-circle-outline';
import CheckCircleOutlineIcon from '@mattermost/compass-icons/components/check-circle-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import type { TagType } from '@mattermost/compass-ui/components/tag';
import type { ConfluxPageStatus } from '../../types';

export type ConfluxSetStatus = Exclude<ConfluxPageStatus, ''>;

/** Label, Tag type and glyph of each set status. */
export const CONFLUX_STATUS: Record<
  ConfluxSetStatus,
  { label: string; type: TagType; glyph: ReactNode }
> = {
  draft: { label: 'Draft', type: 'default', glyph: <PencilOutlineIcon /> },
  'in-review': {
    label: 'In review',
    type: 'warning',
    glyph: <EyeOutlineIcon />,
  },
  approved: {
    label: 'Approved',
    type: 'success',
    glyph: <CheckCircleOutlineIcon />,
  },
  'changes-requested': {
    label: 'Changes requested',
    type: 'danger',
    glyph: <AlertCircleOutlineIcon />,
  },
};

/** The status's visible label ("In review"); empty for no status. */
export function confluxStatusLabel(status: ConfluxPageStatus): string {
  return status ? CONFLUX_STATUS[status].label : '';
}
