import Phaser from 'phaser';
import { AGENTS, agentById } from '../agents.js';
import { buildTextures, ANCHOR, CHAR_ORIGIN, CLOCK, FONT, SS } from './textures.js';
import { NavGrid } from './path.js';
import { emit, on } from '../store.js';
import { TILE, WORLD_W, WORLD_H, SCREEN_W, SCREEN_H, PAD, HALF_W, HALF_H, toScreen, toWorld, screenDirToWorld, depthOf } from './iso.js';
import { FOOTPRINT, PROPS, SPAWN, NAV_CELL, NAV_PAD, agentSpots, buildBlocks } from './layout.js';

const SPEED = 118; // satuan logis per detik
const TALK_RADIUS = 34;
const TOP = 100_000; // kedalaman untuk label yang selalu di atas

const isTyping = () => {
  const el = document.activeElement;
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');
};

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('office');
    this.agentObjs = new Map();
    this.path = null;
    this.pendingOpen = null;
    this.near = undefined;
    this.panelOpen = false;
    this.pos = { x: SPAWN.x * TILE, y: SPAWN.y * TILE }; // posisi logis pemain
  }

  create() {
    buildTextures(this, AGENTS);

    this.add.image(0, 0, 'room').setOrigin(0, 0).setScale(1 / SS).setDepth(-TOP);
    this.clockHand = this.add.graphics().setDepth(-TOP + 1);

    PROPS.forEach((p) => this.propImage(p.key, p.at[0], p.at[1]));
    AGENTS.forEach((a) => this.placeAgent(a));
    this.createPlayer();

    this.nav = new NavGrid(WORLD_W, WORLD_H, NAV_CELL, buildBlocks(AGENTS), NAV_PAD);
    this.setupInput();

    on('agent-status', ({ id, status }) => this.setAgentStatus(id, status));
    on('go-to-agent', (id) => this.walkToAgent(id, true));
    on('panel-opened', () => (this.panelOpen = true));
    on('panel-closed', () => (this.panelOpen = false));

    this.cameras.main.setBackgroundColor('#13111a');
    this.fitCamera();
    this.scale.on('resize', () => this.fitCamera());
    this.cameras.main.fadeIn(500, 19, 17, 26);
    emit('scene-ready');
  }

  /** Layar lebar: seluruh kantor terlihat. Layar sempit (HP): zoom lebih dekat dan kamera mengikuti pemain. */
  fitCamera() {
    const cam = this.cameras.main;
    const dpr = this.registry.get('dpr') ?? 1; // kanvas dirender pada kerapatan piksel layar
    const width = this.scale.gameSize.width / dpr;
    const height = this.scale.gameSize.height / dpr;
    if (!width || !height) return;
    cam.setViewport(0, 0, width * dpr, height * dpr);
    const cw = SCREEN_W - PAD * 2 + 28; // isi ruangan tanpa tepi kosong
    const ch = SCREEN_H - PAD * 2 + 28;
    const fit = Math.min(width / cw, height / ch);
    if (fit >= 0.56) {
      cam.stopFollow();
      cam.removeBounds();
      cam.setZoom(Math.min(fit, 1.75) * dpr);
      cam.centerOn(SCREEN_W / 2, SCREEN_H / 2);
    } else {
      cam.setZoom(Phaser.Math.Clamp(height / (ch * 0.9), fit, 0.74) * dpr);
      cam.setBounds(0, 0, SCREEN_W, SCREEN_H);
      cam.startFollow(this.player, true, 0.15, 0.15);
    }
  }

  /* ---------------------------------------------------------------- ruangan */

  /** Pasang gambar perabot dengan sudut belakang tapaknya di (tx, ty) ubin. */
  propImage(key, tx, ty, shape = key) {
    const a = ANCHOR[key];
    const s = toScreen(tx * TILE, ty * TILE);
    const f = FOOTPRINT[shape];
    return this.add
      .image(s.x, s.y, key)
      .setOrigin(a.ox / a.w, a.oy / a.h)
      .setScale(1 / SS)
      .setDepth(depthOf((tx + f.w / 2) * TILE, (ty + f.d / 2) * TILE));
  }

  /* ---------------------------------------------------------------- agen */

  nameTag(text, { active = true } = {}) {
    const c = this.add.container(0, 0);
    const t = this.add
      .text(0, 0, text, { fontFamily: FONT, fontSize: '12px', fontStyle: '700', color: active ? '#16141c' : '#4b4658', resolution: 3 })
      .setOrigin(0, 0.5);
    const w = t.width + 30;
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.22).fillRoundedRect(-w / 2 + 1, -10, w, 23, 11.5);
    bg.fillStyle(active ? 0xffffff : 0xb9b5c6, active ? 0.97 : 0.8).fillRoundedRect(-w / 2, -11.5, w, 23, 11.5);
    const d = this.add.graphics();
    t.setX(-w / 2 + 21);
    c.add([bg, d, t]);
    c.dot = d;
    c.dotX = -w / 2 + 11.5;
    c.setDepth(TOP);
    return c;
  }

  setTagDot(tag, color, hollow = false) {
    tag.dot.clear();
    if (hollow) tag.dot.lineStyle(2, color).strokeCircle(tag.dotX, 0, 3.6);
    else tag.dot.fillStyle(color).fillCircle(tag.dotX, 0, 4.2);
  }

  placeAgent(a) {
    const { x: dx, y: dy } = a.desk;
    // meja + cahaya layar saat bekerja
    const desk = this.propImage(a.active ? 'desk' : 'desk-off', dx, dy, 'desk');
    const glow = this.propImage('desk-glow', dx, dy, 'desk').setAlpha(0);
    glow.setDepth(desk.depth + 0.01);

    // agen berdiri di ujung kiri meja
    const spots = agentSpots(a);
    const { x: nx, y: ny } = spots.npc;
    const ns = toScreen(nx, ny);
    const npc = this.add
      .sprite(ns.x, ns.y, `agent-${a.id}-0`)
      .setOrigin(CHAR_ORIGIN.x, CHAR_ORIGIN.y)
      .setScale(1 / SS)
      .setDepth(depthOf(nx, ny));
    if (!a.active) {
      npc.setAlpha(0.5);
      desk.setAlpha(0.8);
    }

    const tag = this.nameTag(a.name, { active: a.active });
    tag.setPosition(ns.x, ns.y - 86);
    const icon = this.add
      .image(ns.x, ns.y - 124, `icon-${a.id}`)
      .setScale(1 / SS)
      .setDepth(TOP)
      .setAlpha(a.active ? 1 : 0.6);
    this.tweens.add({ targets: icon, y: ns.y - 129, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: npc, scaleY: (1 / SS) * 1.025, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // gelembung status melayang di atas monitor
    const ds = toScreen(spots.center.x, spots.center.y);
    const bubbleAt = { x: ds.x - 18, y: ds.y - 104 };
    const bubble = this.add.container(bubbleAt.x, bubbleAt.y).setDepth(TOP + 1).setVisible(false);
    const bubbleBg = this.add.graphics();
    const bubbleText = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '11.5px', fontStyle: '700', color: '#16141c', resolution: 3 }).setOrigin(0, 0.5);
    bubble.add([bubbleBg, bubbleText]);

    this.anims.create({
      key: `agent-${a.id}-work`,
      frames: [{ key: `agent-${a.id}-1` }, { key: `agent-${a.id}-2` }],
      frameRate: 7,
      repeat: -1,
    });

    // area klik: agen + mejanya
    const hit = this.add.zone(ds.x - 26, ds.y - 34, 190, 132).setInteractive({ useHandCursor: true });
    hit.setData('agentId', a.id);

    const { front } = spots;
    this.agentObjs.set(a.id, { a, npc, desk, glow, tag, icon, bubble, bubbleAt, bubbleBg, bubbleText, front, spark: { x: ds.x, y: ds.y - 70 } });
  }

  showBubble(o, text, bg) {
    o.bubbleText.setText(text);
    const w = o.bubbleText.width + 18;
    o.bubbleBg.clear();
    o.bubbleBg.fillStyle(0x000000, 0.2).fillRoundedRect(-8, -10, w, 24, 9);
    o.bubbleBg.fillStyle(bg).fillRoundedRect(-9, -12, w, 24, 9).fillTriangle(0, 10, 12, 10, 2, 19);
    o.bubbleText.setX(0);
    o.bubble.setVisible(true).setAlpha(1).setScale(0.6).setPosition(o.bubbleAt.x, o.bubbleAt.y);
    this.tweens.add({ targets: o.bubble, scale: 1, duration: 220, ease: 'Back.out' });
  }

  setAgentStatus(id, status) {
    const o = this.agentObjs.get(id);
    if (!o) return;
    o.workTween?.remove();
    o.dotsTimer?.remove();
    o.glow.setAlpha(0);
    if (status === 'working') {
      o.npc.play(`agent-${id}-work`);
      this.setTagDot(o.tag, 0xf59e0b);
      let n = 0;
      this.showBubble(o, '⚙️ mengerjakan', 0xffe2a8);
      o.dotsTimer = this.time.addEvent({
        delay: 400,
        loop: true,
        callback: () => {
          n = (n + 1) % 4;
          o.bubbleText.setText('⚙️ mengerjakan' + '.'.repeat(n));
        },
      });
      o.workTween = this.tweens.add({ targets: o.glow, alpha: 0.6, duration: 300, yoyo: true, repeat: -1 });
    } else {
      o.npc.stop().setTexture(`agent-${id}-0`);
      if (status === 'done') {
        this.setTagDot(o.tag, 0x3b82f6);
        this.showBubble(o, '✅ selesai!', 0xc9f7e1);
        o.workTween = this.tweens.add({ targets: o.bubble, y: o.bubbleAt.y - 6, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.sparkle(o.spark.x, o.spark.y);
      } else if (status === 'off') {
        this.setTagDot(o.tag, 0x6b6680, true);
        this.showBubble(o, 'segera hadir', 0xd6d3df);
        o.bubble.setAlpha(0.85);
      } else {
        this.setTagDot(o.tag, 0x22c55e);
        o.bubble.setVisible(false);
      }
    }
  }

  sparkle(x, y) {
    for (let i = 0; i < 12; i++) {
      const s = this.add.image(x, y, 'spark').setDepth(TOP + 2).setScale(0.45).setTint(Phaser.Utils.Array.GetRandom([0x3ddc97, 0xffe08a, 0x6aa8ff]));
      const ang = (Math.PI * 2 * i) / 12;
      this.tweens.add({
        targets: s,
        x: x + Math.cos(ang) * 36,
        y: y + Math.sin(ang) * 26,
        alpha: 0,
        scale: 0.08,
        duration: 750,
        ease: 'Cubic.out',
        onComplete: () => s.destroy(),
      });
    }
  }

  /* ---------------------------------------------------------------- pemain */

  createPlayer() {
    this.anims.create({ key: 'player-walk', frames: [{ key: 'player-1' }, { key: 'player-0' }, { key: 'player-2' }, { key: 'player-0' }], frameRate: 10, repeat: -1 });
    const s = toScreen(this.pos.x, this.pos.y);
    this.player = this.add.sprite(s.x, s.y, 'player-0').setOrigin(CHAR_ORIGIN.x, CHAR_ORIGIN.y).setScale(1 / SS);
    this.playerTag = this.nameTag('Anda');
    this.setTagDot(this.playerTag, 0x22c55e);

    // penanda tujuan klik: belah ketupat di lantai
    this.marker = this.add.graphics().setDepth(-TOP + 2).setVisible(false);
    const r = 0.3;
    this.marker
      .lineStyle(2.2, 0x3ddc97, 0.95)
      .strokePoints([{ x: 0, y: -HALF_H * r }, { x: HALF_W * r, y: 0 }, { x: 0, y: HALF_H * r }, { x: -HALF_W * r, y: 0 }], true);
    this.marker.fillStyle(0x3ddc97, 0.35).fillEllipse(0, 0, 9, 4.5);
    this.syncPlayer();
  }

  syncPlayer() {
    const s = toScreen(this.pos.x, this.pos.y);
    this.player.setPosition(s.x, s.y).setDepth(depthOf(this.pos.x, this.pos.y));
    this.playerTag.setPosition(s.x, s.y - 86);
  }

  walkable(x, y) {
    const [cx, cy] = this.nav.toCell(x, y);
    return this.nav.isFree(cx, cy);
  }

  /** Geser pemain; bila satu sumbu terhalang, tetap meluncur di sumbu lainnya. */
  step(dx, dy) {
    const p = this.pos;
    let moved = false;
    if (dx && this.walkable(p.x + dx, p.y)) {
      p.x += dx;
      moved = true;
    }
    if (dy && this.walkable(p.x, p.y + dy)) {
      p.y += dy;
      moved = true;
    }
    return moved;
  }

  setupInput() {
    // enableCapture=false: tombol tetap bisa diketik di kotak chat.
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ENTER,SPACE', false);
    this.input.on('pointerdown', (pointer, over) => {
      if (pointer.button !== 0) return;
      const agentHit = over.find((o) => o.getData?.('agentId'));
      if (agentHit) {
        this.walkToAgent(agentHit.getData('agentId'), true);
        return;
      }
      this.pendingOpen = null;
      const w = toWorld(pointer.worldX, pointer.worldY);
      this.walkTo(Phaser.Math.Clamp(w.x, 1, WORLD_W - 1), Phaser.Math.Clamp(w.y, 1, WORLD_H - 1));
    });
  }

  /** Jalan ke titik logis (x, y) menghindari perabot. */
  walkTo(x, y) {
    const pts = this.nav.find(this.pos.x, this.pos.y, x, y);
    if (!pts) return false;
    this.path = pts;
    this.stuck = null;
    const end = pts.at(-1) ?? this.pos;
    const s = toScreen(end.x, end.y);
    this.marker.setPosition(s.x, s.y).setVisible(true).setAlpha(1).setScale(1.5);
    this.tweens.add({ targets: this.marker, scale: 1, duration: 250, ease: 'Back.out' });
    return true;
  }

  walkToAgent(id, open) {
    const o = this.agentObjs.get(id);
    if (!o) return;
    if (Phaser.Math.Distance.Between(this.pos.x, this.pos.y, o.front.x, o.front.y) < TALK_RADIUS) {
      this.path = null;
      this.marker.setVisible(false);
      if (open) emit('open-agent', id);
      return;
    }
    this.pendingOpen = open ? id : null;
    this.walkTo(o.front.x, o.front.y);
  }

  update(time, delta) {
    const p = this.pos;
    const k = this.keys;
    const dist = (SPEED * Math.min(delta, 100)) / 1000;
    let vx = 0;
    let vy = 0;
    const keyboardOn = !isTyping();
    if (keyboardOn) {
      if (k.A.isDown || k.LEFT.isDown) vx -= 1;
      if (k.D.isDown || k.RIGHT.isDown) vx += 1;
      if (k.W.isDown || k.UP.isDown) vy -= 1;
      if (k.S.isDown || k.DOWN.isDown) vy += 1;
    }

    let moving = false;
    let screenDx = 0;
    if (vx || vy) {
      this.path = null;
      this.pendingOpen = null;
      this.marker.setVisible(false);
      const d = screenDirToWorld(vx, vy);
      moving = this.step(d.x * dist, d.y * dist);
      screenDx = vx;
    } else if (this.path?.length) {
      const t = this.path[0];
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= dist) {
        p.x = t.x;
        p.y = t.y;
        this.path.shift();
        moving = true;
        if (!this.path.length) {
          this.marker.setVisible(false);
          this.path = null;
        }
      } else {
        p.x += (dx / d) * dist;
        p.y += (dy / d) * dist;
        moving = true;
      }
      screenDx = dx - dy;
    }

    if (moving && !this.movedOnce) {
      this.movedOnce = true;
      emit('player-moved');
    }
    const pl = this.player;
    if (moving) {
      if (!pl.anims.isPlaying) pl.play('player-walk');
      if (screenDx < -0.01) pl.setFlipX(true);
      else if (screenDx > 0.01) pl.setFlipX(false);
    } else if (pl.anims.isPlaying) {
      pl.stop();
      pl.setTexture('player-0');
    }
    this.syncPlayer();

    // Agen terdekat
    let nearest = null;
    let best = TALK_RADIUS;
    for (const [id, o] of this.agentObjs) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, o.front.x, o.front.y);
      if (d < best) {
        best = d;
        nearest = id;
      }
    }
    if (nearest !== this.near) {
      this.near = nearest;
      emit('near-agent', nearest);
    }
    if (nearest && this.pendingOpen === nearest && !this.path) {
      this.pendingOpen = null;
      emit('open-agent', nearest);
    }
    if (keyboardOn && nearest && (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.ENTER))) {
      emit('open-agent', nearest);
    }

    // jarum jam berjalan sesuai jam perangkat, mengikuti kemiringan dinding
    if (time - (this.lastClock ?? -1e9) > 1000) {
      this.lastClock = time;
      const now = new Date();
      const c = toScreen(CLOCK.u * TILE, 0, CLOCK.z);
      const tip = (ang, len) => {
        const x = Math.cos(ang) * len;
        return { x: c.x + x, y: c.y + Math.sin(ang) * len + x * (HALF_H / HALF_W) };
      };
      const hA = ((now.getHours() % 12) + now.getMinutes() / 60) * (Math.PI / 6) - Math.PI / 2;
      const mA = now.getMinutes() * (Math.PI / 30) - Math.PI / 2;
      const h = tip(hA, CLOCK.r * 0.5);
      const m = tip(mA, CLOCK.r * 0.76);
      this.clockHand.clear().lineStyle(2.4, 0x2b2b33).lineBetween(c.x, c.y, h.x, h.y);
      this.clockHand.lineStyle(1.6, 0xd9534f).lineBetween(c.x, c.y, m.x, m.y);
      this.clockHand.fillStyle(0x2b2b33).fillCircle(c.x, c.y, 1.8);
    }
  }
}

export { agentById };
