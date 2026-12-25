// The long bench. Once a story is over, whoever was at the end of it comes and sits at the harbour. Two of them at a time, a new
// two every day, and they talk to each other. Counts every character on this phone, so twelve stories make seventy-eight conversations.
import { PASTS } from './pasts.js';
import { today } from './jobs.js';
export const BENCH = { x: 8.3, y: 19.9 }, CLS = Object.keys(PASTS);
// 'cls' alone is that story's own two: the one who came to find you, and the one they were asking about. a: and b: say who speaks.
export const TALK = {
  breaker: ['a: You have been on that bench since six.', 'b: Seven minutes past.', 'a: You are allowed to lean back, Dad.', 'b: On whose word?'],
  harpooner: ['a: Permission to sit, Captain?', 'b: You have been sitting there for an hour, Ensign.', 'a: Yes, Captain. I was working up to it.'],
  tidecaller: ['a: I shall need a signature for the bench, Professor.', 'b: For sitting on it?', 'a: That is the other form.'],
  lamplighter: ['a: I brought you a blanket.', 'b: I am not cold.', 'a: It is not for you. Move up.'],
  bellringer: ['a: WE ARE THE TWO LOUDEST PEOPLE ON THIS PIER.', 'b: WHAT?', 'a: NEVER MIND.'],
  longliner: ['a: You could have written.', 'b: I did write!', 'a: You could have written something other than "do not tell anybody".'],
  dredger: ['a: You are sitting on my left again, Arthur.', 'b: Am I? I was aiming for the right.', 'a: Stay there. I have got used to it.'],
  selkie: ['b: Eoin.', 'a: Muirne.', 'b: I have decided only to bite you a little.', 'a: That is very good of you.'],
  sharp: ['a: Is this seat taken?', 'b: What will you give me for it?', 'a: A bun.', 'b: Sit down, Percy.'],
  fitter: ['a: Is that thing safe?', 'b: Certainly not. It has a teapot on it.', 'a: Then I will have two sugars.'],
  'breaker+fitter': ['b: You took the Perpetual apart? Lovely engines.', 'a: They are in the yard. In rows.', 'b: May I come and look at them?', 'a: You may bring sandwiches.'],
  'harpooner+fitter': ['a: Sail, sir. Never anything but sail.', 'b: And on the days with no wind?', 'a: We talked about the days with no wind.'],
  'tidecaller+fitter': ['b: It is only water, you know. Water that has made up its mind.', 'a: I have been trying to say that for forty years.', 'b: You can have it.'],
  'lamplighter+fitter': ['a: Does yours ever go out?', 'b: Twice. We do not discuss it.', 'a: No. Nor do we.'],
  'bellringer+fitter': ['a: IS THAT A WHISTLE?', 'b: Pardon?', 'a: PARDON?', 'b: I said pardon.'],
  'longliner+fitter': ['a: I was very sorry to hear about the Lady Maud.', 'b: You owed her nine crossings.', 'a: I was very sorry about that as well.'],
  'dredger+fitter': ['a: Can you warm a grave with one of those?', 'b: You could take the chill off.', 'a: They would be ever so pleased.'],
  'selkie+fitter': ['a: You are very warm.', 'b: It is the boiler.', 'a: I am going to sit on this side of you now.'],
  'sharp+fitter': ['a: What does it say when it is about to go off?', 'b: Nothing. That is how you know.', 'a: I have played against people like that.'],
  rigger: ['a: What does that rope do?', 'b: That one? That one holds the bench up.', 'a: And that one?', 'b: Do not touch that one.'],
  'breaker+rigger': ['a: Is it a good knot?', 'b: Pull it.', 'a: I have pulled it.', 'b: Then it is a good knot.'],
  'harpooner+rigger': ['b: You will want a line on that harpoon.', 'a: It has one.', 'b: You will want a better line on that harpoon.'],
  'tidecaller+rigger': ['a: One cannot tie a knot in the sea.', 'b: Has anybody held the other end for you?', 'a: No. No, nobody ever has.'],
  'lamplighter+rigger': ['b: I could hang that for you. Save your arm.', 'a: I would not know what to do with the arm.', 'b: You could wave.'],
  'bellringer+rigger': ['b: Your bell rope is frayed.', 'a: PARDON?', 'b: Never mind. I have done it while we were talking.'],
  'longliner+rigger': ['a: Nine miles of line, and never a tangle.', 'b: Never?', 'a: Never.', 'b: I would have to see that written down.'],
  'dredger+rigger': ['a: We let them down on ropes, you know.', 'b: I know. I made the ropes.', 'a: They were lovely ropes.'],
  'selkie+rigger': ['a: I do not care for nets.', 'b: It is a hammock.', 'a: It is a net with a pillow in it.'],
  'sharp+rigger': ['a: Tie my hands and I will still deal you an ace.', 'b: They are tied.', 'a: So they are. So they are.'],
  'fitter+rigger': ['b: Is that boiler meant to be held on with string?', 'a: That is not string, that is a gasket.', 'b: It is a clove hitch.'],
  kiter: ['a: Is it always up?', 'b: It is always up.', 'a: What about indoors?', 'b: It is up indoors.'],
  'breaker+kiter': ['a: Could it lift me?', 'b: Everybody asks that.', 'a: And could it?', 'b: You would have to put the hammer down.'],
  'harpooner+kiter': ['a: I could bring that down with one throw.', 'b: You could.', 'a: I am only saying.', 'b: It can hear you.'],
  'tidecaller+kiter': ['a: One is not on speaking terms with the wind.', 'b: It speaks very highly of you.', 'a: Does it?', 'b: No. It is the wind.'],
  'lamplighter+kiter': ['b: You could hang a lamp on it. People would see it for miles.', 'a: And who would light it?', 'b: Ah.'],
  'bellringer+kiter': ['a: CAN IT HEAR ME UP THERE?', 'b: Everybody can hear you up there.', 'a: SPLENDID.'],
  'longliner+kiter': ['a: You fish upwards, then.', 'b: I suppose I do.', 'a: Catch much?', 'b: Two hats and a gull.'],
  'dredger+kiter': ['a: I look down for a living. You look up.', 'b: We should have met in the middle.', 'a: We have. It is a bench.'],
  'selkie+kiter': ['a: The gulls are frightened of it.', 'b: Is that good or bad?', 'a: I am a seal. It is WONDERFUL.'],
  'sharp+kiter': ['a: I will play you for the kite.', 'b: It is not mine. It only stays because it wants to.', 'a: Nobody has ever got out of a game that way before.'],
  'fitter+kiter': ['a: Hot air rises, you know.', 'b: I had heard.', 'a: I have a great deal of it.', 'b: I had heard that as well.'],
  'rigger+kiter': ['a: Who taught you that knot?', 'b: Nobody. It is a bow.', 'a: It is a good bow.', 'b: It is. It was tied in a gale.'],
  'breaker+sharp': ['a: I do not hold with gambling.', 'b: You fought your own apprentice for a day off.', 'a: That was not a gamble. I knew I would lose.'],
  'harpooner+sharp': ['b: Do you play, Captain?', 'a: I put a ship in the sky after some whales.', 'b: So you do play.'],
  'tidecaller+sharp': ['a: The odds of three queens are about one in twenty.', 'b: Not with my sleeves.', 'a: I allowed for the sleeves.'],
  'lamplighter+sharp': ['a: I watched your boat go by, all lit up, every Saturday for years.', 'b: You should have come aboard.', 'a: And who would have lit you home?'],
  'bellringer+sharp': ['b: What have you got?', 'a: TWO FOURS AND A NINE.', 'b: You are not supposed to tell me.', 'a: I WAS WHISPERING.'],
  'longliner+sharp': ['a: I faked being lost at sea to get out of a debt.', 'b: To whom?', 'a: Well. You.', 'b: I know, dear. Hearts are trumps.'],
  'dredger+sharp': ['b: What do you do for money, down there?', 'a: Nobody asks for any. It is very restful.', 'b: I should hate it.'],
  'selkie+sharp': ['a: What happens to the fish, if I win?', 'b: You keep the fish.', 'a: I have eaten the fish.', 'b: Then you had better win.'],
  'breaker+harpooner': ['a: The Constance? I would have had her in pieces in a fortnight.', 'b: You would have had to catch her.', 'a: I would have waited. They all come in, in the end.'],
  'breaker+tidecaller': ['b: What did you teach yours, Mr. Garrity?', 'a: To hit it when I said.', 'b: Yes. I had the same trouble.'],
  'breaker+lamplighter': ['b: I can hear you counting.', 'a: I can hear you checking that wick.', 'b: Shall we both stop?', 'a: On my word, then.'],
  'breaker+bellringer': ['b: WHAT DID YOU DO, BEFORE?', 'a: I was a foreman. I shouted at people.', 'b: WHY DID YOU STOP?'],
  'breaker+longliner': ['b: How long would that boat of mine take you?', 'a: Is that a question or an offer?', 'b: I will go and moor her somewhere else.'],
  'breaker+dredger': ['b: Is it Tuesday?', 'a: No. Nor yesterday, either.', 'b: You would be surprised how much that helps.'],
  'breaker+selkie': ['b: Why do you take ships apart?', 'a: So there is something to build with.', 'b: We use the ones on the bottom. They come with furniture.'],
  'harpooner+tidecaller': ['a: I taught somebody to shoot who did not want to hit anything.', 'b: I taught somebody to call a tide who could not send it back.', 'a: We ought to have swapped.'],
  'harpooner+lamplighter': ['b: I kept that light for forty years. Did you ever see it?', 'a: Every night. I steered by it.', 'b: You might have sent a card.'],
  'harpooner+bellringer': ['b: I CAN HEAR WHALES. THE LOW ONES. NOBODY BELIEVES ME.', 'a: E flat.', 'b: YES! E FLAT!'],
  'harpooner+longliner': ['b: Is it true you put a whole ship in the sky?', 'a: The whales went. I followed the whales.', 'b: My cousin says I have no ambition. I am going to show her you.'],
  'harpooner+dredger': ['b: What does the churchyard look like, from up there?', 'a: Small. Very square corners.', 'b: That will be the digger. I was in good hands.'],
  'harpooner+selkie': ['b: You used to hunt whales.', 'a: Not lately.', 'b: I know. They told me. That is the only reason you are dry.'],
  'tidecaller+lamplighter': ['b: I wrote a word in a book once that I should not have.', 'a: I wrote the same letter eleven times.', 'b: Did it help?', 'a: The spelling got better.'],
  'tidecaller+bellringer': ['b: HOW LATE WAS YOURS?', 'a: Eleven years.', 'b: OH, THAT IS NOTHING. MINE WAS THIRTY.'],
  'tidecaller+longliner': ['b: I failed school.', 'a: In which subject?', 'b: Arriving.'],
  'tidecaller+dredger': ['b: People leave me letters. I could never read them. It is very dark.', 'a: Would you like somebody to read them to you?', 'b: I am free on Tuesdays.'],
  'tidecaller+selkie': ['b: You make the sea come in. Did you ever ask it?', 'a: I never thought to.', 'b: It does not mind. It says you are the only one who apologises.'],
  'lamplighter+bellringer': ['b: YOU SHOULD HAVE HAD A BELL.', 'a: You should have had a light.', 'b: THEN WE WOULD BOTH HAVE BEEN TIRED.'],
  'lamplighter+longliner': ['b: Every time I come round that point, I look up at your lamp.', 'a: Every time you come round that point I say, there goes that idiot.', 'b: That is nice. I had no idea you looked.'],
  'lamplighter+dredger': ['b: Would you shine it on the churchyard, now and then?', 'a: Whatever for?', 'b: It is nice to see who is visiting.'],
  'lamplighter+selkie': ['b: It is a very bright light. It goes right in my eye.', 'a: It is meant to. It says, do not come here.', 'b: Oh! We thought you were waving.'],
  'bellringer+longliner': ['a: ARE YOU A RINGER?', 'b: Why? Because I am loud?', 'a: BECAUSE YOU ARE LATE AND PLEASED ABOUT IT.'],
  'bellringer+dredger': ['b: I heard you, you know. All of you. It comes down through the ground.', 'a: WAS IT ANY GOOD?', 'b: The third was flat.', 'a: I AM THE THIRD.'],
  'bellringer+selkie': ['b: Can I still hear you with my head under?', 'a: TRY IT.', 'b: I was under for all of that.'],
  'longliner+dredger': ['b: You were lost at sea?', 'a: Only a bit.', 'b: I was lost at a funeral. It was mine.'],
  'longliner+selkie': ['b: I have seen your boat from underneath. There is a hole.', 'a: How big?', 'b: I have been holding it shut since spring. You are welcome.'],
  'dredger+selkie': ['b: I could never be buried. All that lying still.', 'a: You get used to it. There is a robin.', 'b: What does it taste like?', 'a: We are just friends.'],
};
const STEP = [5, 7, 1]; // never the same two days running, and all of them before any comes round again
let others = []; // the classes of your other characters whose stories are over
export const setEnded = list => { others = CLS.filter(c => list.includes(c)); };
export const ended = ch => CLS.filter(c => others.includes(c) || ch.cls === c && ch.past?.n > 2);
// Everything there is to overhear, with this many stories told.
export const talks = list => [...list, ...list.flatMap((a, i) => list.slice(i + 1).map(b => `${a}+${b}`))];
export function talkOf(ch, date = today()) { const l = talks(ended(ch)); if (!l.length) return null; const [y, m, d] = date.split('-').map(Number), n = Math.floor(Date.UTC(y, m - 1, d) / 864e5); return l[n * STEP.find(s => l.length === 1 || l.length % s) % l.length]; }
// Who that is, on the left and on the right.
export function sitters(k) { const [a, b] = k.split('+'), foe = c => ({ name: PASTS[c].foe.name, cls: c, look: PASTS[c].foe.look, code: PASTS[c].foe.code, who: 'pf' + c }), who = c => ({ name: PASTS[c].who.name, look: PASTS[c].who.look, who: 'past' + c, came: c }); return b ? [foe(a), foe(b)] : [who(a), foe(a)]; }
export function benchNpcs(ch, date) { const k = talkOf(ch, date); if (!k) return []; const [a, b] = sitters(k); return [{ k: a.came === ch.cls ? 'past' : 'listen', bench: k, ...a, x: BENCH.x - .55, y: BENCH.y + .55, label: a.came === ch.cls ? a.name : 'Listen in' }, { k: 'listen', bench: k, ...b, x: BENCH.x + .55, y: BENCH.y - .55, label: 'Listen in' }]; }
// One line after another, over their heads.
export class Bench {
  constructor(w) { this.w = w; this.pair = w.zone.npcs.filter(n => n.bench); this.i = -1; this.at = 0; this.line = null; }
  start() { if (!this.pair.length || this.i >= 0) return; this.i = 0; this.at = 0; const ch = this.w.ch, h = ch.heard ||= []; const k = this.pair[0].bench; if (!h.includes(k)) { h.push(k); this.w.fx.push({ t: 'save' }); } }
  step() {
    const w = this.w; if (!this.pair.length) return; const d = Math.min(...this.pair.map(n => Math.hypot(n.x - w.me.x, n.y - w.me.y))); if (this.i < 0) { if (!this.met && d < 3.2) { this.met = true; this.start(); } else return; }
    if (d > 9) { this.i = -1; this.line = null; return; } if (w.time < this.at) return; const l = TALK[this.pair[0].bench]; if (this.i >= l.length) { this.i = -1; this.line = null; return; }
    const s = l[this.i++], n = this.pair[s[0] === 'a' ? 0 : 1], text = s.slice(3); this.line = { who: n.name, text, n }; this.at = w.time + 1.9 + text.length * .045;
  }
}
export const safeHeard = v => Array.isArray(v) ? [...new Set(v.filter(k => typeof k === 'string' && Object.hasOwn(TALK, k)))] : undefined;
