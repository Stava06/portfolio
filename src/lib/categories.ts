import type { TimelineCategory } from '@/data/profile';

export const categories: Record<TimelineCategory, { label: string }> = {
  work: { label: 'Work' },
  military: { label: 'Military' },
  education: { label: 'Education' },
  volunteering: { label: 'Volunteering' },
  sports: { label: 'Sports' },
};
