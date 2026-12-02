export interface Stage {
  n: string;
  title: string;
  question: string;
  text: string;
  activities: string[];
  you: string;
}

export const stages: Stage[] = [
  {
    n: '01',
    title: 'Discovery',
    question: 'What are we really solving?',
    text: 'We start by listening. We chat with you and your team to understand what you really want, what’s holding you back and what a win looks like.',
    activities: ['Kick-off workshop', 'Stakeholder conversations', 'Review of existing material'],
    you: 'Share context, access and honest opinions.',
  },
  {
    n: '02',
    title: 'Research',
    question: 'What does the world around you look like?',
    text: 'We look at your customers, your competitors and your numbers, hunting for the gaps and quiet opportunities others walk past.',
    activities: ['Audience and competitor review', 'Visual and market references', 'Analytics and content audit'],
    you: 'Introduce us to customers or data where possible.',
  },
  {
    n: '03',
    title: 'Strategy',
    question: 'Where should we aim?',
    text: 'We turn what we learned into a clear plan, simple enough that anyone on your team can explain it in one sentence.',
    activities: ['Positioning and messaging', 'Priorities and scope', 'Measures of success'],
    you: 'Agree the direction before design begins.',
  },
  {
    n: '04',
    title: 'Creative Direction',
    question: 'How should it feel?',
    text: 'Moods, colours, words and early sketches. We agree on the big idea together before polishing anything.',
    activities: ['Mood boards and references', 'Concept routes', 'Tone of voice'],
    you: 'Choose a route and tell us what resonates.',
  },
  {
    n: '05',
    title: 'Design',
    question: 'What does it look like in detail?',
    text: 'Now the idea comes to life across everything you need, and we check in with you at each milestone.',
    activities: ['Identity, layouts or interfaces', 'Prototypes and mock-ups', 'Milestone reviews'],
    you: 'Give consolidated feedback at each review.',
  },
  {
    n: '06',
    title: 'Development',
    question: 'How does it come to life?',
    text: 'We build the site, shoot the content and connect the systems, testing on real phones and laptops as we go.',
    activities: ['Build and integration', 'Content production', 'Device and accessibility testing'],
    you: 'Supply content and test on your own devices.',
  },
  {
    n: '07',
    title: 'Refinement',
    question: 'What can be better?',
    text: 'This is where good becomes great. We fine-tune the words, spacing, speed and little animations until it all feels right.',
    activities: ['Detail and motion polish', 'Performance tuning', 'Final proofreading'],
    you: 'Final review and sign-off.',
  },
  {
    n: '08',
    title: 'Delivery',
    question: 'How do we hand it over well?',
    text: 'We launch, hand over every file and show your team how it all works, so you feel confident from day one.',
    activities: ['Launch or release', 'Files and guidelines', 'Training and support plan'],
    you: 'Take the keys. We’re only a message away.',
  },
];
