export const CATEGORIES = [
  { id: 'technology', name: 'Technology' },
  { id: 'travel', name: 'Travel' },
  { id: 'food', name: 'Food' },
  { id: 'design', name: 'Design' },
  { id: 'life', name: 'Life' },
  { id: 'books', name: 'Books' },
];

const cat = (id) => CATEGORIES.find((c) => c.id === id);
const daysAgo = (n, h = 9) => new Date(Date.now() - n * 864e5 - h * 36e5).toISOString();

const AUTHORS = {
  nusrat: { id: 'u-nusrat', username: 'nusrat' },
  arif: { id: 'u-arif', username: 'arif' },
  tania: { id: 'u-tania', username: 'tania' },
  rafi: { id: 'u-rafi', username: 'rafi' },
};

// Sample content so the site has something to show before real posts exist.
const base = {
  image: '',
  scheduledPublished: null,
  likes: [],
  dislikes: [],
};

export function seedData() {
  const posts = [
    {
      ...base,
      id: 'p-slow-trains',
      title: 'A week of slow trains, from Dhaka to Sylhet and back',
      category: cat('travel'),
      author: AUTHORS.nusrat,
      createdAt: daysAgo(2),
      claps: 148,
      shares: 21,
      postViews: 1260,
      content: `I booked the slowest tickets on purpose. The fast train saves you a couple of hours, and I wanted those hours.

Somewhere past Brahmanbaria the window became the whole point. Paddy fields, a boy waving from a culvert, a tea stall that had set up its stools right beside the track. Nobody on the platform looked up when we rolled in. The train was part of the day, like the weather.

## What slow travel gives you

You start noticing the middle of things. Not the departure, not the arrival, but the long stretches where nothing is happening and everything is visible. I filled half a notebook without trying.

## What I would pack again

A thermos, a paperback, and a small towel. The towel turned out to be the most useful thing I carried, which I did not expect.

On the way back I sat on the other side of the carriage, just to see the same fields from the opposite angle. They looked like different fields.`,
    },
    {
      ...base,
      id: 'p-boring-backend',
      title: 'The case for a boring backend',
      category: cat('technology'),
      author: AUTHORS.arif,
      createdAt: daysAgo(4),
      claps: 212,
      shares: 40,
      postViews: 2310,
      content: `Every few months a new framework promises to make servers feel effortless. Meanwhile the apps that quietly make money are running a plain Express or Django service, a relational database, and a cron job someone wrote three years ago.

Boring is not the same as bad. Boring means the failure modes are well known, the answers on forums are old and correct, and the next person can read the code without a guide.

## Where boring wins

Auth, payments, anything that touches money or identity. You want the version of the problem that thousands of people have already hit and written down.

## Where I still experiment

Side projects, internal tools, anything I can throw away. That is where curiosity is cheap, and it keeps me honest about what the boring choice is actually costing.

If you are starting a blog platform this month, pick the stack you can debug at midnight.`,
    },
    {
      ...base,
      id: 'p-slow-connections',
      title: 'Designing for the slow connection you will never test on',
      category: cat('design'),
      author: AUTHORS.tania,
      createdAt: daysAgo(6),
      claps: 97,
      shares: 14,
      postViews: 980,
      content: `Most interfaces are designed on fast machines, on fast networks, by people sitting very close to the server. Then they ship to someone on a phone, in a bus, with one bar of signal.

The fix is rarely clever. Text first. Images that arrive after the words. Buttons that respond instantly even when the request is still travelling.

## Show something real early

A skeleton that matches the final layout tells people the page is alive. A blank screen with a spinner tells them nothing.

## Say what happened

When a request fails, name it. "Can't reach the server" is better than an infinite spinner, and a retry button is better than both.

I now keep a throttled browser profile open next to my normal one. It is humbling, and it finds the real bugs.`,
    },
    {
      ...base,
      id: 'p-market-morning',
      title: 'Notes from a Chattogram morning market',
      category: cat('food'),
      author: AUTHORS.rafi,
      createdAt: daysAgo(9),
      claps: 76,
      shares: 9,
      postViews: 744,
      content: `The market opens before the light does. By six the fish sellers have already argued about prices twice and made up once.

I went for ingredients and stayed for the sound. Knives on boards, ice being broken with the back of a cleaver, somebody counting in a rhythm that made the numbers feel like a song.

## What I bought

Small sweet tomatoes, green chillies still on the branch, and more coriander than any one person should carry. I ate a paratha standing up at a stall with no name, and it was better than any meal I have planned.

## What I would do differently

Bring cash in small notes, and arrive hungry. Both of these are advice from a person who did neither.`,
    },
    {
      ...base,
      id: 'p-perfect-side-project',
      title: 'Why I stopped chasing the perfect side project',
      category: cat('life'),
      author: AUTHORS.arif,
      createdAt: daysAgo(13),
      claps: 183,
      shares: 33,
      postViews: 1710,
      content: `For two years I kept a list of ideas worth building. The list got longer and the building never started, because every idea had a flaw I could see from the outside.

The ones I finished were smaller and less impressive. A script that renamed my photos. A page that counted down to a train I was taking. None of them were going to change anything.

## What changed

I stopped asking whether an idea was good and started asking whether I would enjoy the first weekend of it. That question is much easier to answer honestly.

## What I keep

A short list, three items at most. Everything else goes in a file I do not open.`,
    },
    {
      ...base,
      id: 'p-tea-garden',
      title: 'Reading in a tea garden in Srimangal',
      category: cat('books'),
      author: AUTHORS.nusrat,
      createdAt: daysAgo(17),
      claps: 64,
      shares: 7,
      postViews: 610,
      content: `I took one novel and a bad umbrella to Srimangal and spent three afternoons under a tin roof watching rain move across the hills.

Some books are best read where nothing demands your attention. This was one of them. The pages went quickly, and then I would look up and realise an hour had passed and the hills had changed colour.

## A note on reading speed

I used to rush to the end. Lately I try to finish a chapter and sit with it for a minute before starting the next. It feels wasteful and it works.`,
    },
    {
      ...base,
      id: 'p-first-post',
      title: 'How to write your first post on Blogify',
      category: cat('life'),
      author: AUTHORS.tania,
      createdAt: daysAgo(20),
      claps: 41,
      shares: 5,
      postViews: 502,
      content: `Open the write page, give your post a title, and start typing. That is the whole secret.

## Formatting

Leave a blank line between paragraphs. Start a line with two hash marks and a space to make a heading, like the ones in this post.

## Covers

Paste a link to any image to use it as your cover. If you leave it empty, Blogify draws one for you from the title.

## Scheduling

Pick a date and time under Publish later, and your post stays out of the feed until then. You can still see it in your dashboard.`,
    },
  ];

  const comments = [
    {
      id: 'c-1',
      postId: 'p-boring-backend',
      text: 'Pick the stack you can debug at midnight. Saving that line.',
      author: AUTHORS.rafi,
      createdAt: daysAgo(3),
    },
    {
      id: 'c-2',
      postId: 'p-slow-trains',
      text: 'The towel detail made me laugh. Which line did you take back?',
      author: AUTHORS.tania,
      createdAt: daysAgo(1, 4),
    },
  ];

  return { posts, comments };
}
