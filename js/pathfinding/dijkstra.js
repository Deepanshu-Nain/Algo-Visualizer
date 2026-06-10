/* ============================================================
   dijkstra.js — Grid-based Dijkstra Pathfinding Visualizer
   v2 — random start/end on reset, richer visual rendering
   ============================================================ */

class DijkstraVisualizer {
    static CELL = {
        EMPTY:   0,
        WALL:    1,
        START:   2,
        END:     3,
        VISITED: 4,
        PATH:    5,
    };

    constructor(canvasId, cols = 32, rows = 22) {
        this.canvas  = document.getElementById(canvasId);
        this.ctx     = this.canvas.getContext('2d');
        this.cols    = cols;
        this.rows    = rows;

        this.canvas.width  = 640;
        this.canvas.height = 440;

        this.cellW = this.canvas.width  / this.cols;
        this.cellH = this.canvas.height / this.rows;

        this.grid      = [];
        this.distMap   = [];   /* stores exploration distance per cell for colour */
        this.maxDist   = 1;

        this.isRunning    = false;
        this.isDone       = false;
        this.animQueue    = [];
        this.stepCount    = 0;
        this.pathLength   = 0;

        /* Ripple animation state */
        this.ripples = [];   /* {r, c, age} — age 0..1 */
        this.rafId   = null;

        /* mouse state */
        this.isMouseDown = false;
        this.paintMode   = null;

        this.#randomiseEndpoints();
        this.#initGrid();
        this.#bindEvents();
        this.#startRenderLoop();
    }

    /* ── Helpers ─────────────────────────────────────────────── */

    #rand(lo, hi) {
        return Math.floor(Math.random() * (hi - lo + 1)) + lo;
    }

    /** Pick random start + end, ensuring they are far apart */
    #randomiseEndpoints() {
        const minSep = Math.floor(Math.min(this.cols, this.rows) * 0.5);

        let sr, sc, er, ec;
        do {
            /* Start anywhere in left half, end in right half */
            sr = this.#rand(1, this.rows - 2);
            sc = this.#rand(1, Math.floor(this.cols * 0.35));
            er = this.#rand(1, this.rows - 2);
            ec = this.#rand(Math.floor(this.cols * 0.65), this.cols - 2);
        } while (Math.abs(sr - er) < 2 && Math.abs(sc - ec) < minSep);

        this.startNode = { r: sr, c: sc };
        this.endNode   = { r: er, c: ec };
    }

    /* ── Grid init ──────────────────────────────────────────── */
    #initGrid() {
        const C = DijkstraVisualizer.CELL;
        this.grid = Array.from({ length: this.rows }, () =>
            Array(this.cols).fill(C.EMPTY)
        );
        this.distMap = Array.from({ length: this.rows }, () =>
            Array(this.cols).fill(-1)
        );
        this.grid[this.startNode.r][this.startNode.c] = C.START;
        this.grid[this.endNode.r][this.endNode.c]     = C.END;
    }

    /* ── Rendering ──────────────────────────────────────────── */

    #hexToRgb(hex) {
        const r = parseInt(hex.slice(1,3),16);
        const g = parseInt(hex.slice(3,5),16);
        const b = parseInt(hex.slice(5,7),16);
        return [r, g, b];
    }

    #lerpColor(c1, c2, t) {
        const [r1,g1,b1] = this.#hexToRgb(c1);
        const [r2,g2,b2] = this.#hexToRgb(c2);
        const r = Math.round(r1 + (r2-r1)*t);
        const g = Math.round(g1 + (g2-g1)*t);
        const b = Math.round(b1 + (b2-b1)*t);
        return `rgb(${r},${g},${b})`;
    }

    #drawCell(r, c) {
        const C    = DijkstraVisualizer.CELL;
        const type = this.grid[r][c];
        const ctx  = this.ctx;
        const x    = c * this.cellW;
        const y    = r * this.cellH;
        const pad  = 1;
        const cw   = this.cellW - pad * 2;
        const ch   = this.cellH - pad * 2;
        const rx   = 2;   /* corner radius */

        const roundRect = (cx, cy, cw, ch, r) => {
            ctx.beginPath();
            ctx.roundRect(cx, cy, cw, ch, r);
        };

        switch (type) {
            case C.EMPTY:
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = '#181818';
                ctx.fill();
                break;

            case C.WALL:
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = '#3A3A3A';
                ctx.fill();
                /* subtle inner bevel */
                ctx.strokeStyle = 'rgba(255,255,255,0.04)';
                ctx.lineWidth = 1;
                ctx.stroke();
                break;

            case C.VISITED: {
                /* Colour tinted by normalised exploration distance */
                const d = this.distMap[r][c];
                const t = this.maxDist > 0 ? Math.min(d / this.maxDist, 1) : 0;
                /* Near start: deep teal. Near frontier: muted blue-grey */
                const color = this.#lerpColor('#1E4A44', '#2A3550', t);
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = color;
                ctx.fill();
                /* faint border tint */
                ctx.strokeStyle = `rgba(65, 179, 163, ${0.08 + (1-t)*0.1})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
                break;
            }

            case C.PATH: {
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = '#C8C4BC';
                ctx.fill();
                /* inner glow stripe */
                ctx.fillStyle = 'rgba(240, 237, 232, 0.6)';
                const pw = cw * 0.4;
                const ph = ch * 0.4;
                ctx.beginPath();
                ctx.roundRect(x + pad + (cw-pw)/2, y + pad + (ch-ph)/2, pw, ph, 1);
                ctx.fill();
                break;
            }

            case C.START:
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = '#C0623A';
                ctx.fill();
                this.#drawIcon(ctx, x + this.cellW/2, y + this.cellH/2, 'S');
                break;

            case C.END:
                roundRect(x+pad, y+pad, cw, ch, rx);
                ctx.fillStyle = '#2A7A72';
                ctx.fill();
                this.#drawIcon(ctx, x + this.cellW/2, y + this.cellH/2, 'E');
                break;
        }
    }

    #drawIcon(ctx, cx, cy, letter) {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = `bold ${Math.floor(this.cellH * 0.55)}px Inter, sans-serif`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, cx, cy);
    }

    #drawGrid() {
        this.ctx.strokeStyle = 'rgba(255,255,255,0.025)';
        this.ctx.lineWidth   = 0.5;
        for (let r = 0; r <= this.rows; r++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, r * this.cellH);
            this.ctx.lineTo(this.canvas.width, r * this.cellH);
            this.ctx.stroke();
        }
        for (let c = 0; c <= this.cols; c++) {
            this.ctx.beginPath();
            this.ctx.moveTo(c * this.cellW, 0);
            this.ctx.lineTo(c * this.cellW, this.canvas.height);
            this.ctx.stroke();
        }
    }

    #drawRipples() {
        const ctx = this.ctx;
        this.ripples = this.ripples.filter(rp => rp.age < 1);

        for (const rp of this.ripples) {
            const cx = rp.c * this.cellW + this.cellW / 2;
            const cy = rp.r * this.cellH + this.cellH / 2;
            const maxR = this.cellW * 1.8;
            const radius = maxR * rp.age;
            const alpha  = (1 - rp.age) * 0.25;

            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(65,179,163,${alpha})`;
            ctx.lineWidth   = 1;
            ctx.stroke();

            rp.age += 0.04;  /* ripple expansion speed */
        }
    }

    #drawAll() {
        const ctx = this.ctx;
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.#drawCell(r, c);
            }
        }
        this.#drawGrid();
        this.#drawRipples();
        this.#updateStats();
    }

    /* ── Render loop (RAF) ───────────────────────────────────── */
    #startRenderLoop() {
        const loop = () => {
            /* Only re-render when there are active ripples */
            if (this.ripples.length > 0) {
                this.#drawAll();
            }
            this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);

        /* Initial draw */
        this.#drawAll();
    }

    /* ── Mouse interaction ──────────────────────────────────── */
    #getCellFromEvent(e) {
        const rect   = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width  / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top)  * scaleY;
        return {
            r: Math.floor(y / this.cellH),
            c: Math.floor(x / this.cellW),
        };
    }

    #paintCell(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
        const C   = DijkstraVisualizer.CELL;
        const cur = this.grid[r][c];
        if (cur === C.START || cur === C.END) return;

        if (this.paintMode === 'wall'  && cur !== C.WALL)  this.grid[r][c] = C.WALL;
        if (this.paintMode === 'erase' && cur !== C.EMPTY) this.grid[r][c] = C.EMPTY;

        this.#drawCell(r, c);
        this.#drawGrid();
    }

    #bindEvents() {
        const onDown = (e) => {
            if (this.isRunning) return;
            this.isMouseDown = true;
            const { r, c } = this.#getCellFromEvent(e);
            const C   = DijkstraVisualizer.CELL;
            const cur = this.grid[r][c];
            this.paintMode = (cur === C.WALL) ? 'erase' : 'wall';
            this.#paintCell(r, c);
        };
        const onMove = (e) => {
            if (!this.isMouseDown || this.isRunning) return;
            const { r, c } = this.#getCellFromEvent(e);
            this.#paintCell(r, c);
        };
        const onUp = () => { this.isMouseDown = false; };

        this.canvas.addEventListener('mousedown',  onDown);
        this.canvas.addEventListener('mousemove',  onMove);
        this.canvas.addEventListener('mouseup',    onUp);
        this.canvas.addEventListener('mouseleave', onUp);

        this.canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onDown(e.touches[0]); }, { passive: false });
        this.canvas.addEventListener('touchmove',  (e) => { e.preventDefault(); onMove(e.touches[0]); }, { passive: false });
        this.canvas.addEventListener('touchend', onUp);
    }

    /* ── Algorithm ──────────────────────────────────────────── */
    run(speedMs = 14) {
        if (this.isRunning || this.isDone) return;
        this.isRunning  = true;
        this.stepCount  = 0;
        this.pathLength = 0;
        this.maxDist    = 1;

        const C   = DijkstraVisualizer.CELL;
        const INF = Infinity;
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];

        const dist = Array.from({ length: this.rows }, () => Array(this.cols).fill(INF));
        const prev = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));

        dist[this.startNode.r][this.startNode.c] = 0;

        const pq      = [{ r: this.startNode.r, c: this.startNode.c, d: 0 }];
        const visited = new Set();
        const queue   = [];

        while (pq.length > 0) {
            pq.sort((a, b) => a.d - b.d);
            const { r, c, d } = pq.shift();
            const key = `${r},${c}`;
            if (visited.has(key)) continue;
            visited.add(key);

            const type = this.grid[r][c];
            if (type !== C.START && type !== C.END) {
                queue.push({ r, c, action: 'visit', dist: d });
                if (d > this.maxDist) this.maxDist = d;
            }

            if (r === this.endNode.r && c === this.endNode.c) {
                let cur = { r, c };
                const pathNodes = [];
                while (cur) {
                    if (this.grid[cur.r][cur.c] !== C.START && this.grid[cur.r][cur.c] !== C.END) {
                        pathNodes.push({ r: cur.r, c: cur.c, action: 'path' });
                    }
                    cur = prev[cur.r][cur.c];
                }
                /* Push path nodes in order (reversed) */
                for (const node of pathNodes) queue.push(node);
                break;
            }

            for (const [dr, dc] of dirs) {
                const nr = r + dr, nc = c + dc;
                if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols) continue;
                if (this.grid[nr][nc] === C.WALL) continue;
                if (visited.has(`${nr},${nc}`)) continue;
                const nd = d + 1;
                if (nd < dist[nr][nc]) {
                    dist[nr][nc] = nd;
                    prev[nr][nc] = { r, c };
                    pq.push({ r: nr, c: nc, d: nd });
                }
            }
        }

        this.animQueue = queue;
        this.#animateSteps(speedMs);
    }

    #animateSteps(speedMs) {
        if (this.animQueue.length === 0) {
            this.isRunning = false;
            this.isDone    = true;
            this.#drawAll();
            this.#updateStats();
            return;
        }

        const { r, c, action, dist: d } = this.animQueue.shift();
        const C = DijkstraVisualizer.CELL;

        if (action === 'visit') {
            this.grid[r][c]    = C.VISITED;
            this.distMap[r][c] = d ?? 0;
            this.stepCount++;
            /* Add ripple on every Nth visit for visual pop without clutter */
            if (this.stepCount % 6 === 0) {
                this.ripples.push({ r, c, age: 0 });
            }
        } else if (action === 'path') {
            this.grid[r][c] = C.PATH;
            this.pathLength++;
            this.ripples.push({ r, c, age: 0 });
        }

        this.#drawCell(r, c);
        this.#drawGrid();
        this.#updateStats();

        setTimeout(() => this.#animateSteps(speedMs), speedMs);
    }

    /* ── Controls ───────────────────────────────────────────── */
    clearWalls() {
        if (this.isRunning) return;
        const C = DijkstraVisualizer.CELL;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c] === C.WALL) this.grid[r][c] = C.EMPTY;
            }
        }
        this.#drawAll();
    }

    resetAll() {
        this.isRunning  = false;
        this.isDone     = false;
        this.stepCount  = 0;
        this.pathLength = 0;
        this.animQueue  = [];
        this.ripples    = [];
        this.maxDist    = 1;
        /* New random start/end every reset */
        this.#randomiseEndpoints();
        this.#initGrid();
        this.#drawAll();
    }

    /* ── Stats ──────────────────────────────────────────────── */
    #updateStats() {
        const el = document.getElementById('dijkstra-stats');
        if (!el) return;
        if (this.isDone) {
            el.textContent = this.pathLength > 0
                ? `Explored ${this.stepCount} nodes · Path length: ${this.pathLength}`
                : `Explored ${this.stepCount} nodes · No path found`;
        } else if (this.isRunning) {
            el.textContent = `Exploring… ${this.stepCount} nodes visited`;
        } else {
            el.textContent = 'Draw walls, then click Run';
        }
    }
}
