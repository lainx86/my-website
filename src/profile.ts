export const profile = {
  sample: false,
  firstName: 'Feby',
  lastName: 'Syarief',
  role: 'Software Engineer',
  email: 'feby@computer.org',
  intro: 'I build fast, accessible websites and draw with code.',
  bio: [
    'I’m Feby Syarief, a software engineer working on the web. I care about how a page responds to a keystroke, a tap, or a slow turn of the scroll wheel.',
    'The hands on this page started as two fragments of a fresco. My code translates light and shadow into ASCII characters. As you scroll, the fingertips draw closer.',
  ],
  links: [] as { name: string; url: string }[],
};

export const fullName = profile.firstName + ' ' + profile.lastName;
