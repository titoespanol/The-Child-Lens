'use strict';
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MCHPinLayout = api;
})(typeof window === 'object' ? window : globalThis, () => {
  // Move only the visual marker, preserving the recorded geographical coordinates.
  function offset(point, obstacles, width, height, radius = 22) {
    const free = (x, y) => x >= radius && x <= width - radius && y >= radius && y <= height - radius &&
      obstacles.every(other => Math.hypot(x - other.x, y - other.y) >= radius + other.radius + 8);
    if (free(point.x, point.y)) return [0, 0];
    for (let distance = 48; distance <= Math.max(width, height); distance += 24) {
      const steps = Math.max(8, Math.ceil(2 * Math.PI * distance / 24));
      for (let index = 0; index < steps; index++) {
        const angle = -Math.PI / 2 + index * 2 * Math.PI / steps;
        const dx = Math.round(Math.cos(angle) * distance), dy = Math.round(Math.sin(angle) * distance);
        if (free(point.x + dx, point.y + dy)) return [dx, dy];
      }
    }
    return [0, 0];
  }
  return {offset};
});
