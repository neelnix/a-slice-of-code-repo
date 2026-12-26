// The stage of the Playhouse, in numbers: its edges, its middle, and where the limelight is at any moment. No imports, so the boss can use it too.
export const X0 = 4, Y0 = 4, X1 = 26, Y1 = 20, MID = { x: 15, y: 12 }, SPOT = 2.7;
export const spotAt = T => ({ x: MID.x + Math.sin(T * .31) * 7.6, y: MID.y + Math.sin(T * .43 + 1.2) * 4.6 });
