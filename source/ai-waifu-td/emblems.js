// Hand-drawn insignia in roster order, independent of the portrait atlas.
globalThis.emblem = (() => {
  const path = (color, d) => `<path fill="${color}" d="${d}"/>`;
  const petals = (n, shape) => Array.from({length:n}, (_, k) =>
    `<g transform="rotate(${360*k/n} 24 24)">${shape}</g>`).join('');
  const art = [
    // A white rose with overlapping, inward-curving petals.
    petals(5, path('#c1b7e0','M11 22 11 9 20 2 30 3 36 13 28 28Z')) +
    petals(5, path('#fffefd','M12 18Q10 6 20 3Q30 0 34 12Q22 6 12 18Z') +
      path('#e9e7ff','M12 18Q18 8 28 10L23 14Z')) +
    path('#8f83b6','M11 22 16 14 26 10 36 15 39 25 32 35 20 38 11 32Z') +
    path('#fff','M13 23Q17 9 31 14L36 22Q28 12 13 23ZM13 25 19 21Q14 30 27 35Q12 36 13 25ZM31 20Q43 27 28 34L24 31Q34 29 31 20ZM21 23 26 20 30 23 28 28 22 28Z'),

    // Violet and blue facets of a four-pointed star.
    path('#f7e5ff','M24 0 31 16 48 23 31 31 24 48 17 31 0 23 17 16Z') +
    path('#8bbdff','M24 4V24L5 23 18 18Z') +
    path('#ef9dff','M24 4 29 18 43 23 24 24Z') +
    path('#8362f5','M43 23 30 29 24 44V24Z') +
    path('#7ae6ff','M5 23 24 24V44L18 29Z') +
    path('#fff','M24 14 27 21 34 23 27 26 24 34 21 26 14 23 21 21Z'),

    // Orange blossom.
    petals(8, path('#ff761f','M24 24 16 10 19 4 24 1 29 5 32 12Z') +
      path('#ffb34b','M24 1 19 4 16 10 24 21Z') +
      path('#e75517','M24 18 32 12 28 23Z')) +
    path('#a64718','M15 22 20 15 29 15 34 23 30 32 21 34 15 29Z') +
    path('#ffdb49','M16 22 21 16 28 16 32 23 28 30 20 30Z') +
    path('#fff6ad','M16 22 21 16 28 16 24 23Z'),

    // Scallop shell.
    path('#82cbff','M24 40 14 43 13 35 3 29 1 19 5 14 9 14 11 8 18 8 24 4 30 8 37 8 39 14 43 14 47 19 45 29 35 35 34 43Z') +
    path('#dffbff','M18 8 24 4 30 8 24 36ZM9 14 11 8 21 35ZM39 14 37 8 27 35ZM1 19 5 14 18 33ZM47 19 43 14 30 33Z') +
    path('#488fe0','M3 29 19 35 13 35ZM45 29 29 35 35 35ZM15 40 24 35 33 40 24 39Z') +
    path('#fff','M19 37 24 32 29 37 24 42Z'),

    // Painted folding fan.
    path('#fdd889','M1 21 9 12 18 7 30 7 39 12 47 21 24 43Z') +
    path('#7978f1','M2 20 9 12 18 7 30 7 39 12 46 20 32 33 24 30 16 33Z') +
    path('#98c9ff','M2 20 9 12 18 32 16 33ZM18 7 30 7 25 30 23 30ZM39 12 46 20 32 33 30 32Z') +
    path('#e1efff','M9 12 18 7 22 30 19 31ZM30 7 39 12 29 31 26 30Z') +
    path('#6848ad','M9 12 20 31 17 32ZM39 12 31 32 28 31ZM24 7 26 30H22Z') +
    path('#ffefab','M21 40 24 36 27 40 24 44Z'),

    // Single sweeping gold axe blade.
    '<g transform="rotate(36 24 24)">' +
    path('#c37b3e','M17 5H23V44L20 47 17 44Z') +
    path('#ffe898','M17 5H20V45L17 44ZM14 39H26V44H14Z') +
    path('#eaa532','M6 11 18 8 32 8 36 2Q48 18 36 31L31 23 19 18 6 19Z') +
    path('#fff3b4','M6 11 18 8H32L36 2Q48 18 36 31L33 26Q40 18 35 10L6 15Z') +
    path('#a86521','M22 14 33 11 34 19 31 22 22 18Z') +
    path('#ffe66f','M14 13 20 6 26 13 20 21Z') +
    path('#fff','M14 13 20 6V15Z') + '</g>',

    // A wrapped red wool scarf, ends hanging in front.
    path('#b7213a','M7 11 14 5 34 5 40 11 44 19 37 24H11L4 18Z') +
    path('#ff655a','M7 11 14 5 34 5 40 11 34 13 29 10 18 10 11 15Z') +
    path('#e63942','M14 19H25L21 38 8 35Z') +
    path('#ff9881','M9 31 22 34 21 37 8 34Z') +
    path('#fc3c42','M20 20 33 17 39 42 25 45Z') +
    path('#ff8676','M23 20 28 21 31 39 26 40ZM24 38 38 35 39 38 25 41Z') +
    path('#ff4e4d','M5 15 9 10 23 15 39 9 44 16 39 22 21 26 6 21Z') +
    path('#ffab8c','M5 15 9 10 23 15 13 18ZM18 20 39 9 41 13 23 20Z'),

    // The crescent and its companion.
    path('#ffca57','M28 3A21 21 0 1 0 45 30Q30 40 20 28T28 3Z') +
    path('#fff3b8','M28 3Q7 6 10 25T36 41A21 21 0 1 1 28 3Z') +
    path('#fff2a2','M34 3 37 12 46 15 37 19 34 28 30 19 21 15 30 12Z') +
    path('#b6a5ff','M34 3V15H21L30 12ZM34 15H46L37 19 34 28Z')
  ].map(body => `<svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`);
  return i => art[i] || '';
})();
