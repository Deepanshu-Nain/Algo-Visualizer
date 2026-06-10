/* Quick Sort — Lomuto partition scheme
   Returns array of moves for the engine.
   Marks pivot element, then shows comparisons and swaps during partition. */
function quickSort(array) {
    const moves = [];

    function partition(arr, lo, hi) {
        const pivotVal = arr[hi];
        moves.push({ type: 'pivot', indices: [hi] });

        let i = lo - 1;

        for (let j = lo; j < hi; j++) {
            moves.push({ type: 'comparison', indices: [j, hi] });

            if (arr[j] <= pivotVal) {
                i++;
                if (i !== j) {
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                    moves.push({ type: 'swap', indices: [i, j] });
                }
            }
        }

        /* place pivot in its final position */
        if (i + 1 !== hi) {
            [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
            moves.push({ type: 'swap', indices: [i + 1, hi] });
        }

        moves.push({ type: 'sorted', indices: [i + 1] });
        return i + 1;
    }

    function quickSortHelper(arr, lo, hi) {
        if (lo >= hi) {
            if (lo === hi) moves.push({ type: 'sorted', indices: [lo] });
            return;
        }
        const p = partition(arr, lo, hi);
        quickSortHelper(arr, lo, p - 1);
        quickSortHelper(arr, p + 1, hi);
    }

    quickSortHelper(array, 0, array.length - 1);
    return moves;
}
