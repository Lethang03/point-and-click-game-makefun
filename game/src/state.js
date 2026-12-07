// Game state: flags, inventory and dialogue for Emberwick.
// One object holds everything the scenes read and write, so a scene can
// remember what the player did (the NPCs' lines change on these flags).

export function createState() {
  return {
    scene: 'title', // title | square | garden | ending
    started: false,
    muted: false,
    time: 0, // seconds since the game started (drives fireflies, glow, stars)
    clicks: 0,
    puzzlesSolved: 0,
    startStamp: 0,
    endStamp: 0,

    // Mira, the player character.
    mira: { x: 640, y: 600, tx: 640, ty: 600, walking: false, facing: 1, bob: 0, speed: 200 },

    // Inventory: item ids in order. The strip always shows what Mira carries.
    inventory: [],
    selectedItem: null, // item id the player picked up to use on something

    // Dialogue: a queue of {speaker, text}; the bar shows the head of it.
    dialogue: [],
    dialogueOpen: false,

    // Story flags — the NPCs remember these.
    flags: {
      metBram: false,
      catFound: false,
      broomGiven: false,
      kiteDown: false,
      stringGot: false,
      bucketUp: false,
      keyGot: false,
      gateOpen: false,
      metTobin: false,
      jarGot: false,
      chimeRung: false,
      firefliesCaught: false,
      lanternsLit: [false, false, false],
      roseSmelled: false,
      won: false,
    },

    // The cat hides behind the well once Bram mentions her.
    cat: { x: 300, y: 585, visible: false, found: false },

    // Ending-scene fireworks.
    fireworks: [],
    fireworkTimer: 0,

    // Help overlay.
    helpOpen: false,
  };
}

// Item catalogue: id, display name and a one-line description.
export const ITEMS = {
  broom: { name: 'Long broom', desc: 'Bram\u2019s broom — long enough to reach the kite.' },
  string: { name: 'Kite string', desc: 'Strong waxed string, wound tight around the kite.' },
  key: { name: 'Brass key', desc: 'A small brass key, cold from the bottom of the well.' },
  jar: { name: 'Glass jar', desc: 'An empty jam jar with a loose lid. It smells of honey.' },
  fireflies: { name: 'Jar of fireflies', desc: 'A jar full of sleepy fireflies, glowing soft green-gold.' },
};

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}
