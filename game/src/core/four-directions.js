export const DIRECTIONS = [
  { name: 'north', dx: 0, dy: -1, key: 'ArrowUp' },
  { name: 'east', dx: 1, dy: 0, key: 'ArrowRight' },
  { name: 'south', dx: 0, dy: 1, key: 'ArrowDown' },
  { name: 'west', dx: -1, dy: 0, key: 'ArrowLeft' },
];
export const oppositeOf = (dir) => DIRECTIONS[(DIRECTIONS.indexOf(dir) + 2) % 4];
export const directionNamed = (name) => DIRECTIONS.find((d) => d.name === name);
