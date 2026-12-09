/**
 * ALL personal content for the site lives in this file.
 * Source of truth: the owner's CV (public/cv.pdf) plus details the owner supplied in the build brief.
 * Anything not confirmed yet is marked with "TODO" — search for it before going live.
 */

export type TimelineCategory = 'work' | 'military' | 'education' | 'volunteering' | 'sports';

export type TimelineItem = {
  title: string;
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
    'Software engineer building backend services and third-party integrations in Java, TypeScript and Python on AWS. Promoted into engineering from a security analyst role, so I build with production security in mind.',
  // TODO(owner): confirm location and work-mode wording.
  location: 'Based in Israel · Open to hybrid/remote',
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
    'Day to day I write backend services and integrations in Java, TypeScript/Node.js and Python, ship them to AWS through GitHub Actions and Terraform, and wire LLM APIs into real workflows.',
    'I like cleaning up as much as building: removing stale feature flags and dead code paths without regressions is part of keeping a system reliable.',
    'I am looking for a development role where AI is part of the product, not just the tooling.',
  ],
  skills: [
    {
      group: 'Backend',
      items: [
        'Java',
        'TypeScript / Node.js',
        'Python',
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
        'Prompt engineering',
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
        'Detection tuning',
        'Dependency & base-image upgrades',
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
      org: 'Upwind Security',
      start: 2026,
      end: 2026,
      dateLabel: 'May – Nov 2026',
      category: 'work',
      highlights: [
        'Promoted from Security Analyst; owned backend and third-party integration work in the CTO Office.',
        'Led a company-wide feature flag cleanup, removing dead code paths across services without regressions.',
        'Drove CVE remediation across services: upgraded dependencies and base images and kept services healthy.',
        'Built services, integrations and internal tooling in Java, TypeScript/Node.js and Python, shipped to AWS via GitHub Actions and Terraform.',
        'Integrated LLM APIs into internal services to automate engineering and security work.',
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
        'Investigated alerts across customer cloud environments from detection through root cause to recommendation.',
        'Reduced alert noise through detection tuning and regex exclusions for repetitive false positives.',
        'Researched and triaged CVEs affecting customer workloads into prioritised remediation guidance.',
        'Built automation scripts and internal tools that replaced manual analyst workflows.',
        'Led the analyst onboarding track and built an automated internal learning site for new hires.',
      ],
    },
    {
      title: 'B.Sc. Software Engineering',
      org: 'Braude College of Engineering',
      start: 2022,
      end: 2026,
      category: 'education',
      highlights: ["Dean's List"],
      description:
        'Data structures, algorithms, OOP, databases (SQL), operating systems, computational complexity and software development methodologies.',
    },
    {
      title: 'Village Leadership Team Member',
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
      title: 'Basic Training Commander',
      org: 'IDF',
      start: 2017,
      end: 2021,
      category: 'military',
      description: 'Lieutenant · Deputy Company Commander. Led and trained new recruits.',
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
