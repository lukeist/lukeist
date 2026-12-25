// THE ONE FILE TO EDIT.
//
// To add a project, copy this block to the top of the list and fill it in:
//
//   {
//     name: 'My Thing',                      required
//     verb: 'listen',                        required: what do people DO with it?
//     kind: 'phone app',                     required: what is it?
//     line: 'One short sentence.',           required
//     about: 'A little more, if you like.',
//     with: ['React Native', 'Supabase'],    tools you used
//     links: { 'Open it': 'https://...', 'Code': 'https://...' },
//     best: true,                            shows it first
//     year: 2026,
//     place: 'Berlin',
//   },
//
// Its page appears at luke.ist/my-thing (set `slug` to choose another address).
// For a picture, save content/images/my-thing.jpg (or .png or .webp, any size).
// For a silent looping clip, save content/clips/my-thing.mp4.
// A new verb or kind creates its own category by itself. Nothing else to touch.

export const projects = [
  {
    name: 'Lucy Radio', verb: 'listen', kind: 'phone app', best: true,
    line: 'Stream, download and play music, online or off.',
    about: 'A free app for streaming, downloading, and managing music. Enjoy offline listening, create playlists, and discover new tunes anywhere.',
    with: ['React Native', 'Expo', 'Supabase'],
    links: { 'Google Play': 'https://play.google.com/store/apps/details?id=com.skizzenhaus.LucyRadio' },
    todo: 'Lucy Radio: the App Store link on your old site is a 404, so only Google Play is linked. Send the new one.',
  },
  {
    name: 'Penvie', verb: 'talk', kind: 'web app',
    line: 'An AI assistant you can just talk to.',
    about: 'Penvie is an AI assistant chat app: hold natural language conversations, make requests, and receive personalized responses.',
    with: ['Next.js', 'Google Cloud Functions', 'Firebase', 'Tailwind'],
    links: { 'Open it': 'https://penvie.vercel.app' },
  },
  {
    name: 'FilmSpot', verb: 'watch', kind: 'web app',
    line: 'Find, bookmark and review your next movie.',
    about: 'FilmSpot changes how you manage and watch movie recommendations. Search, bookmark and review movies.',
    with: ['Next.js', 'Chakra UI'],
    links: { 'Open it': 'https://filmspot.vercel.app', Code: 'https://github.com/lukeist/filmspot' },
  },
  {
    name: 'Wizmage', verb: 'make', kind: 'web app', best: true,
    line: 'Type a wish, get a picture.',
    about: 'Wizmage is an AI image generator: describe what you want to see and it makes the picture in an instant.',
    with: ['React', 'DALL-E', 'Tailwind', 'Node.js', 'MongoDB', 'Express'],
    links: { 'Open it': 'https://wizmage.vercel.app/', Code: 'https://github.com/lukeist/wizmage.f' },
  },
  {
    name: 'Datanexus', verb: 'track', kind: 'web app',
    line: 'A company’s numbers on one calm screen.',
    about: 'DataNexus is a data visualization and management app that simplifies data analysis, enabling informed decisions for your business or organization.',
    with: ['React', 'Redux', 'Material UI', 'Nivo', 'Node.js', 'MongoDB', 'Express'],
    links: { 'Open it': 'https://datanexus.vercel.app', Code: 'https://github.com/lukeist/datanexus-fullstack-data-management' },
  },
  {
    name: 'Nur Bier', verb: 'shop', kind: 'online shop', place: 'Berlin',
    line: 'A Berlin brewery startup and its new beers.',
    about: 'Nur Bier is a full-stack online shop that lets you learn about a brewery startup in Berlin and buy its new beers.',
    with: ['Next.js', 'Strapi', 'GraphQL', 'Stripe', 'Styled Components', 'Framer Motion'],
    links: { 'Open it': 'https://nurbier.vercel.app', Code: 'https://github.com/lukeist/nurbier-ecommerce-webapp-frontend' },
  },
  {
    name: 'Starlite', verb: 'track', kind: 'web app',
    line: 'Follow stocks and practise trades.',
    about: 'Starlite uses real-time market data to let you follow your favorite stocks, create your own portfolio and test your trades and strategies.',
    with: ['React', 'Redux', 'Node.js', 'Express', 'MongoDB', 'Sass'],
    links: { 'Open it': 'https://starlite.netlify.app', Code: 'https://github.com/lukeist/starlite-frontend' },
  },
  {
    name: 'Cinciao', verb: 'talk', kind: 'online shop', place: 'Vietnam',
    line: 'Video messages from Vietnamese celebrities.',
    about: 'Cinciao allows Vietnamese celebrities to send personalized video messages to their fans and to FaceTime directly with them, anytime and anywhere.',
    with: ['JavaScript', 'HTML', 'CSS', 'Shopify'],
    links: { 'Open it': 'https://cinciao.com' },
    todo: 'Cinciao: your README links cinciao.vn and your site links cinciao.com. Which one?',
  },
  {
    name: 'iounica.com', slug: 'iounica', verb: 'shop', kind: 'online shop',
    line: 'Italian fashion for German wardrobes.',
    about: 'iounica is an online fashion shop built on Shopify. It gives German and European customers a chance to buy the best Italian styles to date.',
    with: ['JavaScript', 'HTML', 'CSS', 'Shopify'],
    links: { 'Open it': 'https://iounica.com' },
  },
  {
    name: 'Waves', verb: 'listen', kind: 'web app',
    line: 'A small, quiet player for lofi and chillhop.',
    about: 'Waves is a music player with a simple but elegant UI. With a library of chillhop music, you can play it whenever you need a chill moment in life.',
    with: ['React', 'Sass'],
    links: { 'Open it': 'https://waves-lofi.netlify.app', Code: 'https://github.com/lukeist/waves' },
  },
  {
    name: 'Vienna Blocks', slug: 'vienna', verb: 'visit', kind: 'building', place: 'Vienna', best: true,
    line: 'Homes and shops in leaning towers, animated.',
    about: 'A mixed-use architectural concept in Vienna: designed, 3D-modeled, and animated by me.',
    todo: 'Vienna building: the project has no name on your old site, so “Vienna Blocks” is my working title.',
  },
  {
    name: 'Istanbul Disaster Park', slug: 'istanbul', verb: 'visit', kind: 'building', place: 'Istanbul',
    line: 'A park that teaches a city to face disasters.',
    about: 'A proposal answering a call from the city of Istanbul: create a place to educate its citizens about disasters.',
    with: ['Cinema 4D', 'Photoshop', 'SketchUp', 'AutoCAD', 'V-Ray', '3ds Max'],
    todo: 'Istanbul picture: low-resolution crop from an old GIF until the original is added.',
  },
  {
    name: 'House at Sunset', slug: 'munich-house', verb: 'visit', kind: 'building', place: 'Munich',
    line: 'A private house made for the end of the day.',
    about: 'One always needs a cozy place to relax and enjoy the sunset after work. This house gives the client a place to call home.',
    with: ['Cinema 4D', 'Photoshop', 'SketchUp', 'AutoCAD', 'V-Ray'],
    todo: 'House picture: low-resolution crop until the original is added. “House at Sunset” is my working title.',
  },
  {
    name: 'iounica Campaign', slug: 'iounica-campaign', verb: 'shop', kind: 'picture',
    line: 'One long coat, one tram, one cold night.',
    about: 'Part of a larger design job for iounica.com that brought fashion, photography, and design coordination together.',
    with: ['Photoshop'],
    todo: 'Campaign picture: low-resolution crop until the original is added.',
  },
];
