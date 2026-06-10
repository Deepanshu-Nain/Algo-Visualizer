class Bird {
    constructor(lfoot, rfoot, headY) {
        this.lfoot = lfoot;
        this.rfoot = rfoot;
        this.headY = headY;
        this.head  = average(lfoot, rfoot);
        this.head.y = headY;
        this.queue = [];
        this.#update();
    }

    moveTo(lfoot, rfoot, framecount = 60) {
        for (let i = 1; i < framecount; i++) {
            const t = i / framecount;
            this.queue.push({
                lfoot: vectorlerp(this.lfoot, lfoot, t),
                rfoot: vectorlerp(this.rfoot, rfoot, t)
            });
        }
    }

    #update() {
        let changed = false;
        if (this.queue.length > 0) {
            const info = this.queue.shift();
            this.lfoot = info.lfoot;
            this.rfoot = info.rfoot;
            changed = true;
        }
        this.head   = average(this.lfoot, this.rfoot);
        this.head.y = this.headY;
        return changed;
    }

    #drawHead(ctx) {
        const radius = 11;

        /* Body */
        ctx.beginPath();
        ctx.fillStyle = '#2A2A2A';
        ctx.arc(this.head.x, this.head.y, radius, 0, Math.PI * 2);
        ctx.fill();

        /* Beak */
        ctx.beginPath();
        ctx.fillStyle  = '#E8A87C';
        ctx.strokeStyle = '#C0623A';
        ctx.lineWidth  = 0.8;
        ctx.moveTo(this.head.x - radius * 0.3, this.head.y + radius * 0.3);
        ctx.lineTo(this.head.x,                this.head.y + radius * 1.5);
        ctx.lineTo(this.head.x + radius * 0.3, this.head.y + radius * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const eyesize = radius * 0.8;

        /* Left eye */
        ctx.beginPath();
        ctx.fillStyle   = 'white';
        ctx.strokeStyle = '#111';
        ctx.lineWidth   = 0.5;
        ctx.ellipse(
            this.head.x - radius * 0.32, this.head.y,
            eyesize * 0.4, eyesize * 0.5, -0.3, 0, Math.PI * 2
        );
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = '#111';
        ctx.ellipse(
            this.head.x - radius * 0.25, this.head.y,
            eyesize * 0.2, eyesize * 0.1, -0.3, 0, Math.PI * 2
        );
        ctx.fill();

        /* Right eye */
        ctx.beginPath();
        ctx.fillStyle   = 'white';
        ctx.strokeStyle = '#111';
        ctx.lineWidth   = 0.5;
        ctx.ellipse(
            this.head.x + radius * 0.32, this.head.y,
            eyesize * 0.4, eyesize * 0.5, 0.3, 0, Math.PI * 2
        );
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = '#111';
        ctx.ellipse(
            this.head.x + radius * 0.25, this.head.y,
            eyesize * 0.2, eyesize * 0.1, 0.3, 0, Math.PI * 2
        );
        ctx.fill();
    }

    draw(ctx) {
        const changed = this.#update();

        ctx.strokeStyle = '#555';
        ctx.lineWidth   = 1.5;

        ctx.beginPath();
        ctx.moveTo(this.head.x, this.head.y);
        ctx.lineTo(this.lfoot.x, this.lfoot.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.head.x, this.head.y);
        ctx.lineTo(this.rfoot.x, this.rfoot.y);
        ctx.stroke();

        this.#drawHead(ctx);
        return changed;
    }
}
