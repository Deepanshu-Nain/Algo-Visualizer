class stick {
    constructor(x, y, height, colors) {
        this.width = 10;
        this.location = { x, y };
        this.height = height;
        this.colors = colors;
        this.queue = [];
        this.particles = [];
        this.blockheight = 10;

        const left  = x - this.width / 2;
        const right = x + this.width / 2;

        this.particles.push(new particle({ x, y }, true));

        let curHeight = this.blockheight;
        while (curHeight < this.height) {
            const blockY = y + curHeight;
            this.particles.push(new particle({ x: left,  y: blockY }, true));
            this.particles.push(new particle({ x: right, y: blockY }, true));
            curHeight += this.blockheight;
        }

        const bottomY = y + this.height;
        this.particles.push(new particle({ x: left,  y: bottomY }, true));
        this.particles.push(new particle({ x: right, y: bottomY }, true));
    }

    moveTo(newlocation, framecount = 60) {
        for (let i = 1; i < framecount; i++) {
            const t = i / framecount;
            this.queue.push(vectorlerp(this.location, newlocation, t));
        }
    }

    draw(ctx) {
        let changed = false;
        if (this.queue.length > 0) {
            this.location = this.queue.shift();
            this.particles[0].location = this.location;
            changed = true;
        }

        const { x, y } = this.location;
        const left  = x - this.width / 2;
        const right = x + this.width / 2;

        let particleIndex = 1;
        let curHeight = this.blockheight;
        while (particleIndex + 1 < this.particles.length) {
            const blockY = y + curHeight;
            this.particles[particleIndex].location     = { x: left,  y: blockY };
            this.particles[particleIndex + 1].location = { x: right, y: blockY };
            particleIndex += 2;
            curHeight += this.blockheight;
        }

        const halfW = this.width / 2;
        const seam  = 0.5;

        ctx.fillStyle = this.colors.left;
        ctx.fillRect(left, y, halfW + seam, this.height);

        ctx.fillStyle = this.colors.right;
        ctx.fillRect(x - seam, y, halfW + seam, this.height);

        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(left, y, this.width, this.height);

        return changed;
    }
}
