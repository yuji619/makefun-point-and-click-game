// shots.js — deterministic states for screenshots: ?shot=start|play|lamp|end&seed=1.
// The game renders these states on load with no clicks needed, so a screenshot is a real
// render of the game's own code. `seed` only places stars, rain and waves.

import { LINES } from './dialogue.js';

export function applyShot(game, shot, seed) {
  game.seed = seed;
  if (shot === 'start') {
    game.toTitle();
    return;
  }
  if (shot === 'play') {
    // Mid-game in the cottage: oil and matches already pocketed, logbook read, cat petted.
    game.newGame();
    game.inventory.add('oil');
    game.inventory.add('matches');
    game.setFlag('gotOil');
    game.setFlag('gotMatches');
    game.setFlag('readLog');
    game.setFlag('pettedCat');
    game.say('煤球蹭了蹭你的手，呼噜呼噜的。它好像知道今晚有大事。');
    game.goTo('cottage');
    return;
  }
  if (shot === 'lamp') {
    // In the lamp room, lens cleaned and oil filled: one match away from the light.
    game.newGame();
    for (const id of ['oil', 'matches', 'key', 'cloth']) game.inventory.add(id);
    game.setFlag('gotOil');
    game.setFlag('gotMatches');
    game.setFlag('gotKey');
    game.setFlag('gotCloth');
    game.setFlag('readLog');
    game.setFlag('doorUnlocked');
    game.setFlag('lensClean');
    game.setFlag('oilFilled');
    game.say('透镜擦得锃亮，油也倒满了。只差一根火柴——点火吧。');
    game.goTo('lamp');
    return;
  }
  if (shot === 'end') {
    // The ending: lamp lit, beam turning, ship safe at dawn.
    game.newGame();
    for (const id of ['oil', 'matches', 'key', 'cloth']) game.inventory.add(id);
    game.setFlag('gotOil');
    game.setFlag('gotMatches');
    game.setFlag('gotKey');
    game.setFlag('gotCloth');
    game.setFlag('readLog');
    game.setFlag('doorUnlocked');
    game.setFlag('lensClean');
    game.setFlag('oilFilled');
    game.setFlag('lampLit');
    game.setFlag('crankTurned');
    game.steps = 14;
    game.matches = 2;
    game.goTo('ending');
    game.say(LINES.ending);
    return;
  }
  if (shot === 'cliff') {
    // On the cliff path at night, door still locked, cloth on its hook (test state).
    game.newGame();
    for (const id of ['oil', 'matches', 'key']) game.inventory.add(id);
    game.setFlag('gotOil');
    game.setFlag('gotMatches');
    game.setFlag('gotKey');
    game.setFlag('readLog');
    game.say('雨打在脸上。灯塔高高地立着，大门紧闭，门上挂着一块擦透镜的布。');
    game.goTo('cliff');
    return;
  }
  game.toTitle();
}
