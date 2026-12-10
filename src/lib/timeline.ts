import type { TimelineItem } from '@/data/profile';

export type Position = 'top' | 'bottom';

export type PlacedItem = TimelineItem & {
  id: string;
  /** Cards alternate above and below the horizontal line. */
  position: Position;
};

/**
 * Orders the timeline oldest-first (left to right) and alternates cards above and below the
 * line. Events that overlap in time end up next to each other on opposite sides of the line.
 */
export function layoutTimeline(items: TimelineItem[], currentYear = new Date().getFullYear()) {
  const endYear = (it: TimelineItem) => (it.end === 'Present' ? currentYear : (it.end ?? it.start));
  return items
    .map((it, i) => ({ it, i }))
    .sort((a, b) => a.it.start - b.it.start || endYear(a.it) - endYear(b.it) || a.i - b.i)
    .map(({ it, i }, n): PlacedItem => ({
      ...it,
      id: `tl-${i}`,
      position: n % 2 === 0 ? 'top' : 'bottom',
    }));
}

export function formatRange(item: Pick<TimelineItem, 'start' | 'end' | 'dateLabel'>) {
  if (item.dateLabel) return item.dateLabel;
  if (item.end === null || item.end === item.start) return String(item.start);
  return `${item.start} – ${item.end}`;
}
