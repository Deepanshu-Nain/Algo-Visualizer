/* Merge Sort — returns array of moves for the engine
   Uses 'overwrite' moves: each write into the sorted position
   is recorded so the engine can update bar heights in place. */
function mergeSort(array) {
    const moves = [];
    const aux   = [...array];  /* auxiliary array */

    function mergeSortHelper(arr, aux, lo, hi) {
        if (hi <= lo) return;
        const mid = Math.floor((lo + hi) / 2);
        mergeSortHelper(aux, arr, lo, mid);
        mergeSortHelper(aux, arr, mid + 1, hi);
        merge(arr, aux, lo, mid, hi);
    }

    function merge(arr, aux, lo, mid, hi) {
        let i = lo;
        let j = mid + 1;

        for (let k = lo; k <= hi; k++) {
            if (i > mid) {
                moves.push({ type: 'comparison', indices: [k, j] });
                arr[k] = aux[j++];
                moves.push({ type: 'overwrite', indices: [k], value: arr[k] });
            } else if (j > hi) {
                moves.push({ type: 'comparison', indices: [k, i] });
                arr[k] = aux[i++];
                moves.push({ type: 'overwrite', indices: [k], value: arr[k] });
            } else if (aux[j] < aux[i]) {
                moves.push({ type: 'comparison', indices: [i, j] });
                arr[k] = aux[j++];
                moves.push({ type: 'overwrite', indices: [k], value: arr[k] });
            } else {
                moves.push({ type: 'comparison', indices: [i, j] });
                arr[k] = aux[i++];
                moves.push({ type: 'overwrite', indices: [k], value: arr[k] });
            }
        }
    }

    mergeSortHelper(array, aux, 0, array.length - 1);

    /* mark all sorted */
    moves.push({ type: 'sorted', indices: Array.from({ length: array.length }, (_, i) => i) });

    return moves;
}
