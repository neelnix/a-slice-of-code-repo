// What a likeness says when it comes along. Short enough for a bubble. On its own, because the crew needs it and the likenesses need the crew.
const LINES = { hi: ['They said you might ask.', 'I am only the likeness.'], enter: ['I know this one. I think.', 'Lead on.'], boss: ['We have done worse.', 'You take the front.'], won: ['Tell them I did that.'], down: ['Do not tell them about this.'], lift: ['Up you get. As agreed.'] };
const SELF = { hi: ['About time you asked.', 'So this is who you are now.'], enter: ['I would have gone left.', 'We think alike.'], boss: ['You know what I would do.'], won: ['We are good at this.'], down: ['I saw that coming, too.'], lift: ['I would do the same for me.'] };
export const linesOf = pal => pal.own ? SELF : LINES;
