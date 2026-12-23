// All game content lives here as plain data. Adding a monster, skill or unique is an edit to this file.
export const ELEMENTS = ['phys', 'fire', 'cold', 'storm'];

// ---------- stats ----------
// '#' is replaced by the value when an item, node or rune is described.
export const STATS = {
  life: '+# to maximum life', lifeInc: '#% increased maximum life', lifeRegen: '# life regenerated per second',
  mana: '+# to maximum mana', manaInc: '#% increased maximum mana', manaRegen: '#% increased mana regeneration',
  str: '+# to strength', dex: '+# to dexterity', int: '+# to intellect', all: '+# to all attributes',
  addPhys: 'Adds # physical damage', addFire: 'Adds # fire damage', addCold: 'Adds # cold damage', addStorm: 'Adds # storm damage',
  dmgInc: '#% increased damage', physInc: '#% increased physical damage', fireInc: '#% increased fire damage',
  coldInc: '#% increased cold damage', stormInc: '#% increased storm damage', eleInc: '#% increased elemental damage',
  meleeInc: '#% increased melee damage', projInc: '#% increased projectile damage', spellInc: '#% increased spell damage',
  areaInc: '#% increased area damage', areaSize: '#% increased area of effect',
  atkSpeed: '#% increased attack speed', castSpeed: '#% increased cast speed', speed: '#% increased action speed',
  crit: '#% increased critical chance', critMult: '+#% to critical damage',
  armour: '+# armour', armourInc: '#% increased armour', evasion: '+# evasion', evasionInc: '#% increased evasion',
  ward: '+# to maximum ward', wardInc: '#% increased maximum ward',
  resFire: '+#% fire resistance', resCold: '+#% cold resistance', resStorm: '+#% storm resistance', resAll: '+#% to all resistances',
  move: '#% increased movement speed', leech: '#% of damage leeched as life', lifeKill: '+# life gained on kill', manaKill: '+# mana gained on kill',
  rarity: '#% increased rarity of items found', xpInc: '#% increased experience gained', cdr: '#% faster cooldown recovery',
  proj: '+# projectiles', pierce: 'Projectiles pierce # more', chain: 'Storm arcs chain # more times',
  flask: '#% increased flask recovery', dr: '#% less damage taken', ailment: '#% increased chance to inflict ailments',
  moreDmg: '#% more damage', lessLife: '#% less maximum life', manaCost: '#% increased mana cost',
  lowDmg: '#% more damage while below half life', wardToDmg: 'Gain 1% increased damage per # ward', thorns: 'Reflects # damage when hit',
  bloodMagic: 'Skills cost life instead of mana', noCrit: 'You cannot deal critical strikes', noEvade: 'You cannot evade',
  burst: 'Enemies you kill burst for #% of their life as cold damage', dashKeg: 'Travel skills leave a lit powder keg behind', minions: '+# drowned sailors when you call them',
  returning: 'Projectiles that run out of range fly back to you', fifth: 'Every fifth skill you use sends out a shockwave',
  moonpull: 'Every 4 seconds in a fight, nearby enemies are pulled to you and chilled', regenPct: '#% of life regenerated per second', lamps: '+# lantern', lampMore: 'Lanterns and little suns deal #% more damage', lampHaste: 'Lanterns shoot #% faster', nearLamp: '#% less damage taken near one of your lanterns', bells: '+# hanging bell', bellMore: 'Hanging bells deal #% more damage', nearBell: '#% less damage taken near one of your hanging bells', quick: 'Your bell peals one ring sooner', pealMore: 'Peals deal #% more damage', pealHeal: 'A peal that hits something restores #% of your life', spread: 'Burning enemies set fire to others when they die',
  asFire: 'Gain #% of damage as extra fire', rooted: '#% less damage taken while standing still', thornsLife: 'Enemies that hit you take #% of your maximum life as damage', undying: 'Once a minute, a killing blow leaves you at a third of your life instead',
  lifeToDmg: 'Gain 1% increased damage per # maximum life', rage: 'Each kill makes you #% faster for 5 seconds, up to 10 times', finish: 'Your hits finish off enemies below #% life, except bosses', bossDmg: '#% more damage to rare enemies and bosses',
  powder: 'Enemies you kill explode for #% of their life as fire damage', critBlast: 'Critical strikes have a #% chance to set off a blast', scorched: '#% more damage to burning enemies', firstBlood: '#% more damage to enemies above nine tenths of their life',
  riposte: 'After you evade a hit, your next hit is a critical strike', farDmg: '#% more damage to enemies far from you', raise: '#% chance to raise a drowned sailor from an enemy you kill', minionMore: 'Drowned sailors deal #% more damage',
  sacrifice: 'Your sailors take #% of the damage meant for you', minionBurst: 'Sailors burst for #% of their damage when their time is up', repeat: 'Spells have a #% chance to repeat', frostbite: '#% more damage to chilled enemies', wardKill: 'Kills restore #% of your ward',
};

// ---------- classes ----------
export const CLASSES = {
  breaker: { name: 'Breaker', fam: 'melee', blurb: 'Hits hard up close and shrugs off the reply.', str: 26, dex: 14, int: 10, start: 0, innate: { dr: 25, lifeRegen: 5, lifeInc: 14, leech: 1.2, armourInc: 25 }, trait: 'Takes 25% less damage', weapon: 'cleaver', skills: ['swing', 'slam', 'leap'], look: { coat: '#8f2f33', trim: '#d9c7a1', skin: '#d6a07c' } },
  harpooner: { name: 'Harpooner', fam: 'ranged', blurb: 'Fast on the salt, deadly at range.', str: 14, dex: 26, int: 10, start: 1, innate: { move: 6, crit: 20, lifeInc: 12, lifeRegen: 3, dr: 10 }, trait: 'Moves faster, crits more often', weapon: 'launcher', skills: ['harpoon', 'broadside', 'slip'], look: { coat: '#2f6b63', trim: '#e3d5a8', skin: '#a56d4a' } },
  tidecaller: { name: 'Tidecaller', fam: 'caster', blurb: 'Pulls cold water and storm out of dry air.', str: 10, dex: 14, int: 26, start: 2, innate: { ward: 15, manaRegen: 30 }, trait: 'Starts with a ward and quick mana', weapon: 'staff', skills: ['brine', 'arc', 'blink'], likes: ['brine', 'arc', 'ghostfire', 'maelstrom', 'drowned', 'tide', 'saltward'], look: { coat: '#3d4f8f', trim: '#cfe6ea', skin: '#e2b696' } },
  lamplighter: { name: 'Lamplighter', fam: 'caster', blurb: 'Sets lanterns that do the shooting. Burns what gets past them.', str: 14, dex: 16, int: 20, start: 3, innate: { fireInc: 10, resFire: 15, lifeInc: 5 }, trait: 'Starts mid-tree, free to go anywhere', weapon: 'lamp', skills: ['flare', 'lantern', 'slip'], likes: ['flare', 'lantern', 'wildfire', 'sun', 'beacon'], look: { coat: '#a8762b', trim: '#f3e3b8', skin: '#8d5a3a' } },
  bellringer: { name: 'Bellringer', fam: 'caster', blurb: 'Fights at arm\'s length with sound. Every fourth ring is the big one.', str: 20, dex: 10, int: 20, start: 4, body: 'bodyA', innate: { dr: 24, lifeInc: 14, lifeRegen: 5, leech: 1.1, armourInc: 25 }, trait: 'Every fourth ring hits far harder', weapon: 'handbell', skills: ['toll', 'knell', 'slip'], likes: ['toll', 'knell', 'hang', 'hours', 'vespers'], look: { coat: '#5d4a7a', trim: '#e6bf6a', skin: '#c98f68' } },
};

// ---------- skills ----------
// need: weapon family for attacks. eff: share of weapon damage. base/grow: spell damage by level.
export const SKILLS = {
  swing:     { name: 'Keelhaul', lvl: 1, tags: ['attack', 'melee', 'area'], exec: 'arc', el: 'phys', eff: 1.45, mana: 0, cd: 0, time: .52, r: 2.1, arc: 1.25, desc: 'A wide sweep that hits everything in front of you.' },
  slam:      { name: 'Hullbreaker', lvl: 2, tags: ['attack', 'melee', 'area'], exec: 'slam', el: 'phys', eff: 2.7, mana: 7, cd: 0, time: .78, r: 2.3, reach: 1.5, knock: .7, desc: 'Crash your weapon down. Heavy damage, knocks enemies back.' },
  whirl:     { name: 'Undertow', lvl: 6, tags: ['attack', 'melee', 'area'], exec: 'spin', el: 'phys', eff: .84, mana: 11, cd: 0, time: .9, r: 2.2, ticks: 4, freeMove: true, desc: 'Spin while moving, striking four times.' },
  leap:      { name: 'Anchor leap', lvl: 4, tags: ['attack', 'melee', 'area', 'travel'], exec: 'leap', el: 'phys', eff: 2.3, mana: 10, cd: 4, time: .25, r: 2.4, range: 7, desc: 'Jump to a spot and land on whatever is there.' },
  shanty:    { name: 'War shanty', lvl: 10, tags: ['buff'], exec: 'buff', el: 'phys', mana: 20, cd: 14, time: .5, r: 9, buff: { id: 'shanty', dur: 8, stats: { dmgInc: 30, speed: 12, move: 10 } }, desc: 'You and nearby allies hit harder and move faster for 8 seconds.' },
  harpoon:   { name: 'Harpoon shot', lvl: 1, tags: ['attack', 'proj'], exec: 'proj', el: 'phys', eff: 1.25, mana: 0, cd: 0, time: .5, speed: 15, n: 1, pierce: 2, knock: .4, life: .9, size: .28, sprite: 'harpoon', desc: 'Fire a harpoon that punches through two enemies and into a third, and shoves them back.' },
  broadside: { name: 'Broadside', lvl: 2, tags: ['attack', 'proj'], exec: 'proj', el: 'phys', eff: .72, mana: 8, cd: 0, time: .62, speed: 13, n: 5, spread: .8, pierce: 1, life: .62, size: .24, sprite: 'harpoon', desc: 'Five bolts in a fan. Cruel at close range.' },
  keg:       { name: 'Powder keg', lvl: 5, tags: ['attack', 'area'], exec: 'keg', el: 'fire', eff: 2.9, mana: 12, cd: 1.6, time: .4, r: 2.6, range: 7, delay: .85, desc: 'Lob a keg that explodes after a moment.' },
  rain:      { name: 'Rain of barbs', lvl: 9, tags: ['attack', 'proj', 'area'], exec: 'rain', el: 'phys', eff: .44, mana: 14, cd: 0, time: .7, r: 2.7, range: 9, dur: 2.2, every: .28, desc: 'Barbs hammer an area for two seconds.' },
  slip:      { name: 'Slipstream', lvl: 1, tags: ['travel'], exec: 'dash', el: 'phys', mana: 6, cd: 2.6, time: .05, range: 4.4, desc: 'Dash through enemies. You cannot be hit while dashing.' },
  brine:     { name: 'Brine bolt', lvl: 1, tags: ['spell', 'proj', 'area'], exec: 'proj', el: 'cold', base: 9, grow: 1, mana: 0, cd: 0, time: .55, speed: 12, n: 1, pierce: 0, life: 1, size: .3, splash: 1.25, sprite: 'bolt', desc: 'A bolt of freezing brine that bursts on impact.' },
  arc:       { name: 'Stormglass arc', lvl: 2, tags: ['spell'], exec: 'chain', el: 'storm', base: 12, grow: 1.05, mana: 9, cd: 0, time: .6, range: 8, chains: 4, desc: 'Lightning that jumps between enemies.' },
  ghostfire: { name: 'Ghostfire', lvl: 5, tags: ['spell', 'area'], exec: 'nova', el: 'fire', base: 15, grow: 1.3, mana: 13, cd: 0, time: .68, r: 4, desc: 'A ring of pale fire rolls out from you.' },
  maelstrom: { name: 'Maelstrom', lvl: 8, tags: ['spell', 'area'], exec: 'vortex', el: 'cold', base: 5.5, grow: .5, mana: 18, cd: 3, time: .6, r: 2.8, range: 8, dur: 3.6, every: .4, desc: 'A whirlpool that drags at enemies and chills them.' },
  blink:     { name: 'Mirror step', lvl: 1, tags: ['travel'], exec: 'blink', el: 'cold', mana: 9, cd: 3.4, time: .08, range: 5.6, desc: 'Vanish and reappear a short way off.' },
  saltward:  { name: 'Salt ward', lvl: 10, tags: ['buff'], exec: 'buff', el: 'cold', mana: 22, cd: 16, time: .5, r: 9, buff: { id: 'saltward', dur: 7, stats: { dr: 25, resAll: 15 }, ward: .3 }, desc: 'You and nearby allies take 25% less damage and regain ward.' },
  drowned:   { name: 'Call the Drowned', lvl: 7, tags: ['spell', 'minion'], exec: 'summon', el: 'cold', base: 9, grow: 1.7, mana: 24, cd: 0, time: .7, range: 6, count: 3, dur: 18, every2: .9, desc: 'Three drowned sailors rise and fight for you for 18 seconds. Monsters often go for them first.' },
  drag:      { name: 'Drag anchor', lvl: 12, tags: ['attack', 'melee', 'area'], exec: 'drag', el: 'phys', eff: 3, mana: 12, cd: 3, time: .6, range: 7.5, width: 1.7, desc: 'Hurl an anchor in a line and haul everything it catches back to you.' },
  trap:      { name: 'Barb trap', lvl: 12, tags: ['attack', 'area'], exec: 'trap', el: 'phys', eff: 2.7, mana: 13, cd: .7, time: .4, r: 2.4, range: 7, dur: 14, max: 4, desc: 'Set a trap that bursts when something steps close. Up to four at once. Chills what it hits.' },
  flare:     { name: 'Flare', lvl: 1, tags: ['spell', 'area'], exec: 'arc', el: 'fire', base: 11.5, grow: 1, mana: 0, cd: 0, time: .52, r: 3.5, arc: .62, desc: 'Throw burning oil in a short, wide splash.' },
  lantern:   { name: 'Set a lantern', lvl: 2, tags: ['spell', 'proj', 'lamp'], exec: 'lamp', el: 'fire', base: 7, grow: .82, mana: 12, cd: .6, time: .45, range: 7, dur: 12, max: 3, count: 3, every2: .75, reach: 7.5, speed: 12, life: .8, size: .26, sprite: 'bolt', desc: 'Set down a lantern that spits fire at whatever comes near for 12 seconds. Up to three at once.' },
  wildfire:  { name: 'Wildfire', lvl: 6, tags: ['spell', 'area'], exec: 'wall', el: 'fire', base: 4.6, grow: .58, mana: 15, cd: 0, time: .6, r: .95, range: 8, dur: 4, every: .4, desc: 'A wall of fire across the way. It burns for four seconds.' },
  beacon:    { name: 'Beacon', lvl: 10, tags: ['buff'], exec: 'buff', el: 'fire', mana: 22, cd: 16, time: .5, r: 9, buff: { id: 'beacon', dur: 8, stats: { regenPct: 3.5, crit: 40, eleInc: 25 } }, desc: 'You and nearby allies heal steadily and burn brighter for 8 seconds.' },
  sun:       { name: 'Little sun', lvl: 12, tags: ['spell', 'area', 'lamp'], exec: 'lamp', el: 'fire', base: 11, grow: 1.2, mana: 22, cd: 3, time: .7, range: 9, r: 2.1, dur: 4.2, every: .3, speed: 2.1, desc: 'Let go of a small sun. It drifts forward and burns everything it passes.' },
  tide:      { name: 'King tide', lvl: 12, tags: ['spell', 'proj', 'area'], exec: 'proj', el: 'cold', base: 20, grow: 1.7, mana: 17, cd: 1.2, time: .7, speed: 8.5, n: 1, pierce: 99, life: 1, size: 1.15, knock: .7, sprite: 'wave', desc: 'A wall of water rolls forward, hitting everything and shoving it back.' },
  toll:      { name: 'Toll', lvl: 1, tags: ['spell', 'area', 'bell'], exec: 'nova', el: 'phys', base: 10.5, grow: 1, mana: 0, cd: 0, time: .54, r: 2.6, desc: 'Ring your bell. Everything close to you is struck by it.' },
  knell:     { name: 'Knell', lvl: 2, tags: ['spell', 'area', 'bell'], exec: 'arc', el: 'phys', base: 19, grow: 1.75, mana: 8, cd: 0, time: .66, r: 4.6, arc: .5, knock: .6, desc: 'Point the bell and let it shout. A long cone that shoves enemies back.' },
  hang:      { name: 'Hang a bell', lvl: 6, tags: ['spell', 'area', 'bell'], exec: 'bell', el: 'phys', base: 8.5, grow: .95, mana: 14, cd: 1, time: .5, range: 6, r: 2.7, dur: 14, max: 2, count: 2, every2: .7, desc: 'Hang a bell on a post for 14 seconds, up to two at once. It rings once when hung, and rings back whenever you ring.' },
  vespers:   { name: 'Vespers', lvl: 10, tags: ['buff'], exec: 'buff', el: 'phys', mana: 22, cd: 16, time: .5, r: 9, buff: { id: 'vespers', dur: 8, stats: { dr: 14, speed: 14, areaSize: 20 } }, desc: 'You and nearby allies move to one beat: faster, wider and harder to hurt for 8 seconds.' },
  hours:     { name: 'Strike the hour', lvl: 12, tags: ['spell', 'area', 'bell'], exec: 'hours', el: 'phys', base: 17.5, grow: 1.7, mana: 18, cd: 2.4, time: .7, r: 4.4, ticks: 3, desc: 'Three rings roll out of you, each wider than the last. You can walk while they do.' },
};

// ---------- runes: attach to a skill and change how it behaves ----------
// 'g' is what each extra rank of the rune adds.
export const RUNES = {
  volley:   { name: 'Volley', needs: 'proj', stats: { proj: 2, moreDmg: -28 }, g: { moreDmg: 2 }, desc: 'Fires more projectiles.' },
  gale:     { name: 'Gale', stats: { speed: 22 }, g: { speed: 2 }, desc: 'Faster use.' },
  reach:    { name: 'Reach', needs: 'area', stats: { areaSize: 30, moreDmg: 4 }, g: { areaSize: 3 }, desc: 'Covers more ground.' },
  spike:    { name: 'Spike', needs: 'proj', stats: { pierce: 3, moreDmg: 8 }, g: { moreDmg: 2 }, desc: 'Goes through more enemies.' },
  ember:    { name: 'Ember', stats: { asFire: 26 }, g: { asFire: 3 }, desc: 'Adds a share of the damage as fire.' },
  rime:     { name: 'Rime', stats: { asCold: 24 }, g: { asCold: 3 }, desc: 'Adds a share of the damage as cold.' },
  static:   { name: 'Static', stats: { asStorm: 26 }, g: { asStorm: 3 }, desc: 'Adds a share of the damage as storm.' },
  leeching: { name: 'Leeching', stats: { leech: 3, moreDmg: 5 }, g: { moreDmg: 2 }, desc: 'Returns some damage as life.' },
  echo:     { name: 'Echo', not: ['travel', 'buff', 'minion'], stats: { echo: 1, moreDmg: -35, manaCost: 25 }, g: { moreDmg: 2 }, desc: 'The skill repeats itself.' },
  brute:    { name: 'Brute', stats: { moreDmg: 34, manaCost: 45 }, g: { moreDmg: 3 }, desc: 'Much more damage for more mana.' },
  thrift:   { name: 'Thrift', stats: { manaCost: -45, moreDmg: 6 }, g: { moreDmg: 2 }, desc: 'Costs far less mana.' },
  cull:     { name: 'Cull', stats: { cull: 45 }, g: { cull: 4 }, desc: 'Much more damage to enemies below a third of their life.' },
  keen:     { name: 'Keen', stats: { crit: 80, critMult: 25 }, g: { crit: 8 }, desc: 'Critical strikes come often.' },
  quicken:  { name: 'Quicken', stats: { cdr: 40, moreDmg: 5 }, g: { cdr: 3 }, desc: 'Cooldowns recover faster.' },
};
export const RUNE_SLOT_LEVELS = [4, 12, 22];

// ---------- items ----------
export const SLOTS = ['weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2'];
export const SLOT_NAMES = { weapon: 'Weapon', helm: 'Helm', body: 'Body', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring1: 'Ring', ring2: 'Ring' };
export const RARITIES = ['Common', 'Magic', 'Rare', 'Unique'];
// names: base name by item level band
export const BASES = [
  { id: 'cleaver', slot: 'weapon', fam: 'melee', names: ['Gutting cleaver', 'Boarding axe', 'Keel splitter', 'Leviathan cleaver'], dmg: 1, rate: 1, imp: { meleeInc: 12 } },
  { id: 'maul', slot: 'weapon', fam: 'melee', names: ['Driftwood maul', 'Anchor maul', 'Capstan hammer', 'Trench maul'], dmg: 1.25, rate: .82, imp: { areaSize: 10 } },
  { id: 'launcher', slot: 'weapon', fam: 'ranged', names: ['Fishing launcher', 'Whaler', 'Deck ballista', 'Abyssal whaler'], dmg: 1, rate: 1, imp: { projInc: 12 } },
  { id: 'pistol', slot: 'weapon', fam: 'ranged', names: ['Rusted pistol', 'Flintlock', 'Officer\'s pistol', 'Pearl flintlock'], dmg: .82, rate: 1.24, imp: { crit: 25 } },
  { id: 'staff', slot: 'weapon', fam: 'caster', names: ['Driftwood staff', 'Coral staff', 'Lantern staff', 'Fathom staff'], dmg: .55, rate: 1, imp: { spellInc: 18 } },
  { id: 'wand', slot: 'weapon', fam: 'caster', names: ['Bone wand', 'Eel wand', 'Stormglass wand', 'Drowned sceptre'], dmg: .5, rate: 1.1, imp: { castSpeed: 10 } },
  { id: 'lamp', slot: 'weapon', fam: 'caster', names: ['Tin lantern', 'Ship\'s lantern', 'Signal lamp', 'Drowned lighthouse'], dmg: .5, rate: 1, imp: { fireInc: 14 }, impGrow: .4 },
  { id: 'handbell', slot: 'weapon', fam: 'caster', names: ['Ship\'s bell', 'Buoy bell', 'Chapel bell', 'Drowned carillon'], dmg: .5, rate: 1, imp: { physInc: 14 }, impGrow: .4 },
  { id: 'helmA', slot: 'helm', def: 'armour', k: .8, names: ['Iron cap', 'Diver\'s helm', 'Barnacled greathelm', 'Bathysphere helm'] },
  { id: 'helmW', slot: 'helm', def: 'ward', k: .8, names: ['Salt hood', 'Oracle hood', 'Pearl circlet', 'Fathom crown'] },
  { id: 'bodyA', slot: 'body', def: 'armour', k: 2, names: ['Leather jerkin', 'Scale coat', 'Hull plate', 'Leviathan plate'] },
  { id: 'bodyE', slot: 'body', def: 'evasion', k: 2, names: ['Oilskin', 'Eelskin coat', 'Smuggler\'s coat', 'Sharkhide'] },
  { id: 'bodyW', slot: 'body', def: 'ward', k: 2, names: ['Linen robe', 'Tidewoven robe', 'Choir vestment', 'Abyssal silk'] },
  { id: 'glovesA', slot: 'gloves', def: 'armour', k: .6, names: ['Rope wraps', 'Iron gauntlets', 'Coral gauntlets', 'Trench grips'] },
  { id: 'glovesE', slot: 'gloves', def: 'evasion', k: .6, names: ['Netter\'s gloves', 'Eelskin gloves', 'Duelist gloves', 'Rayskin gloves'] },
  { id: 'bootsA', slot: 'boots', def: 'armour', k: .6, names: ['Work boots', 'Studded boots', 'Plated boots', 'Trench greaves'], imp: { move: 5 } },
  { id: 'bootsE', slot: 'boots', def: 'evasion', k: .6, names: ['Rope sandals', 'Deck shoes', 'Runner\'s boots', 'Rayskin boots'], imp: { move: 8 } },
  { id: 'belt', slot: 'belt', names: ['Rope belt', 'Chain belt', 'Ballast belt', 'Leviathan belt'], imp: { life: 12 }, impGrow: 1 },
  { id: 'amulet', slot: 'amulet', names: ['Shell charm', 'Coral amulet', 'Jet pendant', 'Moonstone pendant'], imp: { all: 4 }, impGrow: .35 },
  { id: 'ringF', slot: 'ring', names: ['Ember ring', 'Coal ring', 'Garnet ring', 'Sunken sun ring'], imp: { resFire: 14 } },
  { id: 'ringC', slot: 'ring', names: ['Frost ring', 'Rime ring', 'Aquamarine ring', 'Trench ice ring'], imp: { resCold: 14 } },
  { id: 'ringS', slot: 'ring', names: ['Copper ring', 'Eel ring', 'Stormglass ring', 'Thunderhead ring'], imp: { resStorm: 14 } },
];
const ALL = ['weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring'];
const ARM = ['helm', 'body', 'gloves', 'boots'], JEW = ['belt', 'amulet', 'ring'];
// k: p = prefix, s = suffix. lo/hi: the best roll at item level 1 and at item level 50.
export const AFFIXES = [
  { id: 'life', k: 'p', on: ['helm', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring'], stat: 'life', lo: 12, hi: 95, n: 'Hale', w: 14 },
  { id: 'mana', k: 'p', on: ['helm', 'weapon', 'belt', 'amulet', 'ring'], stat: 'mana', lo: 10, hi: 70, n: 'Clear', w: 8 },
  { id: 'aphys', k: 'p', on: ['weapon', 'gloves', 'ring', 'amulet'], stat: 'addPhys', lo: 2, hi: 22, n: 'Jagged', w: 9, wm: 2 },
  { id: 'afire', k: 'p', on: ['weapon', 'gloves', 'ring', 'amulet'], stat: 'addFire', lo: 3, hi: 27, n: 'Smouldering', w: 7, wm: 2 },
  { id: 'acold', k: 'p', on: ['weapon', 'gloves', 'ring', 'amulet'], stat: 'addCold', lo: 3, hi: 25, n: 'Rimed', w: 7, wm: 2 },
  { id: 'astorm', k: 'p', on: ['weapon', 'gloves', 'ring', 'amulet'], stat: 'addStorm', lo: 3, hi: 30, n: 'Crackling', w: 7, wm: 2 },
  { id: 'phys', k: 'p', on: ['weapon'], fam: ['melee', 'ranged'], stat: 'physInc', lo: 25, hi: 110, n: 'Brutal', w: 10 },
  { id: 'spell', k: 'p', on: ['weapon', 'amulet'], fam: ['caster'], stat: 'spellInc', lo: 18, hi: 85, n: 'Whispering', w: 11 },
  { id: 'ele', k: 'p', on: ['weapon', 'amulet', 'ring'], stat: 'eleInc', lo: 10, hi: 42, n: 'Prismatic', w: 7 },
  { id: 'fire', k: 'p', on: ['weapon', 'amulet'], stat: 'fireInc', lo: 14, hi: 55, n: 'Burning', w: 5 },
  { id: 'cold', k: 'p', on: ['weapon', 'amulet'], stat: 'coldInc', lo: 14, hi: 55, n: 'Freezing', w: 5 },
  { id: 'storm', k: 'p', on: ['weapon', 'amulet'], stat: 'stormInc', lo: 14, hi: 55, n: 'Thundering', w: 5 },
  { id: 'arm', k: 'p', on: [...ARM, 'belt'], stat: 'armour', lo: 14, hi: 190, n: 'Barnacled', w: 7 },
  { id: 'eva', k: 'p', on: ARM, stat: 'evasion', lo: 14, hi: 190, n: 'Slick', w: 7 },
  { id: 'wrd', k: 'p', on: [...ARM, 'amulet', 'ring'], stat: 'ward', lo: 8, hi: 62, n: 'Pearled', w: 7 },
  { id: 'mv', k: 'p', on: ['boots'], stat: 'move', lo: 10, hi: 28, n: 'Fleet', w: 13 },
  { id: 'area', k: 'p', on: ['weapon', 'body'], stat: 'areaSize', lo: 6, hi: 20, n: 'Sweeping', w: 4 },
  { id: 'str', k: 's', on: ALL, stat: 'str', lo: 8, hi: 42, n: 'of the Ox', w: 6 },
  { id: 'dex', k: 's', on: ALL, stat: 'dex', lo: 8, hi: 42, n: 'of the Eel', w: 6 },
  { id: 'int', k: 's', on: ALL, stat: 'int', lo: 8, hi: 42, n: 'of the Oracle', w: 6 },
  { id: 'rf', k: 's', on: [...ARM, ...JEW], stat: 'resFire', lo: 12, hi: 38, n: 'of the Kiln', w: 9 },
  { id: 'rc', k: 's', on: [...ARM, ...JEW], stat: 'resCold', lo: 12, hi: 38, n: 'of the Trench', w: 9 },
  { id: 'rs', k: 's', on: [...ARM, ...JEW], stat: 'resStorm', lo: 12, hi: 38, n: 'of the Squall', w: 9 },
  { id: 'ra', k: 's', on: ['amulet', 'ring', 'body'], stat: 'resAll', lo: 5, hi: 16, n: 'of the Lighthouse', w: 3 },
  { id: 'as', k: 's', on: ['weapon', 'gloves', 'ring'], stat: 'atkSpeed', lo: 6, hi: 18, n: 'of Haste', w: 6 },
  { id: 'cs', k: 's', on: ['weapon', 'amulet', 'gloves'], stat: 'castSpeed', lo: 6, hi: 20, n: 'of Chanting', w: 6 },
  { id: 'cc', k: 's', on: ['weapon', 'amulet', 'helm'], stat: 'crit', lo: 18, hi: 75, n: 'of Precision', w: 6 },
  { id: 'cm', k: 's', on: ['weapon', 'amulet', 'gloves'], stat: 'critMult', lo: 10, hi: 45, n: 'of Ruin', w: 5 },
  { id: 'lr', k: 's', on: ['body', 'belt', 'amulet', 'ring'], stat: 'lifeRegen', lo: 1.5, hi: 14, n: 'of Mending', w: 6, dec: 1 },
  { id: 'mr', k: 's', on: ['weapon', 'amulet', 'ring', 'helm'], stat: 'manaRegen', lo: 15, hi: 65, n: 'of the Spring', w: 6 },
  { id: 'll', k: 's', on: ['weapon', 'gloves', 'ring'], stat: 'leech', lo: .6, hi: 2.4, n: 'of the Lamprey', w: 4, dec: 1 },
  { id: 'lk', k: 's', on: ['weapon', 'gloves', 'belt'], stat: 'lifeKill', lo: 3, hi: 26, n: 'of the Feast', w: 5 },
  { id: 'rar', k: 's', on: ['helm', 'boots', 'amulet', 'ring'], stat: 'rarity', lo: 8, hi: 34, n: 'of Plunder', w: 4 },
  { id: 'cd', k: 's', on: ['helm', 'belt'], stat: 'cdr', lo: 6, hi: 18, n: 'of the Tide', w: 4 },
  { id: 'fl', k: 's', on: ['belt'], stat: 'flask', lo: 10, hi: 40, n: 'of the Cask', w: 7 },
];
export const UNIQUES = [
  { id: 'gulls', name: 'Gull\'s Regret', base: 'bootsE', lvl: 3, stats: { move: 25, evasionInc: 40, life: 20 }, text: 'It circles still.' },
  { id: 'pinch', name: 'Old Pinch\'s Claw', base: 'cleaver', lvl: 4, stats: { addPhys: 7, atkSpeed: 15, leech: 2, crit: 30 }, text: 'Still warm. Still closing.' },
  { id: 'lantern', name: 'The Last Lantern', base: 'staff', lvl: 6, stats: { fireInc: 60, addFire: 9, manaRegen: 50, areaSize: 15 }, text: 'Someone left it burning for you.' },
  { id: 'morrow', name: 'Morrow\'s Farewell', base: 'pistol', lvl: 7, stats: { proj: 1, physInc: 45, addFire: 8, crit: 40 }, text: 'He only ever needed the one shot. He took more.' },
  { id: 'hymn', name: 'Hymnal of the Tidebound', base: 'bodyW', lvl: 10, stats: { ward: 60, wardInc: 40, spellInc: 25, resAll: 10 }, text: 'Verse nine is missing.' },
  { id: 'widow', name: 'Widow\'s Knot', base: 'belt', lvl: 8, stats: { life: 55, lifeRegen: 8, flask: 40 }, text: 'Tied once. Never undone.' },
  { id: 'split', name: 'Splitkeel', base: 'maul', lvl: 12, stats: { physInc: 90, areaSize: 30, str: 25, atkSpeed: -8 }, text: 'Built to end ships.' },
  { id: 'thirst', name: 'Lamprey Kiss', base: 'glovesE', lvl: 14, stats: { leech: 3, atkSpeed: 12, evasionInc: 50, lifeInc: -6 }, text: 'It takes a little for itself.' },
  { id: 'eye', name: 'Drowned Man\'s Eye', base: 'amulet', lvl: 15, stats: { crit: 90, critMult: 40, lowDmg: 20 }, text: 'It watches the exits.' },
  { id: 'bell', name: 'Bell of the Ninth Fathom', base: 'helmA', lvl: 16, stats: { lifeInc: 12, armourInc: 60, resStorm: 30, thorns: 40 }, text: 'Rings when you are about to die. Ringing is constant.' },
  { id: 'eelgrace', name: 'Eelgrace', base: 'wand', lvl: 16, stats: { chain: 2, stormInc: 70, addStorm: 18, castSpeed: 12 }, text: 'Hold it by the other end.' },
  { id: 'foundry', name: 'Foundry Heart', base: 'bodyA', lvl: 18, stats: { life: 90, resFire: 40, fireInc: 40, armourInc: 80 }, text: 'Beats once a day.' },
  { id: 'fathom', name: 'Mother\'s Tear', base: 'ringC', lvl: 20, stats: { coldInc: 45, addCold: 16, wardToDmg: 8, ward: 40 }, text: 'She wept once. The sea left with it.' },
  { id: 'whale', name: 'Whalesong', base: 'launcher', lvl: 20, stats: { proj: 2, pierce: 1, physInc: 70, atkSpeed: -10, addCold: 14 }, text: 'Heard from three valleys over.' },
  { id: 'crown', name: 'Crown of the Empty Sea', base: 'helmW', lvl: 24, stats: { ward: 80, all: 25, cdr: 20, moreDmg: 8 }, text: 'No one is left to bow.' },
  { id: 'sorry', name: 'Quartermaster\'s Apology', base: 'bootsA', lvl: 11, stats: { dashKeg: 1, fireInc: 35, move: 18, resFire: 20 }, text: 'The note only said: run.' },
  { id: 'boomer', name: 'The Gull That Came Back', base: 'launcher', lvl: 13, stats: { returning: 1, physInc: 65, atkSpeed: 8 }, text: 'You throw it away. You always throw it away.' },
  { id: 'choir', name: 'Choirmaster\'s Ring', base: 'ringC', lvl: 13, stats: { minions: 2, spellInc: 25, mana: 30 }, text: 'Two more voices for the low part.' },
  { id: 'wake', name: 'Dead Man\'s Wake', base: 'belt', lvl: 18, stats: { burst: 14, coldInc: 30, life: 50 }, text: 'They went out together, all at once.' },
  { id: 'lure', name: 'The Long Lure', base: 'amulet', lvl: 24, stats: { rarity: 45, dmgInc: 30, resAll: 14, xpInc: 8 }, text: 'Follow it. Everyone does.' },
  { id: 'saint', name: 'Splinter of the Saint', base: 'wand', lvl: 27, stats: { returning: 1, proj: 1, critMult: 50, eleInc: 45 }, text: 'It shows you, but later.' },
  { id: 'tide', name: 'What the Water Wanted', base: 'bodyE', lvl: 29, stats: { fifth: 1, moreDmg: 10, life: 110, move: 8 }, text: 'Only to come home.' },
  { id: 'wickless', name: 'The Wickless Lamp', base: 'lamp', lvl: 9, stats: { lamps: 1, fireInc: 35, castSpeed: 10 }, text: 'It has been out for years. It is still warm.' },
  { id: 'moth', name: 'Mothcaller', base: 'lamp', lvl: 23, stats: { lampMore: 35, addFire: 18, spread: 1, crit: 35 }, text: 'They come from so far away. They are so happy.' },
  { id: 'ninelives', only: true, cat: true, name: 'Nine Lives, Eight Used', base: 'amulet', lvl: 20, stats: { undying: 1, move: 8, evasionInc: 30, resAll: 14 }, text: 'Twelve cats agreed on this. That has never happened before.' },
  { id: 'angelus', name: 'The Cracked Angelus', base: 'handbell', lvl: 8, stats: { pealMore: 35, areaSize: 14, physInc: 25 }, text: 'It has one good note left and saves it.' },
  { id: 'midnight', name: 'Quarter to Midnight', base: 'handbell', lvl: 24, stats: { quick: 1, physInc: 45, crit: 30, castSpeed: -6 }, text: 'It was made to wake people. It has forgotten how to stop.' },
  // sets: each piece is good alone, better in company
  { id: 'watch1', set: 'watch', name: 'Morrow\'s Spyglass Hat', base: 'helmA', lvl: 14, stats: { crit: 45, evasionInc: 35, life: 30 }, text: 'He saw them coming. He always saw them coming.' },
  { id: 'watch2', set: 'watch', name: 'Morrow\'s Trigger Hand', base: 'glovesE', lvl: 14, stats: { atkSpeed: 12, addPhys: 8, critMult: 20 }, text: 'The other glove is still on the wheel.' },
  { id: 'watch3', set: 'watch', name: 'Morrow\'s Deck Shoes', base: 'bootsE', lvl: 14, stats: { move: 20, evasionInc: 30, resAll: 8 }, text: 'Worn through at the spot where he stood.' },
  { id: 'keel1', set: 'keel', name: 'Keelwright\'s Visor', base: 'helmA', lvl: 16, stats: { life: 60, armourInc: 40, resFire: 20 }, text: 'Scorched on the inside.' },
  { id: 'keel2', set: 'keel', name: 'Keelwright\'s Grip', base: 'glovesA', lvl: 16, stats: { physInc: 30, atkSpeed: 8, str: 18 }, text: 'It has never let go of anything.' },
  { id: 'keel3', set: 'keel', name: 'Keelwright\'s Tread', base: 'bootsA', lvl: 16, stats: { move: 16, life: 40, lifeRegen: 6 }, text: 'Leaves a mark in stone.' },
  { id: 'choir1', set: 'choir', name: 'Hood of the Low Part', base: 'helmW', lvl: 18, stats: { ward: 40, manaRegen: 35, spellInc: 20 }, text: 'You can still hear them breathe in.' },
  { id: 'choir2', set: 'choir', name: 'Hands of the Low Part', base: 'glovesE', lvl: 18, stats: { castSpeed: 14, ward: 28, coldInc: 25 }, text: 'Folded for so long they grew together.' },
  { id: 'choir3', set: 'choir', name: 'Breath of the Low Part', base: 'amulet', lvl: 18, stats: { int: 25, minionMore: 20, wardInc: 30 }, text: 'One breath, shared by eleven.' },
  { id: 'storm1', set: 'storm', name: 'Salt', base: 'ringS', lvl: 28, stats: { addStorm: 18, eleInc: 25, life: 45 }, text: 'Half of an argument.' },
  { id: 'storm2', set: 'storm', name: 'Thunder', base: 'ringF', lvl: 28, stats: { addFire: 16, critMult: 30, atkSpeed: 8, castSpeed: 8 }, text: 'The other half.' },
  { id: 'storm3', set: 'storm', name: 'What Was Said Between Them', base: 'belt', lvl: 28, stats: { life: 90, resAll: 16, flask: 30 }, text: 'Nobody who heard it will repeat it.' },
  // only the Long Dark carries these
  { id: 'halloran', name: 'Halloran\'s Last Breath', base: 'helmA', lvl: 31, stats: { lifeInc: 14, regenPct: 1.4, resCold: 28, dr: 5 }, text: 'There is a little left in there. Do not waste it.' },
  { id: 'mainspring', name: 'Mainspring', base: 'belt', lvl: 33, stats: { cdr: 30, speed: 10, fifth: 1, life: 70 }, text: 'Wound once, a very long time ago, by someone in a hurry.' },
  { id: 'longhand', name: 'The Long Hand', base: 'maul', lvl: 33, stats: { physInc: 110, addFire: 30, areaSize: 22, atkSpeed: 12 }, text: 'Always gets there in the end.' },
  { id: 'moonring', name: 'Her Good Side', base: 'ringF', lvl: 35, stats: { moonpull: 1, eleInc: 45, ward: 60, critMult: 30 }, text: 'She never shows the other one.' },
  { id: 'moonlamp', name: 'Night Light', base: 'lamp', lvl: 35, stats: { lamps: 1, lampHaste: 25, addCold: 34, nearLamp: 15 }, text: 'So the dark does not get lonely.' },
  { id: 'heart', only: true, name: 'Second Heart of the Long Dark', base: 'amulet', lvl: 36, stats: { lifeInc: 16, lifeRegen: 22, burst: 18, moreDmg: 10 }, text: 'It beats when yours does not.' },
  { id: 'rib', only: true, name: 'Rib of the World', base: 'maul', lvl: 36, stats: { physInc: 130, fifth: 1, areaSize: 25, str: 45 }, text: 'Everything above you is resting on it.' },
  { id: 'calm', only: true, name: 'The Calm', base: 'bodyW', lvl: 36, stats: { ward: 170, wardInc: 60, resAll: 22, cdr: 22 }, text: 'No wind. No birds. No reason.' },
  { id: 'spine', only: true, name: 'Spine of the Long Dark', base: 'launcher', lvl: 36, stats: { proj: 2, returning: 1, pierce: 2, physInc: 60, crit: 60 }, text: 'Each vertebra remembers how to swim.' },
  { id: 'tidemark', only: true, high: true, name: 'Tidemark', base: 'cleaver', lvl: 38, stats: { physInc: 110, addCold: 48, atkSpeed: 14, frostbite: 1 }, text: 'Nothing below the line is yours.' },
  { id: 'ebb', only: true, high: true, name: 'Ebb and Flow', base: 'wand', lvl: 38, stats: { spellInc: 60, castSpeed: 18, manaRegen: 90, chain: 1 }, text: 'It gives some of it back.' },
  { id: 'wader', only: true, high: true, name: 'Wader\'s Luck', base: 'bootsA', lvl: 38, stats: { move: 28, life: 85, resAll: 14, rarity: 25 }, text: 'Dry socks. After all that, dry socks.' },
  { id: 'keel', only: true, high: true, name: 'The Unsunk', base: 'bodyA', lvl: 40, stats: { lifeInc: 15, armourInc: 120, lifeRegen: 30, resCold: 40 }, text: 'She went down eleven times. She is not stubborn. She is just not finished.' },
  { id: 'far', only: true, high: true, name: 'The Far Shore', base: 'launcher', lvl: 40, stats: { proj: 1, projInc: 80, farDmg: 25, addPhys: 34 }, text: 'You can see it from here on a clear day. There has not been one.' },
  { id: 'highlamp', only: true, high: true, name: 'The Good Lamp', base: 'amulet', lvl: 42, stats: { resAll: 20, lifeInc: 10, wardInc: 30, moreDmg: 12 }, text: 'Wick was saving it.' },
  // made at the bench, from the two named in `made`; `note` is what the tinker pencilled beside them
  { id: 'fuse', only: true, made: ['sorry', 'wickless'], name: 'The Short Fuse', base: 'bootsE', lvl: 20, stats: { dashKeg: 1, powder: 16, move: 24, fireInc: 50 }, text: 'He was not sorry. He was early.', note: 'The quartermaster left in a hurry. What did he light it with, if the lamp had no wick?' },
  { id: 'flock', only: true, made: ['gulls', 'boomer'], name: 'The Whole Flock', base: 'launcher', lvl: 22, stats: { proj: 2, returning: 1, atkSpeed: 14, physInc: 70 }, text: 'They were never lost. They were getting the others.', note: 'One gull is sorry and one gull came back. Introduce them.' },
  { id: 'married', only: true, made: ['widow', 'choir'], name: 'Married to the Sea', base: 'belt', lvl: 24, stats: { minions: 2, minionMore: 35, sacrifice: 20, life: 80 }, text: 'Until death, and then for quite a while after.', note: 'A knot needs two ends. She has one. The man with the ring has the other.' },
  { id: 'handshake', only: true, made: ['thirst', 'pinch'], name: 'The Handshake', base: 'glovesE', lvl: 24, stats: { leech: 4, atkSpeed: 16, finish: 7, evasionInc: 60 }, text: 'You can have your hand back when it is done with it.', note: 'Something that pinches and something that kisses. It will not be a nice glove.' },
  { id: 'lookback', only: true, made: ['eye', 'eelgrace'], name: 'The Storm Looking Back', base: 'amulet', lvl: 26, stats: { critBlast: 16, stormInc: 50, crit: 70, critMult: 35 }, text: 'You blinked first.', note: 'The eye is dead because nothing is running through it. Find something that runs.' },
  { id: 'forge', only: true, made: ['split', 'foundry'], name: 'First Hammer', base: 'maul', lvl: 28, stats: { asFire: 22, physInc: 105, areaSize: 24, life: 60 }, text: 'Everything the foundry ever made, it made with this. It would like to unmake some.', note: 'A heart that size should have something to beat with.' },
  { id: 'tenth', only: true, made: ['bell', 'wake'], name: 'The Tenth Fathom', base: 'helmA', lvl: 30, stats: { undying: 1, lifeInc: 14, armourInc: 80, burst: 12 }, text: 'It is one deeper than that.', note: 'They went out together when the bell rang nine. Nobody stayed to count.' },
  { id: 'verse', only: true, made: ['hymn', 'crown'], name: 'Verse Nine', base: 'helmW', lvl: 30, stats: { repeat: 18, ward: 110, cdr: 15, spellInc: 40 }, text: 'It is only one line. It is your name.', note: 'A verse is missing from the book. Who would be proud enough to wear it?' },
  { id: 'wept', only: true, made: ['fathom', 'tide'], name: 'Why She Wept', base: 'ringC', lvl: 34, stats: { frostbite: 18, coldInc: 60, wardKill: 5, addCold: 26, ward: 60 }, text: 'It came home. She was not there.', note: 'One of them cried, and one of them only wanted to come home. They should talk.' },
  { id: 'lastword', only: true, made: ['storm1', 'storm2'], name: 'The Last Word', base: 'ringS', lvl: 36, stats: { firstBlood: 22, eleInc: 50, addStorm: 24, addFire: 20 }, text: 'Then neither of them said anything, for ever.', note: 'Two halves of an argument. Let them finish.' },
  { id: 'mothsun', only: true, made: ['moth', 'moonlamp'], name: 'What the Moths Wanted', base: 'lamp', lvl: 37, stats: { lamps: 1, lampMore: 40, spread: 1, scorched: 16, fireInc: 60 }, text: 'It was not the light. It was the company.', note: 'They come from so far for a lamp. Show them hers.' },
  { id: 'sun', only: true, made: ['heart', 'highlamp'], name: 'The Sun, Briefly', base: 'amulet', lvl: 44, stats: { moreDmg: 16, lifeInc: 16, resAll: 20, rage: 2, undying: 1 }, text: 'For a moment you could see all the way down.', note: 'The good lamp has everything but a heart. You will have to go and get a second one.' },
];
export const SETS = {
  watch: { name: 'Morrow\'s Watch', 2: { projInc: 30, move: 6 }, 3: { proj: 1, riposte: 1 } },
  keel: { name: 'The Keelwright', 2: { lifeInc: 10, armourInc: 35 }, 3: { fifth: 1, thornsLife: 8 } },
  choir: { name: 'The Low Part', 2: { minions: 1, manaRegen: 40, dr: 5 }, 3: { raise: 15, repeat: 14 } },
  storm: { name: 'Salt and Thunder', 2: { eleInc: 30, resAll: 10 }, 3: { critBlast: 22, moreDmg: 12 } },
};
export const CURRENCY = {
  turning: { name: 'Tide glass', w: 40, desc: 'Turns a common item into a magic one.', from: [0] },
  churn:   { name: 'Churning shell', w: 34, desc: 'Rerolls the modifiers on a magic item.', from: [1] },
  making:  { name: 'White pearl', w: 14, desc: 'Turns a common item into a rare one.', from: [0] },
  chaos:   { name: 'Black pearl', w: 9, desc: 'Rerolls the modifiers on a rare item.', from: [2] },
  growth:  { name: 'Living barnacle', w: 5, desc: 'Adds a modifier to a magic or rare item.', from: [1, 2] },
  lye:     { name: 'Lye', w: 16, desc: 'Strips an item back to common.', from: [1, 2] },
};

// ---------- monsters ----------
// ai: melee | ranged | caster | bomber | lunger | nova. hp/dmg multiply the level curve.
export const MONSTERS = {
  husk:     { name: 'Salt husk', ai: 'melee', hp: 1, dmg: 1, spd: 2.1, r: .36, range: 1.15, wind: .5, rest: .7, body: 'human', col: ['#cfc8b4', '#8c8672', '#5a4b43'] },
  crab:     { name: 'Grave crab', ai: 'melee', hp: 1.5, dmg: 1.05, spd: 1.8, r: .45, range: 1.2, wind: .55, rest: .8, res: { phys: .25 }, body: 'crab', col: ['#c2543f', '#7d2c2b', '#f0c9a0'] },
  gull:     { name: 'Carrion gull', ai: 'lunger', hp: .55, dmg: .8, spd: 3.7, r: .3, range: 3.2, wind: .45, rest: 1.1, fly: true, body: 'bird', col: ['#e8e6dc', '#77808a', '#d9a13b'] },
  deckhand: { name: 'Drowned deckhand', ai: 'melee', hp: 1.05, dmg: 1.1, spd: 2.7, r: .36, range: 1.25, wind: .4, rest: .6, body: 'human', weapon: 'cutlass', col: ['#5f8f8a', '#2c4f55', '#a9c7b6'] },
  netter:   { name: 'Wreck harpooner', ai: 'ranged', hp: .8, dmg: .95, spd: 2.2, r: .36, range: 7.5, wind: .55, rest: 1.3, el: 'phys', ps: 9, body: 'human', weapon: 'gun', col: ['#7f8b57', '#3f4a33', '#b9c79a'] },
  wisp:     { name: 'Corpse light', ai: 'ranged', hp: .6, dmg: .85, spd: 2.6, r: .3, range: 6.5, wind: .5, rest: 1.2, el: 'storm', ps: 7.5, n: 1, fly: true, res: { storm: .5 }, body: 'wisp', col: ['#9ff2e4', '#3aa99d', '#eafffb'] },
  bloat:    { name: 'Bloater', ai: 'bomber', hp: 1.1, dmg: 2.1, spd: 2.3, r: .45, range: 1.3, wind: .75, rest: 0, el: 'cold', boom: 2.1, body: 'blob', col: ['#7fae9a', '#3f6b63', '#d3e8c9'] },
  acolyte:  { name: 'Tide acolyte', ai: 'caster', hp: .85, dmg: 1.25, spd: 2, r: .36, range: 7.5, wind: .5, rest: 1.7, el: 'cold', tele: 1.5, delay: .95, body: 'robe', col: ['#41588c', '#232f57', '#cfe0ef'] },
  knight:   { name: 'Barnacle knight', ai: 'lunger', hp: 2.1, dmg: 1.45, spd: 1.9, r: .45, range: 4.5, wind: .8, rest: 1.4, res: { phys: .35 }, body: 'human', weapon: 'spear', big: 1.2, col: ['#7b8791', '#424b57', '#c9b98f'] },
  eel:      { name: 'Crypt eel', ai: 'lunger', hp: .8, dmg: 1.1, spd: 3.3, r: .34, range: 3.6, wind: .42, rest: .9, res: { cold: .3 }, body: 'eel', col: ['#4f7a4b', '#27402d', '#c9d77a'] },
  jelly:    { name: 'Storm medusa', ai: 'nova', hp: 1.2, dmg: .95, spd: 1.5, r: .42, range: 5, wind: .8, rest: 1.8, el: 'storm', ps: 5, n: 8, fly: true, res: { storm: .6 }, body: 'jelly', col: ['#b58ad9', '#5b3d8a', '#f0d9ff'] },
  smith:    { name: 'Coral smith', ai: 'caster', hp: 2.3, dmg: 1.6, spd: 1.7, r: .5, range: 2.4, wind: .5, rest: 1.2, el: 'fire', tele: 1.7, delay: .7, res: { fire: .5, phys: .2 }, body: 'human', weapon: 'hammer', big: 1.3, col: ['#c4583a', '#6b2b26', '#ffc27a'] },
  fry:      { name: 'Cinder fry', ai: 'ranged', hp: .5, dmg: .7, spd: 3.2, r: .28, range: 6, wind: .4, rest: .9, el: 'fire', ps: 8, res: { fire: .6 }, body: 'imp', col: ['#ee7a43', '#8a2f26', '#ffe08a'] },
  seer:     { name: 'Pale seer', ai: 'ranged', hp: 1.1, dmg: 1, spd: 2.1, r: .36, range: 8, wind: .6, rest: 1.5, el: 'cold', ps: 7, n: 3, spread: .5, body: 'robe', col: ['#d9dde6', '#7d86a6', '#a3203b'] },
  urchin:   { name: 'Rolling urchin', ai: 'lunger', hp: 1.3, dmg: 1.2, spd: 2.7, r: .42, range: 5, wind: .6, rest: 1, res: { phys: .3 }, thorn: true, body: 'urchin', col: ['#5a3a6e', '#2c1b3b', '#ff9d7a'] },
  shellback:{ name: 'Shellback', ai: 'caster', hp: 2.8, dmg: 1.5, spd: 1.2, r: .5, range: 6, wind: .6, rest: 1.9, el: 'cold', tele: 1.9, delay: 1, res: { phys: .4, cold: .3 }, big: 1.25, body: 'snail', col: ['#c98f5a', '#6e4128', '#9fc7b4'] },
  angler:   { name: 'Lantern angler', ai: 'lunger', hp: 1.25, dmg: 1.35, spd: 3, r: .42, range: 4, wind: .5, rest: 1, fly: true, res: { cold: .3 }, body: 'angler', col: ['#3c5f78', '#1b2f42', '#ffe27a'] },
  siren:    { name: 'Hoarse siren', ai: 'ranged', hp: .95, dmg: 1, spd: 2.4, r: .36, range: 7.5, wind: .55, rest: 1.4, el: 'storm', ps: 7.5, n: 5, spread: .9, body: 'robe', col: ['#2f8a86', '#174a50', '#f3d9c0'] },
  prism:    { name: 'Reef prism', ai: 'nova', hp: 1.5, dmg: .9, spd: 1.1, r: .4, range: 6.5, wind: .7, rest: 1.5, el: 'fire', ps: 6, n: 6, fly: true, res: { fire: .4, cold: .4, storm: .4 }, body: 'crystal', col: ['#f3a6d6', '#9b4f9a', '#fff0fb'] },
  shade:    { name: 'Glass drowned', ai: 'melee', hp: 1.2, dmg: 1.25, spd: 3.5, r: .36, range: 1.3, wind: .35, rest: .5, res: { storm: .3 }, body: 'human', weapon: 'cutlass', col: ['#b9a3e0', '#6a559c', '#ffffff'] },
  swell:    { name: 'Walking swell', ai: 'caster', hp: 2, dmg: 1.45, spd: 2.2, r: .48, range: 3.2, wind: .45, rest: 1.1, el: 'cold', tele: 1.8, delay: .65, res: { cold: .6, phys: .2 }, big: 1.15, body: 'wave', col: ['#3f9fb8', '#1c5570', '#effcff'] },
  diver:    { name: 'Lost diver', ai: 'lunger', hp: 1.9, dmg: 1.4, spd: 2, r: .42, range: 3.8, wind: .7, rest: 1.2, res: { phys: .3 }, body: 'human', weapon: 'spear', big: 1.15, col: ['#a07a4a', '#4f3a26', '#e2b765'] },
  leech:    { name: 'Drain leech', ai: 'melee', hp: .6, dmg: .85, spd: 3.9, r: .3, range: 1.1, wind: .32, rest: .45, res: { cold: .3 }, body: 'eel', big: .85, col: ['#6f3b4c', '#371b28', '#ffb1a0'] },
  sump:     { name: 'Sump spitter', ai: 'caster', hp: 1.35, dmg: 1.35, spd: 1.7, r: .45, range: 8, wind: .5, rest: 1.5, el: 'cold', tele: 1.6, delay: .85, body: 'blob', big: 1.1, col: ['#8a9a4a', '#46522a', '#e2f09a'] },
  cog:      { name: 'Loose cog', ai: 'lunger', hp: 1.15, dmg: 1.2, spd: 3.1, r: .4, range: 6, wind: .55, rest: .9, res: { phys: .35 }, body: 'gear', big: .9, col: ['#c9963f', '#6e4a1c', '#ffe6a3'] },
  winder:   { name: 'Winder', ai: 'mender', hp: 1.4, dmg: 1, spd: 2.5, r: .38, range: 7.5, wind: .7, rest: 1.1, heal: .22, body: 'human', col: ['#5f7f86', '#2b4046', '#ffd98a'] },
  boiler:   { name: 'Boiler', ai: 'nova', hp: 2.3, dmg: 1.05, spd: 1.4, r: .5, range: 5.5, wind: .8, rest: 1.7, el: 'fire', ps: 5.5, n: 10, res: { fire: .5, phys: .2 }, body: 'boiler', big: 1.15, col: ['#b0583a', '#57291f', '#ffc46b'] },
  ray:      { name: 'Star ray', ai: 'lunger', hp: 1.2, dmg: 1.25, spd: 3.6, r: .42, range: 4.6, wind: .45, rest: .9, fly: true, res: { storm: .3 }, body: 'ray', col: ['#3f4f9a', '#1d2556', '#ffe9a8'] },
  pilgrim:  { name: 'Moon pilgrim', ai: 'blinker', hp: 1.25, dmg: 1.5, spd: 2.4, r: .36, range: 7.5, wind: .5, rest: .7, el: 'cold', res: { cold: .3 }, body: 'robe', col: ['#e9e4d2', '#8d90b8', '#6f7fd0'] },
  fallen:   { name: 'Fallen star', ai: 'bomber', hp: .95, dmg: 2.2, spd: 3, r: .38, range: 1.4, wind: .7, rest: 0, el: 'storm', boom: 2.3, fly: true, body: 'star', col: ['#ffd76a', '#c9842f', '#fff8dc'] },
  // bosses: moves are chosen by cooldown; below half life they speed up
  pinch:    { name: 'Old Pinch', boss: true, hp: 26, dmg: 1.35, spd: 2.1, r: .95, range: 1.9, wind: .6, rest: .8, res: { phys: .2 }, body: 'crab', big: 2.3, col: ['#b8432f', '#5e1d20', '#ffd7a8'], moves: ['slam', 'charge', 'rain'], loot: 'pinch' },
  morrow:   { name: 'Captain Morrow', boss: true, hp: 40, dmg: 1.3, spd: 2.6, r: .55, range: 1.7, wind: .45, rest: .6, el: 'fire', body: 'human', weapon: 'gun', big: 1.55, hat: true, col: ['#7a2438', '#2f1a2b', '#e6d29a'], moves: ['fan', 'charge', 'kegs', 'summon'], adds: 'deckhand', loot: 'morrow' },
  bishop:   { name: 'The Tidebound Bishop', boss: true, hp: 52, dmg: 1.35, spd: 1.8, r: .65, range: 2, wind: .6, rest: .7, el: 'cold', res: { cold: .4 }, body: 'robe', big: 1.9, hat: true, col: ['#8c1f36', '#3c0f22', '#f0e3b8'], moves: ['nova', 'rain', 'summon', 'cross'], adds: 'acolyte', loot: 'hymn' },
  gaoler:   { name: 'The Kelp Gaoler', boss: true, hp: 56, dmg: 1.4, spd: 2.3, r: .8, range: 2, wind: .55, rest: .7, body: 'eel', big: 2.4, col: ['#3e6b3f', '#182c20', '#d6e36c'], moves: ['charge', 'cross', 'summon', 'slam'], adds: 'eel', loot: 'thirst' },
  crucible: { name: 'Crucible Prime', boss: true, hp: 50, dmg: 1.5, spd: 1.8, r: .85, range: 2.1, wind: .65, rest: .7, el: 'fire', res: { fire: .6 }, body: 'human', weapon: 'hammer', big: 2.1, col: ['#d0603a', '#57211f', '#ffd27d'], moves: ['slam', 'kegs', 'nova', 'cross'], loot: 'foundry' },
  fathom:   { name: 'Mother Fathom', boss: true, hp: 56, dmg: 1.5, spd: 2, r: 1, range: 2.3, wind: .6, rest: .55, el: 'cold', res: { cold: .5, storm: .3 }, fly: true, body: 'jelly', big: 2.8, col: ['#dfe7f2', '#46568f', '#ff6f7d'], moves: ['nova', 'cross', 'rain', 'summon', 'fan'], adds: 'seer', loot: 'fathom' },
  anglermother: { name: 'The Anglermother', boss: true, hp: 62, dmg: 1.45, spd: 2.5, r: 1, range: 2.2, wind: .55, rest: .6, res: { cold: .4 }, fly: true, body: 'angler', big: 2.7, col: ['#2f4a63', '#13202f', '#ffe27a'], moves: ['charge', 'spiral', 'summon', 'fan', 'slam'], adds: 'angler', loot: 'lure' },
  saint:    { name: 'The Glass Saint', boss: true, hp: 60, dmg: 1.4, spd: 1.7, r: .9, range: 2.1, wind: .6, rest: .6, el: 'storm', res: { storm: .5, fire: .3 }, fly: true, body: 'crystal', big: 2.6, col: ['#ffc4e6', '#8a4aa0', '#ffffff'], moves: ['spiral', 'walls', 'nova', 'summon'], adds: 'prism', loot: 'saint' },
  returning:{ name: 'The Returning Sea', boss: true, hp: 74, dmg: 1.5, spd: 2.1, r: 1, range: 2.4, wind: .6, rest: .5, el: 'cold', res: { cold: .6, phys: .15 }, body: 'wave', big: 2.7, col: ['#2f8fb0', '#123f5c', '#f2feff'], moves: ['walls', 'spiral', 'rain', 'summon', 'cross', 'slam'], adds: 'swell', loot: 'tide' },
  halloran: { name: 'Halloran, Who Pulled the Plug', boss: true, hp: 72, dmg: 1.5, spd: 2.2, r: .85, range: 2.2, wind: .6, rest: .6, res: { phys: .25, cold: .2 }, body: 'human', weapon: 'maul', big: 2.2, col: ['#b58a4e', '#4a3522', '#f0c878'], moves: ['pull', 'slam', 'charge', 'summon', 'rain'], adds: 'leech', el: 'cold', loot: 'halloran' },
  tidewinder: { name: 'The Tidewinder', boss: true, hp: 78, dmg: 1.45, spd: 1.8, r: 1, range: 2.3, wind: .6, rest: .55, el: 'fire', res: { fire: .4, phys: .2 }, body: 'gear', big: 2.7, col: ['#d9a84c', '#6b4717', '#fff0c0'], moves: ['hands', 'nova', 'summon', 'kegs', 'cross'], adds: 'cog', loot: 'mainspring' },
  moon:     { name: 'The Moon', boss: true, hp: 86, dmg: 1.5, spd: 1.9, r: 1.05, range: 2.5, wind: .55, rest: .45, el: 'storm', res: { storm: .4, cold: .4 }, fly: true, body: 'moon', big: 2.6, col: ['#f3efdc', '#a9a8c8', '#6f86e0'], moves: ['stars', 'pull', 'spiral', 'flood', 'summon', 'walls'], adds: 'fallen', loot: 'moonring' },
  longdark: { name: 'The Long Dark', boss: true, hp: 105, dmg: 1.5, spd: 2.2, r: 1.1, range: 2.6, wind: .55, rest: .5, el: 'cold', res: { cold: .4, storm: .2 }, body: 'serpent', big: 2.7, col: ['#27304f', '#10142a', '#9fe8ff'], moves: ['flood', 'spiral', 'charge', 'walls', 'rain', 'summon', 'slam'], adds: 'angler', loot: 'heart', hoard: ['heart', 'rib', 'calm', 'spine'] },
  // not a fighter: it runs, and it is worth chasing
  snail:    { name: 'Runaway snail', ai: 'flee', hp: .75, dmg: 0, spd: 3.5, r: .42, range: 0, wind: 0, rest: 0, treasure: true, body: 'snail', big: 1.1, col: ['#f0c24a', '#9a6a1c', '#fbe9b8'] },
};
export const RARE_MODS = {
  swift: { name: 'Swift', spd: 1.4 }, stalwart: { name: 'Stalwart', hp: 1.6 }, savage: { name: 'Savage', dmg: 1.35 },
  mending: { name: 'Mending', regen: .035 }, brood: { name: 'Bursting', burst: true }, frenzied: { name: 'Frenzied', rate: 1.5 },
};
export const RARE_NAMES = [['Grim', 'Salt', 'Brine', 'Gore', 'Hollow', 'Pale', 'Rot', 'Wreck', 'Gall', 'Dread'], ['maw', 'hook', 'claw', 'tide', 'grin', 'eye', 'spine', 'fang', 'shroud', 'knell']];

// ---------- zones ----------
export const ZONES = {
  quay:     { name: 'Lantern Quay', town: true, lvl: 1, set: 'quay', next: 'flats', blurb: 'The last lit harbour.' },
  flats:    { name: 'The Salt Flats', lvl: 1, top: 4, set: 'flats', gen: 'open', size: 64, packs: 20, mobs: ['husk', 'crab', 'gull'], boss: 'pinch', next: 'wreck', prev: 'quay', blurb: 'Where the seabed used to be.' },
  wreck:    { name: 'Wreckwood', lvl: 5, top: 8, set: 'wreck', gen: 'open', size: 68, packs: 23, mobs: ['deckhand', 'netter', 'wisp', 'gull'], boss: 'morrow', next: 'chapel', prev: 'flats', blurb: 'A forest of masts.' },
  chapel:   { name: 'The Drowned Chapel', lvl: 9, top: 11, set: 'chapel', gen: 'rooms', size: 66, packs: 24, mobs: ['acolyte', 'deckhand', 'bloat', 'husk'], boss: 'bishop', next: 'crypt', prev: 'wreck', blurb: 'The choir never surfaced.' },
  crypt:    { name: 'Kelp Catacombs', lvl: 12, top: 15, set: 'crypt', gen: 'rooms', size: 70, packs: 26, mobs: ['eel', 'bloat', 'knight', 'wisp'], boss: 'gaoler', next: 'foundry', prev: 'chapel', blurb: 'Something moves the weeds.' },
  foundry:  { name: 'The Coral Foundry', lvl: 16, top: 19, set: 'foundry', gen: 'rooms', size: 72, packs: 27, mobs: ['smith', 'fry', 'knight', 'jelly'], boss: 'crucible', next: 'throne', prev: 'crypt', blurb: 'It is still making things.' },
  throne:   { name: 'The Abyssal Throne', lvl: 20, top: 23, set: 'throne', gen: 'rooms', size: 72, packs: 28, mobs: ['seer', 'jelly', 'knight', 'eel'], boss: 'fathom', next: 'shelf', prev: 'foundry', blurb: 'Where the sea went.' },
  shelf:    { name: 'The Weeping Shelf', lvl: 22, top: 25, set: 'shelf', gen: 'open', size: 70, packs: 26, mobs: ['urchin', 'shellback', 'angler', 'crab'], boss: 'anglermother', next: 'glass', prev: 'throne', blurb: 'The first wet ground in weeks.' },
  glass:    { name: 'The Glass Reef', lvl: 25, top: 28, set: 'glass', gen: 'open', size: 70, packs: 27, mobs: ['prism', 'shade', 'siren', 'urchin'], boss: 'saint', next: 'brink', prev: 'shelf', blurb: 'It remembers your face.' },
  brink:    { name: 'The Brink', lvl: 28, top: 30, set: 'brink', gen: 'rooms', size: 74, packs: 29, mobs: ['swell', 'siren', 'angler', 'shellback'], boss: 'returning', next: 'drain', prev: 'glass', blurb: 'The sea is on the other side.' },
  drain:    { name: 'The Drain', lvl: 30, top: 32, set: 'drain', gen: 'spiral', size: 76, packs: 28, mobs: ['leech', 'diver', 'sump', 'shellback'], boss: 'halloran', next: 'works', prev: 'brink', hazard: 'whirl', blurb: 'Round and round and down.' },
  works:    { name: 'The Tideworks', lvl: 32, top: 34, set: 'works', gen: 'rooms', size: 74, packs: 29, mobs: ['cog', 'boiler', 'winder', 'diver'], boss: 'tidewinder', next: 'above', prev: 'drain', hazard: 'piston', blurb: 'In, out. In, out. In.' },
  above:    { name: 'The Sea Above', lvl: 34, top: 36, set: 'above', gen: 'isles', size: 76, packs: 30, mobs: ['ray', 'pilgrim', 'fallen', 'siren'], boss: 'moon', prev: 'works', hazard: 'star', blurb: 'So this is where she kept it.' },
  maw:      { name: 'The Long Dark', lvl: 40, top: 40, set: 'brink', gen: 'arena', size: 46, packs: 0, mobs: ['angler'], boss: 'longdark', next: 'quay', prev: 'quay', blurb: 'It was asleep.' },
};
export const ZONE_ORDER = ['quay', 'flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above'];
// Endgame: 'deep' zones are built from these by tier.
export const SHRINES = {
  fury: { name: 'Bone of fury', text: 'You hit far harder', col: '#ff7a55', dur: 30, stats: { moreDmg: 35, atkSpeed: 20, castSpeed: 20 } },
  haste: { name: 'Bone of haste', text: 'You are very quick', col: '#ffe27a', dur: 35, stats: { move: 40, cdr: 35 } },
  stone: { name: 'Bone of stone', text: 'Blows slide off you', col: '#a9c4cf', dur: 35, stats: { dr: 30, lifeRegen: 15 } },
  luck: { name: 'Bone of luck', text: 'Better finds, more experience', col: '#9ff0b8', dur: 50, stats: { rarity: 120, xpInc: 50 } },
  spring: { name: 'Bone of the spring', text: 'Healed, and your flasks are full', col: '#7fc4ff', dur: 0 },
};
// High Water: the same twelve places once the sea is back, for those who have finished the story.
// `with` is the boss who turns up when the first one is half dead. `say` is Wick's word on it beforehand.
export const HIGH = [
  { zone: 'flats', title: 'Up to the ankles', mobs: ['crab', 'leech', 'angler', 'eel'], with: 'anglermother', mods: ['crowded'], say: ['The tide came in and did not stop at the harbour. It is out over the flats now, looking for things it left behind.', 'It is finding them. Some of them it is putting back together.'] },
  { zone: 'wreck', title: 'All hands', mobs: ['deckhand', 'diver', 'siren', 'netter'], with: 'halloran', mods: ['quick'], say: ['Morrow\'s fleet is afloat again. I counted the masts this morning. There is one more than there was.'] },
  { zone: 'chapel', title: 'The tenth verse', mobs: ['acolyte', 'pilgrim', 'prism', 'sump'], with: 'saint', mods: ['hexed'], say: ['They have started singing again under there. There is a new verse. I would rather you did not learn it.'] },
  { zone: 'crypt', title: 'Everything that was let go', mobs: ['knight', 'shade', 'leech', 'bloat'], with: 'morrow', mods: ['elite'], say: ['Kelp grows a foot a day in good water. The catacombs have had very good water.'] },
  { zone: 'foundry', title: 'Steam', mobs: ['boiler', 'smith', 'cog', 'fry'], with: 'tidewinder', mods: ['fierce'], say: ['Water on hot iron. You can see the plume from the lamp room. Something in there is glad of the pressure.'] },
  { zone: 'throne', title: 'An empty chair', mobs: ['seer', 'swell', 'jelly', 'ray'], with: 'bishop', mods: ['grim'], say: ['She gave the sea back. She did not say she would leave the chair.'] },
  { zone: 'shelf', title: 'Nursery', mobs: ['urchin', 'eel', 'jelly', 'siren'], with: 'pinch', mods: ['thick'], say: ['Things are hatching on the Shelf. Small, for now. The mothers are not small.'] },
  { zone: 'glass', title: 'Two of everyone', mobs: ['prism', 'shade', 'fallen', 'wisp'], with: 'moon', mods: ['elite', 'quick'], say: ['Clear water over a mirror. Nobody I have asked can say which way up the reef is.'] },
  { zone: 'brink', title: 'No other side', mobs: ['swell', 'ray', 'knight', 'shellback'], with: 'fathom', mods: ['crowded', 'fierce'], say: ['There used to be an edge there. Mind where you put your feet, and what you call down.'] },
  { zone: 'drain', title: 'Still running', mobs: ['diver', 'sump', 'winder', 'angler'], with: 'gaoler', mods: ['dark', 'thick'], say: ['If the plug is back in, where is that noise coming from?'] },
  { zone: 'works', title: 'Slack water', mobs: ['cog', 'winder', 'boiler', 'pilgrim'], with: 'crucible', mods: ['fierce', 'thick'], say: ['High tide was an hour ago. It is still high tide. Somebody has stopped the clock and is standing on the hands.'] },
  { zone: 'above', title: 'High water', mobs: ['ray', 'fallen', 'pilgrim', 'seer'], with: 'returning', mods: ['grim', 'elite', 'quick'], say: ['One more. It goes all the way up this time. Take the good lamp.', 'If you see my wife\'s brother, tell him he still owes me a boat.'] },
];
export const DEEP_MODS = {
  fierce: { name: 'Monsters deal 25% more damage', dmg: 1.25, bonus: 14 }, thick: { name: 'Monsters have 40% more life', hp: 1.4, bonus: 14 },
  quick: { name: 'Monsters move 20% faster', spd: 1.2, bonus: 10 }, crowded: { name: '35% more monster packs', packs: 1.35, bonus: 10 },
  elite: { name: 'Twice as many rare monsters', rares: 2, bonus: 16 }, dark: { name: 'The light is failing', dark: true, bonus: 8 },
  hexed: { name: 'Every chest is cursed', cursed: true, bonus: 12 }, grim: { name: 'The boss has 80% more life', bossHp: 1.8, bonus: 14 },
};
export const QUESTS = [
  { id: 'q1', zone: 'flats', boss: 'pinch', title: 'Shell and all', text: 'Kill Old Pinch on the Salt Flats.', points: 1 },
  { id: 'q2', zone: 'wreck', boss: 'morrow', title: 'Relieved of command', text: 'Find Captain Morrow in Wreckwood.', points: 1, rune: 'gale' },
  { id: 'q3', zone: 'chapel', boss: 'bishop', title: 'The ninth verse', text: 'Silence the Bishop in the Drowned Chapel.', points: 2 },
  { id: 'q4', zone: 'crypt', boss: 'gaoler', title: 'Cut the weeds', text: 'Kill the Kelp Gaoler in the Catacombs.', points: 1, rune: 'echo' },
  { id: 'q5', zone: 'foundry', boss: 'crucible', title: 'Cold iron', text: 'Shut down Crucible Prime.', points: 2 },
  { id: 'q6', zone: 'throne', boss: 'fathom', title: 'Give back the sea', text: 'Face Mother Fathom on the Abyssal Throne.', points: 2 },
  { id: 'q7', zone: 'shelf', boss: 'anglermother', title: 'Something in the shallows', text: 'Put out the light on the Weeping Shelf.', points: 1, rune: 'keen' },
  { id: 'q8', zone: 'glass', boss: 'saint', title: 'Seven years\' luck', text: 'Break the Glass Saint.', points: 2 },
  { id: 'q9', zone: 'brink', boss: 'returning', title: 'High water', text: 'Stand at the Brink and turn back the sea.', points: 3 },
  { id: 'q10', zone: 'drain', boss: 'halloran', title: 'Who pulled the plug', text: 'Follow the water down the Drain.', points: 2, rune: 'reach' },
  { id: 'q11', zone: 'works', boss: 'tidewinder', title: 'Time and tide', text: 'Stop the Tidewinder.', points: 2 },
  { id: 'q12', zone: 'above', boss: 'moon', title: 'Give her back the night', text: 'Climb to the Sea Above and speak to the Moon.', points: 3 },
];

// ---------- curves ----------
export const MAX_LEVEL = 60;
export const mobLife = l => (13 + l * 5 + l * l * 1.05) * 1.045 ** l;
export const mobDmg = l => 4 + l * 1.9 + l * l * .14;
export const mobXp = l => 8 + l * 3 + Math.max(0, l - 20) * 6; // the second act gives a little extra, so players arrive at the right level
export const xpNeed = l => Math.round(12 + 18 * l ** 1.9);
export const weaponDmg = l => 6 + l * 1.8 + l * l * .07;
