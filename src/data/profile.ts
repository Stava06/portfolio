/**
 * ALL personal content for the site lives in this file.
 * Source of truth: the owner's CV (public/cv.pdf) plus details the owner supplied in the build brief.
 * Anything not confirmed yet is marked with "TODO" — search for it before going live.
 */

export type TimelineCategory = 'work' | 'military' | 'education' | 'volunteering' | 'sports';

export type TimelineItem = {
  title: string;
  /** Shorter title for the hero's "Recent commits" card; defaults to the title up to its first comma. */
  shortTitle?: string;
  org: string;
  location?: string;
  /** Years. Cards are placed on the timeline by their start year. */
  start: number;
  end: number | 'Present' | null;
  /** Optional finer-grained label shown instead of the year range, e.g. "May – Nov 2026". */
  dateLabel?: string;
  category: TimelineCategory;
  description?: string;
  highlights?: string[];
  /** Shows a "Details classified" badge and hides description/highlights. */
  confidential?: boolean;
};

export type Certification = { name: string; issuer: string; year: string; url?: string };

export type Profile = {
  name: string;
  headline: string;
  summary: string;
  location: string;
  targetRoles: string[];
  links: { email: string; github: string; linkedin: string; cv: string; sourceRepo: string };
  about: string[];
  skills: { group: string; items: string[] }[];
  timeline: TimelineItem[];
  certifications: Certification[];
};

export const profile: Profile = {
  name: 'Stav Avraham',
  headline: 'Backend & AI Engineer with a security mindset',
  summary:
    'Junior Software Engineer focused on backend services and third-party integrations in Java, TypeScript/Node.js and Python on AWS, most recently at Upwind Security. Promoted into engineering from a security analyst role, bringing production security context most junior developers lack.',
  location: 'Ramat Gan, Israel',
  targetRoles: ['Backend', 'AI', 'Security', 'Full Stack'],
  links: {
    email: 'stavraham2@gmail.com',
    github: 'https://github.com/Stava06',
    linkedin: 'https://www.linkedin.com/in/stav-avraham06/',
    cv: '/cv.pdf',
    // TODO(owner): update if the repo gets a different name.
    sourceRepo: 'https://github.com/Stava06/portfolio',
  },
  about: [
    'I started at Upwind Security as a security analyst, triaging alerts and CVEs in customer cloud environments, and was promoted into engineering in the CTO Office.',
    'That path shapes how I build: I think about what an attacker, a noisy alert or a vulnerable dependency would do to a service before it ships.',
    'Day to day I write backend services and integrations in Java, TypeScript/Node.js and Python, ship them to AWS through GitHub Actions and Terraform, and wire LLM APIs into real services. I work AI-assisted daily with Claude Code, Cursor and Copilot.',
    'I am looking for a development role where AI is part of the product, not just the tooling.',
  ],
  skills: [
    {
      group: 'Backend',
      items: [
        'Java',
        'TypeScript / Node.js',
        'Python',
        'Spring Boot',
        'C',
        'SQL',
        'REST APIs',
        'Third-party integrations',
      ],
    },
    {
      group: 'AI / ML',
      items: [
        'LLM API integration',
        'Agentic workflows',
        'Prompt engineering',
        'AI-assisted development',
        'Claude Code',
        'Cursor',
        'GitHub Copilot',
      ],
    },
    {
      group: 'Security',
      items: [
        'CVE research & remediation',
        'Cloud alert triage',
        'Incident investigation & root cause',
        'Vulnerability scanning (Grype)',
        'Dependency upgrades',
        'FedRAMP environments',
      ],
    },
    {
      group: 'Frontend / Full Stack',
      items: ['React', 'TypeScript', 'HTML / CSS'],
    },
    {
      group: 'DevOps / Cloud',
      items: ['AWS', 'Terraform', 'GitHub Actions', 'CI/CD', 'Git'],
    },
  ],
  timeline: [
    {
      title: 'Software Engineer, Backend & Integrations (CTO Office)',
      shortTitle: 'Backend Software Engineer, CTO Office',
      org: 'Upwind Security',
      start: 2026,
      end: 2026,
      dateLabel: 'May – Nov 2026',
      category: 'work',
      highlights: [
        'Promoted from Security Analyst into engineering; owned backend and third-party integration work in the CTO Office, reporting to the Director of Operations.',
        'Drove CVE remediation across services with an agentic skill that scans with Grype and upgrades vulnerable dependencies.',
        'Led the build of a new FedRAMP dev environment and carried it through to production.',
        'Developed services, integrations and internal tooling primarily in Java (Spring Boot), plus TypeScript/Node.js and Python, shipped to AWS via GitHub Actions CI/CD and Terraform.',
      ],
    },
    {
      title: 'Security Analyst',
      org: 'Upwind Security',
      start: 2025,
      end: 2026,
      dateLabel: 'Dec 2025 – May 2026',
      category: 'work',
      highlights: [
        'Triaged and investigated alerts across customer cloud environments, taking incidents from detection through root cause to customer-facing recommendation.',
        'Researched and triaged CVEs affecting customer workloads, turning advisories into prioritised remediation guidance.',
        'Built automation scripts and internal tools that replaced manual analyst workflows.',
        'Interviewed candidates and led the onboarding track for new security analysts, building an automated learning site that trains new hires end to end.',
      ],
    },
    {
      title: 'B.Sc. Software Engineering',
      org: 'Braude College of Engineering',
      start: 2022,
      end: 2026,
      category: 'education',
      highlights: [
        "Dean's List",
        'Capstone: MOSAIC, an agentic AI system (Supervisor → Generator → Critic) that turns system models into runnable full-stack React + Flask applications.',
      ],
      description:
        'Data structures, algorithms, OOP, databases (SQL), operating systems, computational complexity and software development methodologies.',
    },
    {
      title: 'Student Village Leadership Team Member',
      org: 'Ayalim Association',
      // TODO(owner): optional — add the village/city, e.g. location: 'Village name, Negev'.
      start: 2022,
      end: 2026,
      category: 'volunteering',
      description:
        'Member of the leadership team of an Ayalim student village. Ayalim is a nonprofit whose students live in villages across the Negev and Galilee and volunteer in local communities in exchange for a scholarship.',
    },
    {
      title: 'Reserve Duty (Miluim), Captain',
      org: 'IDF',
      start: 2021,
      end: 'Present',
      category: 'military',
      confidential: true,
    },
    {
      title: 'Classified Role, Captain',
      org: 'Israel Defense Forces',
      start: 2017,
      end: 2021,
      category: 'military',
      highlights: [
        'Solved complex problems under pressure, improving logic and technical accuracy.',
        'Operated secure, sensitive systems with strict reliability, making fast strategic decisions.',
      ],
    },
    {
      title: 'Pre-Military Leadership Academy (Mechina)',
      org: 'Meitzar',
      start: 2016,
      end: 2017,
      category: 'education',
      description: 'Gap year in a pre-military preparatory program.',
    },
    {
      title: 'Swimming Team: Northern Israel Champion',
      org: 'High school',
      start: 2013,
      end: 2015,
      category: 'sports',
      description: 'Northern District champion three years running (2013–2015).',
    },
  ],
  certifications: [],
};
