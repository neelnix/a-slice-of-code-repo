// How gear looks when somebody has it on. Ordinary pieces take their colour from how good the base is; every unique you
// can wear or hold has its own. Read by sprites.js; the letters come from gearCode() in items.js.
export const METAL = ['#8d7a64', '#8d9aa0', '#c79a4c', '#8fc7cf'], HIDE = ['#7a5a3e', '#4d5f66', '#6e3f3a', '#33707a'];
// The part of each weapon that catches the eye, from the plainest base to the best.
export const HEADS = {
  cleaver: ['#a9a79d', '#c6d0d3', '#e0c98c', '#9fd6dc'], maul: ['#8a7a66', '#8d9aa0', '#c79a4c', '#7fb3c4'], launcher: ['#a9a79d', '#c6d0d3', '#e0c98c', '#9fd6dc'], pistol: ['#7d6a5a', '#59656c', '#b08a4a', '#e8dcd6'],
  staff: ['#7f8b62', '#d97a62', '#c79a4c', '#4f8f8a'], wand: ['#e4d9bd', '#7ba06a', '#9aa6ea', '#5fb0b0'], lamp: ['#5d4a3a', '#6b6f72', '#8a3f35', '#3f6a72'], handbell: ['#b08a4a', '#c9554a', '#d9a441', '#6fb0a8'], reel: ['#8a6a42', '#a8553f', '#c79a4c', '#4f8f8a'], spade: ['#8b8f8c', '#c6d0d3', '#c79a4c', '#7fc0c8'], netknife: ['#a9a79d', '#d5dde0', '#c9e6f0', '#8fd8e6'], spanner: ['#8f8a80', '#c6d0d3', '#d9a441', '#7fc0c8'], kitereel: ['#d8574a', '#3f86a8', '#e0a83a', '#8f6fc9'], lanyard: ['#c9ac76', '#8a6a42', '#aab6ba', '#7fc0c8'], deck: ['#d8c9a4', '#efe6cc', '#f0d38a', '#9fd6dc'],
};
// a: the head or blade, b: the handle, g: a glow, x: something extra on it
export const HELD = {
  train1: { a: '#8f9aa2', b: '#a8743f', g: '#ff8a3c', x: 'ember' },
  stage1: { a: '#c9995c', b: '#a32c42', x: 'crack' },
  goodumbrella: { a: '#2f5f7f', b: '#8a5a34', g: '#bfe6f2', x: 'drops' },
  longway: { a: '#7d8a90', b: '#3a2a2a', g: '#ffb36a', x: 'crack' }, nomiss: { a: '#e9e2cc', b: '#3d6f5a', g: '#9fe0b0', x: 'spikes' }, longbreath: { a: '#bfe9f2', b: '#4a5f8a', g: '#dff8ff', x: 'drops' }, bothends: { a: '#8a2f2a', b: '#f0dcae', f: '#fff0b0', g: '#ff8a3c', x: 'sparks' }, nobodyrang: { a: '#cfd4d8', b: '#2b2f3a', g: '#cfe0ff', x: 'stars' }, fetch: { a: '#a8743f', b: '#c9403a', x: 'feather' },
  teaurn: { a: '#c9b27a', b: '#7a4a2f', g: '#ffd9a0', x: 'drops' }, ladymaud: { a: '#8a3f35', b: '#e6c27a', x: 'stripe' }, redline: { a: '#d8433a', b: '#f3e3b8', g: '#ff9a5a', x: 'crack' }, watchedpot: { a: '#2a3b44', b: '#ff7a3c', g: '#ffb36b', x: 'stars' },
  washline: { a: '#f3ead2', b: '#7fa0c8', x: 'stripe' }, catscradle: { a: '#d8433a', b: '#f3e3b8', g: '#ff9fb0', x: 'stars' }, granny: { a: '#8a6a42', b: '#e6c27a', x: 'crack' }, standingrig: { a: '#2f4a46', b: '#7fe0cf', g: '#8ff5e6', x: 'drops' },
  homework: { a: '#f3ead2', b: '#7fa0c8', x: 'stripe' }, dayout: { a: '#e6a23c', b: '#5f9a6a', x: 'stars' }, intwriting: { a: '#2f3a58', b: '#ffe14d', g: '#ffe14d', x: 'sparks' }, nobodyholding: { a: '#dfe7ea', b: '#6a4f8a', g: '#cfe0ff', x: 'feather' },
  houserules: { a: '#d9b98a', b: '#a3203b', x: 'crack' }, threequeens: { a: '#f3c6cf', b: '#a3203b', g: '#ffb8c8', x: 'stars' }, numbernine: { a: '#8fa58a', b: '#3a5a48', g: '#ffd77a', x: 'drops' }, fifthace: { a: '#2a2338', b: '#ffe08a', g: '#ffe08a', x: 'stars' },
  borrowed: { a: '#d9c9a0', b: '#7a3f4e', x: 'crack' }, buttonhook: { a: '#c6d0d3', b: '#c9a25a', g: '#ffe0a0', x: 'dial' }, homesick: { a: '#6fc4d8', b: '#2a4f6a', g: '#8fe8f2', x: 'drops' }, twoskins: { a: '#dfe7ea', b: '#3a4a56', g: '#cfe0ff', x: 'stars' },
  oldreliable: { a: '#b7bfc0', b: '#c9553a', x: 'crack' }, secondshift: { a: '#3f4c66', b: '#d9c48f', g: '#ffd77a', x: 'dial' }, nobodysgrave: { a: '#5f6f5a', b: '#2b2420', g: '#a9d6bb', x: 'drops' }, unpaid: { a: '#e6bf6a', b: '#2f3a34', g: '#b6f0c8', x: 'stars' },
  grandreel: { a: '#c98a9a', b: '#7a4a55', x: 'stars' }, gotaway: { a: '#3f6fa0', b: '#cfe6ea', g: '#6fa8ff', x: 'drops' }, lastcast: { a: '#2b2f3a', b: '#d9c08a', g: '#ffd77a', x: 'spikes' },
  pinch: { a: '#e5614f', b: '#8a3f35', x: 'spikes' }, tidemark: { a: '#4fb4cf', b: '#dff3f2', g: '#58d8ff', x: 'drops' }, split: { a: '#6b4a30', b: '#4a3322', g: '#ffd98a', x: 'crack' }, oar: { a: '#d9b27c', b: '#8a5f3a', x: 'drops', g: '#6cc4c0' }, longhand: { a: '#f0e2b6', b: '#a3203b', x: 'dial' }, rib: { a: '#efe6d2', b: '#d8ccb0', x: 'spikes' }, forge: { a: '#ff8a4c', b: '#3a2a2a', g: '#ff6a2c', x: 'crack' },
  distant: { a: '#d9463c', b: '#e9e2d0', g: '#8fe89a', x: 'sparks' }, compasses: { a: '#d9dfe2', b: '#c79a3a', x: 'spikes' },
  under1: { a: '#cfd8da', b: '#7d3044', g: '#ff9db0', x: 'drops' }, under4: { a: '#a8485a', b: '#f0c9b8', g: '#8fd8f2', x: 'spikes' },
  lament1: { a: '#8fa0a6', b: '#5b3f2c', x: 'spikes' }, lament4: { a: '#5f8a9c', b: '#d8cfb4', g: '#8fd8f2', x: 'drops' },
  swazzle: { a: '#e8b84a', b: '#c8322f', g: '#ffe9a0', x: 'crack' }, stick: { a: '#ff9ab8', b: '#fff6f0', g: '#ffd2e4', x: 'stars' },
  walk1: { a: '#8a3f5a', b: '#5b4030', g: '#ffd98a', x: 'stars' }, lowpart: { a: '#6f9a4e', b: '#5b4030', g: '#d8ff9a', x: 'drops' }, antler: { a: '#a9e6fa', b: '#8aa3bd', g: '#cff4ff', x: 'spikes' },
  sender: { a: '#f7f1df', b: '#c9403a', g: '#fff6dc', x: 'feather' }, boomer: { a: '#f7f3e8', b: '#c9a24c', x: 'feather' }, whale: { a: '#cfe6ea', b: '#3f6fa0', g: '#6fa8ff', x: 'drops' }, spine: { a: '#efe6d2', b: '#2a2338', g: '#b38cff', x: 'spikes' }, far: { a: '#f6f2e2', b: '#5f6da6', g: '#9fb8ff', x: 'stars' }, flock: { a: '#ffffff', b: '#5a7f8f', g: '#ffffff', x: 'feather' }, morrow: { a: '#e0b84e', b: '#23423f', x: 'dial' },
  lantern: { a: '#ffcf6a', b: '#3b2c25', g: '#ffd77a', x: 'stars' }, eelgrace: { a: '#ffe14d', b: '#2f4f7a', g: '#ffe14d', x: 'sparks' }, saint: { a: '#f5b8e0', b: '#ffffff', g: '#ff9ade', x: 'spikes' }, ebb: { a: '#73e0d6', b: '#2a5f8a', g: '#73e0d6', x: 'drops' },
  wickless: { a: '#2b2f3a', b: '#23262e', f: '#6fa8ff', g: '#6fa8ff' }, otherlamp: { a: '#2f3a58', b: '#9fc0ff', f: '#ffe9b0', g: '#ffe9b0', x: 'stars' }, moth: { a: '#a58a5f', b: '#5d4a3a', x: 'moth' }, moonlamp: { a: '#5f6da6', b: '#c9d4ff', f: '#fffbe6', g: '#dfe6ff', x: 'stars' }, mothsun: { a: '#c9553a', b: '#5d2a2a', f: '#ffb347', g: '#ff9a4a', x: 'moth' }, angelus: { a: '#8f9c96', b: '#4a3b2f', x: 'crack' }, midnight: { a: '#2f356e', b: '#e6bf6a', g: '#8f9cff', x: 'dial' },
};
// coat and trim, or a plate, and something on the chest
export const WORN = {
  notthekettle: { coat: '#5a3f5f', trim: '#e6d3b0', x: 'lines' }, hercoat: { coat: '#4a5f8a', trim: '#a83a44', x: 'lines' }, dustcover: { coat: '#ece6da', trim: '#b9afa8', x: 'lines' }, oilsheet: { coat: '#e3cf9a', trim: '#5f8a6a', strap: '#a8432f', x: 'lines' },
  quilt1: { coat: '#c8423f', trim: '#e8c25a', strap: '#3f7a4c', x: 'lines' },
  tides: { coat: '#2f5f7f', trim: '#e9e2cc', strap: '#8fd8f2', x: 'lines' },
  dine3: { coat: '#f7f3e8', trim: '#d9483b', x: 'lines' }, lament3: { coat: '#e9e2cc', trim: '#456b7e', x: 'lines' }, hymn: { coat: '#e6dec6', trim: '#3d4f8f', x: 'lines' }, calm: { coat: '#bfe0e2', trim: '#ffffff', g: '#bff3ff' }, tide: { coat: '#1f6f7a', trim: '#bff3ea', strap: '#e6dfcc' }, foundry: { plate: '#4a3a3a', x: 'heart', g: '#ff8a4c' }, keel: { plate: '#8a5f3a', x: 'planks' },
};
export const HATS = {
  stage2: { head: 'faces' }, thesnuffer: { head: 'ringer', brass: '#e0b84e' },
  quilt2: { head: 'helm', metal: '#c9d2d6' },
  bank1: { head: 'straw', hat: '#3f9a6a', x: 'glass' },
  pike1: { head: 'hood', hood: '#c9d7e8', gem: '#c8483a' },
  line1: { head: 'helm', hat: '#5b5148', x: 'ember' },
  gate2: { head: 'helm', hat: '#3f7f8c', metal: '#3f7f8c' },
  red1: { head: 'tricorn', hat: '#8f1b38', x: 'glass' },
  refrain: { head: 'hood', hood: '#5a2f4a', gem: '#8fe0d0' },
  dine2: { head: 'crown', brass: '#e5617e', gem: '#ffe27a' }, skep: { head: 'skep' }, lastsun: { head: 'straw' }, bell: { head: 'ringer', brass: '#7fa89a' }, watch1: { head: 'tricorn', hat: '#1f3a5a', x: 'glass' }, keel1: { head: 'helm', metal: '#8a5f3a' }, choir1: { head: 'hood', hood: '#3a3f6e', gem: '#e6bf6a' }, halloran: { head: 'dome', dome: '#c79a4c' }, tenth: { head: 'dome', dome: '#33465c', eyes: '#ffd77a' }, crown: { head: 'crown', brass: '#8fc7cf', gem: '#73e0d6' }, verse: { head: 'crown', brass: '#e6bf6a', gem: '#c0392b' },
};
export const HANDS = { stage3: '#f4efe2', walk3: '#8a7ab0', inkfingers: '#20262c', thisbig: '#6fa8b0', gate3: '#d9a13a', line3: '#b5422f', goodmoney: '#e0b84e', slot2: '#ffd65a', under2: '#8a5d3d', thirst: '#a3203b', watch2: '#1f3a5a', keel2: '#8a5f3a', choir2: '#3a3f6e', handshake: '#e5614f', foxgloves: '#d9702f' };
export const FEET = { train3: ['#8a4a3a', 'wing'], nine2: ['#d9586f'], pike3: ['#c8483a', 'tall'], dryboots: ['#7a5a40', 'tall'], oddpair: ['#c8483a'], bank2: ['#2c3440'], red4: ['#d9384e', 'wing'], double: ['#8fb8c8', 'wing'], last3: ['#8a3f3a', 'wing'], gulls: ['#f7f3e8', 'wing'], sorry: ['#3a2a2a', 'ember'], watch3: ['#1f3a5a'], keel3: ['#8a5f3a'], wader: ['#e8c33a', 'tall'], prints: ['#2f7480', 'tall'], flipflop: ['#3fa0c8'], fuse: ['#c9553a', 'ember'] };
export const WAIST = { nine3: ['#7a4568', '#e2b64a'], onestone: ['#7d8a86', '#5f9a6a'], legend: ['#f6efdb', '#c8483a'], gate4: ['#2f8f9a', '#f4fffb'], line2: ['#c9b48a', '#ff9a3c'], red3: ['#8f1b38', '#ff8a9a'], slack: ['#d9b27c', '#8a5f3a'], last2: ['#8a5d3d', '#e2c48a'], widow: ['#2a2338', '#efe6ff'], wake: ['#4d5f66', '#7ce8de'], ledger: ['#7a2c33', '#f3d08a'], mainspring: ['#d7ad62', '#8a3f35'], storm3: ['#3d4f8f', '#ffe14d'], married: ['#e6dec6', '#73e0d6'], sparekey: ['#3b2a20', '#ffd65a'], railtime: ['#2f5a4a', '#e8c25a'] };
export const NECK = { dive2: '#8fe9ff', train2: '#cfd8dc', nine1: '#e2b64a', hadholdofyou: '#d9c39a', truenorth: '#c8483a', claimticket: '#f3e3bd', gate1: '#e8c25a', bank3: '#e8c98a', red2: '#e5414f', toast: '#c9503a', slot1: '#d9964a', last1: '#f1e8d2', under3: '#c79a66', lament2: '#e8c98a', eye: '#f3f1ee', lure: '#ffe27a', ninelives: '#ff9a4a', choir3: '#8f9cff', heart: '#e5414f', highlamp: '#ffd77a', lookback: '#8fd8ff', thaw: '#cff4ff', passkey: '#e8c25a', sun: '#ffb347', plumlabel: '#8a4a8a' };
const has = (o, k) => k && Object.hasOwn(o, k) ? o[k] : null, tier = v => Math.max(0, Math.min(3, v | 0));
// Codes come from other people's games, so anything unknown is simply not drawn.
export function wornLook(code) {
  const f = String(code || '').split('.'), uniq = (f[11] || '').split('-').slice(0, 9), one = o => { for (const u of uniq) { const v = has(o, u); if (v) return v; } return null; }, out = {}, gl = /^([AE])(\d)$/.exec(f[6]), bo = /^([AE])(\d)$/.exec(f[7]);
  out.held = one(HELD); out.wt = f[10] === undefined || f[10] === '' ? null : tier(f[10]); out.hat = one(HATS); out.body = one(WORN);
  out.gloves = one(HANDS) || (gl ? (gl[1] === 'A' ? METAL : HIDE)[tier(gl[2])] : null); const ft = one(FEET); out.boots = ft ? ft[0] : bo ? (bo[1] === 'A' ? METAL : HIDE)[tier(bo[2])] : null; out.bootX = ft?.[1] || (bo?.[1] === 'A' && tier(bo[2]) > 1 ? 'tall' : null);
  const w = one(WAIST); out.belt = w ? w[0] : /^\d$/.test(f[8]) ? HIDE[tier(f[8])] : null; out.buckle = w ? w[1] : /^\d$/.test(f[8]) ? METAL[tier(f[8])] : null; out.neck = one(NECK) || (f[9] === '1' ? '#e6dfcc' : null); return out;
}
// Extras, drawn at the business end of a weapon.
export function flourish(c, kind, x, y, u, INK) {
  c.lineCap = 'round'; const g = u.g || '#fff';
  if (kind === 'spikes') { c.fillStyle = u.a; c.strokeStyle = INK; c.lineWidth = 1; for (const [a, b] of [[-7, -5], [-8, 3], [7, -7], [8, 2]]) { c.beginPath(); c.moveTo(x + a * .55, y + b - 2); c.lineTo(x + a * 1.5, y + b - 1); c.lineTo(x + a * .55, y + b + 2); c.closePath(); c.fill(); c.stroke(); } }
  else if (kind === 'crack') { c.strokeStyle = u.g || INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x - 1, y - 1); c.lineTo(x - 3, y + 2); c.lineTo(x + 3, y + 5); c.stroke(); }
  else if (kind === 'dial') { c.fillStyle = '#fbf3dc'; c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - 2.8); c.lineTo(x, y); c.lineTo(x + 2, y + 1); c.stroke(); }
  else if (kind === 'feather') { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = .9; c.beginPath(); c.ellipse(x + s * (6 + i * 1.5), y + i * 4, 5.5 - i, 1.9, s * (.5 - i * .1), 0, 7); c.fill(); c.stroke(); } }
  else if (kind === 'moth') { for (const s of [-1, 1]) { c.fillStyle = '#e9dfc9'; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.ellipse(x + s * 8, y - 3, 4.6, 3, -s * .6, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x + s * 7, y + 3, 3, 2.2, s * .5, 0, 7); c.fill(); c.stroke(); } }
  else if (kind === 'drops' || kind === 'stars' || kind === 'sparks') { c.fillStyle = g; for (const [a, b, r] of [[-8, -6, 1.7], [8, -10, 1.4], [-6, 6, 1.2], [9, 3, 1.8]]) { c.beginPath(); if (kind === 'drops') c.arc(x + a, y + b, r, 0, 7); else { const k = r * 2; c.moveTo(x + a, y + b - k); c.lineTo(x + a + .8, y + b - .8); c.lineTo(x + a + k, y + b); c.lineTo(x + a + .8, y + b + .8); c.lineTo(x + a, y + b + k); c.lineTo(x + a - .8, y + b + .8); c.lineTo(x + a - k, y + b); c.lineTo(x + a - .8, y + b - .8); } c.fill(); } }
}
