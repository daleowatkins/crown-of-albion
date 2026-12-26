export function computeStickVector(dx, dy, maxRadius, deadzone = 0.14) {
  const safeMax = Math.max(1, Number(maxRadius) || 1);
  const dist = Math.hypot(dx, dy);
  if (dist <= safeMax * deadzone) {
    return { x: 0, y: 0, clampedDx: 0, clampedDy: 0 };
  }
  const clampedDist = Math.min(dist, safeMax);
  const nx = (dx / dist) * (clampedDist / safeMax);
  const ny = (dy / dist) * (clampedDist / safeMax);
  const clampedDx = (dx / dist) * clampedDist;
  const clampedDy = (dy / dist) * clampedDist;
  return { x: nx, y: ny, clampedDx, clampedDy };
}

export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const maxPoints = typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0;
  return Boolean(coarse || maxPoints > 0 || 'ontouchstart' in window);
}

export class MobileController {
  constructor(containerEl, callbacks = {}) {
    this.container = containerEl;
    this.callbacks = callbacks;
    this.enabled = false;
    this.mode = 'title';
    this.stickPointerId = null;
    this.stickOrigin = { x: 0, y: 0, radius: 42 };
    this.joyBaseEl = null;
    this.joyKnobEl = null;
    this.interactBtnEl = null;
    this.lastInteractLabel = null;
    this.lastCombatState = {};
    this.activeAleSteerPointers = new Map();
    this.activeAleDrinkPointers = new Set();

    this._onWindowBlur = () => this.resetInputs();
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', this._onWindowBlur);
    }
    if (this.container) {
      this.container.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('blur', this._onWindowBlur);
    }
    this.resetInputs();
  }

  setEnabled(flag) {
    const next = Boolean(flag);
    if (this.enabled === next) return;
    this.enabled = next;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('touch-mode', this.enabled);
    }
    if (!this.enabled) this.resetInputs();
    this.render();
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.resetInputs();
    this.lastInteractLabel = null;
    this.lastCombatState = {};
    this.render();
  }

  resetInputs() {
    this.stickPointerId = null;
    if (this.joyKnobEl) {
      this.joyKnobEl.style.transform = 'translate(-50%, -50%)';
    }
    this.callbacks.onMove?.(0, 0);
    if (this.activeAleSteerPointers.size > 0) {
      this.activeAleSteerPointers.clear();
      this.callbacks.onAleSteer?.(0);
    }
    if (this.activeAleDrinkPointers.size > 0) {
      this.activeAleDrinkPointers.clear();
      this.callbacks.onAleDrink?.(false);
    }
  }

  shouldShowDeck() {
    return this.enabled && ['combat', 'town', 'interior', 'tavern', 'ale_game'].includes(this.mode);
  }

  render() {
    if (!this.container) return;
    this.joyBaseEl = null;
    this.joyKnobEl = null;
    this.interactBtnEl = null;

    if (!this.shouldShowDeck()) {
      this.container.classList.add('hidden');
      this.container.innerHTML = '';
      return;
    }

    this.container.classList.remove('hidden');

    if (this.mode === 'combat') {
      this.container.innerHTML = `
        <div class="mc-deck mc-deck-combat">
          <div class="mc-left">
            <div class="joy-base" id="mc-joy-base" aria-label="Move Joystick">
              <div class="joy-ring"></div>
              <div class="joy-knob" id="mc-joy-knob"></div>
            </div>
          </div>
          <div class="mc-right mc-right-combat">
            <div class="mc-skill-row">
              <button type="button" class="mc-skill-btn" id="mbtn-flask">
                <span class="mc-sk-lbl">Mead</span>
                <span class="mc-sk-sub" id="mbtn-flask-sub">3/3</span>
              </button>
              <button type="button" class="mc-skill-btn" id="mbtn-tonic">
                <span class="mc-sk-lbl">Tonic</span>
                <span class="mc-sk-sub" id="mbtn-tonic-sub">2/2</span>
              </button>
              <button type="button" class="mc-skill-btn" id="mbtn-charge">
                <span class="mc-sk-lbl">Charge</span>
                <span class="mc-sk-sub" id="mbtn-charge-sub">Ready</span>
              </button>
              <button type="button" class="mc-skill-btn" id="mbtn-rally">
                <span class="mc-sk-lbl">Rally</span>
                <span class="mc-sk-sub" id="mbtn-rally-sub">Ready</span>
              </button>
            </div>
            <div class="mc-primary-cluster">
              <button type="button" class="mc-btn mc-btn-dodge" id="mbtn-dodge">DODGE</button>
              <button type="button" class="mc-btn mc-btn-hvy" id="mbtn-hvy">HVY</button>
              <button type="button" class="mc-btn mc-btn-atk" id="mbtn-atk">ATK</button>
            </div>
          </div>
        </div>
      `;
      this._bindJoystick();
      this._bindTap('mbtn-atk', () => this.callbacks.onLightAttack?.());
      this._bindTap('mbtn-hvy', () => this.callbacks.onHeavyAttack?.());
      this._bindTap('mbtn-dodge', () => this.callbacks.onDodge?.());
      this._bindTap('mbtn-flask', () => this.callbacks.onFlask?.());
      this._bindTap('mbtn-tonic', () => this.callbacks.onTonic?.());
      this._bindTap('mbtn-charge', () => this.callbacks.onCharge?.());
      this._bindTap('mbtn-rally', () => this.callbacks.onRally?.());
      return;
    }

    if (this.mode === 'town' || this.mode === 'interior' || this.mode === 'tavern') {
      this.container.innerHTML = `
        <div class="mc-deck mc-deck-explore">
          <div class="mc-left">
            <div class="joy-base" id="mc-joy-base" aria-label="Move Joystick">
              <div class="joy-ring"></div>
              <div class="joy-knob" id="mc-joy-knob"></div>
            </div>
          </div>
          <div class="mc-right mc-right-explore">
            <button type="button" class="mc-btn mc-interact-btn is-idle" id="mbtn-interact" disabled>Walk Near…</button>
          </div>
        </div>
      `;
      this._bindJoystick();
      this.interactBtnEl = this.container.querySelector('#mbtn-interact');
      this._bindTap('mbtn-interact', () => this.callbacks.onInteract?.());
      return;
    }

    if (this.mode === 'ale_game') {
      this.container.innerHTML = `
        <div class="mc-deck mc-deck-ale">
          <div class="mc-left mc-ale-row">
            <button type="button" class="mc-btn mc-ale-steer" id="mbtn-ale-left">◄ LEFT</button>
            <button type="button" class="mc-btn mc-ale-steer" id="mbtn-ale-right">RIGHT ►</button>
          </div>
          <div class="mc-right">
            <button type="button" class="mc-btn mc-ale-drink" id="mbtn-ale-drink">HOLD TO<br/>DRINK</button>
          </div>
        </div>
      `;
      this._bindAleSteer('mbtn-ale-left', -1);
      this._bindAleSteer('mbtn-ale-right', 1);
      this._bindAleDrink('mbtn-ale-drink');
    }
  }

  _bindTap(id, handler) {
    const el = this.container.querySelector(`#${id}`);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (el.disabled) return;
      el.classList.add('is-pressed');
      handler();
    });
    const clear = () => el.classList.remove('is-pressed');
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('pointerleave', clear);
  }

  _bindJoystick() {
    this.joyBaseEl = this.container.querySelector('#mc-joy-base');
    this.joyKnobEl = this.container.querySelector('#mc-joy-knob');
    if (!this.joyBaseEl || !this.joyKnobEl) return;

    const base = this.joyBaseEl;
    const knob = this.joyKnobEl;

    const updateFromEvent = (e) => {
      const dx = e.clientX - this.stickOrigin.x;
      const dy = e.clientY - this.stickOrigin.y;
      const vec = computeStickVector(dx, dy, this.stickOrigin.radius, 0.14);
      knob.style.transform = `translate(calc(-50% + ${vec.clampedDx.toFixed(1)}px), calc(-50% + ${vec.clampedDy.toFixed(1)}px))`;
      this.callbacks.onMove?.(vec.x, vec.y);
    };

    const endStick = (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      this.stickPointerId = null;
      base.classList.remove('is-active');
      knob.style.transform = 'translate(-50%, -50%)';
      this.callbacks.onMove?.(0, 0);
    };

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.stickPointerId !== null) return;
      this.stickPointerId = e.pointerId;
      const rect = base.getBoundingClientRect();
      this.stickOrigin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        radius: Math.max(24, rect.width * 0.36)
      };
      base.classList.add('is-active');
      try { base.setPointerCapture(e.pointerId); } catch {}
      updateFromEvent(e);
    });

    base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      e.preventDefault();
      updateFromEvent(e);
    });

    base.addEventListener('pointerup', endStick);
    base.addEventListener('pointercancel', endStick);
  }

  _bindAleSteer(id, dir) {
    const el = this.container.querySelector(`#${id}`);
    if (!el) return;
    const syncSteer = () => {
      let val = 0;
      for (const v of this.activeAleSteerPointers.values()) val = v;
      this.callbacks.onAleSteer?.(val);
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch {}
      el.classList.add('is-pressed');
      this.activeAleSteerPointers.set(e.pointerId, dir);
      syncSteer();
    });
    const end = (e) => {
      if (!this.activeAleSteerPointers.has(e.pointerId)) return;
      this.activeAleSteerPointers.delete(e.pointerId);
      el.classList.remove('is-pressed');
      syncSteer();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  _bindAleDrink(id) {
    const el = this.container.querySelector(`#${id}`);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch {}
      el.classList.add('is-pressed');
      this.activeAleDrinkPointers.add(e.pointerId);
      this.callbacks.onAleDrink?.(true);
    });
    const end = (e) => {
      if (!this.activeAleDrinkPointers.has(e.pointerId)) return;
      this.activeAleDrinkPointers.delete(e.pointerId);
      el.classList.remove('is-pressed');
      this.callbacks.onAleDrink?.(this.activeAleDrinkPointers.size > 0);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  syncCombat(state) {
    if (!this.enabled || this.mode !== 'combat' || !state) return;
    const updateSkill = (subId, btnId, text, ready, active) => {
      const key = `${text}|${ready}|${active}`;
      if (this.lastCombatState[subId] === key) return;
      this.lastCombatState[subId] = key;
      const subEl = this.container.querySelector(`#${subId}`);
      const btnEl = this.container.querySelector(`#${btnId}`);
      if (subEl) subEl.textContent = text;
      if (btnEl) {
        btnEl.classList.toggle('is-active', Boolean(active));
        btnEl.classList.toggle('is-dim', !ready && !active);
      }
    };
    updateSkill('mbtn-flask-sub', 'mbtn-flask', state.flaskText, state.flaskReady, false);
    updateSkill('mbtn-tonic-sub', 'mbtn-tonic', state.tonicText, state.tonicReady, state.tonicActive);
    updateSkill('mbtn-charge-sub', 'mbtn-charge', state.chargeText, state.chargeReady, false);
    updateSkill('mbtn-rally-sub', 'mbtn-rally', state.rallyText, state.rallyReady, state.rallyActive);
  }

  syncInteract(label) {
    if (!this.enabled || !this.interactBtnEl) return;
    const norm = label || '';
    if (this.lastInteractLabel === norm) return;
    this.lastInteractLabel = norm;
    if (norm) {
      this.interactBtnEl.disabled = false;
      this.interactBtnEl.textContent = norm;
      this.interactBtnEl.classList.remove('is-idle');
    } else {
      this.interactBtnEl.disabled = true;
      this.interactBtnEl.textContent = 'Walk Near…';
      this.interactBtnEl.classList.add('is-idle');
    }
  }
}
