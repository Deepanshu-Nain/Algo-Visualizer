class particle {
    constructor(location, fixed = false) {
        this.location = location;
        this.oldlocation = { ...location };
        this.fixed = fixed;
    }

    #update() {
        if (this.fixed) return;
        const velocity = subtract(this.location, this.oldlocation);
        const newlocation = add(this.location, velocity);
        this.oldlocation = this.location;
        this.location = newlocation;
    }

    draw(ctx, radius = 5) {
        this.#update();
        ctx.beginPath();
        ctx.fillStyle = "green";
        ctx.arc(this.location.x, this.location.y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}
