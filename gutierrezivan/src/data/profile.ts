export const PROFILE = {
  email: 'igzjobs@gmail.com',
  resumeUrl: 'https://gutierrezivan.netlify.app/resume.pdf',
  githubUrl: 'https://www.github.com/ivanharvard',
  linkedinUrl: 'https://www.linkedin.com/in/-ivan-gutierrez/',
} as const;

export function getHarvardRole() {
  const graduation = new Date('2027-05-15T23:59:59');
  return new Date() <= graduation
    ? 'harvard senior studying computer science and statistics'
    : 'harvard graduate with an A.B. double concentration in computer science and statistics';
}

export function getBio() {
  return [
    `hey, i'm ivan, a ${getHarvardRole()}. i grew up in destin, florida, and now live in cambridge, massachusetts. i like to make stuff that is useful, beautiful, and fun (though sometimes it's only one or two of those).`,
    `i'm interested in privacy, security, and open source software. i used to have an amc a-list so if you have a subscription plz invite me to go to the movies. also trying to learn mandarin on duolingo.`,
  ];
}
