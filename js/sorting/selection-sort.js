/* Selection Sort — returns array of moves for the engine */
function selectionSort(array) {
    const moves = [];
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;

        for (let j = i + 1; j < n; j++) {
            moves.push({ type: 'comparison', indices: [minIdx, j] });
            if (array[j] < array[minIdx]) {
                minIdx = j;
            }
        }

        if (minIdx !== i) {
            [array[i], array[minIdx]] = [array[minIdx], array[i]];
            moves.push({ type: 'swap', indices: [i, minIdx] });
        }

        moves.push({ type: 'sorted', indices: [i] });
    }

    /* last element is implicitly sorted */
    moves.push({ type: 'sorted', indices: [n - 1] });

    return moves;
}
