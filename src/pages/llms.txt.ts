import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { profile } from '@/data/profile';

/**
 * /llms.txt: a plain Markdown version of the site for AI agents and anyone who prefers text.
 * Built from the same data as the homepage, so the two never disagree.
 * Confidential timeline items are left out entirely.
 */
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://example.com');
  const abs = (path: string) => new URL(path, base).href;

  const projects = (await getCollection('projects', ({ data }) => !data.draft)).sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      b.data.date.valueOf() - a.data.date.valueOf(),
  );

  const years = (t: (typeof profile.timeline)[number]) =>
    t.dateLabel ?? (t.end && t.end !== t.start ? `${t.start} – ${t.end}` : `${t.start}`);

  const experience = profile.timeline
    .filter((t) => !t.confidential && t.category !== 'sports')
    .map((t) => {
      const lines = [`### ${t.title}, ${t.org} (${years(t)})`];
      if (t.description) lines.push('', t.description);
      if (t.highlights?.length) lines.push('', ...t.highlights.map((h) => `- ${h}`));
      return lines.join('\n');
    });

  const projectLines = projects.map((p) => {
    const links = [
      p.data.github && `[source](${p.data.github})`,
      p.data.live && `[live demo](${p.data.live})`,
    ].filter(Boolean);
    return [
      `- **${p.data.title}**: ${p.data.summary}`,
      `  Stack: ${p.data.stack.join(', ')}.${links.length ? ` ${links.join(', ')}` : ''}`,
    ].join('\n');
  });

  const body = [
    `# ${profile.name}`,
    '',
    `> ${profile.headline}. ${profile.summary}`,
    '',
    `Based in ${profile.location}. Looking for ${profile.targetRoles.join(', ')} roles.`,
    '',
    '## About',
    '',
    ...profile.about.flatMap((p) => [p, '']),
    '## Projects',
    '',
    ...projectLines,
    '',
    '## Experience and education',
    '',
    experience.join('\n\n'),
    '',
    '## Skills',
    '',
    ...profile.skills.map((s) => `- ${s.group}: ${s.items.join(', ')}`),
    '',
    '## Links',
    '',
    `- [Portfolio](${abs('/')})`,
    `- [CV (PDF)](${abs(profile.links.cv)})`,
    `- [GitHub](${profile.links.github})`,
    `- [LinkedIn](${profile.links.linkedin})`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
