import type { TimelineItem } from '@/data/profile';

export type Side = 'left' | 'right';

export type PlacedItem = TimelineItem & {
  id: string;
  side: Side;
  endYear: number;
  /** Duration-bar lane on the spine, or null for single-year events. */
  lane: number | null;
};

export type YearRow = {
  year: number;
  left: PlacedItem[];
  right: PlacedItem[];
  /** Items whose duration bar passes through this year. */
  active: { lane: number; category: PlacedItem['category']; isTop: boolean; isBottom: boolean }[];
};

const resolveEnd = (end: TimelineItem['end'], start: number, currentYear: number) =>
  end === 'Present' ? currentYear : (end ?? start);

/**
 * Lays the timeline out newest-first:
 * - every card sits in the row of its START year;
 * - cards alternate sides, so events that start in the same year land on opposite sides;
 * - multi-year events get a coloured duration bar on the spine, in the lowest free lane.
 */
export function layoutTimeline(items: TimelineItem[], currentYear = new Date().getFullYear()) {
  const sorted = items
    .map((it, i) => ({ ...it, endYear: resolveEnd(it.end, it.start, currentYear), i }))
    .sort((a, b) => b.start - a.start || b.endYear - a.endYear || a.i - b.i);

  // Side assignment: simple alternation over the newest-first order.
  let next: Side = 'left';
  const placed: PlacedItem[] = sorted.map((it) => {
    const side = next;
    next = next === 'left' ? 'right' : 'left';
    return { ...it, id: `tl-${it.i}`, side, lane: null };
  });

  // Lane assignment for multi-year events (greedy interval colouring, oldest first).
  const laneEnds: number[] = [];
  [...placed]
    .filter((p) => p.endYear > p.start)
    .sort((a, b) => a.start - b.start || a.endYear - b.endYear)
    .forEach((p) => {
      let lane = laneEnds.findIndex((end) => end < p.start);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = p.endYear;
      p.lane = lane;
    });

  const top = Math.max(currentYear, ...placed.map((p) => p.endYear));
  const bottom = Math.min(...placed.map((p) => p.start));
  const rows: YearRow[] = [];
  for (let year = top; year >= bottom; year--) {
    const starting = placed.filter((p) => p.start === year);
    rows.push({
      year,
      left: starting.filter((p) => p.side === 'left'),
      right: starting.filter((p) => p.side === 'right'),
      active: placed
        .filter((p) => p.lane !== null && p.start <= year && p.endYear >= year)
        .map((p) => ({
          lane: p.lane as number,
          category: p.category,
          isTop: p.endYear === year,
          isBottom: p.start === year,
        })),
    });
  }
  return { rows, laneCount: laneEnds.length };
}

export function formatRange(item: Pick<TimelineItem, 'start' | 'end' | 'dateLabel'>) {
  if (item.dateLabel) return item.dateLabel;
  if (item.end === null || item.end === item.start) return String(item.start);
  return `${item.start} – ${item.end}`;
}
