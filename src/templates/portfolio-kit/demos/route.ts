/** Finds the shortest way through a grid with A*. Walls are cell numbers. */
export function findRoute(walls: Set<number>, columns: number, rows: number, start: number, end: number) {
  const far = (cell: number) =>
    Math.abs((cell % columns) - (end % columns)) + Math.abs(Math.floor(cell / columns) - Math.floor(end / columns));
  const cost = new Map([[start, 0]]);
  const from = new Map<number, number>();
  const looked: number[] = [];
  const done = new Set<number>();
  // one list per score, so the next best cell is always at hand
  const lists: number[][] = [];
  const add = (cell: number, score: number) => (lists[score] ??= []).push(cell);
  add(start, far(start));

  for (let score = 0; score < lists.length; score++) {
    while (lists[score]?.length) {
      const cell = lists[score].pop()!;
      if (done.has(cell)) continue;
      done.add(cell);
      looked.push(cell);
      if (cell === end) {
        const path = [end];
        while (path[0] !== start) path.unshift(from.get(path[0])!);
        return { path, looked };
      }
      const x = cell % columns;
      const next = [
        x > 0 && cell - 1,
        x < columns - 1 && cell + 1,
        cell - columns >= 0 && cell - columns,
        cell + columns < columns * rows && cell + columns,
      ];
      for (const near of next) {
        if (near === false || walls.has(near)) continue;
        const steps = cost.get(cell)! + 1;
        if (steps >= (cost.get(near) ?? Infinity)) continue;
        cost.set(near, steps);
        from.set(near, cell);
        add(near, steps + far(near));
      }
    }
  }
  return { path: [], looked };
}
