import type { TimelineCategory, TimelineItem } from '@/data/profile';

/** Each category is a branch with a fixed lane, so the graph stays stable as items are added. */
export const branches: Record<
  TimelineCategory,
  { name: string; type: string; tone: string; lane: number }
> = {
  work: { name: 'main', type: 'feat', tone: 'blue', lane: 0 },
  education: { name: 'education', type: 'edu', tone: 'violet', lane: 1 },
  military: { name: 'service', type: 'service', tone: 'teal', lane: 2 },
  volunteering: { name: 'community', type: 'community', tone: 'rose', lane: 3 },
  sports: { name: 'sports', type: 'sport', tone: 'amber', lane: 4 },
};

export type LaneCell = {
  lane: number;
  tone: string;
  /** Line enters this row from above / leaves it downwards. */
  up: boolean;
  down: boolean;
  /** This row's commit sits on this lane. */
  node: boolean;
  /** The branch line ends here (its most recent point) without a commit of its own. */
  head: boolean;
};

export type Commit = TimelineItem & {
  hash: string;
  branch: (typeof branches)[TimelineCategory];
  /** Branch label (like "HEAD -> main") on the newest commit of each branch. */
  label?: string;
  cells: LaneCell[];
};

/** Short, stable, git-looking hash derived from the item's text (FNV-1a). */
function shortHash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

/**
 * Builds a `git log --graph` view, newest first. Each item is a commit on its category's lane;
 * the lane's line runs from the commit up to the most recent row that is still inside the
 * item's date range, so periods that overlapped in real life run in parallel on the graph.
 */
export function buildGitLog(items: TimelineItem[], currentYear = new Date().getFullYear()) {
  const endYear = (it: TimelineItem) => (it.end === 'Present' ? currentYear : (it.end ?? it.start));
  const rows = items
    .map((it, i) => ({ it, i }))
    .sort((a, b) => b.it.start - a.it.start || endYear(b.it) - endYear(a.it) || a.i - b.i)
    .map(({ it }) => it);

  // For each row, the first (newest) row index whose start is still within the item's range.
  const topRow = rows.map((it) => {
    const e = endYear(it);
    const t = rows.findIndex((r) => r.start <= e);
    return t === -1 ? 0 : t;
  });

  const laneCount = Math.max(...rows.map((r) => branches[r.category].lane)) + 1;
  const seen = new Set<string>();

  return rows.map((it, r): Commit => {
    const branch = branches[it.category];
    const cells: LaneCell[] = [];
    for (let lane = 0; lane < laneCount; lane++) {
      const tone = Object.values(branches).find((b) => b.lane === lane)?.tone ?? 'blue';
      let up = false;
      let down = false;
      rows.forEach((other, k) => {
        if (branches[other.category].lane !== lane) return;
        const top = topRow[k];
        if (top < r && r <= k) up = true;
        if (top <= r && r < k) down = true;
      });
      const node = branch.lane === lane;
      cells.push({ lane, tone, up, down, node, head: !node && down && !up });
    }
    let label: string | undefined;
    if (!seen.has(branch.name)) {
      seen.add(branch.name);
      label = r === 0 ? `HEAD -> ${branch.name}` : branch.name;
    }
    return { ...it, hash: shortHash(`${it.title}|${it.org}|${it.start}`), branch, label, cells };
  });
}

export function formatRange(item: Pick<TimelineItem, 'start' | 'end' | 'dateLabel'>) {
  if (item.dateLabel) return item.dateLabel;
  if (item.end === null || item.end === item.start) return String(item.start);
  return `${item.start} – ${item.end}`;
}
