// Everything about you that isn't a project. No design lives in this file.
// Anything still waiting on your answer has a `todo` next to it: the build
// lists every one, and shows a dashed "placeholder" tag on the page.

export const me = {
  name: 'Luke Pham',
  first: 'Luke',
  role: 'Software Engineer',
  before: 'Architect', // what you trained as (master's degree, Carinthia)
  location: 'San Jose, CA',
  email: 'L@luke.ist',
  site: 'https://luke.ist',
  // Not published on purpose: phone number. Add `phone: '...'` to show it.

  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/lukeist/' },
    { label: 'GitHub', url: 'https://github.com/lukeist' },
    { label: 'X', url: 'https://x.com/lukeist_' },
  ],

  // The document people download. Drop a PDF in content/files/ and use '/resume.pdf'.
  resumeDoc: {
    url: 'https://docs.google.com/document/d/1FiBE5gG9hrIatXx1rYBBx7JcAr25msMEL85iPkzDI9w/',
    todo: 'Resume document: confirm this Google Doc is current and public, or send a PDF.',
  },

  // Your own words, lightly trimmed.
  bio: [
    'I trained as an architect, spent years in fashion, helped run a startup, and now I write software.',
    'One well-made tech idea can reach millions of lives. A building or a coat reaches a handful. That is why I switched.',
    'I live for making things that change someone’s day. If you have one in mind, let’s team up and build it.',
  ],

  // The road so far, oldest first.
  path: [
    { place: 'Vietnam', did: 'Designer' },
    { place: 'Austria', did: 'Master’s degree in architecture' },
    { place: 'Germany', did: 'Architecture, then fashion' },
    { place: 'Ohio', did: 'Startup operations' },
    { place: 'California', did: 'Software' },
  ],

  jobs: [
    {
      title: 'Software Engineer', company: 'CodeSync', url: 'https://codesync.com/',
      from: 'June 2023', to: 'Present', place: 'San Jose, CA',
      todo: 'CodeSync: still current? Your branches disagree on the start (June 2023 or December 2022).',
      about: 'A developer platform that streams and saves code changes in real time. Think “GitHub with streaming”.',
      did: [
        'Developed infrastructure and 10+ features for the company’s web application, including trial, pricing, user profile management, and pull request heat map, enhancing the user experience.',
        'Improved load time by 29% using React techniques like code splitting, server-side rendering, and caching.',
        'Engineered 30+ reusable platform components and styles with the team, enhancing efficiency and scalability.',
        'Identified, debugged and fixed 30+ front- and backend issues, including UI display discrepancies, UI update glitches, and API logic bugs, resulting in a 17% boost in user count.',
        'Proposed 8+ new features (e.g., offline mode) and marketing strategies (e.g., collaborations with events and communities), with 3+ put into production.',
        'Maintained 90% code coverage through regular reviews and testing with ESLint and Jest.',
        'Contributed to 100+ pull requests with 1.2 revisions/request and 4.8 reviews/week.',
      ],
    },
    {
      title: 'Software Development & Operations Coordinator', company: 'Cinciao', url: 'https://cinciao.com',
      from: 'September 2020', to: 'May 2023', place: 'Cincinnati, OH',
      about: 'A startup where Vietnamese celebrities send personalized video messages to their fans.',
      did: [
        'Led the creation of an innovative MVP alongside a skilled team of software developers, resulting in a 38% upswing in website traffic owing to enhanced user experience and a seamless interface.',
        'Onboarded and managed over 1,000 high-profile celebrities, attracting 20,000 users.',
        'Achieved a 27% year-over-year earnings increase by analyzing market trends, implementing data-driven strategies, and optimizing processes.',
      ],
    },
    {
      title: 'Operations Planner', company: 'VMilano Fashion', url: 'https://vmilano.com',
      from: 'December 2014', to: 'August 2020', place: 'Munich, Germany',
      about: 'A B2B fashion company that brings Italian styles to local shops.',
      did: [
        'Designed and developed two online fashion stores, vmilano.com and iounica.com, generating over €1.2 million in annual sales across multiple B2B shops, online stores, and Amazon channels.',
        'Built and managed teams responsible for sales, logistics, design, and development.',
        'Achieved cost savings of €450,000 annually by managing and organizing a development team in a separate country.',
        'Implemented inventory management strategies, minimizing stockouts and improving order fulfillment rates.',
        'Streamlined order fulfillment through automation, reducing order processing time by 50%.',
      ],
    },
    {
      title: 'Designer', company: 'Various offices', url: null,
      from: 'July 2005', to: 'November 2014', place: 'Vietnam, Austria, Germany',
      about: 'Residential and commercial design for various firms.',
      did: [
        'Consulted with clients to identify design requirements, resulting in a 95% client satisfaction rate.',
        'Developed design recommendations based on budget, site constraints, and emerging trends, resulting in a 20% increase in client referrals.',
        'Produced detailed architectural plans using CAD software and manual drawing techniques.',
        'Contributed to the completion of 25+ projects, ranging from €50,000 to €10 million in value.',
      ],
    },
  ],

  education: [
    { degree: 'Master’s degree', school: 'Carinthia University of Applied Sciences', url: 'https://www.fh-kaernten.at/en/', place: 'Austria' },
  ],

  skills: {
    Languages: ['TypeScript', 'JavaScript', 'HTML', 'CSS', 'Python'],
    'Tools and frameworks': ['React', 'React Native', 'Redux', 'Node.js', 'Express', 'Tailwind', 'Sass', 'MongoDB', 'Firebase', 'GCP', 'GraphQL', 'Heroku', 'Shopify', 'Git', 'Web accessibility'],
    Design: ['Photoshop', 'InDesign', 'Adobe XD'],
  },

  speaks: [
    { language: 'Vietnamese', level: 'Native' },
    { language: 'English', level: 'Full professional' },
    { language: 'German', level: 'Professional working' },
  ],

  praise: [
    {
      quote: 'Luke is an exceptional partner who combines a diligent work ethic with a strategic approach to problem-solving. His invaluable contributions have enabled my business to overcome numerous challenges. If you’re searching for a reliable and talented partner, Luke is undoubtedly the best candidate.',
      name: 'Luca Lu', role: 'Founder & CEO of VMilano Fashion and iounica.com',
      todo: 'Testimonial: confirm Luca Lu is still happy to be quoted.',
    },
  ],

  // Things that aren't tied to one line above.
  todos: [
    'Goal: tell me what this site should get you (job, clients, app users) so the main button says it.',
    'Best work: confirm the three projects marked best: true in projects.js.',
  ],
};
