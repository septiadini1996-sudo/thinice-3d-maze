// Tiny queue for lake events and sound cues.
export function makeQueue() { return { items: [] }; }
export const pushEvent = (queue, item) => queue.items.push(item);
export const drainEvents = (queue) => queue.items.splice(0, queue.items.length);
