import { DIRECTIONS } from '../core/four-directions.js';
// Keyboard arrows/WASD, tool keys, map/restart/next, ENTER rush, L loop.
export function bindInput(handlers) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const dir = DIRECTIONS.find((d) => d.key === key) ||
      DIRECTIONS[['w', 'd', 's', 'a'].indexOf(key.toLowerCase())];
    if (dir) { event.preventDefault(); handlers.move(dir); return; }
    if (key === 'Enter') handlers.confirm();
    else if (key.toLowerCase() === 'l') handlers.loop();
    else if (key.toLowerCase() === 'm') handlers.map();
    else if (key.toLowerCase() === 'r') handlers.restart();
    else if (key.toLowerCase() === 'n') handlers.next();
    else if (key.toLowerCase() === 'e') handlers.tool(0);
    else if (['1', '2', '3', '4'].includes(key)) handlers.tool(Number(key) - 1);
    else if (key === 'Escape') handlers.escape();
  });
}
export function bindClick(canvas, onTile) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    onTile((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
}
