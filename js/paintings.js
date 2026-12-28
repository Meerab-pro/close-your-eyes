// Where everything is in each painting (0 to 1 across, 0 to 1 down) and what it sounds like.
// Later parts sit on top of earlier ones. Small things are drawn a little bigger, for fingers.
(function (root) {
  const all = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const o = (x, y, rx, ry) => Array.from({ length: 20 }, (_, i) => [x + rx * Math.cos(i * Math.PI / 10), y + (ry || rx) * Math.sin(i * Math.PI / 10)]);
  const PAINTINGS = [
    { file: 'art/wave.jpg', w: 960, h: 645, title: 'The Great Wave', short: 'The Great Wave', by: 'by Hokusai, about 1831',
      about: 'The Great Wave, by Hokusai. A giant wave curls up on the left, like a claw. Three thin boats are caught in the rough sea. Far away, near the middle, is a small snowy mountain.',
      choices: ['A giant wave over small boats', 'A quiet garden with a tree', 'A night sky full of stars', 'A woman’s face'], answer: 0,
      parts: [
        { name: 'Pale sky', sound: 'wind', shapes: [all] },
        { name: 'Rough sea', sound: 'water', shapes: [[[0, .72], [.3, .6], [.48, .68], [.6, .76], [.75, .74], [.88, .58], [1, .4], [1, 1], [0, 1]]] },
        { name: 'The giant wave', sound: 'bigwave', shapes: [[[0, .4], [.1, .3], [.2, .15], [.33, .08], [.42, .1], [.5, .2], [.58, .32], [.57, .43], [.47, .38], [.41, .4], [.4, .5], [.46, .66], [.4, .62], [.33, .56], [.24, .68], [0, .75]]] },
        { name: 'Snowy mountain', sound: 'bells', shapes: [[[.57, .73], [.63, .62], [.66, .62], [.72, .73]]] },
        { name: 'A boat', sound: 'wood', shapes: [[[.03, .47], [.1, .58], [.23, .66], [.21, .74], [.1, .68], [.05, .58]], [[.4, .76], [.5, .84], [.64, .88], [.8, .84], [.82, .89], [.7, .95], [.52, .96], [.44, .88]], [[.7, .7], [.78, .64], [.9, .51], [.92, .55], [.84, .68], [.72, .76]]] }
      ] },
    { file: 'art/starry.jpg', w: 960, h: 760, title: 'The Starry Night', short: 'The Starry Night', by: 'by Vincent van Gogh, 1889',
      about: 'The Starry Night, by Vincent van Gogh. A blue night sky swirls like wind. Eleven stars glow, and a yellow moon shines at the top right. A tall dark tree stands on the left. A small village with a church sleeps below.',
      choices: ['A stormy sea', 'A village under a starry sky', 'A bowl of fruit', 'A busy street in the rain'], answer: 1,
      parts: [
        { name: 'Swirling sky', sound: 'wind', shapes: [all] },
        { name: 'Blue hills', sound: 'dark', pitch: 1.3, shapes: [[[0, .72], [.2, .76], [.37, .73], [.5, .68], [.65, .62], [.78, .64], [.9, .52], [1, .5], [1, .76], [0, .84]]] },
        { name: 'Trees and bushes', sound: 'leaves', shapes: [[[0, .82], [.14, .8], [.4, .8], [.72, .72], [1, .7], [1, 1], [0, 1]]] },
        { name: 'Sleeping village', sound: 'wood', shapes: [[[.4, .8], [.72, .8], [.88, .84], [.9, 1], [.45, 1]]] },
        { name: 'Church', sound: 'bells', shapes: [[[.48, .82], [.55, .8], [.555, .63], [.58, .63], [.59, .8], [.61, .88], [.48, .88]]] },
        { name: 'Tall dark tree', sound: 'heart', pitch: .8, shapes: [[[.19, .05], [.215, .27], [.24, .5], [.29, .6], [.38, .78], [.46, .93], [.46, 1], [.14, 1], [.13, .78], [.15, .3], [.185, .25]]] },
        { name: 'A star', sound: 'stars', shapes: [o(.107, .045, .05, .06), o(.233, .035, .035, .04), o(.345, .04, .042, .05), o(.415, .065, .035, .04), o(.61, .085, .055, .06), o(.236, .175, .045, .055), o(.705, .23, .05, .055), o(.327, .325, .04, .045), o(.046, .45, .035, .04), o(.134, .48, .04, .05), o(.355, .53, .07, .08)] },
        { name: 'The moon', sound: 'sun', shapes: [o(.905, .17, .1, .13)] }
      ] },
    { file: 'art/sunrise.jpg', w: 960, h: 745, title: 'Impression, Sunrise', short: 'a sunrise over the water', by: 'by Claude Monet, 1872',
      about: 'Impression, Sunrise, by Claude Monet. A small orange sun hangs in misty air. Its light makes a shaky orange line on calm water. Two little boats float on the left. Faint ships hide in the mist behind them.',
      choices: ['A horse in a field', 'A forest in the wind', 'A sunrise over calm water', 'A party with music'], answer: 2,
      parts: [
        { name: 'Misty sky', sound: 'wind', shapes: [all] },
        { name: 'Ships in the mist', sound: 'dark', pitch: 1.3, shapes: [[[.06, .4], [.12, .2], [.25, .12], [.35, .16], [.43, .4], [.42, .52], [.06, .52]]] },
        { name: 'Calm water', sound: 'water', shapes: [[[0, .52], [1, .52], [1, 1], [0, 1]]] },
        { name: 'Sunlight on the water', sound: 'soft', shapes: [[[.57, .52], [.65, .52], [.65, .92], [.57, .92]]] },
        { name: 'A little boat', sound: 'wood', shapes: [[[.23, .59], [.36, .59], [.36, .67], [.23, .67]], [[.41, .69], [.45, .64], [.48, .64], [.54, .7], [.54, .78], [.42, .8]]] },
        { name: 'The sun', sound: 'sun', shapes: [o(.608, .31, .055, .07)] }
      ] },
    { file: 'art/pearl.jpg', w: 960, h: 1137, title: 'Girl with a Pearl Earring', short: 'Girl with a Pearl Earring', by: 'by Johannes Vermeer, about 1665',
      about: 'Girl with a Pearl Earring, by Johannes Vermeer. A young woman looks back at you over her shoulder. She wears a blue and yellow headscarf and a brown coat. A pearl shines at her ear. Everything behind her is dark.',
      choices: ['A sunny beach', 'A city at night', 'A garden full of birds', 'A person against the dark'], answer: 3,
      parts: [
        { name: 'Darkness', sound: 'dark', shapes: [all] },
        { name: 'Brown coat', sound: 'wood', shapes: [[[.3, 1], [.4, .8], [.45, .69], [.6, .6], [.76, .6], [.8, .78], [.88, .85], [.92, 1]]] },
        { name: 'White collar', sound: 'soft', shapes: [[[.44, .7], [.47, .64], [.6, .57], [.76, .555], [.76, .6], [.6, .63], [.5, .68]]] },
        { name: 'Yellow scarf', sound: 'bells', shapes: [[[.52, .16], [.58, .115], [.68, .12], [.78, .2], [.85, .34], [.93, .6], [.95, .75], [.86, .8], [.78, .8], [.77, .6], [.74, .3], [.64, .19]]] },
        { name: 'Blue headscarf', sound: 'grass', shapes: [[[.33, .29], [.37, .22], [.47, .17], [.6, .175], [.7, .23], [.745, .33], [.74, .43], [.68, .475], [.6, .4], [.5, .32], [.4, .285]]] },
        { name: 'Her face', sound: 'voice', shapes: [[[.33, .3], [.4, .285], [.5, .32], [.6, .4], [.64, .46], [.6, .52], [.58, .57], [.48, .62], [.42, .6], [.35, .54], [.31, .42]]] },
        { name: 'The pearl', sound: 'stars', shapes: [o(.625, .54, .045, .04)] }
      ] }
  ];
  if (typeof module !== 'undefined') module.exports = PAINTINGS; else root.PAINTINGS = PAINTINGS;
})(this);
