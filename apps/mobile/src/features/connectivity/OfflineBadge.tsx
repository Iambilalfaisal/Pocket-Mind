import { strings } from '@/i18n';
import { Badge } from '@/ui';

import { useOnlineStatus } from './useOnlineStatus';

/** Shows that replies are made on the phone, whether or not there is internet. */
export function OfflineBadge() {
  const status = useOnlineStatus();
  if (status === 'unknown') return null;
  return status === 'offline' ? (
    <Badge label={strings.connectivity.offline} tone="success" dot />
  ) : (
    <Badge label={strings.connectivity.online} />
  );
}
