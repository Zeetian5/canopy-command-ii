// Static design data: six sentinel classes, foe kinds, rival captains,
// eight campaign missions, relics and daily contracts.
export const COLS = 10, ROWS = 8;
export const CLASSES = {
  blade:   { key: 'blade',   name: 'Bladewarden',  short: 'BW', color: '#f2a03d', dark: '#8a4d12', hp: 34, mov: 4, rng: [1, 1], dmg: 10, hit: 92, init: 9,
             weapon: 'Sunblade', ability: 'Cleave', abilityText: 'Hit every adjacent foe for 7.', cd: 2 },
  bow:     { key: 'bow',     name: 'Skybow',       short: 'SB', color: '#ffd94d', dark: '#96700a', hp: 23, mov: 4, rng: [2, 4], dmg: 9,  hit: 88, init: 10,
             weapon: 'Galebow', ability: 'Pinning Shot', abilityText: 'Root a foe: it cannot move next turn.', cd: 2 },
  storm:   { key: 'storm',   name: 'Stormcaller',  short: 'SC', color: '#7c5cff', dark: '#3d2a8a', hp: 21, mov: 3, rng: [1, 3], dmg: 8,  hit: 86, init: 7,
             weapon: 'Arc Rod', ability: 'Chain Lightning', abilityText: 'Lightning arcs 7 / 5 / 3 to three foes.', cd: 3 },
  priest:  { key: 'priest',  name: 'Tidepriest',   short: 'TP', color: '#2fd4c4', dark: '#0d6e63', hp: 25, mov: 4, rng: [1, 2], dmg: 6,  hit: 90, init: 8,
             weapon: 'Tide Mace', ability: 'Mend', abilityText: 'Heal an ally 12 and shield them +5.', cd: 2 },
  grapple: { key: 'grapple', name: 'Grappler',     short: 'GR', color: '#58c94e', dark: '#256b1e', hp: 29, mov: 5, rng: [1, 2], dmg: 7,  hit: 90, init: 11,
             weapon: 'Skyhook', ability: 'Skyhook', abilityText: 'Pull a foe 2 tiles, or swap with an ally.', cd: 2 },
  herald:  { key: 'herald',  name: 'Storm Herald', short: 'SH', color: '#ff5d8f', dark: '#8a2145', hp: 26, mov: 4, rng: [1, 3], dmg: 7,  hit: 89, init: 12,
             weapon: 'Banner Pike', ability: 'Rally Banner', abilityText: 'Allies within 2 gain +3 dmg, +15 hit.', cd: 3 },
};
export const SQUAD = [
  { cls: 'blade', name: 'Kessa' }, { cls: 'bow', name: 'Tilo' }, { cls: 'storm', name: 'Vey' },
  { cls: 'priest', name: 'Mara' }, { cls: 'grapple', name: 'Odo' }, { cls: 'herald', name: 'Sable' },
];
export const FOES = {
  raider:   { key: 'raider',   name: 'Raider',   short: 'R', color: '#e0452f', dark: '#7c1d10', hp: 17, mov: 4, rng: [1, 1], dmg: 8,  hit: 82, init: 6 },
  crossbow: { key: 'crossbow', name: 'Crossbow', short: 'X', color: '#c22e4d', dark: '#66122a', hp: 14, mov: 3, rng: [2, 4], dmg: 8,  hit: 84, init: 7 },
  brute:    { key: 'brute',    name: 'Brute',    short: 'B', color: '#93331f', dark: '#4d1709', hp: 30, mov: 3, rng: [1, 1], dmg: 12, hit: 76, init: 4 },
  shaman:   { key: 'shaman',   name: 'Shaman',   short: 'S', color: '#7a2ea0', dark: '#3c1254', hp: 15, mov: 3, rng: [1, 3], dmg: 9,  hit: 85, init: 8 },
  lancer:   { key: 'lancer',   name: 'Lancer',   short: 'L', color: '#d96a1e', dark: '#74350a', hp: 20, mov: 5, rng: [1, 2], dmg: 9,  hit: 84, init: 10 },
};
export const CAPTAINS = [
  { name: 'Vex Marlowe', title: 'the Toll-Taker', color: '#ff7847', dark: '#7c2d10', hp: 44, dmg: 12, mov: 4, rng: [1, 2], hit: 88, init: 11, trait: 'Greed Aura: foes near Vex deal +2.' },
  { name: 'Mother Silt', title: 'of the Drowned Road', color: '#b45cff', dark: '#4a1470', hp: 40, dmg: 11, mov: 3, rng: [1, 3], hit: 90, init: 9, trait: 'Hex Rain: her hits also root.' },
  { name: 'Captain Rook', title: 'Skyharbor Warden', color: '#ff3d5e', dark: '#701127', hp: 58, dmg: 14, mov: 4, rng: [1, 2], hit: 90, init: 12, trait: 'Warden Slam: hits splash adjacent allies.' },
];
// Terrain: . plank, c canopy cover, p perch, v vine, s shrine, g gap
export const TERRAIN = {
  '.': { name: 'Plank deck', note: 'open ground' },
  c: { name: 'Canopy cover', note: '-25 hit taken, -2 dmg' },
  p: { name: 'Perch', note: '+1 range, +2 dmg, +10 hit' },
  v: { name: 'Vines', note: 'costs 2 move to enter' },
  s: { name: 'Shrine', note: 'heals 4 at turn start' },
  g: { name: 'Sky gap', note: 'impassable' },
};
export const MISSIONS = [
  { name: 'Sunfall Dock', objective: 'rout', text: 'Rout the raiders — defeat every foe',
    map: ['....c.....', '.p...vv...', '..cc....c.', '....gg....', '.v..gg..p.', '...c....c.', '.p...vv...', '....s.....'],
    foes: [['raider', 8, 1], ['crossbow', 9, 2], ['raider', 7, 3], ['shaman', 9, 5], ['raider', 8, 6], ['crossbow', 6, 6]] },
  { name: 'Vinebridge Toll', objective: 'rout', text: 'Break the toll gang on the vinebridge',
    map: ['..c....p..', '....vv....', '.p..gg..c.', '....gg....', '..c.gg..v.', '....gg....', '.v......p.', '...c..s...'],
    foes: [['lancer', 8, 0], ['raider', 7, 2], ['crossbow', 9, 3], ['brute', 7, 5], ['shaman', 9, 6], ['raider', 6, 7]] },
  { name: 'Shrine of Bells', objective: 'hold', holdTurns: 5, text: 'Hold the shrine for 5 turns',
    map: ['....c.....', '.v......p.', '...cc.....', '..c.ss.c..', '....ss....', '.p......v.', '.....cc...', '..c....p..'],
    foes: [['raider', 1, 0], ['lancer', 8, 0], ['crossbow', 9, 2], ['brute', 8, 6], ['shaman', 1, 7], ['raider', 5, 7]] },
  { name: 'The Toll-Taker', objective: 'captain', captain: 0, text: 'Defeat Vex Marlowe, the Toll-Taker',
    map: ['.p...c....', '....vv..c.', '..c....p..', '...gggg...', '.v......v.', '..p..cc...', '....vv....', '.c...s..p.'],
    foes: [['captain', 8, 3], ['raider', 7, 1], ['crossbow', 9, 2], ['lancer', 7, 5], ['shaman', 9, 6], ['raider', 6, 6]] },
  { name: 'Ember Canopy', objective: 'rout', text: 'Douse the ember crew before the canopy burns',
    map: ['..cc..cc..', '.p......p.', '....vv....', '.c..gg..c.', '....gg....', '..v....v..', '.p..cc..p.', '....s.....'],
    foes: [['shaman', 8, 1], ['lancer', 7, 2], ['brute', 8, 4], ['crossbow', 9, 5], ['raider', 6, 5], ['shaman', 9, 7]] },
  { name: 'Drowned Road', objective: 'hold', holdTurns: 5, text: 'Hold the causeway shrine for 5 turns',
    map: ['....gg....', '.c..gg..p.', '....gg....', '..v.ss.v..', '....ss....', '.p..gg..c.', '....gg....', '..c.gg....'],
    foes: [['lancer', 1, 1], ['crossbow', 8, 1], ['brute', 8, 4], ['raider', 1, 5], ['shaman', 8, 7], ['lancer', 6, 7]] },
  { name: 'Mother Silt', objective: 'captain', captain: 1, text: 'Defeat Mother Silt of the Drowned Road',
    map: ['.c...p....', '...vv...c.', '.p......v.', '....cc....', '..v....p..', '.c..gg....', '....gg..c.', '.p...s....'],
    foes: [['captain', 8, 3], ['shaman', 9, 1], ['brute', 7, 4], ['lancer', 8, 6], ['crossbow', 9, 7], ['raider', 6, 2]] },
  { name: 'Crown of the Skyharbor', objective: 'captain', captain: 2, text: 'Defeat Captain Rook, Skyharbor Warden',
    map: ['..p....p..', '.c..cc..c.', '....vv....', '.v..ss..v.', '....ss....', '..c....c..', '.p..vv..p.', '....c.....'],
    foes: [['captain', 7, 3], ['brute', 8, 2], ['lancer', 8, 5], ['shaman', 9, 4], ['crossbow', 9, 1], ['raider', 6, 6], ['crossbow', 9, 7]] },
];
export const RELICS = [
  { key: 'lens', name: 'Hawkeye Lens', icon: '◎', text: '+10 hit for the whole squad.' },
  { key: 'boots', name: 'Gale Boots', icon: '≋', text: '+1 move for the whole squad.' },
  { key: 'heart', name: 'Canopy Heart', icon: '♥', text: '+8 max HP, heal 8 now.' },
  { key: 'edge', name: 'Sunsteel Edge', icon: '⚔', text: '+2 damage for the whole squad.' },
  { key: 'aegis', name: 'Bark Aegis', icon: '⛨', text: 'Take 2 less damage from every hit.' },
  { key: 'bell', name: 'Shrine Bell', icon: '♪', text: 'Abilities recharge 1 turn faster.' },
];
export const CONTRACTS = [
  { key: 'flank', name: 'Contract: Flank Artist', text: 'Land 3 flanking hits', goal: 3, reward: '+120 renown' },
  { key: 'perch', name: 'Contract: High Ground', text: 'Strike 3 times from a perch', goal: 3, reward: '+120 renown' },
  { key: 'swift', name: 'Contract: Swift Crown', text: 'Win a mission by turn 6', goal: 1, reward: '+180 renown' },
  { key: 'untouched', name: 'Contract: Untouched', text: 'Win with every sentinel standing', goal: 1, reward: '+180 renown' },
];
