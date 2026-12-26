// Plays the story pictures one after another. Tap for the next one; Skip leaves.
import { PICTURES } from '../render/pictures.js';
import { sprite, playerLook } from '../render/sprites.js';
import { CLASSES } from '../core/data.js';
import { lookCode } from '../core/items.js';
import { END, END2, END3, END4, END5, END6, END7, END8, HIGHEND } from '../core/story.js';
import { sfx } from '../audio.js';
import { PAGE, castOf } from '../core/cast.js'; import { drawCast } from '../render/cast.js'; import { makeZone } from '../core/zone.js';

// after: the quest that opens it in the list of old ones.
export const STORIES = {
  intro: { name: 'How it began', of: [['harbour', 'Eleven nights ago there was a sea here.'], ['leaving', 'It did not go out. It got up, and it left, and it took the fish and the fleet along.'], ['dropped', 'What it could not carry, it dropped. Some of that has started walking.'], ['step', 'Somebody has to go down there and ask it why.']] },
  act1: { name: 'The empty throne', after: 'q6', of: [['after6', 'Mother Fathom is dead. It was her house, and the sea has heard about it.'], ['coming', 'So it is coming home. Something is swimming ahead of it, as fast as it can.']] },
  act2: { name: 'What the sea did next', after: 'q9', of: [['brink', 'The sea stops at your feet and thinks it over for a very long time.'], ['plug', 'Then it goes out again. Not away, this time. Down. Somebody has pulled the plug.']] },
  end: { name: 'Give her back the night', after: 'q12', of: [['moonrise', END[0]], ['fishfall', END[1]], ['tidein', END[2]]] },
  end2: { name: 'The light on the other side', after: 'q15', of: [['farlight', END2[0]], ['turned', END2[1]], ['corrie', END2[2]], ['prints', END2[3]]] },
  end3: { name: 'It is only a small one', after: 'q18', of: [['icebreak', END3[0]], ['firstdrop', END3[1]], ['meeting', END3[2]]] },
  end4: { name: 'The first of September', after: 'q21', of: [['lastlight', END4[0]], ['folding', END4[1]], ['firstrain', END4[2]]] },
  end5: { name: 'Home before dark', after: 'q24', of: [['stairs', END5[0]], ['foglamp', END5[1]], ['smallhouse', END5[2]], ['jamjar', END5[3]]] },
  end6: { name: 'Off the map', after: 'q27', of: [['bighand', END6[0]], ['nightdesk', END6[1]], ['rubout', END6[2]], ['openmap', END6[3]]] },
  end7: { name: 'Lost property', after: 'q30', of: [['landed', END7[0]], ['putback', END7[1]], ['queue', END7[2]], ['namedher', END7[3]]] },
  end8: { name: 'Brought back', after: 'q33', of: [['stillwater', END8[0]], ['putdown', END8[1]], ['walkback', END8[2]], ['thestep', END8[3]], ['awake', END8[4]]] },
  credits: { name: 'Everybody who was in it', after: 'q33', cast: true, of: [] },
  highend: { name: 'As high as it goes', high: true, of: [['highmark', HIGHEND[0]], ['pencil', HIGHEND[1] + ' ' + HIGHEND[2]]] },
};
export const seenStories = (ch, high) => Object.keys(STORIES).filter(k => STORIES[k].high ? high : !STORIES[k].after || ch.quests.includes(STORIES[k].after));

export class Show {
  constructor(g) {
    this.g = g; this.el = document.querySelector('#show'); this.cv = this.el.querySelector('canvas'); this.text = this.el.querySelector('p'); this.dots = this.el.querySelector('i'); this.on = null;
    this.el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.skip')) this.end(); else this.next(); });
    addEventListener('keydown', e => { if (!this.on) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') this.end(); else if (['Space', 'Enter', 'KeyE', 'ArrowRight'].includes(e.code)) this.next(); }, true);
  }
  play(k, then) { let s = STORIES[k]; if (!s) return then?.(); if (s.cast) { const w = this.g.world, ch = w?.ch; if (!ch) return then?.(); const l = castOf(ch, makeZone('quay', 1, { tide: true, ch }).npcs); s = { ...s, pages: l, of: l.map(q => [null, q.say]) }; } this.on = s; this.then = then; this.i = -1; this.snapped = null; this.el.hidden = false; this.g.input.release?.('all'); this.next(); this.el.querySelector('.next').focus({ preventScroll: true }); this.tick(this.run = (this.run || 0) + 1); }
  next() { if (!this.on) return; if (this.i >= 0 && performance.now() - this.at < 350) return; if (++this.i >= this.on.of.length) return this.end(); this.at = performance.now(); sfx('click'); this.text.textContent = this.on.of[this.i][1]; this.text.style.animation = 'none'; void this.text.offsetWidth; this.text.style.animation = ''; this.dots.innerHTML = this.on.cast ? '' : this.on.of.map((_, i) => `<b class="${i === this.i ? 'on' : ''}"></b>`).join(''); this.el.querySelector('.next').textContent = this.i === this.on.of.length - 1 ? 'Go on' : 'Next'; }
  end() { if (!this.on) return; const f = this.then; this.on = this.then = null; this.el.hidden = true; f?.(); }
  tick(run) { // one loop at a time, also when one story leads straight into the next
    if (!this.on || run !== this.run) return; requestAnimationFrame(() => this.tick(run)); const now = performance.now(), calm = this.g.r.calm; if (this.g.r.lite && now - (this.drawn || 0) < 45) return; this.drawn = now;
    const w = this.g.world; if (w) w.me.safe = Math.max(w.me.safe, .5); // nobody gets hurt while reading
    const cv = this.cv, k = Math.min(2, devicePixelRatio || 1) * (this.g.r.lite ? .6 : 1), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d'), age = (now - this.at) / 1000, t = calm ? 6 : age, z = calm || this.on.cast ? 1 : 1 + Math.min(.05, age * .004), u = H / 100 * z; c.setTransform(u, 0, 0, u, W / 2, -H * (z - 1) * .4); c.globalAlpha = 1;
    this.span = W / H * 100; if (this.on.cast) drawCast(c, t, this); else PICTURES[this.on.of[this.i][0]](c, t, this); c.setTransform(1, 0, 0, 1, 0, 0); if (this.on.cast && !calm && this.i < this.on.of.length - 1 && age > PAGE) { this.next(); return; } if (age < .5 && !(this.on.cast && this.i)) { c.globalAlpha = 1 - age * 2; c.fillStyle = '#081c21'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  // The closing credits ask these two: which page, and everybody at once.
  cast() { return { page: this.on.pages[this.i], i: this.i, of: this.on.of.length, wide: this.span, calm: this.g.r.calm }; }
  all() { return this.on.pages.filter(q => !q.small).flatMap(q => q.on); }
  // Whoever is playing, as they look today.
  person(c, x, y, h) { const ch = this.g.world?.ch; if (!ch) return; const code = lookCode(ch), s = sprite(ch.cls + code, playerLook(ch.cls, CLASSES[ch.cls].look, code), 0, false, null, 1), k = h / 62; c.drawImage(s.cv, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k); }
}
