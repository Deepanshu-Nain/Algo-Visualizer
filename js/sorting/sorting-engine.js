/* ============================================================
   sorting-engine.js — Shared Sorting Visualization Engine
   ============================================================
   Usage:
     const engine = new SortingEngine('myCanvas', myAlgorithmFn, {
       useBird: true,        // show walking bird
       n: 30,                // number of bars
     });
     document.getElementById('sortButton').onclick  = () => engine.startSort();
     document.getElementById('resetButton').onclick = () => engine.reset();
     document.getElementById('speedSlider').oninput = (e) => engine.setSpeed(+e.target.value);
   ============================================================ */

class SortingEngine {
    /* ── Bar color palette ──────────────────────────────────── */
    static COLORS = {
        default:  { left: '#B05A34', right: '#C0623A' },
        compare:  { left: '#C8A070', right: '#D4AD82' },
        swap:     { left: '#328A82', right: '#41B3A3' },
        sorted:   { left: '#6AB89A', right: '#85DCBA' },
        pivot:    { left: '#D0CCC6', right: '#E0DDD8' },
        overwrite:{ left: '#6A9EA2', right: '#7EBDC2' },
    };

    constructor(canvasId, algorithmFn, options = {}) {
        this.canvas      = document.getElementById(canvasId);
        this.ctx         = this.canvas.getContext('2d');
        this.algorithmFn = algorithmFn;
        this.useBird     = options.useBird ?? false;
        this.n           = options.n ?? 28;

        /* canvas logical size */
        this.canvas.width  = 520;
        this.canvas.height = 360;

        this.array  = [];
        this.sticks = [];
        this.moves  = [];
        this.isSorted = false;
        this.bird   = null;

        /* speed: frames to hold each move (lower = faster) */
        this.speed      = 1;   /* default: 1 frame/move */
        this.frameHold  = 0;
        this.pendingMove = null;

        /* color state per stick index */
        this.stickColors = [];

        this.#createArray();
        this.#buildSticks();
        if (this.useBird) this.#createBird();
        this.#animate();
    }

    /* ── Public API ─────────────────────────────────────────── */

    startSort() {
        if (this.isSorted) return;
        this.moves    = this.algorithmFn([...this.array]);
        this.isSorted = true;
        this.#updateStatus('running');
    }

    reset() {
        this.moves    = [];
        this.isSorted = false;
        this.#createArray();
        this.#buildSticks();
        if (this.useBird) this.#createBird();
        this.#updateStatus('idle');
    }

    /** speed: 1 = normal, 2 = fast, 3 = very fast, 0.5 = slow */
    setSpeed(val) {
        /* slider value 1–5 → frame hold 8, 4, 2, 1, 0 */
        const map = { 1: 8, 2: 4, 3: 2, 4: 1, 5: 0 };
        this.speed = map[val] ?? 1;
    }

    /* ── Private helpers ────────────────────────────────────── */

    #createArray() {
        this.array = Array.from({ length: this.n }, () => Math.random());
    }

    #buildSticks() {
        this.sticks = [];
        this.stickColors = [];

        const margin = 28;
        const H      = this.canvas.height;
        const W      = this.canvas.width;
        const baseY  = H * 0.42;
        const spacing = (W - 2 * margin) / this.n;

        for (let i = 0; i < this.n; i++) {
            const x = i * spacing + spacing / 2 + margin;
            const h = H * 0.45 * this.array[i];
            this.sticks.push(new stick(x, baseY, h, SortingEngine.COLORS.default));
            this.stickColors.push('default');
        }
    }

    #createBird() {
        const headY = this.canvas.height * 0.22;
        this.bird = new Bird(
            this.sticks[0].location,
            this.sticks[1].location,
            headY
        );
    }

    #colorStick(index, state) {
        if (index < 0 || index >= this.sticks.length) return;
        this.sticks[index].colors = SortingEngine.COLORS[state] ?? SortingEngine.COLORS.default;
        this.stickColors[index] = state;
    }

    #resetColorAfterDelay(indices, delay = 200) {
        setTimeout(() => {
            for (const i of indices) {
                if (this.stickColors[i] !== 'sorted') {
                    this.#colorStick(i, 'default');
                }
            }
        }, delay);
    }

    #processMove(move) {
        const [i, j] = move.indices ?? [];

        switch (move.type) {
            case 'comparison':
                this.#colorStick(i, 'compare');
                this.#colorStick(j, 'compare');
                if (this.useBird && this.bird) {
                    this.bird.moveTo(this.sticks[i].location, this.sticks[j].location);
                }
                this.#resetColorAfterDelay([i, j], 180);
                break;

            case 'swap':
                this.#colorStick(i, 'swap');
                this.#colorStick(j, 'swap');

                this.sticks[i].moveTo(this.sticks[j].location);
                this.sticks[j].moveTo(this.sticks[i].location);

                if (this.useBird && this.bird) {
                    this.bird.moveTo(this.sticks[j].location, this.sticks[i].location);
                }

                [this.sticks[i], this.sticks[j]] = [this.sticks[j], this.sticks[i]];
                [this.stickColors[i], this.stickColors[j]] = [this.stickColors[j], this.stickColors[i]];
                this.#resetColorAfterDelay([i, j], 250);
                break;

            case 'overwrite': {
                /* move.value is a height ratio; move.indices = [targetIdx] */
                const [tgt] = move.indices;
                const newH  = this.canvas.height * 0.45 * move.value;
                this.#colorStick(tgt, 'overwrite');
                this.sticks[tgt].height = newH;
                this.#resetColorAfterDelay([tgt], 150);
                break;
            }

            case 'pivot':
                this.#colorStick(i, 'pivot');
                break;

            case 'sorted':
                for (const idx of move.indices) {
                    this.#colorStick(idx, 'sorted');
                }
                break;
        }
    }

    #updateStatus(state) {
        const dot   = document.querySelector('.status-dot');
        const label = document.querySelector('.status-text');
        if (!dot || !label) return;
        dot.className   = 'status-dot ' + state;
        label.textContent = state === 'running' ? 'Sorting…'
                          : state === 'done'    ? 'Done'
                          :                       'Ready';
    }

    #drawBaseline() {
        const baseY = this.canvas.height * 0.42;
        this.ctx.beginPath();
        this.ctx.moveTo(0,                  baseY);
        this.ctx.lineTo(this.canvas.width,  baseY);
        this.ctx.strokeStyle = 'rgba(150,140,130,0.25)';
        this.ctx.lineWidth   = 1;
        this.ctx.stroke();
    }

    #animate() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.#drawBaseline();

        let changed = false;
        for (const s of this.sticks) {
            changed = s.draw(ctx) || changed;
        }
        if (this.useBird && this.bird) {
            changed = this.bird.draw(ctx) || changed;
        }

        /* Process next move when nothing is animating */
        if (!changed && this.moves.length > 0 && this.isSorted) {
            if (this.speed === 0) {
                /* process multiple moves per frame when speed is max */
                let batch = 3;
                while (batch-- > 0 && this.moves.length > 0) {
                    this.#processMove(this.moves.shift());
                }
            } else {
                this.#processMove(this.moves.shift());
            }

            if (this.moves.length === 0) {
                /* mark all as sorted when done */
                setTimeout(() => {
                    this.sticks.forEach((_, i) => this.#colorStick(i, 'sorted'));
                    this.#updateStatus('done');
                }, 300);
            }
        }

        requestAnimationFrame(() => this.#animate());
    }
}
