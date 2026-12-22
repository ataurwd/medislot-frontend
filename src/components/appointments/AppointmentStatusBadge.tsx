import { Badge } from '@/components/common';
import { AppointmentStatus } from '@/types';

const STATUS_VARIANT: Record<
  AppointmentStatus,
  'warning' | 'mint' | 'danger' | 'primary' | 'neutral'
> = {
  Pending: 'warning',
  Approved: 'mint',
  Rejected: 'danger',
  Completed: 'primary',
  Cancelled: 'neutral',
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge variant={STATUS_VARIANT[status] || 'neutral'}>{status}</Badge>;
}
