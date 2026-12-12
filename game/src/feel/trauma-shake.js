// Game feel: decaying trauma screen shake (game-forge game-feel module).
// Trauma 0..1, shake = trauma^2 so small events barely move the camera
// and a wrong turn punches. Drives the camera visual offset only, never
// the skater's simulated position. Smooth sine noise, self-ending.
export const traumaShake = {
  name: 'trauma-shake',
  trauma: 0,
  add(amount) {
    this.trauma = Math.min(1, Math.max(0, this.trauma + amount));
  },
  offset(dt, time) {
    if (this.trauma <= 0) return { x: 0, y: 0 };
    this.trauma = Math.max(0, this.trauma - 1.6 * dt);
    const shake = this.trauma * this.trauma;
    const t = time * 34;
    return {
      x: 0.14 * shake * Math.sin(t * 1.7),
      y: 0.1 * shake * Math.sin(t * 2.3),
    };
  },
};
