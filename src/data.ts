import { Room, Item, BoundingBox } from './types';

export const ROOMS: Room[] = [
  { 
    name: 'Kitchen', 
    elevation: -0.2, 
    bounds: { x: 0, y: 0, w: 400, h: 300 }, 
    color: '#3d251d', // Rich dark brown wood tone
    gridColor: '#2b1a14' 
  },
  { 
    name: 'Dining Area', 
    elevation: 0.0, 
    bounds: { x: 0, y: 300, w: 400, h: 300 }, 
    color: '#523429', // Matching wooden floor structure
    gridColor: '#3d251d' 
  },
  { 
    name: 'Living Room', 
    elevation: 0.2, 
    bounds: { x: 400, y: 0, w: 400, h: 430 }, 
    color: '#2e3831', // Dark moss green carpet texture
    gridColor: '#232b25' 
  },
  { 
    name: 'Corridor', 
    elevation: 0.4, 
    bounds: { x: 400, y: 430, w: 400, h: 170 }, 
    color: '#4a3329', // Hallway wood planks
    gridColor: '#36241b' 
  },
];

export const INITIAL_ITEMS: Item[] = [
  {
    id: 'docs',
    name: 'ID & Document Folder',
    weight: 0.5,
    isEssential: true,
    x: 220,
    y: 260,
    color: '#f59e0b', // Glowing gold/amber star ring
    iconType: 'docs',
    description: 'Passports, deeds, insurance, and medical files in a waterproof pouch.',
    whyEssential: 'Critical for securing shelter access, verifying identity, and processing urgent post-flood recovery claims/insurance payouts.'
  },
  {
    id: 'aid',
    name: 'First Aid Kit',
    weight: 1.0,
    isEssential: true,
    x: 320,
    y: 560,
    color: '#ef4444', // Red medical ring
    iconType: 'aid',
    description: 'Bandages, antiseptic wipes, painkillers, and personal medications.',
    whyEssential: 'Floodwaters carry pathogens, hazardous sewage, debris, and sharp metals. Prompt sterile dressing of small wounds stops severe infection.'
  },
  {
    id: 'water',
    name: 'Emergency Pure Water',
    weight: 2.0,
    isEssential: true,
    x: 80,
    y: 520,
    color: '#3b82f6', // Ocean blue ring
    iconType: 'water',
    description: 'Sealed clean drinking water bottles.',
    whyEssential: 'Flooding heavily contaminates municipal water grids. Drinking tap supply is highly toxic; sterile water is your absolute physical lifeline.'
  },
  {
    id: 'powerbank',
    name: 'Powerbank & Smartphone',
    weight: 0.4,
    isEssential: true,
    x: 620,
    y: 250,
    color: '#10b981', // Emerald green ring
    iconType: 'powerbank',
    description: 'A high-capacity portable power bank with a heavy-duty charger wire and an offline disaster-mapping phone.',
    whyEssential: 'Power grids collapse in flood-affected regions. Off-grid backup juice keeps communications active and lets you consult critical offline rescue maps.'
  },
  {
    id: 'laptop',
    name: 'Pro Gaming Laptop',
    weight: 3.0,
    isEssential: false,
    x: 340,
    y: 110,
    color: '#a855f7', // Purple point
    iconType: 'laptop',
    description: 'A heavy, water-vulnerable mobile workstation.',
    whyEssential: 'Delicate electronics fail instantly in floodwater. Taking time to rescue massive rigs delays swift evacuation and consumes crucial bag capacity.'
  },
  {
    id: 'teddy',
    name: 'Giant Teddy Bear',
    weight: 2.0,
    isEssential: false,
    x: 450,
    y: 125,
    color: '#f43f5e', // Rose point
    iconType: 'teddy',
    description: 'A massive plush cotton-stuffed teddy bear.',
    whyEssential: 'Plush toys quickly absorb contaminated floodwater, making them heavy, biohazardous, and impossible to safely carry.'
  },
  {
    id: 'textbook',
    name: 'College Physics Textbook',
    weight: 2.0,
    isEssential: false,
    x: 520,
    y: 350,
    color: '#fbbf24', // Amber point
    iconType: 'textbook',
    description: 'A thick, hardback, 1200-page academic book.',
    whyEssential: 'Heavy paper acts as a sponge, doubling in weight instantly and wearing you down.'
  }
];

export const SHIELDS: BoundingBox[] = [
  // Room Divider Walls (with doorways as requested and visible in reference)
  { x: 395, y: 0, w: 10, h: 185, name: 'Wall' },
  { x: 395, y: 245, w: 10, h: 185, name: 'Wall' }, // Doorway between kitchen/living room is y: 185-245
  
  { x: 220, y: 295, w: 180, h: 10, name: 'Wall' }, // Partial divider between Kitchen and Dining Area
  
  { x: 400, y: 430, w: 160, h: 10, name: 'Wall' }, // Separation Living Room / Corridor
  
  // Corridor right partition separating dry ground from water (leaving exit doorway y: 490-550)
  { x: 560, y: 430, w: 10, h: 60, name: 'Wall' },
  { x: 560, y: 550, w: 10, h: 50, name: 'Wall' },

  // Kitchen Furnishings
  { x: 0, y: 0, w: 400, h: 80, name: 'Kitchen Counter' }, // Top counter (housing stoves, sink)
  { x: 0, y: 240, w: 180, h: 45, name: 'Kitchen Table Island' }, // Wooden side-counter

  // Dining Furnishings
  { x: 20, y: 340, w: 75, h: 110, name: 'Refrigerated Unit' }, // Cupboard unit
  { x: 15, y: 480, w: 65, h: 80, name: 'Refrigerated Unit' },  // Ice chest cabinet
  { x: 220, y: 400, w: 85, h: 85, name: 'Dining Unit' },      // Table

  // Living Room Furnishings
  { x: 480, y: 15, w: 145, h: 65, name: 'Sofa' },
  { x: 635, y: 20, w: 45, h: 55, name: 'Side Table' },
  { x: 480, y: 170, w: 145, h: 55, name: 'Entertainment Shelf' }
];
