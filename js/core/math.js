function lerp(a, b, t) {
    return a + (b - a) * t;
}

function vectorlerp(A, B, t) {
    const res = {};
    for (let attr in A) {
        res[attr] = lerp(A[attr], B[attr], t);
    }
    return res;
}

function add(A, B) {
    const res = {};
    for (let attr in A) {
        res[attr] = A[attr] + B[attr];
    }
    return res;
}

function subtract(A, B) {
    const res = {};
    for (let attr in A) {
        res[attr] = A[attr] - B[attr];
    }
    return res;
}

function scale(A, scalar) {
    const res = {};
    for (let attr in A) {
        res[attr] = A[attr] * scalar;
    }
    return res;
}

function average(A, B) {
    const res = {};
    for (let attr in A) {
        res[attr] = (A[attr] + B[attr]) / 2;
    }
    return res;
}

function magnitude(A) {
    let sum = 0;
    for (let attr in A) {
        sum += A[attr] * A[attr];
    }
    return Math.sqrt(sum);
}

function distance(A, B) {
    const sub = subtract(A, B);
    return magnitude(sub);
}

function normalize(A) {
    const mag = magnitude(A);
    return mag === 0 ? A : scale(A, 1 / mag);
}
