// Identity and email are confirmed. Review the draft biography, roles and tools together.
export const profile = {
  draft: true,
  firstName: 'Feby',
  lastName: 'Syarief',
  role: 'Software Engineer',
  email: 'feby@computer.org',
  intro: 'I write software to understand how things work, and how they might work better.',
  description: 'Feby Syarief, software engineer. Selected projects, experience and technical writing on software systems, developer tools and graphics.',
  bio: [
    'I’m Feby, a software engineer in Indonesia. I like following a problem from the first click, through the network, all the way to the line of code that writes a record.',
    'Lately I’ve been working on tools for other engineers. Away from the keyboard, I collect old maps and sketch the little mechanisms that make everyday objects work.',
  ],
  links: [
    { name: 'GitHub', url: 'https://github.com/lainx86' },
    // Add LinkedIn here once the public profile URL is confirmed.
  ] as { name: string; url: string }[],
};

export const fullName = profile.firstName + ' ' + profile.lastName;

export const experience = [
  {
    period: '2024 — Present',
    role: 'Software Engineer',
    company: 'Meridian Works',
    location: 'Remote',
    contribution: 'I built a delivery log so support teams can trace missing orders between shops and warehouses and retry them safely.',
    tools: 'Go, PostgreSQL, Docker',
  },
  {
    period: '2022 — 2024',
    role: 'Software Developer',
    company: 'Kertas Studio',
    location: 'Jakarta',
    contribution: 'I built a preview API for editors and wrote browser tests for the journey from first draft to published story.',
    tools: 'TypeScript, Node.js, Playwright',
  },
];

export const skills = [
  { name: 'Applications', details: 'I build web interfaces and command-line tools that explain what went wrong and how to recover.', tools: 'TypeScript · Astro · Playwright' },
  { name: 'Systems', details: 'I design APIs and background jobs that can pick up where they left off after a failure.', tools: 'Go · Node.js · PostgreSQL' },
  { name: 'Infrastructure', details: 'I automate builds, tests and deployments in containers.', tools: 'Linux · Docker · GitHub Actions' },
];
