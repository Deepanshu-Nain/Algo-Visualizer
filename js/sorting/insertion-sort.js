/* Insertion Sort — returns array of moves for the engine */
function insertionSort(array) {
    const moves = [];
    const n = array.length;

    for (let i = 1; i < n; i++) {
        let j = i;

        while (j > 0) {
            moves.push({ type: 'comparison', indices: [j - 1, j] });

            if (array[j] < array[j - 1]) {
                [array[j], array[j - 1]] = [array[j - 1], array[j]];
                moves.push({ type: 'swap', indices: [j - 1, j] });
                j--;
            } else {
                break;
            }
        }
    }

    /* mark all sorted at end */
    moves.push({ type: 'sorted', indices: Array.from({ length: n }, (_, i) => i) });

    return moves;
}
