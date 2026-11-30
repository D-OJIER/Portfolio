// All visible text for the portfolio.

export const logo = 'Alfred';

// `secret` themes only appear in the picker once unlocked (Konami code).
export const themes = [
  { id: 'gold', title: 'Gold theme' },
  { id: 'green', title: 'Green theme' },
  { id: 'blue', title: 'Blue theme' },
  { id: 'red', title: 'Red theme' },
  { id: 'synth', title: 'Secret synthwave theme', secret: true },
];


export const hero = {
  kicker: 'Player 1 · Ready',
  name: 'Alfred Reijo Philomin F',
  subtitle: 'Software Development Engineer',
};

export const profile = {
  title: 'Profile',
  text: 'Software Development Engineer with a focus on Java, Full-Stack and Mobile Development, now building AI-powered tools and automation. Committed to solving complex engineering problems through innovative software solutions.',
};


// Shown as a timeline on the Archive floor.
export const education = {
  title: 'Education',
  kicker: 'The road so far',
  items: [
    { year: '2012', school: "ST. MARY'S ANGLO-INDIAN HSS", details: '2012-2022 | HSE - 87%', note: 'School' },
    { year: '2022', school: 'LOYOLA-ICAM COLLEGE', details: '2022 - 2026 | CGPA: 8.0', note: 'Computer Science Engineering' },
    { year: '2026', school: 'SOFTWARE DEVELOPMENT ENGINEER', details: 'Now', note: 'Building full-stack, mobile and AI tools', now: true },
  ],
};

// Skill inventory, one tab per group.
export const skills = {
  title: 'Inventory',
  groups: [
    {
      id: 'technical',
      label: 'Technical',
      items: [
        'Java',
        'Python',
        'C',
        'DSA',
        'HTML5',
        'CSS3',
        'JavaScript',
        'React.js',
        'React Native',
        'Firebase Authentication',
        'Firebase Realtime Database',
        'Database Management',
        'Responsive Web Design',
        'Frontend Development',
        'Full-Stack Development',
        'Mobile Application Development',
        'Git and GitHub',
        'Figma',
        'Visual Studio Code',
      ],
    },
    {
      id: 'development',
      label: 'Development',
      items: [
        'UI/UX Implementation',
        'Modular Component Development',
        'Database Integration',
        'API and Backend Integration',
        'Application Navigation and State Management',
        'Debugging and Troubleshooting',
        'Cross-platform Application Development',
        'Chrome Extension Development',
      ],
    },
    {
      id: 'ai',
      label: 'AI & Emerging',
      items: [
        'AI-powered Application Development',
        'AI Agent Concepts',
        'Workflow Automation',
        'AI-assisted Problem Solving',
        'Product Prototyping',
      ],
    },
    {
      id: 'professional',
      label: 'Professional',
      items: [
        'Problem-solving',
        'Critical Thinking',
        'Adaptability',
        'Independent Learning',
        'Creative Thinking',
        'Team Collaboration',
        'Technical Research',
        'Project Planning',
        'Mentoring and Knowledge Sharing',
        'Analytical Thinking',
      ],
    },
  ],
};

// Personal tastes, shown on the "Off Duty" floor. Films are from my notes.
export const offDuty = {
  title: 'Off Duty',
  kicker: 'When the editor is closed',
  items: [
    { id: 'ride', title: 'Bike rides', art: 'bike', text: 'Open roads, wind and no notifications.' },
    { id: 'travel', title: 'Travel', art: 'map', text: 'Exploring new places and taking the long way round.' },
    {
      id: 'films',
      title: 'Films & series',
      art: 'reel',
      text: 'Crime sagas, slow-burn thrillers and folk horror.',
    },
    { id: 'music', title: 'Music', art: 'eq', text: 'A soundtrack for every build session.' },
    { id: 'games', title: 'Gaming', art: 'pad', text: "Video games of every kind, and a soft spot for Warhammer 40K's Space Marines." },
    { id: 'roms', title: 'Custom ROMs', art: 'phone', text: 'Unlocking bootloaders and flashing custom ROMs on Android.' },
    { id: 'myth', title: 'Mythology', art: 'temple', text: 'Norse and Greek gods, old heroes and the stories behind them.' },
  ],
};

export const interests = {
  title: 'Side Quests',
  kicker: 'Hobbies & interests',
  items: [
    'Technology and programming',
    'Artificial Intelligence',
    'Full-stack development',
    'Android customization and custom ROMs',
    'Gaming and video games',
    'Movies and music',
    'Bike riding',
    'Travelling and exploring new places',
    'Hackathons and innovation',
    'Mentoring and knowledge sharing',
    'Productivity and automation',
    'Mythology',
    'Problem-solving and creative thinking',
    'App and software development',
    'Exploring new technologies',
    'Personal growth and self-improvement',
  ],
};

// `geometry` picks the animated emblem. Each screen shows `image` (a path
// under public/) when given, otherwise an illustrative mock-up (`mock`).
export const projects = {
  title: 'Engineering Projects',
  items: [
    {
      name: 'RentEase',
      description:
        'Mobile application using React Native, implementing real-time database synchronization with Firebase and RESTful API integration.',
      geometry: 'handoff',
      tags: ['React Native', 'Firebase', 'REST'],
      repo: 'https://github.com/D-OJIER/RentEase',
      screens: [
        { label: 'Browse', mock: 'rent-browse' },
        { label: 'Cart', mock: 'rent-cart' },
        { label: 'Chat', mock: 'rent-chat' },
      ],
    },
    {
      name: 'Parker',
      description:
        'Smart parking management system with MongoDB backend, featuring real-time occupancy tracking and automated billing.',
      geometry: 'bays',
      tags: ['MongoDB', 'Real-time', 'Billing'],
      screens: [
        { label: 'Live occupancy', mock: 'parker-live' },
        { label: 'Billing', mock: 'parker-bill' },
      ],
    },
    {
      name: 'Campus One',
      description:
        'Centralized campus communication platform built with React.js, featuring JWT authentication and WebSocket integration.',
      geometry: 'hub',
      tags: ['React.js', 'JWT', 'WebSocket'],
      repo: 'https://github.com/D-OJIER/1Campus',
      screens: [
        { label: 'Event feed', mock: 'campus-feed' },
        { label: 'Calendar', mock: 'campus-cal' },
      ],
    },
  ],
};

export const contact = {
  title: 'Contact',
  lines: [
    { icon: 'phone', text: '8056291388', href: 'tel:+918056291388' },
    { icon: 'mail', text: 'reijo2314@gmail.com', href: 'mailto:reijo2314@gmail.com' },
    { icon: 'pin', text: 'Chennai - 600021' },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/D-OJIER' },
    // TODO: add the LinkedIn profile URL.
    { label: 'LinkedIn', href: '#' },
  ],
};
