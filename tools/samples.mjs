// Made-up projects for testing how the design copes with many. Never used by the real build.
export const make = (n) => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
  const verbs = ['listen', 'watch', 'talk', 'make', 'track', 'shop', 'visit', 'play', 'learn', 'organize', 'travel', 'cook'];
  const kinds = ['phone app', 'web app', 'online shop', 'building', 'picture', 'game', 'tool', 'website'];
  const tools = ['React', 'React Native', 'Next.js', 'Node.js', 'Swift', 'Supabase', 'Shopify', 'Python', 'Photoshop', 'SketchUp', 'Tailwind', 'MongoDB', 'GraphQL', 'Three.js', 'Expo', 'Firebase'];
  const a = ['Paper', 'Moon', 'Tiny', 'Loud', 'Slow', 'Velvet', 'Copper', 'Hidden', 'Borrowed', 'Electric', 'Salty', 'Northern', 'Pocket', 'Midnight', 'Folding', 'Honest'];
  const b = ['Harbor', 'Pigeon', 'Kitchen', 'Atlas', 'Lantern', 'Garden', 'Radio', 'Staircase', 'Suitcase', 'Orchard', 'Puddle', 'Compass', 'Umbrella', 'Balcony'];
  return Array.from({ length: n }, (_, i) => ({
    name: `${pick(a)} ${pick(b)}${rnd() < 0.08 ? ' and the Very Long Name' : ''}`, slug: `sample-${i + 1}`, sample: true,
    verb: rnd() < 0.4 ? pick(verbs.slice(0, 5)) : pick(verbs), kind: pick(kinds), line: pick(['Sample project for testing.', 'Sample project with a longer line, to see how it wraps on a phone.', 'Sample.']),
    about: 'This is sample text used only to test the design with many projects.', with: [...new Set([pick(tools), pick(tools), pick(tools)])], links: { 'Open it': 'https://example.com' },
    year: rnd() < 0.7 ? 2010 + Math.floor(rnd() * 17) : undefined,
  }));
};
