// main.js — the game itself: state, the render loop, clicks, hover, keyboard and the HUD.
// The canvas paints the scene; the HUD (objective, matches, dialogue, inventory) is DOM.

import { CANVAS_W, CANVAS_H, SCENES, ITEMS, MATCHES_START } from './config.js';
import { LINES, OBJECTIVES } from './dialogue.js';
import { Inventory, itemIcon } from './inventory.js';
import { SoundEngine } from './audio.js';
import { hotspotsFor } from './hotspots.js';
import { paintTitle, paintCottage, paintCliff, paintLamp, paintEnding } from './scenes.js';
import { applyShot } from './shots.js';

const PAINTERS = {
  [SCENES.TITLE]: paintTitle,
  [SCENES.COTTAGE]: paintCottage,
  [SCENES.CLIFF]: paintCliff,
  [SCENES.LAMP]: paintLamp,
  [SCENES.ENDING]: paintEnding,
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundEngine();
    this.inventory = new Inventory();
    this.seed = 1;
    this.time = 0;
    this.lastTick = performance.now();
    this.hovered = null; // hovered hotspot id
    this.focusIndex = -1; // keyboard-focused hotspot index
    this.failed = false;
    // Bind the HUD first: newGame() renders it, so its elements must exist already.
    this.bindInput();
    this.bindHud();
    this.newGame();
    requestAnimationFrame((t) => this.loop(t));
  }

  newGame() {
    this.scene = SCENES.TITLE;
    this.inventory = new Inventory();
    this.flags = {};
    this.matches = MATCHES_START;
    this.steps = 0;
    this.failed = false;
    this.dialogue = LINES.intro;
    this.objective = OBJECTIVES.cottage;
    this.time = 0;
    this.hovered = null;
    this.focusIndex = -1;
    this.renderHud();
  }

  toTitle() {
    this.newGame();
    this.scene = SCENES.TITLE;
    this.dialogue = LINES.intro;
    this.renderHud();
  }

  setFlag(name) {
    this.flags[name] = true;
  }

  say(text) {
    this.dialogue = text;
    this.renderHud();
  }

  step() {
    this.steps += 1;
    this.renderHud();
  }

  goTo(scene) {
    this.scene = scene;
    this.hovered = null;
    this.focusIndex = -1;
    if (scene === SCENES.COTTAGE) this.objective = OBJECTIVES.cottage;
    if (scene === SCENES.CLIFF) this.objective = OBJECTIVES.cliff;
    if (scene === SCENES.LAMP) this.objective = OBJECTIVES.lamp;
    if (scene === SCENES.ENDING) this.objective = OBJECTIVES.ending;
    this.step();
  }

  takeItem(id, flag, line) {
    this.inventory.add(id);
    this.setFlag(flag);
    this.sound.pickup();
    this.say(line);
    this.step();
  }

  // The lamp puzzle: oil first, then a match; a dry wick burns a match for nothing.
  tryLightLamp() {
    if (this.flags.lampLit) {
      this.say('灯已经亮着了，火苗稳稳的。现在摇动曲柄。');
      return;
    }
    if (!this.flags.oilFilled) {
      if (this.inventory.has('oil')) {
        this.setFlag('oilFilled');
        this.sound.pickup();
        this.say(LINES.oilFilled);
        this.step();
        return;
      }
      this.burnMatch(LINES.lightNoOil);
      return;
    }
    if (this.matches <= 0) {
      this.say(LINES.lightNoMatches);
      return;
    }
    this.sound.matchStrike();
    this.matches -= 1;
    this.setFlag('lampLit');
    this.sound.lampLit();
    this.say(LINES.lampLit);
    this.step();
  }

  burnMatch(line) {
    this.matches -= 1;
    this.sound.matchStrike();
    this.sound.fail();
    this.say(line);
    if (this.matches <= 0 && !this.flags.lampLit) this.fail();
    this.step();
  }

  fail() {
    this.failed = true;
    this.say(LINES.failBody);
    this.renderHud();
  }

  win() {
    this.sound.dawn();
    this.say(LINES.ending);
    this.scene = SCENES.ENDING;
    this.objective = OBJECTIVES.ending;
    this.step();
  }

  restart() {
    this.newGame();
    this.scene = SCENES.COTTAGE;
    this.say(LINES.cottageFirst);
  }

  // --- Input: mouse + keyboard. Tab cycles hotspots, Enter uses one, 1-4 pick an item. ---
  bindInput() {
    this.canvas.addEventListener('click', (e) => {
      this.sound.ensure();
      const pos = this.eventPos(e);
      if (this.failed) {
        // The fail overlay promises "click to try again": any click restarts.
        this.sound.click();
        this.restart();
        return;
      }
      if (this.scene === SCENES.TITLE) {
        this.sound.click();
        this.scene = SCENES.COTTAGE;
        this.say(LINES.cottageFirst);
        this.step();
        return;
      }
      if (this.scene === SCENES.ENDING) {
        this.sound.click();
        this.restart();
        return;
      }
      const hs = this.visibleHotspots();
      for (const h of hs) {
        if (this.inRect(pos, h.rect)) {
          this.sound.click();
          h.act(this);
          return;
        }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const pos = this.eventPos(e);
      const hs = this.visibleHotspots();
      const hit = hs.find((h) => this.inRect(pos, h.rect));
      const id = hit ? hit.id : null;
      if (id !== this.hovered) {
        this.hovered = id;
        if (id) this.sound.hover();
        this.canvas.style.cursor = id ? 'pointer' : 'default';
        this.renderHud();
      }
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hovered = null;
      this.canvas.style.cursor = 'default';
      this.renderHud();
    });

    window.addEventListener('keydown', (e) => {
      this.sound.ensure();
      if (e.key === 'Tab') {
        e.preventDefault();
        const hs = this.visibleHotspots();
        if (hs.length === 0) return;
        this.focusIndex = (this.focusIndex + (e.shiftKey ? hs.length - 1 : 1)) % hs.length;
        this.hovered = hs[this.focusIndex].id;
        this.renderHud();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.scene === SCENES.TITLE || this.scene === SCENES.ENDING) {
          this.canvas.dispatchEvent(new MouseEvent('click', { clientX: 0, clientY: 0 }));
          return;
        }
        const hs = this.visibleHotspots();
        const idx = this.focusIndex >= 0 ? this.focusIndex : 0;
        if (hs[idx]) {
          this.sound.click();
          hs[idx].act(this);
        }
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        const id = this.inventory.items[Number(e.key) - 1];
        if (id) {
          this.inventory.select(id);
          this.say(`${ITEMS[id].name}：${ITEMS[id].desc}`);
        }
        return;
      }
      if (e.key === 'Escape') {
        this.inventory.clearSelection();
        this.renderHud();
      }
      if (e.key.toLowerCase() === 'm') {
        this.sound.setMuted(!this.sound.muted);
        this.renderHud();
      }
    });
  }

  eventPos(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * CANVAS_W,
      y: ((e.clientY - r.top) / r.height) * CANVAS_H,
    };
  }

  inRect(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  visibleHotspots() {
    if (this.scene === SCENES.TITLE || this.scene === SCENES.ENDING) return [];
    return hotspotsFor(this.scene, { flags: this.flags }).filter((h) => h.when());
  }

  // --- HUD: objective bar, match count, dialogue line, inventory strip. ---
  bindHud() {
    this.elObjective = document.getElementById('objective');
    this.elSteps = document.getElementById('steps');
    this.elMatches = document.getElementById('matches');
    this.elDialogue = document.getElementById('dialogue');
    this.elInventory = document.getElementById('inventory');
    this.elHint = document.getElementById('hint');
    this.elMute = document.getElementById('mute');
    this.elMute.addEventListener('click', () => {
      this.sound.ensure();
      this.sound.setMuted(!this.sound.muted);
      this.renderHud();
    });
    this.elInventory.addEventListener('click', (e) => {
      const slot = e.target.closest('[data-item]');
      if (!slot) return;
      this.sound.ensure();
      this.sound.click();
      const id = slot.dataset.item;
      this.inventory.select(id);
      this.say(`${ITEMS[id].name}：${ITEMS[id].desc}`);
    });
  }

  hintFor() {
    if (this.scene === SCENES.ENDING) return '';
    if (!this.flags.gotOil || !this.flags.gotMatches) return LINES.hintOil;
    if (!this.flags.gotKey) return LINES.hintKey;
    if (this.scene === SCENES.COTTAGE) return LINES.hintCliff;
    if (this.scene === SCENES.CLIFF && !this.flags.gotCloth) return LINES.hintCloth;
    if (this.scene === SCENES.CLIFF) return LINES.hintLamp;
    if (this.scene === SCENES.LAMP) return LINES.hintLamp;
    return '';
  }

  renderHud() {
    const showHud = this.scene !== SCENES.TITLE;
    document.getElementById('hud').classList.toggle('hidden', !showHud);
    document.getElementById('dialogue-bar').classList.toggle('hidden', !showHud);
    document.getElementById('inventory-bar').classList.toggle('hidden', !showHud);
    this.elObjective.textContent = `目标：${this.objective}`;
    this.elSteps.textContent = `步数 ${this.steps}`;
    this.elMatches.textContent = `火柴 ${'🔥'.repeat(Math.max(0, this.matches))}${'·'.repeat(Math.max(0, MATCHES_START - this.matches))}`;
    this.elDialogue.textContent = this.dialogue;
    this.elHint.textContent = this.hintFor();
    this.elMute.textContent = this.sound.muted ? '🔇 静音' : '🔊 声音';
    // Inventory slots.
    const slots = [];
    for (const id of this.inventory.items) {
      const sel = this.inventory.selected === id ? ' selected' : '';
      slots.push(`<button class="slot${sel}" data-item="${id}" title="${ITEMS[id].name}">${itemIcon(id, 46)}<span>${ITEMS[id].name}</span></button>`);
    }
    for (let i = slots.length; i < 4; i++) slots.push('<div class="slot empty"></div>');
    this.elInventory.innerHTML = slots.join('');
    // Hovered / focused hotspot label.
    const hs = this.visibleHotspots();
    const active = hs.find((h) => h.id === this.hovered);
    const label = document.getElementById('hotspot-label');
    if (active) {
      const r = active.rect;
      label.style.display = 'block';
      label.style.left = `${(r.x / CANVAS_W) * 100}%`;
      label.style.top = `${(r.y / CANVAS_H) * 100}%`;
      label.textContent = active.label;
    } else {
      label.style.display = 'none';
    }
  }

  // --- The frame loop: paint the scene, then a soft pulse on the hovered hotspot. ---
  loop(now) {
    const dt = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    this.time += dt;
    const paint = PAINTERS[this.scene] || paintTitle;
    paint(this.ctx, this.time, this.seed, this);
    // Hover pulse: a gentle ring so a hotspot reads as usable.
    const hs = this.visibleHotspots();
    const active = hs.find((h) => h.id === this.hovered);
    if (active) {
      const r = active.rect;
      const pulse = 0.5 + Math.sin(this.time * 4) * 0.25;
      this.ctx.save();
      this.ctx.strokeStyle = `rgba(255,233,168,${pulse})`;
      this.ctx.lineWidth = 3;
      this.ctx.setLineDash([8, 6]);
      this.ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      this.ctx.restore();
    }
    // Fail overlay.
    if (this.failed) {
      this.ctx.fillStyle = 'rgba(10,8,16,0.72)';
      this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = '#fff3d6';
      this.ctx.font = 'bold 52px Georgia, "Songti SC", serif';
      this.ctx.fillText(LINES.failTitle, CANVAS_W / 2, 300);
      this.ctx.font = '20px Georgia, "Songti SC", serif';
      this.ctx.fillStyle = '#ffd9a0';
      this.ctx.fillText(LINES.failBody, CANVAS_W / 2, 350);
      const pulse = 0.65 + Math.sin(this.time * 2.4) * 0.35;
      this.ctx.globalAlpha = pulse;
      this.ctx.fillStyle = '#fff3d6';
      this.ctx.font = 'bold 24px Georgia, "Songti SC", serif';
      this.ctx.fillText('— 点击再试一次 —', CANVAS_W / 2, 430);
      this.ctx.globalAlpha = 1;
      this.ctx.textAlign = 'left';
    }
    requestAnimationFrame((t) => this.loop(t));
  }
}

// Boot: read ?shot= and ?seed=, build the game, drop into the requested state.
const params = new URLSearchParams(location.search);
const canvas = document.getElementById('game');
const game = new Game(canvas);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;
if (shot) {
  applyShot(game, shot, seed);
} else {
  game.seed = seed;
}
window.__game = game;
