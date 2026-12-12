// The small coloured line above each homepage heading, and the tone that section uses.
export type SectionInfo = { label: string; tone: string };

export const sections: Record<string, SectionInfo> = {
  about: { label: 'Who I am', tone: 'blue' },
  skills: { label: 'What I work with', tone: 'violet' },
  journey: { label: 'Where I have been', tone: 'amber' },
  projects: { label: 'What I have built', tone: 'teal' },
  writing: { label: 'Notes', tone: 'teal' },
  certifications: { label: 'Credentials', tone: 'rose' },
  contact: { label: 'Say hello', tone: 'rose' },
};

export const sectionFor = (id: string): SectionInfo => sections[id] ?? { label: '', tone: 'blue' };
