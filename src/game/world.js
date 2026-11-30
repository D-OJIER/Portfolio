// Shared state between the wanderer and the villains.
// - ledges / walls: published by the wanderer, which scans the page.
// - foes: live villains (each exposes box(), ledge, alive, hit()).
// - wanderer: { box(), hurt(dir) } so villains can bump into it.
export const world = {
  ledges: [],
  walls: { left: 0, right: typeof window === 'undefined' ? 1000 : window.innerWidth },
  foes: new Set(),
  wanderer: null,
};
