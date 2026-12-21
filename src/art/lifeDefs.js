// Arte de "mundo vivo": mariposas, petalos y el trofeo de logros. Mismo formato que spriteDefs.js.
const wingColors = { pink: ['e', 'E'], lilac: ['u', 'U'], yellow: ['y', 'O'], blue: ['b', 'B'] };

function butterfly(open, [wing, wingDark]) {
  return open
    ? [`${wing}${wing}.${wing}${wing}`, `${wing}${wingDark}k${wingDark}${wing}`, `.${wing}k${wing}.`]
    : ['.....', `.${wing}k${wing}.`, `.${wingDark}k${wingDark}.`];
}

export const lifeSprites = {};
for (const [name, colors] of Object.entries(wingColors)) {
  lifeSprites['fly_' + name + '0'] = { outline: false, rows: butterfly(true, colors) };
  lifeSprites['fly_' + name + '1'] = { outline: false, rows: butterfly(false, colors) };
}
export const butterflyKinds = Object.keys(wingColors);

export const lifeIcons = {
  trophy: ['y...y', 'yyYyy', '.yYy.', '..y..', '.OOO.'],
  starDone: ['..y..', '.yYy.', 'yYYYy', '.yyy.', 'y...y'],
  starTodo: ['..s..', '.sSs.', 'sSSSs', '.sss.', 's...s'],
};
