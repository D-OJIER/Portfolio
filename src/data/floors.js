// The page is a descent: each floor holds one part of the portfolio.
// `depth` is in metres below the surface.
export const floors = [
  { id: 'surface', code: '00', name: 'Surface', title: 'The Surface', depth: 0 },
  { id: 'wanderer', code: 'B1', name: 'Profile', title: 'The Wanderer', depth: 20 },
  { id: 'forge', code: 'B2', name: 'Skills', title: 'The Forge', depth: 40 },
  { id: 'archive', code: 'B3', name: 'Lore', title: 'The Archive', depth: 60 },
  { id: 'quests', code: 'B4', name: 'Quests', title: 'Quest Board', depth: 80 },
  { id: 'camp', code: 'B5', name: 'Off duty', title: 'The Camp', depth: 100 },
  { id: 'summon', code: 'B6', name: 'Contact', title: 'Summon Sign', depth: 120 },
];

export const floorById = Object.fromEntries(floors.map((f) => [f.id, f]));
export const floorDomId = (id) => `floor-${id}`;
export const MAX_DEPTH = floors[floors.length - 1].depth;
