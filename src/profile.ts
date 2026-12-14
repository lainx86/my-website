// Replace all preview identity and contact information together.
export const profile = {
  sample: true,
  firstName: 'Feby',
  lastName: 'Syarief',
  role: 'Software Engineer',
  email: 'feby@computer.org',
  intro: 'I design and build expressive websites through typography, motion, and code.',
  bio: [
    'My work begins on paper. I sketch the rhythm of a page, where the eye might pause, and how one thought might lead into the next.',
    'Then I move into the browser. I work with studios, artists, and independent teams to turn those first marks into websites that feel precise in the hand and effortless to read.',
  ],
  links: [] as { name: string; url: string }[],
};

export const fullName = profile.firstName + ' ' + profile.lastName;
