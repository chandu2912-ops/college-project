// Helper to generate clean SVG data-URI thumbnails for demo items so they work 100% offline
const makeItemThumb = (bg1, bg2, label, accent = '#ffffff', iconType = 'box') => {
  const shapes = {
    phone: `<rect x="44" y="20" width="32" height="58" rx="6" fill="#0f172a" stroke="${accent}" stroke-width="2.5"/><rect x="48" y="26" width="24" height="44" rx="2" fill="#1e293b"/><circle cx="60" cy="74" r="2" fill="${accent}" opacity="0.7"/>`,
    wallet: `<rect x="26" y="32" width="68" height="44" rx="7" fill="#3b2314" stroke="${accent}" stroke-width="2"/><path d="M74 46h22v16H74a6 6 0 0 1 0-16z" fill="#5c3a21" stroke="${accent}" stroke-width="1.5"/><circle cx="80" cy="54" r="2.5" fill="${accent}"/>`,
    earbuds: `<rect x="34" y="28" width="52" height="46" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/><line x1="34" y1="45" x2="86" y2="45" stroke="#94a3b8" stroke-width="2"/><circle cx="60" cy="54" r="3" fill="#22c55e"/>`,
    backpack: `<rect x="34" y="26" width="52" height="58" rx="14" fill="#1e3a8a" stroke="${accent}" stroke-width="2"/><rect x="42" y="48" width="36" height="24" rx="6" fill="#172554" stroke="${accent}" stroke-width="1.5"/><path d="M46 26c0-8 28-8 28 0" fill="none" stroke="${accent}" stroke-width="3"/>`,
    keys: `<circle cx="44" cy="44" r="12" fill="none" stroke="${accent}" stroke-width="3"/><line x1="53" y1="52" x2="80" y2="76" stroke="${accent}" stroke-width="4" stroke-linecap="round"/><line x1="68" y1="65" x2="62" y2="72" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/><line x1="75" y1="71" x2="69" y2="78" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>`,
    bottle: `<rect x="46" y="26" width="28" height="56" rx="8" fill="#0ea5e9" stroke="${accent}" stroke-width="2"/><rect x="51" y="18" width="18" height="8" rx="3" fill="#0f172a"/>`,
    watch: `<rect x="46" y="16" width="28" height="72" rx="6" fill="#1e293b"/><rect x="38" y="32" width="44" height="40" rx="10" fill="#0f172a" stroke="${accent}" stroke-width="2.5"/><circle cx="60" cy="52" r="10" fill="none" stroke="#38bdf8" stroke-width="2"/>`,
    laptop: `<rect x="24" y="28" width="72" height="44" rx="5" fill="#1e293b" stroke="${accent}" stroke-width="2"/><path d="M18 74h84l-6 6H24l-6-6z" fill="#64748b"/>`,
    box: `<rect x="32" y="30" width="56" height="44" rx="8" fill="none" stroke="${accent}" stroke-width="2.5"/>`
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="100" viewBox="0 0 120 100">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="100" rx="14" fill="url(#g)"/>
    ${shapes[iconType] || shapes.box}
    <text x="60" y="94" font-family="Inter, sans-serif" font-size="8.5" font-weight="600" fill="${accent}" opacity="0.85" text-anchor="middle">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const CATEGORIES = [
  'Electronics',
  'Wallet & Cards',
  'Bags & Luggage',
  'Keys & IDs',
  'Accessories',
  'Books & Documents',
  'Clothing',
  'Other',
];

export const CAMPUS_LOCATIONS = [
  'College Library',
  'Main Library - 2nd Floor',
  'Student Center Cafeteria',
  'Engineering Building',
  'Science Auditorium',
  'Sports Complex',
  'North Campus Bus Stop',
  'Innovation Hub',
];

export const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Aarav Sharma',
    email: 'aarav@university.edu',
    password: 'password123',
    role: 'user',
    avatar: 'AS',
    department: 'Computer Science',
    joinedAt: '2026-09-01',
  },
  {
    id: 'user-2',
    name: 'Maya Lin',
    email: 'maya@university.edu',
    password: 'password123',
    role: 'user',
    avatar: 'ML',
    department: 'Electrical Engineering',
    joinedAt: '2026-09-12',
  },
  {
    id: 'admin-1',
    name: 'Dr. Elena Vance',
    email: 'admin@findit.ai',
    password: 'admin123',
    role: 'admin',
    avatar: 'EV',
    department: 'Campus Security & Operations',
    joinedAt: '2026-08-15',
  },
];

export const INITIAL_ITEMS = [
  // Pair 1: Prompt's exact flagship example (Black Samsung smartphone)
  {
    id: 'lost-101',
    type: 'lost',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'Black Samsung smartphone',
    category: 'Electronics',
    description: 'Black phone with a transparent case. Slight scratch on the bottom right corner of the screen protector.',
    image: makeItemThumb('#0f172a', '#1e3a8a', 'Samsung Galaxy', '#93c5fd', 'phone'),
    date: '2026-12-09',
    time: '14:30',
    location: 'College Library',
    color: 'Black',
    brand: 'Samsung',
    identifyingFeatures: 'Transparent TPU case, anime sticker under case, cracked screen protector edge',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'active',
    createdAt: '2026-12-09T15:10:00Z',
    privateVerification: {
      questions: [
        { q: 'What is the lock screen wallpaper?', a: 'Mountain sunset with a blue sky' },
        { q: 'What is the phone case design?', a: 'Transparent case with a small sticker inside' },
        { q: 'What unique mark or damage does it have?', a: 'Scratch on bottom right of screen protector' },
      ],
    },
  },
  {
    id: 'found-201',
    type: 'found',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Samsung black smartphone',
    category: 'Electronics',
    description: 'Black Samsung phone with a transparent protective case found near the quiet study desks.',
    image: makeItemThumb('#1e293b', '#312e81', 'Found Samsung', '#a5b4fc', 'phone'),
    date: '2026-12-09',
    time: '15:15',
    location: 'College Library',
    color: 'Black',
    brand: 'Samsung',
    identifyingFeatures: 'Clear protective case with a small sticker visible inside the back cover',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'active',
    createdAt: '2026-12-09T15:30:00Z',
  },

  // Pair 2: Leather Wallet
  {
    id: 'lost-102',
    type: 'lost',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'Brown Leather Bifold Wallet',
    category: 'Wallet & Cards',
    description: 'Classic dark brown leather wallet containing student ID and transit pass.',
    image: makeItemThumb('#451a03', '#78350f', 'Leather Wallet', '#fde68a', 'wallet'),
    date: '2026-12-08',
    time: '12:15',
    location: 'Student Center Cafeteria',
    color: 'Brown',
    brand: 'Fossil',
    identifyingFeatures: 'Embossed initials A.S. on inner flap, coffee receipt inside',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'active',
    createdAt: '2026-12-08T13:00:00Z',
    privateVerification: {
      questions: [
        { q: 'What is its approximate colour?', a: 'Dark brown' },
        { q: 'What unique mark does it have?', a: 'Embossed initials A.S. inside' },
        { q: 'What is one item kept inside?', a: 'University student ID and transit card' },
      ],
    },
  },
  {
    id: 'found-202',
    type: 'found',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Fossil Brown Leather Wallet',
    category: 'Wallet & Cards',
    description: 'Found a brown Fossil leather wallet under a table near the espresso counter.',
    image: makeItemThumb('#3b1806', '#713f12', 'Found Wallet', '#fcd34d', 'wallet'),
    date: '2026-12-08',
    time: '12:45',
    location: 'Student Center Cafeteria',
    color: 'Brown',
    brand: 'Fossil',
    identifyingFeatures: 'Has initials A.S. stamped inside and a campus transit pass',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'active',
    createdAt: '2026-12-08T13:15:00Z',
  },

  // Pair 3: Wireless Earbuds
  {
    id: 'lost-103',
    type: 'lost',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Apple AirPods Pro 2nd Gen',
    category: 'Electronics',
    description: 'White wireless earbuds in charging case with a matte navy silicone sleeve.',
    image: makeItemThumb('#1e3a8a', '#0284c7', 'AirPods Pro', '#e0f2fe', 'earbuds'),
    date: '2026-12-07',
    time: '17:00',
    location: 'Engineering Building',
    color: 'White',
    brand: 'Apple',
    identifyingFeatures: 'Engraved "ML" on case front, navy blue carabiner clip',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'active',
    createdAt: '2026-12-07T18:00:00Z',
    privateVerification: {
      questions: [
        { q: 'Is there any engraving or sticker?', a: 'Engraved ML on the front' },
        { q: 'What accessory is attached to the case?', a: 'Navy blue carabiner clip' },
        { q: 'What is the Bluetooth device name?', a: "Maya's AirPods Pro" },
      ],
    },
  },
  {
    id: 'found-203',
    type: 'found',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'White Apple AirPods Case',
    category: 'Electronics',
    description: 'White Apple earbuds charging case in a dark blue silicone cover left in Lab 304.',
    image: makeItemThumb('#172554', '#0369a1', 'Found Earbuds', '#bae6fd', 'earbuds'),
    date: '2026-12-07',
    time: '17:40',
    location: 'Engineering Building',
    color: 'White',
    brand: 'Apple',
    identifyingFeatures: 'Navy silicone sleeve with metal carabiner',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'active',
    createdAt: '2026-12-07T18:10:00Z',
  },

  // Pair 4: Navy Backpack (Possible/Strong match across nearby locations)
  {
    id: 'lost-104',
    type: 'lost',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'Navy Blue North Face Backpack',
    category: 'Bags & Luggage',
    description: 'Medium navy backpack containing a 14-inch laptop charger and calculus notebook.',
    image: makeItemThumb('#0f172a', '#1d4ed8', 'Backpack', '#bfdbfe', 'backpack'),
    date: '2026-12-06',
    time: '10:00',
    location: 'North Campus Bus Stop',
    color: 'Navy Blue',
    brand: 'The North Face',
    identifyingFeatures: 'Red keychain zipper pull on front pocket',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'active',
    createdAt: '2026-12-06T11:00:00Z',
    privateVerification: {
      questions: [
        { q: 'What is attached to the front zipper?', a: 'Red keychain' },
        { q: 'Name one item inside the bag.', a: 'Calculus notebook and laptop charger' },
        { q: 'What brand is the backpack?', a: 'The North Face' },
      ],
    },
  },
  {
    id: 'found-204',
    type: 'found',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Dark Blue Campus Backpack',
    category: 'Bags & Luggage',
    description: 'Found a dark blue North Face bag on the bench near the Innovation Hub entrance.',
    image: makeItemThumb('#1e1b4b', '#1e40af', 'Found Bag', '#c7d2fe', 'backpack'),
    date: '2026-12-06',
    time: '11:20',
    location: 'Innovation Hub',
    color: 'Navy Blue',
    brand: 'The North Face',
    identifyingFeatures: 'Red tag on front zipper, notebooks inside',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'active',
    createdAt: '2026-12-06T11:45:00Z',
  },

  // Pair 5: Recovered Example (Silver MacBook / Keys)
  {
    id: 'lost-105',
    type: 'lost',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Silver Keychain with Honda Car Key',
    category: 'Keys & IDs',
    description: 'Set of 3 silver house keys and a black Honda key fob on a brass ring.',
    image: makeItemThumb('#334155', '#475569', 'Keys & Fob', '#f8fafc', 'keys'),
    date: '2026-12-05',
    time: '16:00',
    location: 'Sports Complex',
    color: 'Silver',
    brand: 'Honda',
    identifyingFeatures: 'Brass ring with a small blue gym locker tag #42',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'recovered',
    createdAt: '2026-12-05T16:30:00Z',
    privateVerification: {
      questions: [
        { q: 'What car brand is the key fob?', a: 'Honda' },
        { q: 'What number is on the locker tag?', a: '42' },
      ],
    },
  },
  {
    id: 'found-205',
    type: 'found',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'Honda Key Fob and House Keys',
    category: 'Keys & IDs',
    description: 'Found a Honda car key and three silver keys on a brass keyring by the basketball courts.',
    image: makeItemThumb('#1e293b', '#475569', 'Found Keys', '#e2e8f0', 'keys'),
    date: '2026-12-05',
    time: '16:25',
    location: 'Sports Complex',
    color: 'Silver',
    brand: 'Honda',
    identifyingFeatures: 'Blue gym tag #42 attached',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'recovered',
    createdAt: '2026-12-05T16:40:00Z',
  },

  // Extra un-matched items for realistic browsing
  {
    id: 'lost-106',
    type: 'lost',
    userId: 'user-1',
    reporterName: 'Aarav Sharma',
    itemName: 'Sky Blue Hydro Flask Bottle',
    category: 'Other',
    description: '32oz insulated water bottle with national park stickers.',
    image: makeItemThumb('#0369a1', '#0ea5e9', 'Hydro Flask', '#f0f9ff', 'bottle'),
    date: '2026-12-09',
    time: '09:30',
    location: 'Science Auditorium',
    color: 'Blue',
    brand: 'Hydro Flask',
    identifyingFeatures: 'Yosemite sticker near the base',
    contactPrivate: 'aarav@university.edu | +1-555-0142',
    status: 'active',
    createdAt: '2026-12-09T10:00:00Z',
    privateVerification: {
      questions: [
        { q: 'What sticker is near the base?', a: 'Yosemite national park sticker' },
      ],
    },
  },
  {
    id: 'found-206',
    type: 'found',
    userId: 'user-2',
    reporterName: 'Maya Lin',
    itemName: 'Black Smartwatch Sport Band',
    category: 'Accessories',
    description: 'Digital smartwatch with black silicone strap found on treadmill #5.',
    image: makeItemThumb('#0f172a', '#334155', 'Smartwatch', '#38bdf8', 'watch'),
    date: '2026-12-10',
    time: '08:15',
    location: 'Sports Complex',
    color: 'Black',
    brand: 'Garmin',
    identifyingFeatures: 'Small scuff on top bezel',
    contactPrivate: 'maya@university.edu | +1-555-0199',
    status: 'active',
    createdAt: '2026-12-10T08:40:00Z',
  },
];

export const INITIAL_CLAIMS = [
  {
    id: 'claim-901',
    matchId: 'lost-105__found-205',
    lostItemId: 'lost-105',
    foundItemId: 'found-205',
    claimantId: 'user-2',
    claimantName: 'Maya Lin',
    answers: [
      { question: 'What car brand is the key fob?', answer: 'Honda' },
      { question: 'What number is on the locker tag?', answer: '42' },
    ],
    notes: 'I dropped them right after intramural practice near court 2.',
    status: 'approved',
    recoveryStatus: 'recovered',
    createdAt: '2026-12-05T17:10:00Z',
    reviewedAt: '2026-12-05T17:45:00Z',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'match',
    title: 'Potential Match Found! (95%)',
    message:
      'Potential Match Found! Your missing "Black Samsung smartphone" has a 95% similarity with an item reported nearby at College Library. Verify ownership to continue.',
    matchId: 'lost-101__found-201',
    read: false,
    createdAt: '2026-12-09T15:32:00Z',
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'match',
    title: 'Potential Match Found! (93%)',
    message:
      'Your missing "Brown Leather Bifold Wallet" matched a found Fossil wallet at Student Center Cafeteria. Verify ownership to claim.',
    matchId: 'lost-102__found-202',
    read: false,
    createdAt: '2026-12-08T13:18:00Z',
  },
  {
    id: 'notif-3',
    userId: 'user-2',
    type: 'recovery',
    title: 'Item Successfully Recovered',
    message:
      'Your claim for "Silver Keychain with Honda Car Key" was approved and marked as Recovered!',
    matchId: 'lost-105__found-205',
    read: true,
    createdAt: '2026-12-05T17:45:00Z',
  },
];
