// Dialogue: a queue of spoken lines shown in the bar above the inventory.
// NPC lines change with the story flags, so the characters remember what
// the player did — Bram after the cat is found, Tobin after the chime.

import { playClick } from './audio.js';
import { giveItem } from './state.js';

// Queue lines; the first shows at once, the rest follow on click or key.
export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  state.dialogueOpen = true;
}

export function sayMany(state, lines) {
  for (const [speaker, text] of lines) say(state, speaker, text);
}

export function advanceDialogue(state) {
  if (!state.dialogueOpen) return false;
  state.dialogue.shift();
  playClick();
  if (state.dialogue.length === 0) state.dialogueOpen = false;
  return true;
}

export function currentLine(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

// ---- Scripted lines, one function per conversation ----

export function bramGreeting(state) {
  const f = state.flags;
  if (!f.metBram) {
    f.metBram = true;
    sayMany(state, [
      ['Bram', '\u2018Mira! The parade starts at moonrise, and my Miso has run off again.\u2019'],
      ['Bram', '\u2018She was last seen by the old well — orange, stubborn, and far too clever.\u2019'],
      ['Mira', '\u2018I\u2019ll find her, Bram. I still need your long broom for the kite, mind.\u2019'],
      ['Bram', '\u2018Bring Miso home and the broom is yours, lantern-keeper.\u2019'],
    ]);
    state.cat.visible = true;
  } else if (f.catFound && !f.broomGiven) {
    f.broomGiven = true;
    state.puzzlesSolved += 1;
    sayMany(state, [
      ['Bram', '\u2018Miso! You found her! Come here, you little rascal.\u2019'],
      ['Bram', '\u2018A promise is a promise — take the broom. That kite of yours is still up the oak, isn\u2019t it?\u2019'],
      ['Mira', '\u2018Thank you, Bram. One kite, coming down.\u2019'],
    ]);
    giveItem(state, 'broom');
  } else if (f.broomGiven && !f.kiteDown) {
    say(state, 'Bram', '\u2018The kite is tangled high in the oak. A long broom should reach it — give it a good poke.\u2019');
  } else if (f.kiteDown && !f.keyGot) {
    say(state, 'Bram', '\u2018Kite string is strong stuff. Strong enough to haul a bucket, I\u2019d wager.\u2019');
  } else if (f.keyGot && !f.gateOpen) {
    say(state, 'Bram', '\u2018The garden gate? The brass key from the well opens it. Tobin is waiting in there, I expect.\u2019');
  } else {
    say(state, 'Bram', '\u2018The buns are selling fast tonight. Light those lanterns, Mira — the parade waits for no one!\u2019');
  }
}

export function tobinGreeting(state) {
  const f = state.flags;
  if (!f.metTobin) {
    f.metTobin = true;
    sayMany(state, [
      ['Tobin', '\u2018Evening, Mira. Three dark lanterns and moonrise coming — you\u2019ve cut it fine.\u2019'],
      ['Tobin', '\u2018The lanterns drink firefly light, and fireflies only dance to the chime\u2019s song. Ring it, and they\u2019ll come.\u2019'],
      ['Mira', '\u2018And then? I can\u2019t carry fireflies in my pockets.\u2019'],
      ['Tobin', '\u2018Ha! Take the jar from the bench. Catch them quick, before the song fades.\u2019'],
    ]);
    giveItem(state, 'jar');
  } else if (f.metTobin && !f.chimeRung) {
    say(state, 'Tobin', '\u2018Ring the wind chime first — the fireflies won\u2019t show themselves for anything less than that song.\u2019');
  } else if (f.chimeRung && !f.firefliesCaught) {
    say(state, 'Tobin', '\u2018There they are! The jar, Mira — scoop them up before the song fades!\u2019');
  } else if (f.firefliesCaught && !f.won) {
    say(state, 'Tobin', '\u2018Now the lanterns, one by one. Hold the jar close and they\u2019ll drink the light.\u2019');
  } else {
    say(state, 'Tobin', '\u2018Beautiful. Fifty years I\u2019ve kept this garden, and it never looked finer.\u2019');
  }
}

export function miraThought(state, text) {
  say(state, 'Mira', text);
}
