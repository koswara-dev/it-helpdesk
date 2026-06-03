import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/id';

// Extend dayjs with relative time features
dayjs.extend(relativeTime);
// Set global locale to Indonesian
dayjs.locale('id');

/**
 * Returns a relative time string (e.g., "3 menit yang lalu", "sehari yang lalu")
 */
export const formatRelativeTime = (isoString: string): string => {
  if (!isoString) return '';
  return dayjs(isoString).fromNow();
};

/**
 * Returns a short formatted date (e.g., "3 Jun")
 */
export const formatShortDate = (isoString: string): string => {
  if (!isoString) return '';
  return dayjs(isoString).format('D MMM');
};

/**
 * Returns a localized full date (e.g., "03/06/2026")
 */
export const formatFullDate = (isoString: string): string => {
  if (!isoString) return '';
  return dayjs(isoString).format('DD/MM/YYYY');
};

export default dayjs;
