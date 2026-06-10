/* Bubble Sort — returns array of moves for the engine */
function bubbleSort(array) {
    const moves = [];
    let swapped;

    do {
        swapped = false;
        for (let i = 1; i < array.length; i++) {
            moves.push({ type: 'comparison', indices: [i - 1, i] });

            if (array[i - 1] > array[i]) {
                swapped = true;
                [array[i - 1], array[i]] = [array[i], array[i - 1]];
                moves.push({ type: 'swap', indices: [i - 1, i] });
            }
        }
    } while (swapped);

    return moves;
}
