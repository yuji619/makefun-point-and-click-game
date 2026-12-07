// hotspots.js — what you can click in each scene: where it is, what it says, what it does.
// A hotspot is { id, label, rect:[x,y,w,h], when(state), act(game) }.
// `when` hides a hotspot once its job is done, so the scene stays honest about what is left.

import { LINES } from './dialogue.js';

function rect(x, y, w, h) {
  return { x, y, w, h };
}

export function hotspotsFor(scene, state) {
  const taken = (flag) => state.flags[flag];
  switch (scene) {
    case 'cottage':
      return [
        {
          id: 'oil', label: '煤油罐', rect: rect(500, 60, 120, 110),
          when: () => !taken('gotOil'),
          act(g) { g.takeItem('oil', 'gotOil', LINES.gotOil); },
        },
        {
          id: 'matches', label: '火柴盒', rect: rect(700, 340, 110, 60),
          when: () => !taken('gotMatches'),
          act(g) { g.takeItem('matches', 'gotMatches', LINES.gotMatches); },
        },
        {
          id: 'logbook', label: '航海日志', rect: rect(450, 310, 160, 80),
          when: () => true,
          act(g) {
            g.sound.pageTurn();
            if (!taken('readLog')) {
              g.setFlag('readLog');
              g.say(LINES.logbook);
            } else {
              g.say(LINES.logbookAgain);
            }
          },
        },
        {
          id: 'drawer', label: '写字台抽屉', rect: rect(550, 390, 120, 100),
          when: () => !taken('gotKey'),
          act(g) {
            if (!taken('readLog')) {
              g.say('抽屉卡住了。里面好像有什么……先看看桌上的航海日志吧。');
              return;
            }
            g.sound.unlock();
            g.takeItem('key', 'gotKey', LINES.drawerLocked + ' ' + LINES.gotKey);
          },
        },
        {
          id: 'cat', label: '猫 · 煤球', rect: rect(820, 520, 130, 90),
          when: () => true,
          act(g) {
            g.sound.catPurr();
            if (!taken('pettedCat')) {
              g.setFlag('pettedCat');
              g.say(LINES.catFirst);
            } else {
              g.say(LINES.catAgain);
            }
          },
        },
        {
          id: 'door', label: '通往悬崖', rect: rect(1170, 200, 110, 280),
          when: () => true,
          act(g) {
            g.sound.doorCreak();
            g.say(LINES.doorToCliff);
            g.goTo('cliff');
          },
        },
      ];
    case 'cliff':
      return [
        {
          id: 'door', label: '灯塔大门', rect: rect(820, 460, 120, 140),
          when: () => true,
          act(g) {
            if (g.inventory.has('key')) {
              g.sound.unlock();
              g.sound.doorCreak();
              g.setFlag('doorUnlocked');
              g.say(LINES.doorUnlocked);
              g.goTo('lamp');
            } else {
              g.say(LINES.doorLocked);
            }
          },
        },
        {
          id: 'cloth', label: '镜头布', rect: rect(760, 470, 70, 80),
          when: () => !taken('gotCloth'),
          act(g) { g.takeItem('cloth', 'gotCloth', LINES.gotCloth); },
        },
        {
          id: 'lantern', label: '路灯', rect: rect(440, 420, 60, 90),
          when: () => true,
          act(g) { g.say('路灯在风里摇晃，光晕一圈一圈地荡。灯塔的灯，才是船要找的那盏。'); },
        },
        {
          id: 'ship', label: '海上的船', rect: rect(1020, 500, 180, 70),
          when: () => true,
          act(g) { g.say('海燕号在雨里等着。它的灯一明一暗，像在问：灯塔，你还在吗？'); },
        },
        {
          id: 'back', label: '回小屋', rect: rect(80, 620, 220, 70),
          when: () => true,
          act(g) { g.goTo('cottage'); },
        },
      ];
    case 'lamp':
      return [
        {
          // The lamp assembly (flame + brass base) sits at the lens's heart, so it is
          // checked before the lens: a click on the middle of the glass means the lamp.
          id: 'lamp', label: '油灯', rect: rect(600, 280, 80, 120),
          when: () => true,
          act(g) { g.tryLightLamp(); },
        },
        {
          id: 'lens', label: '透镜', rect: rect(490, 180, 300, 300),
          when: () => true,
          act(g) {
            if (!taken('lensClean')) {
              if (g.inventory.has('cloth')) {
                g.setFlag('lensClean');
                g.sound.pickup();
                g.say(LINES.lensCleaned);
              } else {
                g.say(LINES.lensDirty);
              }
            } else if (!taken('lampLit')) {
              g.say('透镜擦得锃亮。现在，倒油，点火。');
            } else {
              g.say('透镜亮得能照见自己的影子。摇动曲柄，让光转起来。');
            }
          },
        },
        {
          id: 'crank', label: '曲柄', rect: rect(990, 410, 140, 140),
          when: () => true,
          act(g) {
            if (!taken('lampLit')) { g.say(LINES.crankBeforeLit); return; }
            if (!taken('lensClean')) { g.say(LINES.crankDim); return; }
            g.setFlag('crankTurned');
            g.sound.lampLit();
            g.win();
          },
        },
        {
          id: 'stairs', label: '下楼', rect: rect(50, 560, 170, 110),
          when: () => true,
          act(g) { g.goTo('cliff'); },
        },
      ];
    default:
      return [];
  }
}
