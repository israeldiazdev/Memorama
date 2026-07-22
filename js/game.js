import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { createCardMesh } from './graphics.js';

export class MemoryGame {
  constructor({ scene, onStatusChange, onStatsChange }) {
    this.scene = scene;
    this.onStatusChange = onStatusChange;
    this.onStatsChange = onStatsChange;
    this.cards = [];
    this.selectedCards = [];
    this.locked = false;
    this.score = 0;
    this.moves = 0;
    this.pairsFound = 0;
    this.time = 0;
    this.palette = [
      { color: '#ff4d6d', tint: '#ff8fa3', emissive: '#ff5d7a', tone: 'rose' },
      { color: '#00e5ff', tint: '#6af2ff', emissive: '#06b0ff', tone: 'cyan' },
      { color: '#7c4dff', tint: '#bb9bff', emissive: '#7c4dff', tone: 'violet' },
      { color: '#ffd166', tint: '#ffe39a', emissive: '#ffbe45', tone: 'amber' },
      { color: '#2ecc71', tint: '#8ff4b6', emissive: '#2fcf71', tone: 'mint' },
      { color: '#ff7b2c', tint: '#ffb177', emissive: '#ff7b2c', tone: 'orange' },
    ];
    this.shapes = ['cube', 'sphere', 'torus', 'cone', 'octahedron', 'cylinder'];
  }

  start() {
    this.clearBoard();
    this.score = 0;
    this.moves = 0;
    this.pairsFound = 0;
    this.selectedCards = [];
    this.locked = false;
    this.createBoard();
    this.updateStats();
    this.setStatus('Selecciona una tarjeta para comenzar.');
  }

  createBoard() {
    const deck = [];
    this.palette.forEach((entry, index) => {
      deck.push({ ...entry, shape: this.shapes[index], id: `${index}-a` });
      deck.push({ ...entry, shape: this.shapes[(index + 2) % this.shapes.length], id: `${index}-b` });
    });

    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    deck.forEach((entry, index) => {
      const column = index % 4;
      const row = Math.floor(index / 4);
      const position = new THREE.Vector3((column - 1.5) * 1.8, 0, (row - 1.2) * 1.6);
      const mesh = createCardMesh(entry, position);
      mesh.rotation.y = Math.PI;
      mesh.userData.cardState = { isFaceUp: false, isMatched: false, flipProgress: 0, targetFlip: 0 };
      this.scene.add(mesh);
      this.cards.push({ ...entry, mesh, isFaceUp: false, isMatched: false, flipProgress: 0, targetFlip: 0, position });
    });
  }

  clearBoard() {
    this.cards.forEach((card) => this.scene.remove(card.mesh));
    this.cards = [];
  }

  selectCard(cardMesh) {
    if (this.locked) return;

    const card = this.cards.find((item) => item.mesh === cardMesh || item.mesh.uuid === cardMesh?.uuid);
    if (!card || card.isFaceUp || card.isMatched) return;

    this.moves += 1;
    this.revealCard(card);
    this.selectedCards.push(card);

    if (this.selectedCards.length === 2) {
      this.locked = true;
      window.setTimeout(() => this.evaluateSelection(), 900);
    }

    this.updateStats();
  }

  revealCard(card) {
    card.isFaceUp = true;
    card.targetFlip = 1;
    this.animateFlip(card);
  }

  hideCard(card) {
    card.isFaceUp = false;
    card.targetFlip = 0;
    this.animateFlip(card);
  }

  animateFlip(card) {
    card.flipProgress = card.flipProgress ?? 0;
    card.mesh.rotation.y = Math.PI * (1 - card.flipProgress);
  }

  evaluateSelection() {
    const first = this.selectedCards[0];
    const second = this.selectedCards[1];

    if (!first || !second) {
      this.locked = false;
      return;
    }

    if (first.color === second.color && first.tone === second.tone) {
      this.score += 100;
      this.pairsFound += 1;
      first.isMatched = true;
      second.isMatched = true;
      first.targetFlip = 1;
      second.targetFlip = 1;
      this.animatePairSuccess(first, second);
      this.setStatus(`¡Par encontrado! ${this.pairsFound} de 6.`);
    } else {
      this.score = Math.max(0, this.score - 20);
      this.setStatus('No coincide. Intenta otra vez.');
      this.animatePairFailure(first, second);
      window.setTimeout(() => {
        this.hideCard(first);
        this.hideCard(second);
        this.locked = false;
      }, 650);
      this.updateStats();
      this.selectedCards = [];
      return;
    }

    this.selectedCards = [];
    this.locked = false;
    this.updateStats();

    if (this.pairsFound === this.palette.length) {
      this.setStatus('¡Juego completado! Tu memoria brilló con todos los tonos.');
    }
  }

  animatePairSuccess(first, second) {
    [first, second].forEach((card) => {
      card.mesh.scale.set(1.05, 1.05, 1.05);
      card.mesh.position.y = 0.12;
    });
    window.setTimeout(() => {
      [first, second].forEach((card) => {
        card.mesh.scale.set(1, 1, 1);
        card.mesh.position.y = 0;
      });
    }, 350);
  }

  animatePairFailure(first, second) {
    [first, second].forEach((card) => {
      card.mesh.position.x += card.mesh.position.x > 0 ? 0.12 : -0.12;
      card.mesh.rotation.z += 0.06;
    });
    window.setTimeout(() => {
      [first, second].forEach((card) => {
        card.mesh.position.x = card.position.x;
        card.mesh.rotation.z = 0;
      });
    }, 450);
  }

  updateStats() {
    this.onStatsChange?.({ score: this.score, moves: this.moves, pairs: `${this.pairsFound} / ${this.palette.length}` });
  }

  setStatus(message) {
    this.onStatusChange?.(message);
  }

  update(delta) {
    this.time += delta;
    this.cards.forEach((card) => {
      if (card.flipProgress !== undefined && card.flipProgress !== card.targetFlip) {
        card.flipProgress += (card.targetFlip - card.flipProgress) * 0.18;
        card.mesh.rotation.y = Math.PI * (1 - card.flipProgress);
      }

      if (card.isMatched) {
        card.mesh.position.y = Math.sin(this.time * 4 + card.position.x) * 0.04 + 0.04;
      }
    });
  }
}
