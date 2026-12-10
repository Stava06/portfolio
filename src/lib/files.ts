// Each homepage section is shown as a "file" in the editor-style layout.
export type FileInfo = { file: string; glyph: string; tone: string; prefix: string };

export const files: Record<string, FileInfo> = {
  top: { file: 'README.md', glyph: '#', tone: 'blue', prefix: '#' },
  about: { file: 'about.md', glyph: '#', tone: 'blue', prefix: '#' },
  skills: { file: 'skills.ts', glyph: 'TS', tone: 'violet', prefix: '//' },
  journey: { file: 'journey.json', glyph: '{}', tone: 'amber', prefix: '//' },
  projects: { file: 'projects.md', glyph: '#', tone: 'teal', prefix: '#' },
  writing: { file: 'writing.md', glyph: '#', tone: 'teal', prefix: '#' },
  certifications: { file: 'certs.yml', glyph: '≡', tone: 'rose', prefix: '#' },
  contact: { file: 'contact.sh', glyph: '$', tone: 'teal', prefix: '#' },
};

export const fileFor = (id: string): FileInfo =>
  files[id] ?? { file: `${id}.md`, glyph: '#', tone: 'blue', prefix: '#' };
